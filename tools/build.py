"""Build everything generated in this repo from its sources.

  python3 tools/build.py           tokens.css, components, prototypes, previews and the home page
  python3 tools/build.py --site    the same, then the published site in dist/ (what GitHub Pages serves)
  python3 tools/build.py --check   rebuild, then fail if a committed file changed (CI runs this)

Sources                                   Generated
design-system/tokens.json            ->   design-system/tokens.css
tools/src/bundle.src.js + icons      ->   design-system/components/bundle.js
tools/src/onboarding-components.src.js,
tools/src/components.css             ->   design-system/components/onboarding.{js,css}
tools/src/proto.html                 ->   prototype/cashout-prototype.html
tools/src/onboarding.html            ->   prototype/onboarding-prototype.html
tools/src/boost.html                 ->   prototype/boost-prototype.html
tools/src/survey.html                ->   prototype/survey-prototype.html
tools/src/referral.html              ->   prototype/referral-prototype.html
tools/src/popup.css, tools/src/kit.js       are shared by the prototypes (popup.css also by components.css)
tools/src/DesignTokens.swift,
design-system/tokens.json            ->   ios/Cashout/Sources/DesignTokens.swift, and from it the SwiftTokens preview
design-system/tokens.json            ->   the Typography preview
design-system/tokens.json,
tools/assets/                        ->   ios/Cashout/Assets.xcassets (every image name in ios/**/*.swift is checked against it)
all of the above                     ->   the marked blocks in website/index.html
"""
import base64, datetime, difflib, hashlib, json, os, re, shutil, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def P(*a): return os.path.join(ROOT, *a)
def read(p): return open(p, encoding='utf-8').read()
def write(p, s): open(p, 'w', encoding='utf-8').write(s)

MIME = {'png': 'image/png', 'jpg': 'image/jpeg', 'jpeg': 'image/jpeg', 'svg': 'image/svg+xml', 'webp': 'image/webp'}
GENERATED = ['design-system/tokens.css', 'ios/Cashout/Sources/DesignTokens.swift', 'ios/Cashout/Assets.xcassets', 'design-system/components/bundle.js', 'design-system/components/onboarding.js',
             'design-system/components/onboarding.css', 'design-system/components/SwiftTokens/preview.html',
             'design-system/components/Typography/preview.html', 'website/index.html']   # and prototype/<generated> for each prototype in tools/prototypes.json


def registry():
    """tools/prototypes.json: the one list of the prototypes. It drives the generated pages, dist/prototype/, the app's Prototypes
    screen (and its offline file list and home-screen shortcuts) and the Flows capture, so a new prototype is one entry here plus its
    source in tools/src/ and its section on the website's Prototypes page (the build says if that is missing)."""
    with open(P('tools', 'prototypes.json'), encoding='utf-8') as f:
        items = json.load(f)['prototypes']
    seen = set()
    for p in items:
        for k in ('id', 'name', 'description', 'page', 'source', 'generated', 'dist', 'assets'):
            if not p.get(k):
                sys.exit('tools/prototypes.json: the entry %r has no "%s".' % (p.get('id', '?'), k))
        if p['id'] in seen:
            sys.exit('tools/prototypes.json: the id "%s" is used twice.' % p['id'])
        seen.add(p['id'])
        if not os.path.isfile(P('tools', 'src', p['source'])):
            sys.exit('tools/prototypes.json: "%s" lists tools/src/%s, which does not exist.' % (p['id'], p['source']))
    return items


def check_website_sections():
    """Every prototype in the list needs its section on the website's Prototypes page, and every section needs an entry in the list."""
    page = read(P('website', 'index.html'))
    found = {m.group(1): m.group(2) for m in re.finditer(r'<section class="page proto-sec" data-page="([^"]+)".*?<iframe[^>]*src="([^"]+)"', page, re.S)}
    want = {p['page']: 'prototype/' + p['dist'] for p in registry()}
    for pg, src in want.items():
        if found.get(pg) != src:
            sys.exit('website/index.html has no Prototypes section with data-page="%s" and an iframe of %s (tools/prototypes.json lists it). Add the section.' % (pg, src))
    for pg in found:
        if pg not in want:
            sys.exit('website/index.html has a Prototypes section "%s" that tools/prototypes.json does not list. Add it there.' % pg)


def uri(path):
    return 'data:%s;base64,%s' % (MIME[path.rsplit('.', 1)[1].lower()], base64.b64encode(open(path, 'rb').read()).decode())


def fill(text, files, pattern='{{%s}}'):
    """Replace each placeholder with the file as a data URI, then make sure none is left."""
    for key, path in files.items():
        text = text.replace(pattern % key, uri(path))
    left = re.findall(re.escape(pattern).replace('%s', r'(\w+)'), text)
    assert not left, 'unfilled placeholders: %s' % sorted(set(left))
    return text


# ---------- tokens ----------
def tokens_css():
    t = json.load(open(P('design-system', 'tokens.json'), encoding='utf-8'))
    themes = [x['id'] for x in t['color']['themes']]
    def v(tok, theme):
        val = tok['value']; return val if isinstance(val, str) else val.get(theme, val[themes[0]])
    out = ['/* Cashout iOS Design System — generated from tokens.json */']
    first = ['  --%s: %s;' % (c['name'], v(c, themes[0])) for c in t['color']['tokens'] + t['shadow']['tokens']]
    out.append(':root, [data-theme="%s"] {\n%s\n}' % (themes[0], '\n'.join(first)))
    for x in themes[1:]:
        b = ['  --%s: %s;' % (c['name'], v(c, x)) for c in t['color']['tokens'] + t['shadow']['tokens'] if not isinstance(c['value'], str) and x in c['value']]
        out.append('[data-theme="%s"] {\n%s\n}' % (x, '\n'.join(b)))
    root = ['  --%s: %s;' % (c['name'], c['value']) for fam in ('spacing', 'radius', 'size', 'duration', 'easing') for c in t[fam]['tokens']]
    root += ['  --font-%s: %s;' % (k, s) for k, s in t['type']['families'].items()]
    # the ramp as variables as well as classes, so component CSS can reference a step
    # without taking the whole class on the element
    for g in t['type']['groups']:
        for st in g['styles']:
            root += ['  --text-%s-size: %s;' % (st['name'], st['fontSize']),
                     '  --text-%s-line: %s;' % (st['name'], st['lineHeight']),
                     '  --text-%s-weight: %s;' % (st['name'], st['fontWeight'])]
            if 'letterSpacing' in st:
                root.append('  --text-%s-track: %s;' % (st['name'], st['letterSpacing']))
    out.append(':root {\n%s\n}' % '\n'.join(root))
    for g in t['type']['groups']:
        for s in g['styles']:
            ls = ' letter-spacing: %s;' % s['letterSpacing'] if 'letterSpacing' in s else ''
            out.append('.%s { font-family: var(--font-%s); font-size: %s; line-height: %s; font-weight: %s;%s }'
                       % (s['name'], s.get('family', g['family']), s['fontSize'], s['lineHeight'], s['fontWeight'], ls))
    write(P('design-system', 'tokens.css'), '\n'.join(out) + '\n')


# ---------- iOS tokens ----------
# How each text style scales with Dynamic Type. This is an iOS mapping, not a design token,
# so it lives here; every style must be listed, or the build stops rather than guessing .body.
RELATIVE_TO = {'amount': 'largeTitle', 'large-title': 'largeTitle', 'popup-title': 'largeTitle',
               'button-large': 'title2', 'popup-body': 'body', 'title1': 'title', 'title2': 'title2',
               'title3': 'title3', 'headline': 'headline', 'body': 'body', 'callout': 'callout',
               'subheadline': 'subheadline', 'footnote': 'footnote', 'caption': 'caption', 'tab-label': 'caption2'}
WEIGHTS = {800: 'heavy', 700: 'bold', 600: 'semibold', 500: 'medium', 400: 'regular'}


def camel(name, strip=''):
    if strip and name.startswith(strip):
        name = name[len(strip):]
    head, *rest = name.split('-')
    return head + ''.join(w[:1].upper() + w[1:] for w in rest)


def pt(v):
    n = float(str(v).replace('px', ''))
    return str(int(n)) if n == int(n) else str(n)


def design_tokens_swift():
    t = json.load(open(P('design-system', 'tokens.json'), encoding='utf-8'))
    src = read(P('tools', 'src', 'DesignTokens.swift'))
    W = 'tools/src/DesignTokens.swift'   # where the /* @gen */ markers live, for the error messages

    pad = max(len(camel(c['name'])) for c in t['color']['tokens'])
    colors = ['    static let %-*s = Color("%s")' % (pad, camel(c['name']), c['name']) for c in t['color']['tokens']]
    src = inline(src, 'colors', '\n'.join(colors), W)

    styles = [(s, g) for g in t['type']['groups'] for s in g['styles']]
    missing = [s['name'] for s, _ in styles if s['name'] not in RELATIVE_TO]
    assert not missing, 'tokens.json adds text styles with no Dynamic Type mapping in RELATIVE_TO: %s' % missing
    src = inline(src, 'type-cases', '    case ' + ', '.join(camel(s['name']) for s, _ in styles), W)

    spad = max(len(camel(s['name'])) for s, _ in styles)
    spec = ['        case .%-*s (%s, .%s, .%s)' % (spad + 1, camel(s['name']) + ':', pt(s['fontSize']),
                                                   WEIGHTS[s['fontWeight']], RELATIVE_TO[s['name']]) for s, _ in styles]
    src = inline(src, 'type-spec', '\n'.join(spec), W)

    display = [camel(s['name']) for s, g in styles if s.get('family', g['family']) == 'display']
    sans = [camel(s['name']) for s, g in styles if s.get('family', g['family']) != 'display']
    src = inline(src, 'type-family', '        case %s: "Nunito-ExtraBold"\n        case %s: "PlusJakartaSans"'
                 % (', '.join('.' + n for n in display), ', '.join('.' + n for n in sans)), W)

    def group(enum, fam, strip, rename=None):
        items = [((rename or camel)(c['name'], strip) if rename else camel(c['name'], strip), pt(c['value']))
                 for c in t[fam]['tokens']]
        return 'enum %s { static let %s }' % (enum, ', '.join('%s: CGFloat = %s' % (n, v) for n, v in items))
    metrics = [group('Space', 'spacing', 'space-', lambda n, s: 's' + n[len(s):]),
               group('Radius', 'radius', 'radius-'), group('Size', 'size', '')]
    src = inline(src, 'metrics', '\n'.join(metrics), W)

    durs = ['%s: Double = %s' % (camel(c['name'], 'duration-'), float(c['value'].replace('ms', '')) / 1000)
            for c in t['duration']['tokens']]
    curves = ['enum Duration { static let %s }' % ', '.join(durs), '', 'enum Curve {']
    for c in t['easing']['tokens']:
        pts = c['value'][c['value'].index('(') + 1:c['value'].rindex(')')]
        curves.append('    /// %s' % c['usage'].strip())
        curves.append('    static func %s(_ d: Double = Duration.base) -> Animation { .timingCurve(%s, duration: d) }'
                      % (camel(c['name'], 'easing-'), ', '.join(x.strip() for x in pts.split(','))))
    curves.append('}')
    src = inline(src, 'motion', '\n'.join(curves), W)

    out = P('ios', 'Cashout', 'Sources', 'DesignTokens.swift')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    write(out, src)


# ---------- iOS asset catalog ----------
# Every raster we own sits between 1.3x and 3x of the size it is drawn at, so each one goes in
# the 2x slot: that is the closest honest declaration, and the views set explicit frames anyway.
# tools/audit-assets.md records what each would need to be properly 3x.
XCINFO = {'author': 'xcode', 'version': 1}


def _rgba(v):
    v = v.strip()
    if v.startswith('#'):
        h = v[1:]
        if len(h) == 3:
            h = ''.join(c * 2 for c in h)
        return [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)] + [1.0]
    m = re.match(r'rgba?\(([^)]+)\)', v)
    assert m, 'colour the asset catalog cannot parse: %s' % v
    parts = [x.strip() for x in m.group(1).split(',')]
    return [int(parts[0]) / 255, int(parts[1]) / 255, int(parts[2]) / 255,
            float(parts[3]) if len(parts) > 3 else 1.0]


def _colorset(value, themes):
    def entry(v, dark=False):
        r, g, b, a = _rgba(v)
        e = {'idiom': 'universal',
             'color': {'color-space': 'srgb',
                       'components': {k: '%.3f' % x for k, x in (('alpha', a), ('red', r), ('green', g), ('blue', b))}}}
        if dark:
            e['appearances'] = [{'appearance': 'luminosity', 'value': 'dark'}]
        return e
    light = value if isinstance(value, str) else value[themes[0]]
    out = [entry(light)]
    if not isinstance(value, str) and len(themes) > 1 and value.get(themes[1], light) != light:
        out.append(entry(value[themes[1]], dark=True))
    return {'colors': out, 'info': XCINFO}


def ios_assets():
    """design-system/tokens.json + tools/assets -> ios/Cashout/Assets.xcassets.
    Returns the imageset names, and the names an art file could have had under other folders but does not have."""
    t = json.load(open(P('design-system', 'tokens.json'), encoding='utf-8'))
    themes = [x['id'] for x in t['color']['themes']]
    root = P('ios', 'Cashout', 'Assets.xcassets')
    if os.path.isdir(root):
        shutil.rmtree(root)
    for d in (root, os.path.join(root, 'Colors'), os.path.join(root, 'Images')):
        os.makedirs(d)
        write(os.path.join(d, 'Contents.json'), json.dumps({'info': XCINFO}, indent=2) + '\n')

    for c in t['color']['tokens']:
        d = os.path.join(root, 'Colors', c['name'] + '.colorset')
        os.makedirs(d)
        write(os.path.join(d, 'Contents.json'), json.dumps(_colorset(c['value'], themes), indent=2) + '\n')

    # one imageset per distinct file; identical bytes in two prototype folders share a name
    files, by_digest, could_have_been = [], {}, set()
    for folder in sorted(os.listdir(P('tools', 'assets'))):
        fdir = P('tools', 'assets', folder)
        if not os.path.isdir(fdir):
            continue
        for f in sorted(os.listdir(fdir)):
            if os.path.splitext(f)[1].lower() not in ('.png', '.jpg', '.svg'):
                continue
            could_have_been.update((os.path.splitext(f)[0], folder + '-' + os.path.splitext(f)[0]))
            full = os.path.join(fdir, f)
            digest = hashlib.sha256(open(full, 'rb').read()).hexdigest()
            if digest in by_digest:
                continue
            by_digest[digest] = full
            files.append((folder, f, full))

    stems = [os.path.splitext(f)[0] for _, f, _ in files]
    images = []
    for folder, f, full in files:
        stem, ext = os.path.splitext(f)
        name = stem if stems.count(stem) == 1 else '%s-%s' % (folder, stem)
        d = os.path.join(root, 'Images', name + '.imageset')
        os.makedirs(d)
        shutil.copyfile(full, os.path.join(d, f))
        if ext.lower() == '.svg':
            body = {'images': [{'idiom': 'universal', 'filename': f}], 'info': XCINFO,
                    'properties': {'preserves-vector-representation': True}}
        else:
            body = {'images': [{'idiom': 'universal', 'scale': '1x'},
                               {'idiom': 'universal', 'filename': f, 'scale': '2x'},
                               {'idiom': 'universal', 'scale': '3x'}], 'info': XCINFO}
        write(os.path.join(d, 'Contents.json'), json.dumps(body, indent=2) + '\n')
        images.append(name)
    return images, could_have_been - set(images)


# Image("name") draws nothing, and says nothing, when the catalog has no imageset by that name. The names are
# not always the file names: a file name that exists in two folders is prefixed with its folder (fox became
# onboarding-fox and survey-fox), so a name that was right goes stale when art is added or removed.
SWIFT_PIECE = re.compile(r'"(?:[^"\\\n]|\\.)*"|//[^\n]*|/\*.*?\*/', re.S)    # a string literal, or a comment
IMAGE_ARG = re.compile(r'\b(?:Image|UIImage|NSImage)\s*\(\s*(?:decorative:\s*|named:\s*)?$')   # what precedes a name


def _interpolated(text):
    """A Swift string with \\( ... ) holes as a regex over image names: the text must match, a hole matches anything."""
    out, i = [], 0
    while i < len(text):
        if text.startswith('\\(', i):
            depth, i = 1, i + 2
            while i < len(text) and depth:
                depth += (text[i] == '(') - (text[i] == ')')
                i += 1
            out.append('.+')
        else:
            out.append(re.escape(text[i]))
            i += 1
    return ''.join(out)


def check_swift_images(images, stale):
    """Stop the build if a .swift file names an image the asset catalog does not have. It checks
    - the name in Image("..."), Image(decorative: "...") and UIImage(named: "..."); an interpolated one
      ("fox-\\(n)") must match some imageset;
    - any other string that is a name an art file could have had but the catalog lacks, which is how the
      name behind a computed Image(name) goes stale.
    A computed name cannot be read from the source, so a typo in one that matches no art file is not caught."""
    names, have, problems = sorted(images), set(images), []

    def hint(name):
        near = ([n for n in names if n.endswith('-' + name)] or [n for n in names if name.endswith('-' + n)]
                or difflib.get_close_matches(name, names, n=3, cutoff=0.75))
        return ' Did you mean %s?' % ' or '.join(near) if near else ''

    for root, dirs, files in os.walk(P('ios')):
        dirs[:] = [d for d in dirs if d != 'Assets.xcassets']
        for f in sorted(files):
            if not f.endswith('.swift'):
                continue
            path = os.path.join(root, f)
            src = read(path)
            for m in SWIFT_PIECE.finditer(src):
                if m.group(0)[0] != '"':
                    continue            # a comment
                text, where = m.group(0)[1:-1], '%s:%d' % (os.path.relpath(path, ROOT), src.count('\n', 0, m.start()) + 1)
                if IMAGE_ARG.search(src[max(0, m.start() - 200):m.start()]):
                    if '\\(' in text:
                        if not any(re.fullmatch(_interpolated(text), n) for n in names):
                            problems.append('%s: no imageset matches the interpolated name "%s".' % (where, text))
                    elif text not in have:
                        problems.append('%s: Image("%s") draws nothing, there is no imageset by that name.%s' % (where, text, hint(text)))
                elif text in stale:
                    problems.append('%s: "%s" is the name an art file in tools/assets would have had, but there is no imageset by that name.%s'
                                    % (where, text, hint(text)))
    if problems:
        sys.exit('Swift names images that ios/Cashout/Assets.xcassets does not have:\n  ' + '\n  '.join(problems)
                 + '\nThe catalog names are the file names in tools/assets, prefixed with the folder when two folders have the same file name.')


# ---------- components ----------
def bundle_js():
    icons = P('tools', 'assets', 'icons')
    js = fill(read(P('tools', 'src', 'bundle.src.js')), {'HISTORY': os.path.join(icons, 'history.svg'), 'STAR': os.path.join(icons, 'coin.svg'),
                                                        'TIP': os.path.join(icons, 'tip96.png')}, '__%s__')
    assert '</script' not in js.lower()
    write(P('design-system', 'components', 'bundle.js'), js)


def onboarding_block(pattern, start, end):
    """re.search in tools/src/onboarding.html for the text between two marker comments; if one was edited away, name it."""
    text = read(P('tools', 'src', 'onboarding.html'))
    m = re.search(pattern, text, re.S)
    if m is None:
        gone = [k for k in (start, end) if k not in text]
        raise ValueError('tools/src/onboarding.html: marker %s not found (tools/build.py copies the block from %s to %s into design-system/components/)'
                         % (' and '.join(gone) if gone else '%s after %s' % (end, start), start, end))
    return m


def mission_css():
    return onboarding_block(r'/\* ---------- MissionCard ---------- \*/.*?(?=/\* ---------- CoachMark ---------- \*/)',
                            '/* ---------- MissionCard ---------- */', '/* ---------- CoachMark ---------- */').group(0)


def boost_css():
    b = read(P('tools', 'src', 'boost.html'))
    return b[b.index('/* ---------- EventBanner'):b.index('/* rewarded video and game stand-in */')].replace('{{popup_css}}\n', '')


def glow_js():
    return onboarding_block(r'/\* glow:start \*/(.*?)/\* glow:end \*/', '/* glow:start */', '/* glow:end */').group(1)


def components():
    ob, bo = P('tools', 'assets', 'onboarding'), P('tools', 'assets', 'boost')
    js = read(P('tools', 'src', 'onboarding-components.src.js'))
    js = js.replace('__GLOW__', '  /* God rays and light motes: shared with the prototype (tools/src/onboarding.html). */' + glow_js())
    js = fill(js, {'COIN': os.path.join(ob, 'coin.svg'), 'FOX': os.path.join(ob, 'fox.png'), 'HAND': os.path.join(ob, 'hand.png'),
                   'PILE': os.path.join(ob, 'pile.png'), 'CLOCK': os.path.join(ob, 'clock.svg'),
                   'LOGO': os.path.join(bo, 'logo.png'), 'TOPCOINS': os.path.join(bo, 'topcoins.png')}, '__%s__')
    assert '</script' not in js.lower()
    write(P('design-system', 'components', 'onboarding.js'), js)
    css = read(P('tools', 'src', 'components.css'))
    for name, text in (('mission rows from tools/src/onboarding.html', mission_css()), ('tools/src/popup.css', read(P('tools', 'src', 'popup.css'))),
                       ('2x coins from tools/src/boost.html', boost_css())):
        marker = '/* @include %s */\n' % name
        assert css.count(marker) == 1, marker
        css = css.replace(marker, text)
    write(P('design-system', 'components', 'onboarding.css'), css)


# ---------- prototypes ----------
def tokens_vars():
    """The token custom properties for the prototypes: light values and layout, without the type classes."""
    blocks = read(P('design-system', 'tokens.css')).split('\n}\n')
    keep = [b for b in blocks if b.lstrip().startswith((':root', '/*')) and '.%s {' not in b]
    return '\n}\n'.join(b.split('*/\n', 1)[-1] if b.startswith('/*') else b for b in keep[:2]) + '\n}\n'


def html_document(fragment):
    """A prototype's source is a fragment (title, styles, markup, script). Wrap it as a complete page: opened from disk
    without a doctype and a charset, a browser uses quirks mode and guesses the encoding (garbled text, 8 px of extra height)."""
    return ('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
            '<style>html,body{margin:0}</style>\n</head>\n<body>\n' + fragment + '\n</body>\n</html>\n')


def prototype(src, out, assets, extra=None):
    h = read(P('tools', 'src', src)).replace('{{tokens_css}}', tokens_vars()).replace('{{popup_css}}', read(P('tools', 'src', 'popup.css'))).replace('{{kit_js}}', read(P('tools', 'src', 'kit.js')))
    files = {k: P('tools', 'assets', assets, f) for k, f in assets_map(assets).items()}
    files.update(extra or {})
    write(P('prototype', out), html_document(fill(h, files)))


def assets_map(folder):
    return {
        'prototype': {'home_top': 'home-top.jpg', 'home_body': 'home-body.jpg', 'tabbar': 'tabbar.jpg', 'pattern': 'pattern.png',
                      'success_art': 'success-art.jpg', 'cash': 'cash.png', 'wallet': 'wallet.png', 'fox_briefcase': 'fox-briefcase.png',
                      'fox_think': 'fox-think.png', 'fox_thumb': 'fox-thumb.png', 'timer': 'timer.png', 'games': 'games.png',
                      'coin': 'coin.svg', 'arrow': 'arrow.svg'},
        'onboarding': {'banner': 'banner.jpg', 'below': 'below.jpg', 'tabbar': 'tabbar.jpg', 'fox': 'fox.png', 'hand': 'hand.png',
                       'pile': 'pile.png', 'coin': 'coin.svg', 'clock': 'clock.svg', 'handshake': 'handshake.png',
                       'topcoins': '../boost/topcoins.png'},
        'boost': {'banner': 'banner.jpg', 'body': 'body.jpg', 'tabbar': 'tabbar.jpg', 'logo': 'logo.png', 'topcoins': 'topcoins.png',
                  'pile': 'pile.png', 'coin': 'coin.svg', 'clock': 'clock.svg'},
        'survey': {'home_top': 'home-top.jpg', 'home_body': 'home-body.jpg', 'tabbar': 'tabbar.jpg', 'fox': 'fox.png',
                   'head': 'head.png', 'body_pattern': 'body-pattern.png', 'coin': 'coin.svg'},
        'referral': {'home_top': 'home-top.jpg', 'home_body': 'home-body.jpg', 'tabbar': 'tabbar.jpg', 'cash': 'cash.png', 'coin': 'coin.svg',
                     'fox_duo': 'fox-duo.png', 'fox_phone': 'fox-phone.png', 'fox': 'fox.png', 'head': 'head.png', 'pile': 'pile.png',
                     'topcoins': '../boost/topcoins.png'},
    }[folder]


def prototypes():
    for p in registry():
        prototype(p['source'], p['generated'], p['assets'], {k: P('tools', 'assets', v) for k, v in p.get('extraAssets', {}).items()})


# ---------- previews ----------
WEIGHT_NAME = {400: 'Regular 400', 500: 'Medium 500', 600: 'SemiBold 600', 700: 'Bold 700', 800: 'ExtraBold 800'}


def previews():
    swift = read(P('ios', 'Cashout', 'Sources', 'DesignTokens.swift'))
    p = P('design-system', 'components', 'SwiftTokens', 'preview.html'); s = read(p)
    s, n = re.subn(r"code:\"(?:[^\"\\]|\\.)*\"", lambda m: 'code:' + json.dumps(swift), s, count=1)
    assert n == 1, 'SwiftTokens preview: code block not found'
    write(p, s)

    tok = json.load(open(P('design-system', 'tokens.json'), encoding='utf-8'))
    styles = {s['name']: s for g in tok['type']['groups'] for s in g['styles']}
    p = P('design-system', 'components', 'Typography', 'preview.html'); s = read(p)
    m = re.search(r'var T = (\[.*?\]);\n', s, re.S)
    rows = json.loads(m.group(1))
    if not any(r['cls'] == 'title1' for r in rows):
        at = next(i for i, r in enumerate(rows) if r['cls'] == 'large-title') + 1
        rows.insert(at, {'cls': 'title1', 'sample': 'Congrats!', 'figma': 'Cashout/Text/Title 1', 'size': '', 'weight': '', 'track': '0',
                         'rel': '.title', 'code': 'Text("Congrats!").font(.ds(.title1))'})
    for r in rows:
        t = styles.get(r['cls'])
        if t:
            r['size'] = '%s / %s' % (t['fontSize'][:-2], t['lineHeight'][:-2])
            r['weight'] = WEIGHT_NAME.get(t['fontWeight'], str(t['fontWeight']))
            r['track'] = t.get('letterSpacing', '0').replace('px', '') if t.get('letterSpacing') else '0'
    write(p, s[:m.start(1)] + json.dumps(rows) + s[m.end(1):])


# ---------- home page ----------
def inline(page, name, text, where='website/index.html'):
    """Replace what sits between /* @gen name */ and /* @end name */ (each exactly once, in that order)."""
    start, end = '/* @gen %s */\n' % name, '/* @end %s */' % name
    assert page.count(start) == 1 and page.count(end) == 1, '%s: markers for %s must appear once each' % (where, name)
    a, b = page.index(start) + len(start), page.index(end)
    assert a <= b, '%s: markers for %s are out of order' % (where, name)
    return page[:a] + text.rstrip('\n') + '\n' + page[b:]


def figma_map_json():
    """The Dashboard tab's data: what was measured in the Figma file (figma/pages-snapshot.json) joined to what is proposed for each
    page (figma/file-map.json). A page in the snapshot with no entry in the map shows as "Needs triage", so a new page cannot go unnoticed."""
    snap = json.load(open(P('figma', 'pages-snapshot.json'), encoding='utf-8'))
    dec = json.load(open(P('figma', 'file-map.json'), encoding='utf-8'))
    statuses = {s['id'] for s in dec['statuses']}; areas = {a['id'] for a in dec['areas']}
    ids = {p['id'] for p in snap['pages']}
    for pid, d in dec['pages'].items():
        where = 'figma/file-map.json, page %s' % pid
        if pid not in ids: print('note: %s is not in figma/pages-snapshot.json (a deleted page?). It is left out.' % where)
        if d.get('status') not in statuses: sys.exit('%s: status "%s" is not one of %s.' % (where, d.get('status'), sorted(statuses)))
        if d.get('area') not in areas: sys.exit('%s: area "%s" is not one of %s.' % (where, d.get('area'), sorted(areas)))
        if d.get('sure') not in ('high', 'medium', 'low'): sys.exit('%s: "sure" must be high, medium or low.' % where)
        if d.get('into') and d['into'] not in dec['pages']: sys.exit('%s: "into" names %s, which is not in the map.' % (where, d['into']))
    pages = []
    for p in snap['pages']:
        d = dec['pages'].get(p['id'])
        if d is None:
            print('note: new page "%s" (%s) has no entry in figma/file-map.json yet. It shows as Needs triage.' % (p['name'], p['id']))
            d = {'name': p['name'], 'area': 'system', 'status': 'triage', 'sure': 'low', 'why': 'New since the last review. Decide what it is.'}
        pages.append(dict(p, to=d))
    out = {k: snap[k] for k in ('file', 'name', 'taken', 'devStatusSet', 'deletedPages')}
    out.update(about=dec.get('about', ''), statuses=dec['statuses'], areas=dec['areas'], pages=pages)
    # what changed: the snapshot log (tools/figma_changes.py) and the comment history (tools/figma_activity.py). Both are optional.
    log = P('figma', 'changes.json')
    if os.path.exists(log):
        ch = json.load(open(log, encoding='utf-8'))
        out['changes'] = {k: ch[k] for k in ('baseline', 'checked', 'entries')}   # "last" is the comparison fingerprint, not for the page
        if ch['checked'] != snap['taken']: print('note: figma/changes.json was last run on %s but the snapshot is from %s. Run python3 tools/figma_changes.py.' % (ch['checked'], snap['taken']))
    act = P('figma', 'comments-activity.json')
    if os.path.exists(act):
        out['activity'] = json.load(open(act, encoding='utf-8'))
        if out['activity']['asOf'] != snap['taken']: print('note: figma/comments-activity.json is as of %s but the snapshot is from %s.' % (out['activity']['asOf'], snap['taken']))
    return json.dumps(out, ensure_ascii=True, separators=(',', ':')).replace('</', '<\\/')


def home_page():
    page = read(P('website', 'index.html'))
    page = inline(page, 'tokens.css', read(P('design-system', 'tokens.css')))
    bundle_css = ''.join(l for l in read(P('design-system', 'components', 'bundle.css')).splitlines(True)
                         if not l.startswith('@import') and not l.startswith('body '))
    page = inline(page, 'bundle.css', bundle_css.strip())
    page = inline(page, 'onboarding.css', read(P('design-system', 'components', 'onboarding.css')))
    page = inline(page, 'bundle.js', read(P('design-system', 'components', 'bundle.js')).strip())
    page = inline(page, 'onboarding.js', read(P('design-system', 'components', 'onboarding.js')))
    tok = json.load(open(P('design-system', 'tokens.json'), encoding='utf-8'))
    page = inline(page, 'tokens.json', '  var TOKENS = ' + json.dumps(tok) + ';')
    # the Flows page: the screens and their notes, written by tools/capture_flows.js (empty until it has run)
    fl = P('website', 'flows', 'flows.json')
    page = inline(page, 'flows.json', '  var FLOWS = ' + (json.dumps(json.load(open(fl, encoding='utf-8'))) if os.path.exists(fl) else '{"flows": []}') + ';')
    # the Dashboard tab: the Figma file's pages (figma/pages-snapshot.json) and what is proposed for each (figma/file-map.json)
    page = inline(page, 'figma-map.json', '  var FIGMA_MAP = ' + figma_map_json() + ';')
    write(P('website', 'index.html'), page)


def site():
    """dist/: the home page at the root, the Flows screens under flows/, the five prototypes under prototype/ and the installable
    app's manifest, icons and service worker, as GitHub Pages serves them."""
    out = P('dist')
    shutil.rmtree(out, ignore_errors=True)
    os.makedirs(os.path.join(out, 'prototype'))
    shutil.copyfile(P('website', 'index.html'), os.path.join(out, 'index.html'))
    if os.path.isdir(P('website', 'flows')):
        shutil.copytree(P('website', 'flows'), os.path.join(out, 'flows'))
    for p in registry():
        shutil.copyfile(P('prototype', p['generated']), os.path.join(out, 'prototype', p['dist']))   # already a complete page: see html_document()
    site_install(out)
    build_app(out)


def site_install(out):
    """The website's phone version as an installable app: website/manifest.webmanifest and website/icons/ as they are, and website/sw.js with
    its two "stamped" lines filled in: the prototype pages (the worker keeps them for offline use) and a hash of every file the app is
    made of, so a deploy that changes any of them changes sw.js and the phone installs the new worker."""
    with open(P('website', 'manifest.webmanifest'), encoding='utf-8') as f:
        manifest = json.load(f)
    for icon in manifest.get('icons', []):   # a wrong path would quietly make the app not installable
        if not os.path.isfile(P('website', icon['src'])):
            sys.exit('website/manifest.webmanifest lists %s, which is not in website/. Run `node tools/make_icons.js`.' % icon['src'])
    shutil.copyfile(P('website', 'manifest.webmanifest'), os.path.join(out, 'manifest.webmanifest'))
    shutil.copytree(P('website', 'icons'), os.path.join(out, 'icons'))
    protos = ['prototype/' + n for n in sorted(os.listdir(os.path.join(out, 'prototype')))]
    files = ['index.html', 'manifest.webmanifest'] + ['icons/' + n for n in sorted(os.listdir(os.path.join(out, 'icons')))] + protos
    h = hashlib.sha256()
    for rel in files:
        with open(os.path.join(out, rel), 'rb') as f:
            h.update(rel.encode() + b'\0' + f.read() + b'\0')
    with open(P('website', 'sw.js'), encoding='utf-8') as f:
        sw = f.read()
    sw, n1 = re.subn(r'^var VERSION = .*$', lambda m: 'var VERSION = %s;                    // stamped' % json.dumps(h.hexdigest()[:12]), sw, flags=re.M)
    sw, n2 = re.subn(r'^var PROTOTYPES = .*$', lambda m: 'var PROTOTYPES = %s;   // stamped: the prototype pages, as paths from this file' % json.dumps(protos), sw, flags=re.M)
    if (n1, n2) != (1, 1):
        sys.exit('website/sw.js has lost its `var VERSION = ...` or `var PROTOTYPES = ...` line: tools/build.py fills them in.')
    with open(os.path.join(out, 'sw.js'), 'w', encoding='utf-8', newline='\n') as f:
        f.write(sw)


def build_info():
    """Which commit this build is made from, for the app to show (a + means there are changes that are not committed)."""
    def git(*a):
        r = subprocess.run(['git'] + list(a), cwd=ROOT, capture_output=True, text=True)
        return r.stdout.strip() if r.returncode == 0 else ''
    sha = git('rev-parse', '--short', 'HEAD')
    if not sha:
        return {'id': 'dev', 'date': ''}
    day = git('log', '-1', '--format=%cs', 'HEAD')
    try:
        d = datetime.date.fromisoformat(day); day = '%d %s' % (d.day, d.strftime('%b %Y'))
    except ValueError:
        day = ''
    return {'id': sha + ('+' if git('status', '--porcelain') else ''), 'date': day}


def build_app(out):
    """The app (app/) as dist/app/: its own page, manifest, worker and icons, the design tokens (tokens.css), the prototype list as a module
    (src/registry.js, from tools/prototypes.json) and the prototype pages as p/<id>.html. They are copies on purpose: the app's worker only
    keeps files under the app's own folder offline. The manifest gets a home-screen shortcut per prototype, and sw.js its three "stamped"
    lines: the app's files, the prototype pages, and a hash of all of them, so a deploy that changes any file changes the worker."""
    dst = os.path.join(out, 'app')
    shutil.copytree(P('app'), dst, ignore=shutil.ignore_patterns('*.md'))
    shutil.copyfile(P('design-system', 'tokens.css'), os.path.join(dst, 'tokens.css'))
    protos = registry()
    os.makedirs(os.path.join(dst, 'p'))
    for p in protos:
        shutil.copyfile(P('prototype', p['generated']), os.path.join(dst, 'p', p['id'] + '.html'))
    items = [{k: p[k] for k in ('id', 'name', 'description', 'bg') if k in p} for p in protos]
    write(os.path.join(dst, 'src', 'registry.js'), '/* generated by tools/build.py from tools/prototypes.json */\nexport const prototypes = %s;\nexport const build = %s;\n'
          % (json.dumps(items, indent=1, ensure_ascii=False), json.dumps(build_info())))
    with open(P('app', 'manifest.webmanifest'), encoding='utf-8') as f:
        m = json.load(f)
    for icon in m.get('icons', []):   # a wrong path would quietly make the app not installable
        if not os.path.isfile(P('app', icon['src'])):
            sys.exit('app/manifest.webmanifest lists %s, which is not in app/. Run `node tools/make_icons.js`.' % icon['src'])
    m['shortcuts'] = [{'name': p['name'], 'short_name': p['name'], 'description': p['description'], 'url': './#/prototypes/%s/manual' % p['id'],
                       'icons': [{'src': 'icons/icon-192.png', 'sizes': '192x192', 'type': 'image/png'}]} for p in protos]
    write(os.path.join(dst, 'manifest.webmanifest'), json.dumps(m, indent=2, ensure_ascii=False) + '\n')
    files = sorted(os.path.relpath(os.path.join(d, f), dst).replace(os.sep, '/') for d, _, fs in os.walk(dst) for f in fs)
    files = [f for f in files if f != 'sw.js']
    shell = ['./'] + [f for f in files if f != 'index.html' and not f.startswith('p/')]
    pages = [f for f in files if f.startswith('p/')]
    h = hashlib.sha256()
    for rel in files:
        with open(os.path.join(dst, rel), 'rb') as f:
            h.update(rel.encode() + b'\0' + f.read() + b'\0')
    sw = read(P('app', 'sw.js'))
    for name, value, tail in (('VERSION', h.hexdigest()[:12], ''), ('SHELL', shell, ': the app\'s own files, as paths from this file'), ('PROTOTYPES', pages, ': the prototype pages, as paths from this file')):
        sw, n = re.subn(r'^var %s = .*$' % name, lambda mo: 'var %s = %s;  // stamped%s' % (name, json.dumps(value), tail), sw, flags=re.M)
        if n != 1:
            sys.exit('app/sw.js has lost its `var %s = ...` line: tools/build.py fills it in.' % name)
    write(os.path.join(dst, 'sw.js'), sw)


def build_all(with_site=False):
    tokens_css(); design_tokens_swift(); images, stale = ios_assets(); bundle_js(); components(); prototypes(); previews(); home_page(); check_website_sections()
    check_swift_images(images, stale)   # last, so a wrong name fails the build only once every generated file is up to date
    if with_site: site()


if __name__ == '__main__':
    args = sys.argv[1:]
    build_all('--site' in args)
    if '--check' in args:
        r = subprocess.run(['git', 'status', '--porcelain', '--'] + GENERATED + ['prototype/' + p['generated'] for p in registry()], cwd=ROOT, capture_output=True, text=True)
        if r.returncode:   # git could not say (no .git, "dubious ownership", ...): an empty answer would read as "up to date"
            sys.exit('--check needs a git checkout:\n' + r.stderr)
        if r.stdout.strip():
            sys.exit('Generated files are out of date. Run `python3 tools/build.py` and commit the result:\n' + r.stdout)
    print('built: tokens.css, components, 5 prototypes, previews, website/index.html' + (', dist/' if '--site' in args else ''))

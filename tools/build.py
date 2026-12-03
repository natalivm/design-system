"""Build everything generated in this repo from its sources.

  python3 tools/build.py           tokens.css, components, prototypes, previews and the home page
  python3 tools/build.py --site    the same, then the published site in dist/ (what GitHub Pages serves)
  python3 tools/build.py --check   rebuild, then fail if a committed file changed (CI runs this)

Sources                                   Generated
design-system/tokens.json            ->   design-system/tokens.css
tools/src/bundle.src.js + icons,
design-system/cashout-flow.json      ->   design-system/components/bundle.js (the cash-out components say the flow's words)
tools/src/onboarding-components.src.js,
tools/src/components.css             ->   design-system/components/onboarding.{js,css}
tools/src/boost.html                 ->   prototype/boost-prototype.html
tools/src/survey.html                ->   prototype/survey-prototype.html
tools/src/referral.html              ->   prototype/referral-prototype.html
tools/src/popup.css, tools/src/kit.js       are shared by the prototypes (popup.css also by components.css)
tools/src/missions.css, glow.js      ->   the mission rows and the glow in design-system/components/onboarding.{js,css}
                                          (the onboarding and the cash out are no longer prototypes: they are flows, see design-system/*-flow.json)
tools/src/DesignTokens.swift,
design-system/tokens.json            ->   ios/Cashout/Sources/DesignTokens.swift, and from it the SwiftTokens preview
design-system/tokens.json            ->   the Typography preview
design-system/onboarding-flow.json   ->   app/src/core/onboarding-flow.js, ios/Cashout/Sources/OnboardingFlow.swift,
design-system/cashout-flow.json      ->   app/src/core/cashout-flow.js, ios/Cashout/Sources/CashoutFlow.swift,
                                          and both flows on the States page in website/index.html (with website/states/ for the Figma frames)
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
             'design-system/components/Typography/preview.html', 'app/src/core/onboarding-flow.js', 'ios/Cashout/Sources/OnboardingFlow.swift',
             'app/src/core/cashout-flow.js', 'ios/Cashout/Sources/CashoutFlow.swift', 'website/index.html']   # and prototype/<generated> for each prototype in tools/prototypes.json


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
    flow = json.load(open(P('design-system', 'cashout-flow.json'), encoding='utf-8'))
    words = {k: flow[k] for k in ('sheets', 'cashing', 'historyPill', 'info', 'limit', 'history')}   # what the components say
    js = read(P('tools', 'src', 'bundle.src.js'))
    assert js.count('/*@flow*/{}') == 1, 'tools/src/bundle.src.js: the /*@flow*/{} marker must appear once'
    js = js.replace('/*@flow*/{}', json.dumps(words, ensure_ascii=False, separators=(',', ':')))
    js = fill(js, {'HISTORY': os.path.join(icons, 'history.svg'), 'STAR': os.path.join(icons, 'coin.svg'),
                   'TIP': os.path.join(icons, 'tip-bulb.png')}, '__%s__')
    assert '</script' not in js.lower()
    write(P('design-system', 'components', 'bundle.js'), js)


def mission_css():
    """The mission rows' CSS (tools/src/missions.css): the design-system components take it, and the app's onboarding.css has its own copy."""
    return read(P('tools', 'src', 'missions.css'))


def boost_css():
    b = read(P('tools', 'src', 'boost.html'))
    return b[b.index('/* ---------- EventBanner'):b.index('/* rewarded video and game stand-in */')].replace('{{popup_css}}\n', '')


def glow_js():
    """The God rays and light motes (tools/src/glow.js), as the components draw them; app/src/ui/glow.js is the app's copy."""
    return read(P('tools', 'src', 'glow.js'))


def components():
    ob, bo = P('tools', 'assets', 'onboarding'), P('tools', 'assets', 'boost')
    js = read(P('tools', 'src', 'onboarding-components.src.js'))
    js = js.replace('__GLOW__', '  /* God rays and light motes: shared with the app (tools/src/glow.js). */' + glow_js())
    js = fill(js, {'COIN': os.path.join(ob, 'coin.svg'), 'FOX': os.path.join(ob, 'fox.png'), 'HAND': os.path.join(ob, 'hand.png'),
                   'PILE': os.path.join(ob, 'pile.png'), 'CLOCK': os.path.join(ob, 'clock.svg'),
                   'LOGO': os.path.join(bo, 'logo.png'), 'TOPCOINS': os.path.join(bo, 'topcoins.png')}, '__%s__')
    assert '</script' not in js.lower()
    write(P('design-system', 'components', 'onboarding.js'), js)
    css = read(P('tools', 'src', 'components.css'))
    for name, text in (('mission rows from tools/src/missions.css', mission_css()), ('tools/src/popup.css', read(P('tools', 'src', 'popup.css'))),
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
    # the States page: each flow's states (design-system/<name>-flow.json) with their Figma images (website/states/)
    page = inline(page, 'states.json', '  var STATES = ' + states_json() + ';')
    write(P('website', 'index.html'), page)


def site():
    """dist/: the home page at the root, the Flows screens under flows/, the States page's Figma frames under states/, the four prototypes under prototype/ (and a page that sends a retired one's old link to its flow) and the installable
    app's manifest, icons and service worker, as GitHub Pages serves them."""
    out = P('dist')
    shutil.rmtree(out, ignore_errors=True)
    os.makedirs(os.path.join(out, 'prototype'))
    shutil.copyfile(P('website', 'index.html'), os.path.join(out, 'index.html'))
    for folder in ('flows', 'states'):   # the Flows screens and the States page's Figma frames
        if os.path.isdir(P('website', folder)):
            shutil.copytree(P('website', folder), os.path.join(out, folder))
    for p in registry():
        shutil.copyfile(P('prototype', p['generated']), os.path.join(out, 'prototype', p['dist']))   # already a complete page: see html_document()
    site_install(out)
    retired(out)
    build_app(out)


# prototypes that became flows: their old page in dist/prototype/, and where it goes now (the flow on the States page). The cash out was the
# site's first prototype, so its page was prototype/index.html.
RETIRED = {'onboarding.html': '../index.html?flow=onboarding#states', 'index.html': '../index.html?flow=cashout#states'}


def retired(out):
    """dist/prototype/<page> for each prototype that became a flow (RETIRED). Slack messages, Figma links and home-screen shortcuts still
    point at the old page, so it is a page that sends them on to the flow on the States page. Written after site_install, so the service
    worker does not keep it for offline use."""
    for name, target in RETIRED.items():
        with open(os.path.join(out, 'prototype', name), 'w', encoding='utf-8', newline='\n') as f:
            f.write('<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><title>Moved</title>\n'
                    '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
                    '<meta http-equiv="refresh" content="0; url=%(t)s"><script>location.replace("%(t)s");</script></head>\n'
                    '<body><p>This prototype is now the <a href="%(t)s">States page</a>.</p></body></html>\n' % {'t': target})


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


def app_components_css():
    """The design system's component styles for the app: the co-* rules of design-system/components/bundle.css (Button to CashoutSheet, and
    the motion), the same ones the Figma components are drawn from, without the page's own rules (body, the showcase, the code boxes)."""
    css = read(P('design-system', 'components', 'bundle.css'))
    a, b, m = css.index('/* Button */'), css.index('/* ---------- Showcase helpers'), css.index('/* ---------- Motion ---------- */')
    return ('/* generated by tools/build.py from design-system/components/bundle.css: the design system\'s components, for the cash-out sheet. */\n'
            + css[a:b] + css[m:])


def build_app(out):
    """The app (app/) as dist/app/: its own page, manifest, worker and icons, the design tokens (tokens.css), the prototype list as a module
    (src/registry.js, from tools/prototypes.json) and the prototype pages as p/<id>.html. They are copies on purpose: the app's worker only
    keeps files under the app's own folder offline. The manifest gets a home-screen shortcut per prototype, and sw.js its three "stamped"
    lines: the app's files, the prototype pages, and a hash of all of them, so a deploy that changes any file changes the worker."""
    dst = os.path.join(out, 'app')
    shutil.copytree(P('app'), dst, ignore=shutil.ignore_patterns('*.md'))
    shutil.copyfile(P('design-system', 'tokens.css'), os.path.join(dst, 'tokens.css'))
    write(os.path.join(dst, 'components.css'), app_components_css())   # the cash-out sheet is drawn with the design system's components
    os.makedirs(os.path.join(dst, 'assets', 'cashout'))
    # the History pill's icon (as bundle.js has it) and the info row's bulb (Figma's Icon/Tip, 18 x 28.2 pt, exported at 4x)
    for src, name in (('history.svg', 'history.svg'), ('tip-bulb.png', 'tip.png')):
        shutil.copyfile(P('tools', 'assets', 'icons', src), os.path.join(dst, 'assets', 'cashout', name))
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

# ---------- the flows: design-system/<name>-flow.json ----------
FLOW_FILES = ['onboarding', 'cashout']   # design-system/<name>-flow.json: the flows the website's States page shows
FLOW_KINDS = {'onboarding': ('screen', 'coach', 'popup', 'motion', 'card', 'home', 'push'),
              'cashout': ('home', 'sheet', 'history')}
FLOW_STATUSES = ('claim', 'go', 'progress', 'claimed')
FLOW_VARS = {'onboarding': ('time', 'bonus', 'minutes'),   # {time} is the app's (a live countdown); the build fills the other two
             'cashout': ('amount', 'convert', 'wait')}     # all three are the app's: the balance, the Home's Convert in time, the clock


def flow_load(name='onboarding'):
    """design-system/<name>-flow.json, checked, with what the build can work out filled in. What every flow is checked for is here: its
    states (unique ids, a kind, a Figma node, the exported image of that frame, where they go, the native file and symbol they name) and
    its phases (every state once). What only one flow has is checked by its own function below. Everything the web app and the native app
    have to agree on is in the file; the layout is not."""
    W = 'design-system/%s-flow.json' % name
    f = json.load(open(P(W), encoding='utf-8'))
    def bad(msg): sys.exit('%s: %s' % (W, msg))
    if f['id'] != name: bad('id is "%s", the file name says "%s"' % (f['id'], name))
    kinds = FLOW_KINDS[name]

    ids = [x['id'] for x in f['states']]
    if len(set(ids)) != len(ids): bad('state ids are not unique: %s' % sorted({i for i in ids if ids.count(i) > 1}))
    byid = {x['id']: x for x in f['states']}
    for x in f['states']:
        where = 'state %s' % x['id']
        if x['kind'] not in kinds: bad('%s: kind "%s" is not one of %s' % (where, x['kind'], ', '.join(kinds)))
        if not re.fullmatch(r'\d+:\d+', x['figma']): bad('%s: figma "%s" is not a node id like 31599:1667' % (where, x['figma']))
        for nx in x['next']:
            if nx['to'] not in byid: bad('%s: goes to "%s", which is not a state' % (where, nx['to']))
        if not os.path.isfile(P('website', 'states', f['id'], x['id'] + '.webp')):
            bad('%s: no image website/states/%s/%s.webp (the Figma frame %s, exported)' % (where, f['id'], x['id'], x['figma']))
        x['nativePath'] = None
        if x['native']:   # "File.swift · Type.case": the file has to exist and still say the name
            fname, _, sym = x['native'].partition(' · ')
            found = [os.path.relpath(os.path.join(d, fn), ROOT).replace(os.sep, '/') for d, _, fs in os.walk(P('ios', 'Cashout', 'Sources')) for fn in fs if fn == fname]
            if len(found) != 1: bad('%s: native "%s" is in %d places under ios/Cashout/Sources, it should be in one' % (where, fname, len(found)))
            if sym and not re.search(r'\b%s\b' % re.escape(sym.split('.')[-1]), read(P(found[0]))): bad('%s: %s has no "%s" any more' % (where, found[0], sym))
            x['nativePath'] = found[0]
    placed = [i for ph in f['phases'] for i in ph['states']]
    if sorted(placed) != sorted(ids): bad('phases must list every state once: missing %s, extra %s' % (sorted(set(ids) - set(placed)), sorted(set(placed) - set(ids)) + sorted({i for i in placed if placed.count(i) > 1})))

    f = {'onboarding': _onboarding_checks, 'cashout': _cashout_checks}[name](f, bad, byid)
    def fill(v, path):   # what is left in {braces} has to be one the apps fill in
        if isinstance(v, str):
            for var in re.findall(r'\{(\w+)\}', v):
                if var not in FLOW_VARS[name]: bad('%s: {%s} is not one of %s' % (path, var, ', '.join('{%s}' % k for k in FLOW_VARS[name])))
            return v
        if isinstance(v, list): return [fill(x, path) for x in v]
        if isinstance(v, dict): return {k: x if k == 'about' else fill(x, '%s.%s' % (path, k)) for k, x in v.items()}   # 'about' explains the {braces}
        return v
    return fill(f, 'flow')


def _onboarding_checks(f, bad, byid):
    """The onboarding's own: the missions in each scenario and card state, the hints and popups the states name, and the amounts the two
    reward popups pay, with {bonus} and {minutes} filled in."""
    n = len(f['missions'])
    for k, sc in f['scenarios'].items():
        if len(sc['missions']) != n: bad('scenario "%s" has %d mission states, there are %d missions' % (k, len(sc['missions']), n))
        for st in sc['missions']:
            if st not in FLOW_STATUSES: bad('scenario "%s": "%s" is not one of %s' % (k, st, ', '.join(FLOW_STATUSES)))
        go = sc['start']   # the state machine (app/src/core/onboarding.js) knows these four ways to begin
        if not (go.get('step') in ('terms', 'second') or go.get('popup') == 'congrats' or go.get('push')):
            bad('scenario "%s": start must be a step "terms" or "second", a popup "congrats", or a push' % k)
        if go.get('step') != 'terms' and not go.get('delay'): bad('scenario "%s": start needs a delay in ms' % k)
    for i, m in enumerate(f['missions']):
        if m['total'] < 0 or m['coins'] <= 0: bad('mission %d: coins must be above 0 and total 0 or more' % i)
    for k, h in f['hints'].items():
        if not h['say'] or not h['target'] or not h['hand']: bad('hint "%s" needs say, target and hand' % k)
    for x in f['states']:
        where = 'state %s' % x['id']
        if x.get('hint') and x['hint'] not in f['hints']: bad('%s: hint "%s" does not exist' % (where, x['hint']))
        if x.get('popup') and x['popup'] not in f['popups']: bad('%s: popup "%s" does not exist' % (where, x['popup']))
        if x.get('card') and byid.get(x['card'], {}).get('kind') != 'card': bad('%s: card "%s" is not a card state' % (where, x['card']))
        if x['kind'] == 'card' and (len(x['missions']) != n or any(st not in FLOW_STATUSES for st in x['missions'])):
            bad('%s: needs %d mission states from %s' % (where, n, ', '.join(FLOW_STATUSES)))
        extra = x.get('show', {})
        if set(extra) - {'bonus', 'collapsed', 'push', 'play'}: bad('%s: show has %s; the app knows bonus, collapsed, push and play' % (where, sorted(set(extra) - {'bonus', 'collapsed', 'push', 'play'})))
        if extra.get('play') not in (None, 'rewardOk'): bad('%s: show.play "%s" is not one the app can play (rewardOk)' % (where, extra['play']))
        if x['web'] and x['kind'] != 'card' and x.get('card') not in byid:
            bad('%s: it is in the web app, so it needs a "card": the card state (M1 to M8) the missions card shows while it is up' % where)

    f['popups']['reward']['amount']['value'] = f['missions'][0]['coins']
    f['popups']['congrats']['amount']['value'] = f['bonus']['coins']
    fills = {'bonus': '{:,}'.format(f['bonus']['coins']), 'minutes': str(f['boost']['minutes'])}
    def fill(v):
        if isinstance(v, str):
            for k, x in fills.items(): v = v.replace('{%s}' % k, x)
            return v
        if isinstance(v, list): return [fill(x) for x in v]
        if isinstance(v, dict): return {k: x if k == 'about' else fill(x) for k, x in v.items()}
        return v
    return fill(f)


CASHOUT_SHEETS = ('earned', 'empty', 'pending', 'success')
CASHOUT_VIEWS = ('home', 'sheet', 'history', 'success')


def cashout_key(at, sc):
    """Which state a moment of the cash-out flow is, as a short key. The web app (app/src/core/cashout.js, key()) works it out the same
    way from where the player is, so it can say which state that is; here every state has to have a key of its own."""
    v = at['view']
    if v == 'home': return 'home:' + ('money' if sc['balance'] > 0 else 'zero')
    if v == 'success': return 'success'
    if v == 'history': return 'history:' + ('paid' if sc['paid'] else 'none')
    if at.get('cashing'): return 'sheet:cashing'
    mode = ('limit' if sc['limit'] else 'earned') if sc['balance'] > 0 else 'pending' if sc['wait'] > 0 else 'empty'
    return 'sheet:' + mode


def _cashout_checks(f, bad, byid):
    """The cash-out's own: its scenarios, the four sheets, the history rows, and where each state is (a scenario and a view), which has
    to say which state it is without doubt, since the app goes the other way, from where the player is to the state."""
    for k, sc in f['scenarios'].items():
        where = 'scenario "%s"' % k
        if not sc.get('name'): bad('%s needs a name' % where)
        if sc['balance'] < 0 or sc['wait'] < 0: bad('%s: balance and wait are 0 or more' % where)
        if not isinstance(sc['limit'], bool): bad('%s: limit is true or false' % where)
        if sc['limit'] and not sc['balance']: bad('%s: at the cap with nothing to cash out' % where)
        if sc['paid'] is not None and sc['paid'] <= 0: bad('%s: paid is null or the amount of the payout just made' % where)
        if sc['wait'] > f['timers']['wait']: bad('%s: wait is longer than timers.wait (%d s)' % (where, f['timers']['wait']))
    if tuple(f['sheets']) != CASHOUT_SHEETS: bad('sheets must be %s, in that order' % ', '.join(CASHOUT_SHEETS))
    for k, sh in f['sheets'].items():
        for field in ('eyebrow', 'amount', 'primary', 'secondary'):
            if not sh.get(field): bad('sheets.%s needs %s' % (k, field))
        if sh['amount'] not in ('{amount}', '{wait}'): bad('sheets.%s: amount is {amount} or {wait}' % k)
    for i, e in enumerate(f['history']['entries']):
        if e['status'] not in f['history']['status']: bad('history entry %d: status "%s" is not one of %s' % (i, e['status'], ', '.join(f['history']['status'])))
        if e['amount'] <= 0: bad('history entry %d: amount must be above 0' % i)
    if 'pending' not in f['history']['status']: bad('history.status needs "pending": the payout just made is pending')
    keys = {}
    for x in f['states']:
        where = 'state %s' % x['id']
        at = x['at']
        if at.get('scenario') not in f['scenarios']: bad('%s: at.scenario "%s" is not a scenario' % (where, at.get('scenario')))
        if at.get('view') not in CASHOUT_VIEWS: bad('%s: at.view is one of %s' % (where, ', '.join(CASHOUT_VIEWS)))
        want = {'home': 'home', 'sheet': 'sheet', 'success': 'sheet', 'history': 'history'}[at['view']]
        if x['kind'] != want: bad('%s: a %s view is kind "%s"' % (where, at['view'], want))
        sc = f['scenarios'][at['scenario']]
        if at.get('cashing') and (at['view'] != 'sheet' or not sc['balance']): bad('%s: cashing out is on the sheet, with money to cash out' % where)
        if at['view'] == 'success' and not sc['paid']: bad('%s: the success sheet needs a scenario with a payout (paid)' % where)
        k = cashout_key(at, sc)
        if k in keys: bad('%s and %s are the same moment (%s): the app could not tell which one it is in' % (keys[k], x['id'], k))
        keys[k] = x['id']; x['key'] = k
    return f


def _plain(v):
    """A flow string for the native app: no emphasis marks, and a list of lines joined by \\n."""
    return re.sub(r'\*{1,2}([^*]+)\*{1,2}', r'\1', '\n'.join(v) if isinstance(v, list) else v)


def _swift_str(v):
    """A Swift string literal; a {name} the app fills in becomes an interpolation of a parameter of that name."""
    assert not re.search(r'[\x00-\x09\x0b-\x1f\\]', v), 'a flow file has a control character or backslash in %r' % v
    return re.sub(r'\{(\w+)\}', r'\\(\1)', json.dumps(v, ensure_ascii=False))


def _swift_text(name, v, doc=None):
    v = _plain(v)
    head = '/// %s\n' % doc if doc else ''
    params = re.findall(r'\{(\w+)\}', v)
    if params:
        return '%sstatic func %s(%s) -> String { %s }' % (head, name, ', '.join('%s: String' % p for p in dict.fromkeys(params)), _swift_str(v))
    return '%sstatic let %s = %s' % (head, name, _swift_str(v))


def onboarding_flow():
    f = flow_load('onboarding')
    note = 'generated by tools/build.py from design-system/onboarding-flow.json: do not edit it, change the flow file and run `python3 tools/build.py`.'

    write(P('app', 'src', 'core', 'onboarding-flow.js'),
          '/* The onboarding flow: its copy, amounts, missions, hints, popups, scenarios and states, shared with the native app.\n   %s */\nexport const FLOW = %s;\n'
          % (note, json.dumps(f, indent=1, ensure_ascii=False)))

    I = '    '
    out = ['// ' + note, '', 'import Foundation', '',
           '/// The onboarding\'s words and numbers, the same ones the web app reads (app/src/core/onboarding-flow.js).', 'enum OnboardingFlow {']
    out += [I + 'struct Mission { let title: String; let reward: String; let coins: Int; let total: Int }',
            I + 'static let missions: [Mission] = [']
    for m in f['missions']:
        out.append(I * 2 + 'Mission(title: %s, reward: "%s", coins: %d, total: %d),' % (_swift_str(_plain(m['title'])), '{:,}'.format(m['coins']), m['coins'], m['total']))
    out += [I + ']', I + 'static let bonusCoins = %d' % f['bonus']['coins'], I + 'static let boostMinutes = %d' % f['boost']['minutes'], '']

    c = f['card']
    out += [I + 'enum Card {'] + [I * 2 + x for x in (
        _swift_text('chip', c['chip']), _swift_text('titleStart', ' '.join(c['title'])), _swift_text('titleProgress', ' '.join(c['titleProgress'])),
        _swift_text('complete', c['complete']), _swift_text('boost', c['boost']))] + [I + '}', '']

    t = f['screens']['terms']
    out += [I + 'enum Terms {']
    out += [I * 2 + _swift_text('title', t['title']), I * 2 + _swift_text('body', t['body']),
            I * 2 + 'static let links = [%s]' % ', '.join(_swift_str(x) for x in t['links']), I * 2 + _swift_text('primary', t['primary']), I + '}', '']

    r = f['screens']['trust']
    out += [I + 'enum Trust {',
            I * 2 + 'struct Rating { let source: String; let score: String; let note: String }',
            I * 2 + 'struct Review { let meta: String; let body: String }',
            I * 2 + _swift_text('title', r['title']),
            I * 2 + 'static let ratings = [']
    out += [I * 3 + 'Rating(source: %s, score: %s, note: %s),' % (_swift_str(x['source']), _swift_str(x['score']), _swift_str(x['note'])) for x in r['ratings']]
    out += [I * 2 + ']', I * 2 + _swift_text('reviewsTitle', r['reviewsTitle']), I * 2 + 'static let reviews = [']
    out += [I * 3 + 'Review(meta: %s, body: %s),' % (_swift_str(x['meta']), _swift_str(x['body'])) for x in r['reviews']]
    out += [I * 2 + ']', I * 2 + _swift_text('cashOutsTitle', r['cashOuts']['title']),
            I * 2 + 'static let cashOuts = [%s]' % ', '.join(_swift_str(x) for x in r['cashOuts']['items']),
            I * 2 + _swift_text('cashOutsMore', r['cashOuts']['more']), I * 2 + _swift_text('primary', r['primary']), I * 2 + _swift_text('skip', r['skip']), I + '}', '']

    out += [I + 'struct Popup { let label: String; let title: String; let subtitle: String?; let amount: String?; let text: String?; let action: String; let showsAd: Bool; let dismiss: String? }',
            I + 'enum Popups {']
    opt = lambda v: 'nil' if v is None else _swift_str(v)
    for k, p in f['popups'].items():
        a = p['amount']
        amount = None if a is None else a.get('prefix', '') + '{:,}'.format(a['value'])
        out.append(I * 2 + 'static let %s = Popup(label: %s, title: %s, subtitle: %s, amount: %s, text: %s, action: %s, showsAd: %s, dismiss: %s)'
                   % (k, _swift_str(p['label']), _swift_str(p['title']), opt(p['subtitle']), opt(amount), opt(p['text']), _swift_str(p['action']),
                      'true' if p['ad'] else 'false', opt(p['dismiss'])))
    out += [I + '}', '']

    out += [I + '/// The coach marks\' lines; \\n is where the line breaks.', I + 'enum Hints {']
    out += [I * 2 + _swift_text(k, h['say']) for k, h in f['hints'].items()]
    out += [I + '}', '']

    out += [I + 'enum Toasts {'] + [I * 2 + _swift_text(k, v) for k, v in f['toasts'].items()] + [I + '}', '']
    pu = f['push']
    out += [I + 'enum Push {', I * 2 + _swift_text('app', pu['app']), I * 2 + _swift_text('when', pu['when']), I * 2 + _swift_text('text', pu['text']), I + '}', '']
    v = f['video']
    out += [I + 'enum Video {', I * 2 + _swift_text('title', v['title']), I * 2 + _swift_text('note', v['note']), I + '}', '}', '']
    write(P('ios', 'Cashout', 'Sources', 'OnboardingFlow.swift'), '\n'.join(out))


def cashout_flow():
    f = flow_load('cashout')
    note = 'generated by tools/build.py from design-system/cashout-flow.json: do not edit it, change the flow file and run `python3 tools/build.py`.'

    write(P('app', 'src', 'core', 'cashout-flow.js'),
          '/* The cash-out flow: its copy, amounts, history, timers, scenarios and states, shared with the native app.\n   %s */\nexport const FLOW = %s;\n'
          % (note, json.dumps(f, indent=1, ensure_ascii=False)))

    I = '    '
    opt = lambda v: 'nil' if v is None else _swift_str(_plain(v))
    num = lambda v: repr(float(v))
    txt = lambda ind, name, v, doc: [ind + '/// ' + doc, ind + _swift_text(name, v)]   # a line with its comment, both indented
    out = ['// ' + note, '', 'import Foundation', '',
           '/// The cash-out\'s words and numbers, the same ones the web app reads (app/src/core/cashout-flow.js). The Figma page',
           '/// "%s" draws every state; this is what the screens say in them.' % f['figma']['page'], 'enum CashoutFlow {']
    out += [I + '/// What one sheet says. The amount is money, or the clock (3:14:03) when showsClock.',
            I + 'struct Sheet { let eyebrow: String; let sub: String?; let primary: String; let secondary: String; let showsHistory: Bool; let showsInfo: Bool; let showsClock: Bool }',
            I + 'enum Sheets {']
    for k, sh in f['sheets'].items():
        out.append(I * 2 + 'static let %s = Sheet(eyebrow: %s, sub: %s, primary: %s, secondary: %s, showsHistory: %s, showsInfo: %s, showsClock: %s)'
                   % (k, _swift_str(sh['eyebrow']), opt(sh['sub']), _swift_str(sh['primary']), _swift_str(sh['secondary']),
                      'true' if sh['history'] else 'false', 'true' if sh['info'] else 'false', 'true' if sh['amount'] == '{wait}' else 'false'))
    out += [I + '}'] + txt(I, 'cashing', f['cashing'], 'The Cash out button while the payout is on its way.') + [I + _swift_text('historyPill', f['historyPill'])]
    out += txt(I, 'info', f['info'], 'The info row; convert is the Home\'s Convert in time as a phrase, "3h 45m".') + txt(I, 'limit', f['limit'], 'The red message at the cap.') + ['']
    h = f['history']
    out += [I + 'enum History {',
            I * 2 + 'struct Entry { let date: String; let status: String; let amount: Double }',
            I * 2 + _swift_text('title', h['title']), I * 2 + _swift_text('back', h['back'])] + txt(I * 2, 'today', h['today'], 'The date of the payout just made.') + [
            I * 2 + '/// "paid" -> "Paid"',
            I * 2 + 'static func label(_ status: String) -> String {',
            I * 3 + 'switch status {']
    out += [I * 3 + 'case %s: %s' % (_swift_str(k), _swift_str(v)) for k, v in h['status'].items()]
    out += [I * 3 + 'default: status', I * 3 + '}', I * 2 + '}',
            I * 2 + 'static let entries: [Entry] = [']
    out += [I * 3 + 'Entry(date: %s, status: %s, amount: %s),' % (_swift_str(e['date']), _swift_str(e['status']), num(e['amount'])) for e in h['entries']]
    out += [I * 2 + ']', I + '}', '']
    out += [I + '/// After a payout, the stars take this long to convert again (seconds).', I + 'static let waitSeconds = %d' % f['timers']['wait'],
            I + '/// How long the payout takes to be confirmed (seconds).', I + 'static let payoutSeconds = %s' % repr(f['timers']['payoutMs'] / 1000), '']
    out += [I + 'enum Toasts {'] + [I * 2 + _swift_text(k, v) for k, v in f['toasts'].items()] + [I + '}', '']
    out += [I + '/// Where a player can start: the balance, at the cap or not, the clock left, and the payout just made.',
            I + 'struct Scenario { let name: String; let balance: Double; let atCap: Bool; let wait: Int; let paid: Double? }',
            I + 'enum Scenarios {']
    for k, sc in f['scenarios'].items():
        out.append(I * 2 + 'static let %s = Scenario(name: %s, balance: %s, atCap: %s, wait: %d, paid: %s)'
                   % (k, _swift_str(sc['name']), num(sc['balance']), 'true' if sc['limit'] else 'false', sc['wait'], 'nil' if sc['paid'] is None else num(sc['paid'])))
    out += [I + '}', '',
            I + '/// 2.81 -> "$2.81"',
            I + 'static func money(_ amount: Double) -> String { amount.formatted(.currency(code: %s)) }' % _swift_str(f['currency']),
            I + '/// 11643 -> "3:14:03", the clock on the converting sheet',
            I + 'static func clock(_ seconds: Int) -> String {',
            I * 2 + 'let s = max(0, seconds)',
            I * 2 + 'return s >= 3600 ? String(format: "%d:%02d:%02d", s / 3600, s % 3600 / 60, s % 60) : String(format: "%d:%02d", s / 60, s % 60)',
            I + '}',
            '}', '']
    write(P('ios', 'Cashout', 'Sources', 'CashoutFlow.swift'), '\n'.join(out))


def states_json():
    """The States page's data: every flow in FLOW_FILES, checked by flow_load (its states, native files and Figma images)."""
    flows = [flow_load(n) for n in FLOW_FILES]
    return json.dumps({'flows': flows}, ensure_ascii=True, separators=(',', ':')).replace('</', '<\\/')


def build_all(with_site=False):
    tokens_css(); design_tokens_swift(); onboarding_flow(); cashout_flow(); images, stale = ios_assets(); bundle_js(); components(); prototypes(); previews(); home_page(); check_website_sections()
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
    print('built: tokens.css, components, %d prototypes, previews, website/index.html' % len(registry()) + (', dist/' if '--site' in args else ''))

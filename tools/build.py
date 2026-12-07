"""Build everything generated in this repo from its sources.

  python3 tools/build.py           tokens.css, components, the flows, the web-app page, previews and the home page
  python3 tools/build.py --site    the same, then the published site in dist/ (what GitHub Pages serves)
  python3 tools/build.py --check   rebuild, then fail if a committed file changed (CI runs this)

Sources                                   Generated
design-system/tokens.json            ->   design-system/tokens.css
tools/src/bundle.src.js + icons     ->   design-system/components/bundle.js (the website's components; the cash-out ones are a record,
                                          detached from the flow: the cash out is kept in Figma and app/cashout.css)
tools/src/onboarding-components.src.js,
tools/src/components.css             ->   design-system/components/onboarding.{js,css}
tools/src/webapp.html, tools/src/kit.js,
design-system/*-flow.json            ->   prototype/webapp-prototype.html: the real web app (app/) in a phone, with a flow's scenarios
                                          beside it (the Onboarding, Cash out and Referral entries of the website's Flows tab)
tools/src/popup.css                  ->   the Popup in design-system/components/onboarding.css (the app's popups are its own)
tools/src/missions.css, glow.js      ->   the mission rows and the glow in design-system/components/onboarding.{js,css}
                                          (the onboarding, the cash out and the referral are no longer prototypes: they are flows of the
                                          web app, see design-system/*-flow.json)
design-system/tokens.json            ->   the Typography preview
design-system/onboarding-flow.json   ->   app/src/core/onboarding-flow.js
design-system/cashout-flow.json      ->   app/src/core/cashout-flow.js
all of the above                     ->   the marked blocks in website/index.html
"""
import base64, datetime, hashlib, json, os, re, shutil, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def P(*a): return os.path.join(ROOT, *a)
def read(p): return open(p, encoding='utf-8').read()
def write(p, s): open(p, 'w', encoding='utf-8').write(s)

MIME = {'png': 'image/png', 'jpg': 'image/jpeg', 'jpeg': 'image/jpeg', 'svg': 'image/svg+xml', 'webp': 'image/webp'}
GENERATED = ['design-system/tokens.css', 'design-system/components/bundle.js', 'design-system/components/onboarding.js',
             'design-system/components/onboarding.css', 'design-system/components/Typography/preview.html',
             'app/src/core/onboarding-flow.js', 'app/src/core/cashout-flow.js', 'website/index.html',
             'prototype/webapp-prototype.html']


def check_website_sections():
    """Every section of the website's Flows page frames the web app at the flow it is named after (data-page="referral":
    prototype/webapp.html?flow=referral). The flows themselves are the app's (startEmbed in app/src/main.js)."""
    page = read(P('website', 'index.html'))
    found = re.findall(r'<section class="page proto-sec" data-page="([^"]+)".*?<iframe[^>]*src="([^"]+)"', page, re.S)
    if not found:
        sys.exit('website/index.html has no Flows sections (<section class="page proto-sec" data-page="..."> with an iframe).')
    for pg, src in found:
        if src != 'prototype/webapp.html?flow=' + pg:
            sys.exit('website/index.html: the Flows section "%s" frames %s; it must frame prototype/webapp.html?flow=%s.' % (pg, src, pg))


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
    out = ['/* BestPlay design system — generated from tokens.json */']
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


# ---------- components ----------
def bundle_js():
    icons = P('tools', 'assets', 'icons')
    js = read(P('tools', 'src', 'bundle.src.js'))
    js = fill(js, {'HISTORY': os.path.join(icons, 'history.svg'), 'TIP': os.path.join(icons, 'tip-bulb.png')}, '__%s__')
    assert '</script' not in js.lower()
    write(P('design-system', 'components', 'bundle.js'), js)


def mission_css():
    """The mission rows' CSS (tools/src/missions.css): the design-system components take it, and the app's onboarding.css has its own copy."""
    return read(P('tools', 'src', 'missions.css'))


def glow_js():
    """The God rays and light motes (tools/src/glow.js), as the components draw them."""
    return read(P('tools', 'src', 'glow.js'))


def components():
    ob = P('tools', 'assets', 'onboarding')
    js = read(P('tools', 'src', 'onboarding-components.src.js'))
    js = js.replace('__GLOW__', '  /* God rays and light motes: shared with the app (tools/src/glow.js). */' + glow_js())
    js = fill(js, {'COIN': os.path.join(ob, 'coin.svg'), 'FOX': os.path.join(ob, 'fox.png'), 'HAND': os.path.join(ob, 'hand.png'),
                   'PILE': os.path.join(ob, 'pile.png'), 'CLOCK': os.path.join(ob, 'clock.svg'),
                   'TOPCOINS': os.path.join(ob, 'topcoins.png')}, '__%s__')
    assert '</script' not in js.lower()
    write(P('design-system', 'components', 'onboarding.js'), js)
    css = read(P('tools', 'src', 'components.css'))
    for name, text in (('mission rows from tools/src/missions.css', mission_css()), ('tools/src/popup.css', read(P('tools', 'src', 'popup.css')))):
        marker = '/* @include %s */\n' % name
        assert css.count(marker) == 1, marker
        css = css.replace(marker, text)
    write(P('design-system', 'components', 'onboarding.css'), css)


# ---------- the web-app page ----------
def tokens_vars():
    """The token custom properties for the web-app page: light values and layout, without the type classes."""
    blocks = read(P('design-system', 'tokens.css')).split('\n}\n')
    keep = [b for b in blocks if b.lstrip().startswith((':root', '/*')) and '.%s {' not in b]
    return '\n}\n'.join(b.split('*/\n', 1)[-1] if b.startswith('/*') else b for b in keep[:2]) + '\n}\n'


def html_document(fragment):
    """The page's source is a fragment (title, styles, markup, script). Wrap it as a complete page: opened from disk
    without a doctype and a charset, a browser uses quirks mode and guesses the encoding (garbled text, 8 px of extra height)."""
    return ('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
            '<style>html,body{margin:0}</style>\n</head>\n<body>\n' + fragment + '\n</body>\n</html>\n')


def webapp_page():
    """prototype/webapp-prototype.html (dist/prototype/webapp.html): the real web app in a phone, with its debug menu beside it, for any
    flow the app's embed runs (?flow=onboarding). The page holds nothing about a flow: the app sends it its menu (app/src/core/embed.js)."""
    h = read(P('tools', 'src', 'webapp.html')).replace('{{tokens_css}}', tokens_vars()).replace('{{kit_js}}', read(P('tools', 'src', 'kit.js')))
    write(P('prototype', 'webapp-prototype.html'), html_document(fill(h, {})))


# ---------- previews ----------
WEIGHT_NAME = {400: 'Regular 400', 500: 'Medium 500', 600: 'SemiBold 600', 700: 'Bold 700', 800: 'ExtraBold 800'}


def previews():
    tok = json.load(open(P('design-system', 'tokens.json'), encoding='utf-8'))
    styles = {s['name']: s for g in tok['type']['groups'] for s in g['styles']}
    p = P('design-system', 'components', 'Typography', 'preview.html'); s = read(p)
    m = re.search(r'var T = (\[.*?\]);\n', s, re.S)
    rows = json.loads(m.group(1))
    if not any(r['cls'] == 'title1' for r in rows):
        at = next(i for i, r in enumerate(rows) if r['cls'] == 'large-title') + 1
        rows.insert(at, {'cls': 'title1', 'sample': 'Congrats!', 'figma': '', 'size': '', 'weight': '', 'track': '0'})
    for r in rows:
        r.pop('rel', None); r.pop('code', None)   # the native app's Dynamic Type style and SwiftUI line: there is no native app
        t = styles.get(r['cls'])
        if t:
            r['size'] = '%s / %s' % (t['fontSize'][:-2], t['lineHeight'][:-2])
            r['weight'] = WEIGHT_NAME.get(t['fontWeight'], str(t['fontWeight']))
            r['track'] = t.get('letterSpacing', '0').replace('px', '') if t.get('letterSpacing') else '0'
            if t.get('figma'): r['figma'] = t['figma']
    write(p, s[:m.start(1)] + json.dumps(rows) + s[m.end(1):])


# ---------- home page ----------
def inline(page, name, text, where='website/index.html'):
    """Replace what sits between /* @gen name */ and /* @end name */ (each exactly once, in that order)."""
    start, end = '/* @gen %s */\n' % name, '/* @end %s */' % name
    assert page.count(start) == 1 and page.count(end) == 1, '%s: markers for %s must appear once each' % (where, name)
    a, b = page.index(start) + len(start), page.index(end)
    assert a <= b, '%s: markers for %s are out of order' % (where, name)
    return page[:a] + text.rstrip('\n') + '\n' + page[b:]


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
    write(P('website', 'index.html'), page)


def site():
    """dist/: the home page at the root, the web-app page under prototype/, the installable app's manifest, icons and service worker,
    and the web app under app/, as GitHub Pages serves them."""
    out = P('dist')
    shutil.rmtree(out, ignore_errors=True)
    os.makedirs(os.path.join(out, 'prototype'))
    shutil.copyfile(P('website', 'index.html'), os.path.join(out, 'index.html'))
    shutil.copyfile(P('prototype', 'webapp-prototype.html'), os.path.join(out, 'prototype', 'webapp.html'))   # already a complete page: see html_document()
    site_install(out)
    build_app(out)


def site_install(out):
    """The website's phone version as an installable app: website/manifest.webmanifest and website/icons/ as they are, and website/sw.js with
    its two "stamped" lines filled in: the pages under prototype/ (today the web-app page; the worker keeps them for offline use) and a hash
    of every file the app is made of, so a deploy that changes any of them changes sw.js and the phone installs the new worker."""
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
    sw, n2 = re.subn(r'^var PROTOTYPES = .*$', lambda m: 'var PROTOTYPES = %s;   // stamped: the pages under prototype/, as paths from this file' % json.dumps(protos), sw, flags=re.M)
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
    """The app (app/) as dist/app/: its own page, manifest, worker and icons, the design tokens (tokens.css), which build it is as a module
    (src/build-info.js, for the debug menu), and sw.js with its two "stamped" lines: the app's files, and a hash of all of them, so a deploy
    that changes any file changes the worker."""
    dst = os.path.join(out, 'app')
    shutil.copytree(P('app'), dst, ignore=shutil.ignore_patterns('*.md'))
    shutil.copyfile(P('design-system', 'tokens.css'), os.path.join(dst, 'tokens.css'))
    os.makedirs(os.path.join(dst, 'assets', 'cashout'))
    # the History pill's icon (as bundle.js has it) and the info row's bulb (Figma's Icon/Tip, 18 x 28.2 pt, exported at 4x), under their
    # own names (the Storybook serves tools/assets/icons/ at the same path)
    for name in ('history.svg', 'tip-bulb.png'):
        shutil.copyfile(P('tools', 'assets', 'icons', name), os.path.join(dst, 'assets', 'cashout', name))
    write(os.path.join(dst, 'src', 'build-info.js'), '/* generated by tools/build.py */\nexport const build = %s;\n' % json.dumps(build_info()))
    with open(P('app', 'manifest.webmanifest'), encoding='utf-8') as f:
        m = json.load(f)
    for icon in m.get('icons', []):   # a wrong path would quietly make the app not installable
        if not os.path.isfile(P('app', icon['src'])):
            sys.exit('app/manifest.webmanifest lists %s, which is not in app/. Run `node tools/make_icons.js`.' % icon['src'])
    files = sorted(os.path.relpath(os.path.join(d, f), dst).replace(os.sep, '/') for d, _, fs in os.walk(dst) for f in fs)
    files = [f for f in files if f != 'sw.js']
    shell = ['./'] + [f for f in files if f != 'index.html']
    h = hashlib.sha256()
    for rel in files:
        with open(os.path.join(dst, rel), 'rb') as f:
            h.update(rel.encode() + b'\0' + f.read() + b'\0')
    sw = read(P('app', 'sw.js'))
    for name, value, tail in (('VERSION', h.hexdigest()[:12], ''), ('SHELL', shell, ': the app\'s own files, as paths from this file')):
        sw, n = re.subn(r'^var %s = .*$' % name, lambda mo: 'var %s = %s;  // stamped%s' % (name, json.dumps(value), tail), sw, flags=re.M)
        if n != 1:
            sys.exit('app/sw.js has lost its `var %s = ...` line: tools/build.py fills it in.' % name)
    write(os.path.join(dst, 'sw.js'), sw)

# ---------- the flows: design-system/<name>-flow.json ----------
FLOW_KINDS = {'onboarding': ('coach', 'popup', 'motion', 'card', 'wait'),
              'cashout': ('home', 'sheet', 'history')}
# where a state of the onboarding puts the web app (its "at"), as app/src/core/onboarding.js reads it
FLOW_AT = {'step': ('intro', 'coach'), 'status': ('next', 'go', 'claim', 'claimed'), 'card': ('complete', 'offer', 'on'),
           'popup': ('reward', 'double', 'time'), 'wait': ('store', 'ad'), 'play': ('reward', 'claim')}
FLOW_VARS = {'onboarding': ('n', 'game', 'time', 'minutes', 'doubled', 'coins', 'cash', 'converted', 'left'),   # {n} {game} {time} {cash} {converted} {left} are the app's; the build fills the rest
             'cashout': ('amount', 'convert', 'wait', 'goal', 'left')}     # all the app's: the balance, the Home's Convert in time, the clock, the first cash out's minimum and what is left to it


def flow_load(name='onboarding'):
    """design-system/<name>-flow.json, checked, with what the build can work out filled in. What every flow is checked for is here: its
    states (unique ids, a kind, a Figma node or null when the page does not draw it, where they go) and its phases (every state once). What
    only one flow has is checked by its own function below. The words, amounts and states are in the file; the layout is the app's."""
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
        if x['figma'] is not None and not re.fullmatch(r'\d+:\d+', x['figma']): bad('%s: figma "%s" is not a node id like 31599:1667 (or null)' % (where, x['figma']))
        for nx in x['next']:
            if nx['to'] not in byid: bad('%s: goes to "%s", which is not a state' % (where, nx['to']))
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


def onboarding_key(at):
    """Which moment of the onboarding a state is, as a short key. The web app (app/src/core/onboarding.js, key()) works it out the same
    way from where the player is, so it can say which state that is; here every state has to have a key of its own. A state for when no
    video is ready (at.noAd) is its twin's key and ":noad". A wait or a popup over a card other than the tasks (the video of Mission complete's
    bonus or of the 2x offer, the double offer of the bonus or of the boost) names the card."""
    if at.get('step') == 'intro': k = 'intro'
    elif at.get('wait'): k = 'wait:' + at['wait'] + (':' + at['card'] if at.get('card') else '')
    elif at.get('popup'): k = 'popup:' + at['popup'] + (':' + at['card'] if at.get('card') else '')
    elif at.get('play'): k = 'play:' + at['play']
    elif at.get('card'): k = at['card'] + (':compact' if at.get('compact') else '')
    else: k = '%s:%d:%s' % (at.get('step') or 'task', at.get('task', 0), at.get('status', 'go'))
    return k + (':noad' if at.get('noAd') else '')


def _onboarding_checks(f, bad, byid):
    """The onboarding's own: the tasks, where each state puts the web app (its "at", FLOW_AT), the scenarios (each starts at a state), and
    the amounts the build fills in: {minutes}, {doubled} (twice the minutes) and {coins}."""
    n = len(f['missions'])
    for i, m in enumerate(f['missions']):
        if m['coins'] <= 0 or m['fly'] <= 0: bad('mission %d: coins and fly must be above 0' % i)
        if i and not m['game']: bad('mission %d: every task after the welcome bonus is a game to play' % i)
    for k, sc in f['scenarios'].items():
        if sc['at'] not in byid: bad('scenario "%s": at "%s" is not a state' % (k, sc['at']))
    C = f['cash']   # the cash version (the first cash out's bar): a cash amount for each task, a goal the card's $5 stays under
    if len(C['missions']) != n or min(C['missions']) <= 0: bad('cash.missions: one amount above 0 for each of the %d tasks' % n)
    if C['complete'] <= 0 or C['alerts']['amount'] <= 0 or C['convert']['coins'] <= 0 or C['convert']['cash'] <= 0: bad('cash: complete, alerts.amount and convert are above 0')
    if sum(C['missions']) + C['complete'] + C['alerts']['amount'] >= C['goal']: bad('cash: the onboarding alone reaches the goal ($%s)' % C['goal'])
    for k, sc in C['scenarios'].items():
        if sc['at'] not in f['scenarios']: bad('cash.scenarios.%s: at "%s" is not one of the scenarios' % (k, sc['at']))
        if sc['notif'] not in ('ask', 'off', 'on'): bad('cash.scenarios.%s: notif is ask, off or on' % k)
        if sc['paid'] and sc['balance'] >= C['goal']: bad('cash.scenarios.%s: after the first cash out the balance starts again under the goal' % k)
    keys = {}
    for x in f['states']:
        where, at = 'state %s' % x['id'], x['at']
        extra = set(at) - set(FLOW_AT) - {'task', 'compact', 'noAd'}
        if extra: bad('%s: at has %s; the app knows %s, task, compact and noAd' % (where, sorted(extra), ', '.join(FLOW_AT)))
        for key, ok in FLOW_AT.items():
            if key in at and at[key] not in ok: bad('%s: at.%s "%s" is not one of %s' % (where, key, at[key], ', '.join(ok)))
        if 'task' in at and not 0 <= at['task'] < n: bad('%s: at.task %s is not a task (0 to %d)' % (where, at['task'], n - 1))
        if 'card' in at and 'task' in at: bad('%s: at has a card and a task; a task is on the tasks card' % where)
        k = onboarding_key(at)
        if k in keys: bad('%s and %s are the same moment (%s): the app could not tell which one it is in' % (keys[k], x['id'], k))
        keys[k] = x['id']; x['key'] = k
    def filler(fills):
        def fill(v):
            if isinstance(v, str):
                for k, x in fills.items(): v = v.replace('{%s}' % k, x)
                return v
            if isinstance(v, list): return [fill(x) for x in v]
            if isinstance(v, dict): return {k: x if k == 'about' else fill(x) for k, x in v.items()}
            return v
        return fill
    return filler({'minutes': str(f['boost']['minutes']), 'doubled': str(2 * f['boost']['minutes']), 'coins': str(f['missions'][0]['coins'])})(f)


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
        for field in ('eyebrow', 'amount', 'primary'):
            if not sh.get(field): bad('sheets.%s needs %s' % (k, field))
        if 'secondary' not in sh or sh['secondary'] == '': bad('sheets.%s: secondary is the second button\'s words, or null for none' % k)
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


def onboarding_flow():
    f = flow_load('onboarding')
    note = 'generated by tools/build.py from design-system/onboarding-flow.json: do not edit it, change the flow file and run `python3 tools/build.py`.'
    write(P('app', 'src', 'core', 'onboarding-flow.js'),
          '/* The onboarding flow: its copy, amounts, missions, hints, popups, scenarios and states.\n   %s */\nexport const FLOW = %s;\n'
          % (note, json.dumps(f, indent=1, ensure_ascii=False)))


def cashout_flow():
    f = flow_load('cashout')
    note = 'generated by tools/build.py from design-system/cashout-flow.json: do not edit it, change the flow file and run `python3 tools/build.py`.'
    write(P('app', 'src', 'core', 'cashout-flow.js'),
          '/* The cash-out flow: its copy, amounts, history, timers, scenarios and states.\n   %s */\nexport const FLOW = %s;\n'
          % (note, json.dumps(f, indent=1, ensure_ascii=False)))


def build_all(with_site=False):
    tokens_css(); onboarding_flow(); cashout_flow(); bundle_js(); components(); webapp_page(); previews(); home_page(); check_website_sections()
    if with_site: site()


if __name__ == '__main__':
    args = sys.argv[1:]
    build_all('--site' in args)
    if '--check' in args:
        r = subprocess.run(['git', 'status', '--porcelain', '--'] + GENERATED, cwd=ROOT, capture_output=True, text=True)
        if r.returncode:   # git could not say (no .git, "dubious ownership", ...): an empty answer would read as "up to date"
            sys.exit('--check needs a git checkout:\n' + r.stderr)
        if r.stdout.strip():
            sys.exit('Generated files are out of date. Run `python3 tools/build.py` and commit the result:\n' + r.stdout)
    print('built: tokens.css, components, the flows, the web-app page, previews, website/index.html' + (', dist/' if '--site' in args else ''))

"""Sync the design system from a Figma snapshot, then rebuild everything that uses it.

  python3 tools/figma_sync.py figma/snapshot.json            report what differs, change nothing
  python3 tools/figma_sync.py figma/snapshot.json --apply    write the changes and rebuild
  add --site to either to also write the published site to dist/
  python3 tools/build.py                                     rebuild without reading Figma

The snapshot comes from tools/figma_snapshot.js run in the Figma file. Figma is the source of truth for
colours (Cashout/Color, both modes), spacing, radii and sizes (Cashout/Layout) and text styles: each text token in
tokens.json names its library style in "figma" (Jakarta/Bold/100, Jakarta/Medium/48, ...), drawn on the 1080 wide
Figma canvas, so its size in points is the style's size x 393/1080.
A change is written to tokens.json, and a colour's old hex is replaced in the prototype and component
sources, unless another token still uses that hex (then it is reported for a person to place). Then
tools/build.py regenerates everything else from those: tokens.css, ios/Cashout/Sources/DesignTokens.swift,
the asset catalog, the components, the prototypes and the site. Places in the prototypes that hard-code
a changed size are not changed and are listed instead.
--apply works out every change before it writes anything. If the writing or the rebuild then fails, it
puts every file back, so a failed sync leaves the repo as it was.
"""
import glob, importlib.util, json, os, re, shutil, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(ROOT, *a)
TOKENS = P('design-system', 'tokens.json')
_spec = importlib.util.spec_from_file_location('build', P('tools', 'build.py'))
build = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(build)
WEB = re.compile(r'var\(--([\w-]+)\)')
WEIGHT = {'Regular': 400, 'Medium': 500, 'SemiBold': 600, 'Bold': 700, 'ExtraBold': 800}
# The Figma text styles are drawn on a 1080 wide canvas; the tokens are points on a 393 wide one.
TO_PT = 393 / 1080
# Sources that hard-code token hex values. Generated files are rebuilt from these.
SOURCES = ['tools/src/*.html', 'tools/src/*.css', 'tools/src/*.js',
           'design-system/components/bundle.css', 'design-system/components/*/preview.html']


def read(p): return open(p, encoding='utf-8').read()
def write(p, s): open(p, 'w', encoding='utf-8').write(s)


def rgba(v):
    """'#rrggbb', '#rrggbbaa' or 'rgba(r,g,b,a)' -> (r, g, b, a) with a rounded to 2 places."""
    v = v.strip().lower()
    if v.startswith('#'):
        h = v[1:]
        a = int(h[6:8], 16) / 255 if len(h) == 8 else 1.0
        return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), round(a, 2))
    m = re.match(r'rgba?\(([^)]*)\)', v)
    parts = [x.strip() for x in m.group(1).split(',')]
    return (int(parts[0]), int(parts[1]), int(parts[2]), round(float(parts[3]) if len(parts) > 3 else 1.0, 2))


def css_value(t):
    r, g, b, a = t
    return '#%02x%02x%02x' % (r, g, b) if a >= 1 else 'rgba(%d,%d,%d,%s)' % (r, g, b, ('%g' % a))


def diff(snap, tok):
    out = {'color': [], 'new_color': [], 'layout': [], 'text': [], 'code_only': [], 'figma_only': []}
    colors = {c['name']: c for c in tok['color']['tokens']}
    seen = set()
    for v in snap['collections'].get('Cashout/Color', {}).get('vars', []):
        m = WEB.fullmatch(v.get('web') or '')
        if not m: out['figma_only'].append('%s (web code name %r is not var(--name))' % (v['name'], v.get('web'))); continue
        name = m.group(1); seen.add(name)
        fig = {'light': v['values'].get('Light'), 'dark': v['values'].get('Dark', v['values'].get('Light'))}
        if name not in colors:
            out['new_color'].append({'name': name, 'figma': v['name'], 'value': {k: css_value(rgba(x)) for k, x in fig.items()}, 'usage': v.get('description') or 'Added from Figma (%s).' % v['name']}); continue
        cur = colors[name]['value']
        cur = cur if isinstance(cur, dict) else {'light': cur, 'dark': cur}
        for theme in ('light', 'dark'):
            if fig[theme] and rgba(fig[theme]) != rgba(cur.get(theme, cur['light'])):
                out['color'].append({'name': name, 'theme': theme, 'old': cur.get(theme, cur['light']), 'new': css_value(rgba(fig[theme]))})
    out['code_only'] += [n for n in colors if n not in seen]
    fam = lambda n: 'spacing' if n.startswith('space-') else 'radius' if n.startswith('radius-') else 'size'
    layout = {c['name']: (f, c) for f in ('spacing', 'radius', 'size') for c in tok[f]['tokens']}
    seen_layout = set()
    for v in snap['collections'].get('Cashout/Layout', {}).get('vars', []):
        m = WEB.fullmatch(v.get('web') or '')
        if not m: out['figma_only'].append('%s (web code name %r is not var(--name))' % (v['name'], v.get('web'))); continue
        name = m.group(1); seen_layout.add(name); val = '%gpx' % list(v['values'].values())[0]
        if name not in layout: out['layout'].append({'name': name, 'family': fam(name), 'old': None, 'new': val})
        elif layout[name][1]['value'] != val: out['layout'].append({'name': name, 'family': layout[name][0], 'old': layout[name][1]['value'], 'new': val})
    out['code_only'] += [n for n in layout if n not in seen_layout]
    styles = {s['name']: s for g in tok['type']['groups'] for s in g['styles']}
    figma_styles = {s['name']: s for s in snap.get('textStyles', [])}
    for key, st in styles.items():
        s = figma_styles.get(st.get('figma'))
        if not s: out['code_only'].append('%s (text style %r is not in the Figma library)' % (key, st.get('figma'))); continue
        if s['family'] != 'Plus Jakarta Sans': out['figma_only'].append('%s is %s, the tokens are Plus Jakarta Sans' % (s['name'], s['family'])); continue
        size = round(s['size'] * TO_PT, 2)
        line = round(s['lineHeight'] * TO_PT) if isinstance(s['lineHeight'], (int, float)) else round(size * 1.26)
        want = {'fontSize': '%gpx' % size, 'lineHeight': '%dpx' % line, 'fontWeight': WEIGHT.get(s['style'], st['fontWeight'])}
        want['letterSpacing'] = s['letterSpacing'] if s.get('letterSpacing') else None
        changes = {k: (st.get(k), v) for k, v in want.items() if st.get(k) != v}
        if changes: out['text'].append({'name': key, 'figma': s['name'], 'changes': changes})
    return out


def report(d):
    lines = []
    for c in d['color']: lines.append('colour   %-16s %-5s %s -> %s' % (c['name'], c['theme'], c['old'], c['new']))
    for c in d['new_color']: lines.append('new      %-16s light %s, dark %s  (Figma: %s)' % (c['name'], c['value']['light'], c['value']['dark'], c['figma']))
    for c in d['layout']: lines.append('layout   %-16s %s -> %s' % (c['name'], c['old'], c['new']))
    for c in d['text']: lines.append('text     %-16s %s' % (c['name'], ', '.join('%s %s -> %s' % (k, a, b) for k, (a, b) in c['changes'].items())))
    if d['code_only']: lines.append('in code, not in Figma: ' + ', '.join(d['code_only']))
    if d['figma_only']: lines.append('in Figma, not mapped: ' + ', '.join(d['figma_only']))
    return '\n'.join(lines) or 'In sync: nothing differs.'


def apply(d, tok):
    """Work out every file the sync changes, and write none of them: returns ({path: new text}, notes).
    Everything that reads or can fail happens here, before the first write, so a crash cannot leave a
    half-applied repo."""
    notes = []
    colors = {c['name']: c for c in tok['color']['tokens']}
    for c in d['color']:
        val = colors[c['name']]['value']
        if not isinstance(val, dict): val = colors[c['name']]['value'] = {'light': val, 'dark': val}
        val[c['theme']] = c['new']
    for c in d['new_color']:
        tok['color']['tokens'].append({'name': c['name'], 'value': c['value'], 'usage': c['usage']})
    for c in d['layout']:
        fam = tok[c['family']]['tokens']; hit = [t for t in fam if t['name'] == c['name']]
        if hit: hit[0]['value'] = c['new']
        else: fam.append({'name': c['name'], 'value': c['new']})
    styles = {s['name']: s for g in tok['type']['groups'] for s in g['styles']}
    for c in d['text']:
        for k, (_, v) in c['changes'].items():
            if v is None: styles[c['name']].pop(k, None)
            else: styles[c['name']][k] = v
    changes = {TOKENS: json.dumps(tok, indent=2, ensure_ascii=False) + '\n'}
    # The Swift tokens, the asset catalog, tokens.css and the rest are regenerated from tokens.json by the build.
    if d['layout']: notes.append('Layout values changed: the prototypes hard-code some sizes, so check them by eye.')
    if d['text']: notes.append('Text styles changed: the prototypes hard-code some font sizes, so check them by eye.')

    # Old hex -> new hex in sources, only where the old hex belongs to the changed token alone.
    still = {}
    for t in tok['color']['tokens']:
        v = t['value'] if isinstance(t['value'], dict) else {'light': t['value'], 'dark': t['value']}
        for th, x in v.items(): still.setdefault(rgba(x), set()).add((t['name'], th))
    files = sorted({f for g in SOURCES for f in glob.glob(P(g))})
    for c in d['color']:
        old, new = rgba(c['old']), rgba(c['new'])
        if old[3] < 1 or old[:3] in ((255, 255, 255), (0, 0, 0)):
            notes.append('%s %s: %s is not replaced automatically (white, black or transparent).' % (c['name'], c['theme'], c['old'])); continue
        if still.get(old):
            notes.append('%s %s: %s is still used by %s, so it was not replaced in the sources.' % (c['name'], c['theme'], c['old'], ', '.join(sorted(n for n, _ in still[old]))))
            continue
        pat = re.compile(re.escape(css_value(old)) + r'(?![0-9a-f])', re.I)
        for f in files:
            s = changes[f] if f in changes else read(f)   # a file that an earlier colour already changed
            s2 = pat.sub(css_value(new), s)
            if s2 != s: changes[f] = s2
    return changes, notes


def put_back(saved, paths):
    """Undo a failed sync: each path goes back to the copy in `saved`, or is removed if it did not exist before."""
    for p in paths:
        if os.path.isdir(p): shutil.rmtree(p)
        elif os.path.exists(p): os.remove(p)
        if p in saved: (shutil.copytree if os.path.isdir(saved[p]) else shutil.copy2)(saved[p], p)


def commit(changes, with_site):
    """Write the changed files, then rebuild. If either step fails, every file the sync or the build may have
    touched (the changed files and everything the build generates; dist/ is only output) is put back."""
    paths = sorted(set(changes) | {P(g) for g in build.GENERATED})
    store, saved = tempfile.mkdtemp(prefix='figma_sync_'), {}
    try:
        for i, p in enumerate(paths):
            if os.path.exists(p):
                saved[p] = os.path.join(store, str(i))
                (shutil.copytree if os.path.isdir(p) else shutil.copy2)(p, saved[p])
        try:
            for p, s in changes.items(): write(p, s)
            build.build_all(with_site)
        except BaseException:
            put_back(saved, paths)
            print('The sync failed, so every file is back as it was.', file=sys.stderr)
            raise
    finally:
        shutil.rmtree(store, ignore_errors=True)


if __name__ == '__main__':
    flags = [a for a in sys.argv[1:] if a.startswith('--')]
    paths = [a for a in sys.argv[1:] if not a.startswith('--')]
    if len(paths) != 1: sys.exit(__doc__)
    snap = json.load(open(paths[0], encoding='utf-8')); tok = json.load(open(TOKENS, encoding='utf-8'))
    d = diff(snap, tok)
    print(report(d))
    if '--apply' in flags and any(d[k] for k in ('color', 'new_color', 'layout', 'text')):
        changes, notes = apply(d, tok)
        for n in notes: print('note: ' + n)
        commit(changes, '--site' in flags)
        print('rebuilt everything from the new tokens')

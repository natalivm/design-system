#!/usr/bin/env python3
"""Turn the Figma file's comment threads into figma/comments-activity.json, for the Dashboard's "What changed" section.

Figma gives no created or edited date per page, but every comment thread has a created and a resolved time, so the threads
are the one dated record of work on a page. Only ids and timestamps are kept: no comment text, no names.

Input: a CSV with one row per root thread and the header  pageId,createdAt,resolvedAt  (resolvedAt empty while open).
Fetch it with the Figma comments API (or the Figma MCP get_comments with rootOnly) and keep only those three fields.

  python3 tools/figma_activity.py comments.csv              write figma/comments-activity.json
  python3 tools/figma_activity.py comments.csv --as-of 2026-12-02

"As of" defaults to the date of figma/pages-snapshot.json, so the windows match the rest of the Dashboard:
today is that date, this week is the 7 days up to and including it, and the weekly chart is 12 such weeks.
Open-thread ages count live pages only (the pages in the snapshot); threads on deleted pages are counted apart.
"""
import csv, datetime, json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SNAP, OUT = os.path.join(ROOT, 'figma', 'pages-snapshot.json'), os.path.join(ROOT, 'figma', 'comments-activity.json')


def d(ts):
    return datetime.date.fromisoformat(ts[:10]) if ts else None


def aggregate(rows, live_ids, as_of):
    """rows: [(pageId, created date, resolved date or None)]. Returns the JSON document."""
    day = datetime.timedelta(days=1)
    def window(n): return (as_of - (n - 1) * day, as_of)
    def inside(x, w): return x is not None and w[0] <= x <= w[1]
    out = {'asOf': as_of.isoformat(), 'scanned': len(rows)}
    for key, n in (('today', 1), ('last7', 7), ('last30', 30)):
        w = window(n)
        out[key] = {'opened': sum(inside(c, w) for _, c, _ in rows), 'resolved': sum(inside(r, w) for _, _, r in rows)}
    weekly = []
    for i in range(12):
        to = as_of - 7 * i * day; frm = to - 6 * day
        weekly.append({'from': frm.isoformat(), 'to': to.isoformat(),
                       'opened': sum(inside(c, (frm, to)) for _, c, _ in rows), 'resolved': sum(inside(r, (frm, to)) for _, _, r in rows)})
    out['weekly'] = weekly
    age = {'le7': 0, 'd8to30': 0, 'd31to90': 0, 'gt90': 0}; elsewhere = 0
    by = {}
    for pid, c, r in rows:
        if r is None:
            if pid not in live_ids: elsewhere += 1
            else:
                n = (as_of - c).days
                age['le7' if n <= 7 else 'd8to30' if n <= 30 else 'd31to90' if n <= 90 else 'gt90'] += 1
        if pid not in live_ids: continue
        b = by.setdefault(pid, dict.fromkeys(('opened7', 'opened30', 'resolved7', 'resolved30', 'openOver30', 'openOver90'), 0))
        if inside(c, window(7)): b['opened7'] += 1
        if inside(c, window(30)): b['opened30'] += 1
        if inside(r, window(7)): b['resolved7'] += 1
        if inside(r, window(30)): b['resolved30'] += 1
        if r is None and (as_of - c).days > 30: b['openOver30'] += 1
        if r is None and (as_of - c).days > 90: b['openOver90'] += 1
    out['openAge'] = age
    out['openOnDeletedPages'] = elsewhere
    out['byPage'] = {k: v for k, v in sorted(by.items()) if any(v.values())}
    gone = {}
    for pid, c, _ in rows:
        if pid in live_ids: continue
        g = gone.setdefault(pid, {'id': pid, 'threads': 0, 'last': c.isoformat()})
        g['threads'] += 1; g['last'] = max(g['last'], c.isoformat())
    out['deletedPages'] = sorted(gone.values(), key=lambda g: (g['last'], g['id']), reverse=True)
    return out


def main(argv):
    args = [a for a in argv if not a.startswith('--')]
    if not args: sys.exit(__doc__)
    snap = json.load(open(SNAP, encoding='utf-8'))
    as_of = d(argv[argv.index('--as-of') + 1]) if '--as-of' in argv else d(snap['taken'])
    args = [a for a in args if a != as_of.isoformat()]
    live = {p['id'] for p in snap['pages']}
    with open(args[0], newline='', encoding='utf-8') as f:
        rows = [(r['pageId'], d(r['createdAt']), d(r['resolvedAt'])) for r in csv.DictReader(f)]
    doc = aggregate(rows, live, as_of)
    j = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
    text = '{\n' + ',\n'.join(' %s: %s' % (j(k), j(v)) for k, v in doc.items()) + '\n}\n'
    with open(OUT, 'w', encoding='utf-8') as f: f.write(text)
    print('%d threads as of %s: %d opened and %d resolved this week, %d open on live pages, %d deleted pages.' % (
        len(rows), as_of, doc['last7']['opened'], doc['last7']['resolved'], sum(doc['openAge'].values()), len(doc['deletedPages'])))


if __name__ == '__main__':
    main(sys.argv[1:])

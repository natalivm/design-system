#!/usr/bin/env python3
"""Record what changed in the Figma file since the last refresh, for the Dashboard's Changes section.

Figma gives no created or edited date per page, so the changes are found by comparing snapshots: each time
figma/pages-snapshot.json is refreshed (see "The Dashboard" in the README), run this once. It compares the new snapshot with
the one it saw last (kept in figma/changes.json as "last") and adds a dated entry:

  added    a page id that was not there before
  removed  a page id that is gone
  renamed  the same id with another name
  changed  the same id with a different number of top-level layers, sections or frames (the deltas are kept)

The first run only sets the baseline. A second run on the same day extends that day's entry instead of adding another.

  python3 tools/figma_changes.py            compare, then write figma/changes.json
  python3 tools/figma_changes.py --dry      show what it would record and change nothing
"""
import json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SNAP, LOG = os.path.join(ROOT, 'figma', 'pages-snapshot.json'), os.path.join(ROOT, 'figma', 'changes.json')


def fingerprint(snap):
    return {p['id']: [p['name'], p['layers'], p['sections'], p['frames']] for p in snap['pages']}


def diff(old, new):
    """What differs between two fingerprints, as one log entry without its date."""
    e = {'added': [], 'removed': [], 'renamed': [], 'changed': []}
    for i, (name, *_n) in new.items():
        if i not in old: e['added'].append({'id': i, 'name': name})
    for i, (name, *_n) in old.items():
        if i not in new: e['removed'].append({'id': i, 'name': name})
    for i, (name, layers, sections, frames) in new.items():
        if i not in old: continue
        o = old[i]
        if o[0] != name: e['renamed'].append({'id': i, 'from': o[0], 'to': name})
        d = [layers - o[1], sections - o[2], frames - o[3]]
        if any(d): e['changed'].append({'id': i, 'name': name, 'layers': d[0], 'sections': d[1], 'frames': d[2]})
    return e


def merge(a, b):
    """Two entries of the same day: the later one's finds are added to the earlier one's, once per page."""
    out = {k: list(a[k]) for k in ('added', 'removed', 'renamed', 'changed')}
    for k in out:
        seen = {x['id']: x for x in out[k]}
        for x in b[k]:
            if x['id'] in seen and k == 'changed':
                for f in ('layers', 'sections', 'frames'): seen[x['id']][f] += x[f]
            elif x['id'] not in seen:
                out[k].append(x)
    return out


def main(argv):
    dry = '--dry' in argv
    snap = json.load(open(SNAP, encoding='utf-8'))
    new = fingerprint(snap)
    log = json.load(open(LOG, encoding='utf-8')) if os.path.exists(LOG) else None
    if not log or 'last' not in log:
        log = {'baseline': snap['taken'], 'checked': snap['taken'], 'last': new, 'entries': []}
        print('baseline set on %s: %d pages. The first changes show after the next refresh.' % (snap['taken'], len(new)))
    else:
        e = diff(log['last'], new)
        n = sum(len(v) for v in e.values())
        for k, label in (('added', 'added'), ('removed', 'removed'), ('renamed', 'renamed'), ('changed', 'changed')):
            for x in e[k]: print('%-8s %s' % (label, x.get('name') or x.get('to')))
        if not n: print('no change since %s.' % log['checked'])
        else:
            if log['entries'] and log['entries'][-1]['date'] == snap['taken']:
                last = log['entries'][-1]
                last.update(merge(last, e))
            else:
                log['entries'].append(dict(date=snap['taken'], **e))
        log['checked'], log['last'] = snap['taken'], new
    if dry: print('(dry run: nothing written)'); return
    j = lambda v: json.dumps(v, ensure_ascii=False)
    last = ',\n'.join('  %s: %s' % (j(k), j(v)) for k, v in log['last'].items())   # one line per page: the file stays short
    entries = json.dumps(log['entries'], ensure_ascii=False, indent=1).replace('\n', '\n ')
    with open(LOG, 'w', encoding='utf-8') as f:
        f.write('{\n "baseline": %s,\n "checked": %s,\n "last": {\n%s\n },\n "entries": %s\n}\n' % (j(log['baseline']), j(log['checked']), last, entries))


if __name__ == '__main__':
    main(sys.argv[1:])

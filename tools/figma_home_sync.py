#!/usr/bin/env python3
"""Pick up the designer's changes to the Home, Events, Leaderboard, Treasure Trove, Tasks and Money Safe components in Figma.

  python3 tools/figma_home_sync.py diff FRESH.json   what changed in Figma since design-system/figma-home/snapshot.json,
                                                     with the place in the app each change belongs to
  python3 tools/figma_home_sync.py check             the colours in the app against the snapshot: the palette (Figma "Palette")
                                                     in app/palette.css, and each screen's colours (Home/Color, Events and
                                                     Leaderboard/Color, Trove, Tasks and Money Safe/Color) in its stylesheet,
                                                     each pointing at the palette colour it points at in Figma; and the type:
                                                     every text size, in Figma and in the app's screens, one of its font and weight's scale (SCALES)

FRESH.json is the result of design-system/figma-home/extract.js run through use_figma (the plain JSON, or the tool result saved as
it came back). Nothing here changes any file: it reads and prints. See design-system/figma-home/README.md for the whole routine."""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SNAP = ROOT / "design-system/figma-home/snapshot.json"
PALETTE_CSS = ROOT / "app/palette.css"
CSS = [ROOT / "app/home.css", ROOT / "app/events.css", ROOT / "app/leaders.css", ROOT / "app/trove.css", ROOT / "app/tasks.css"]
TOL = 0.6   # Figma pixels
# the type scale, in Figma pixels (the screens are 1080 wide), one set per font and weight, as the library's text styles are named
# (Jakarta/Medium/28, Jakarta/Bold/36, Baloo/Regular/72, ...): no other size, in Figma or in the app (CLAUDE.md, "colours and type")
SCALES = {"Jakarta Medium": {28, 36, 42, 48}, "Jakarta Bold": {36, 48, 52, 60, 72, 100}, "Baloo": {52, 60, 72, 100}, "Pixelify": {28}}
SCALE = set().union(*SCALES.values())   # every size of some style: what a size in the app is held to when its weight is not on the same line
SRC = ROOT / "app/src"


def load(path):
    data = json.loads(Path(path).read_text())
    if isinstance(data, list):   # a saved tool result: [{"type": "text", "text": "<json>"}]
        data = json.loads("".join(x.get("text", "") for x in data if isinstance(x, dict)))
    return data


def same(a, b):
    if isinstance(a, list) and isinstance(b, list) and len(a) == len(b):
        return all(same(x, y) for x, y in zip(a, b))
    if isinstance(a, (int, float)) and isinstance(b, (int, float)) and not isinstance(a, bool):
        return abs(a - b) <= TOL
    return a == b


def keyed(layers):
    """layers by (kind, name, nth time that name appears), so two layers called the same are told apart"""
    seen, out = {}, {}
    for layer in layers:
        base = (layer["k"], layer["name"])
        seen[base] = seen.get(base, 0) + 1
        out[base + (seen[base],)] = layer
    return out


FIELDS = ["chars", "font", "size", "fill", "stroke", "weight", "radius", "main", "props", "box"]


def diff(fresh_path):
    snap, fresh = load(SNAP), load(fresh_path)
    lines = []
    for name in sorted(set(snap.get("palette", {})) | set(fresh.get("palette", {}))):
        a, b = snap.get("palette", {}).get(name), fresh.get("palette", {}).get(name)
        if a is None:
            lines.append(f"palette NEW       {name} = {b['hex']}  ({b['css']}): add it to app/palette.css")
        elif b is None:
            lines.append(f"palette REMOVED   {name} ({a['css']}): take it out of app/palette.css")
        elif a["hex"].lower() != b["hex"].lower():
            lines.append(f"palette CHANGED   {name}: {a['hex']} -> {b['hex']}   set {a['css']} in app/palette.css")
    for name in sorted(set(snap["variables"]) | set(fresh["variables"])):
        a, b = snap["variables"].get(name), fresh["variables"].get(name)
        if a is None:
            lines.append(f"variable NEW      {name} = {b['hex']}  ({b['css']}): add it to the app's CSS ({where_css(name)})")
        elif b is None:
            lines.append(f"variable REMOVED  {name} ({a['css']})")
        elif a.get("pal") != b.get("pal") or a["hex"].lower() != b["hex"].lower():
            lines.append(f"variable CHANGED  {name}: {a.get('pal') or a['hex']} -> {b.get('pal') or b['hex']}   set {a['css']} in {where_css(name)}")
    for cname in sorted(set(snap["components"]) | set(fresh["components"])):
        a, b = snap["components"].get(cname), fresh["components"].get(cname)
        if a is None:
            lines.append(f"{cname}: NEW component (node {b['id']}): build it in the app")
            continue
        if b is None:
            lines.append(f"{cname}: component REMOVED or renamed")
            continue
        where = a.get("code", "")
        here = []
        if not same(a["size"], b["size"]):
            here.append(f"size {a['size']} -> {b['size']}")
        for p in sorted(set(a["props"]) | set(b["props"])):
            if a["props"].get(p) != b["props"].get(p):
                here.append(f"property '{p}': {a['props'].get(p)!r} -> {b['props'].get(p)!r}")
        ka, kb = keyed(a["layers"]), keyed(b["layers"])
        for key, la in ka.items():
            lb = kb.get(key)
            if lb is None:
                here.append(f"layer '{key[1]}' is gone")
                continue
            for f in FIELDS:
                if f in la and not same(la[f], lb.get(f)):
                    here.append(f"'{key[1]}' {f}: {la[f]!r} -> {lb.get(f)!r}")
        for key, lb in kb.items():
            if key not in ka and (lb["k"] == "text" or "var:" in str(lb.get("fill", ""))):
                what = lb.get("chars", lb.get("fill", ""))
                here.append(f"new layer '{key[1]}' ({lb['k']}): {what!r} @ {lb.get('box')}")
        if here:
            lines.append(f"{cname}  (node {b['id']}; app: {where})")
            lines.extend("    " + h for h in here)
    if not lines:
        print("Nothing changed since the snapshot.")
        return 0
    print("\n".join(lines))
    print("\nThen: update the app, and save the fresh extract over design-system/figma-home/snapshot.json (keep the 'code' lines).")
    return 1


def where_css(name):
    """the stylesheet a screen colour lives in: home/* in app/home.css, leaderboard/* in app/leaders.css, trove/* in app/trove.css,
    tasks/* and safe/* in app/tasks.css, the rest (screen/*, events/*) in app/events.css"""
    first = name.split("/")[0]
    return {"home": "app/home.css", "leaderboard": "app/leaders.css", "trove": "app/trove.css", "tasks": "app/tasks.css",
            "safe": "app/tasks.css"}.get(first, "app/events.css")


def css_hex(value):
    """a Figma colour as palette.css writes it: #rrggbb, or #rrggbbaa for one with transparency (#000000@40 -> #00000066)"""
    if "@" in value:
        h, a = value.split("@")
        return h.lower() + "%02x" % round(int(a) * 255 / 100)
    return value.lower()


def check():
    snap = load(SNAP)
    bad = 0
    # the palette: every colour of Figma's "Palette" in app/palette.css, with the same value, and nothing else there
    pcss = PALETTE_CSS.read_text()
    defined = dict(re.findall(r"(--p-[\w-]+)\s*:\s*(#[0-9a-fA-F]{6,8})", pcss))
    palette = snap.get("palette", {})
    by_css = {}
    for name, v in sorted(palette.items()):
        by_css[v["css"]] = name
        got = defined.get(v["css"])
        if got is None:
            print(f"MISSING  {v['css']} (Figma palette {name} = {v['hex']}) is not in app/palette.css")
            bad += 1
        elif got.lower() != css_hex(v["hex"]):
            print(f"DIFFERS  {v['css']}: app {got}, Figma palette {name} = {v['hex']} (app/palette.css)")
            bad += 1
    for css in sorted(set(defined) - set(by_css)):
        print(f"EXTRA    {css} is in app/palette.css but not in Figma's palette")
        bad += 1
    # the screens' colours: each defined in its stylesheet as the palette colour it points at in Figma (var(--p-...)), or as its value
    css = "\n".join(p.read_text() for p in CSS)
    for name, v in sorted(snap["variables"].items()):
        m = re.search(re.escape(v["css"]) + r"\s*:\s*(var\((--p-[\w-]+)\)|#[0-9a-fA-F]{3,8})", css)
        want = palette.get(v.get("pal", ""), {}).get("css")
        if not m:
            print(f"MISSING  {v['css']} (Figma {name} = {v.get('pal') or v['hex']}) is not defined in {where_css(name)}")
            bad += 1
        elif m.group(2):
            if want and m.group(2) != want:
                print(f"DIFFERS  {v['css']}: app var({m.group(2)}), Figma {name} = {v['pal']} (var({want})) ({where_css(name)})")
                bad += 1
            elif not want and css_hex(palette.get(by_css.get(m.group(2), ""), {}).get("hex", "")) != v["hex"].lower():
                print(f"DIFFERS  {v['css']}: app var({m.group(2)}), Figma {name} = {v['hex']} ({where_css(name)})")
                bad += 1
        elif m.group(1).lower() != v["hex"].lower():
            print(f"DIFFERS  {v['css']}: app {m.group(1)}, Figma {name} = {v['hex']} ({where_css(name)})")
            bad += 1
    if not bad:
        print(f"The app's colours match Figma: {len(palette)} palette colours, {len(snap['variables'])} screen colours.")
    bad += check_type(snap)
    if bad:
        print(f"{bad} to fix.")
    return 1 if bad else 0


def scale_of(font, weight=None):
    """the style set a text belongs to: from a Figma font ("Plus Jakarta Sans Bold", "Baloo Regular") or, in the app, a CSS weight"""
    font = str(font or "")
    if font.startswith("Baloo"):
        return "Baloo"
    if font.startswith("Pixelify"):
        return "Pixelify"
    if font.startswith("Plus Jakarta Sans"):
        return "Jakarta Bold" if font.endswith("Bold") else "Jakarta Medium" if font.endswith("Medium") else None
    if weight is not None:
        return "Jakarta Bold" if weight >= 700 else "Jakarta Medium"
    return None


def check_type(snap):
    """every text on the type scale of its font and weight (SCALES): in Figma (the snapshot's text layers) and in the app's Figma-sized
    screens (--fs: N in the markup and the CSS, font-size / font: calc(N * var(--u)) in the stylesheets, and the onboarding's at(..., N)).
    In the app a size is held to its weight's set when the weight is on the same line (font: 700 calc(...), font-weight: 500 beside an
    --fs, Baloo in the font); otherwise to the sizes of every style. Plus Jakarta Sans comes in Medium and Bold only, and QUARTZO is gone
    from the file (Baloo replaced it): a text in another weight, or in QUARTZO, fails too."""
    bad, sizes = 0, 0
    for cname, comp in sorted(snap["components"].items()):
        for layer in comp["layers"]:
            if layer["k"] != "text" or not isinstance(layer.get("size"), (int, float)):
                continue
            size, font = round(layer["size"], 2), str(layer.get("font", ""))
            kind = scale_of(font)
            if kind is None:
                print(f"FONT     {cname}: '{layer['chars'][:30]}' is in {font}: the styles are Plus Jakarta Sans Medium and Bold, Baloo and Pixelify (QUARTZO is gone)")
                bad += 1
                continue
            if size in SCALES[kind]:
                continue
            print(f"TYPE     {cname}: '{layer['chars'][:30]}' is {kind} {size:g}, not a size of {kind} {sorted(SCALES[kind])} (Figma)")
            bad += 1
    files = sorted(SRC.rglob("*.js")) + [p for p in sorted((ROOT / "app").glob("*.css"))]
    pat = re.compile(r"--fs:\s*([0-9.]+)|font-size:\s*calc\(([0-9.]+) \* var\(--u\)\)|font:\s*(\d+)\s+calc\(([0-9.]+) \* var\(--u\)\)|\bat\((?:[^(),]+,){4}\s*([0-9.]+)\)|font-size:\"?\s*\+\s*u\(([0-9.]+)\)")
    weight_pat = re.compile(r"font-weight:\s*(\d+)")
    for f in files:
        for i, line in enumerate(f.read_text().splitlines(), 1):
            for m in pat.finditer(line):
                size = float(m.group(1) or m.group(2) or m.group(4) or m.group(5) or m.group(6))
                sizes += 1
                weight = int(m.group(3)) if m.group(3) else None
                if weight is None:
                    w = weight_pat.search(line)
                    weight = int(w.group(1)) if w else None
                kind = "Baloo" if "Baloo" in line else scale_of("", weight) if weight is not None else None
                allowed = SCALES[kind] if kind else SCALE
                if size not in allowed:
                    print(f"TYPE     {f.relative_to(ROOT)}:{i}: text size {size:g}{' ' + kind if kind else ''}, not a size of {sorted(allowed)}")
                    bad += 1
    # the screens drawn in points on a 393 wide phone (cash out, referral): a size is a token (var(--text-*), var(--f-*)), or for the
    # Home's invite banner a calc(N * var(--p)) whose N is a token's point size (a style's Figma size x 393/1080)
    points = {round(x * 393 / 1080, 2) for k in ("Jakarta Medium", "Jakarta Bold") for x in SCALES[k]}
    for f in (ROOT / "app" / "cashout.css", ROOT / "app" / "referral.css"):
        for i, line in enumerate(f.read_text().splitlines(), 1):
            for m in re.finditer(r"font-size:\s*([0-9.]+)px|font:[^;]*?\b([0-9.]+)px|font-size:\s*calc\(([0-9.]+) \* var\(--p\)\)", line):
                sizes += 1
                if m.group(3) and float(m.group(3)) in points:
                    continue
                print(f"TYPE     {f.relative_to(ROOT)}:{i}: text size {m.group(0)}: use a type token, or one of the points {sorted(points)}")
                bad += 1
    if not bad:
        print(f"Every text size is on the scale of its font and weight: the Figma components and {sizes} sizes in the app.")
    return bad

if __name__ == "__main__":
    if len(sys.argv) >= 3 and sys.argv[1] == "diff":
        sys.exit(diff(sys.argv[2]))
    if len(sys.argv) == 2 and sys.argv[1] == "check":
        sys.exit(check())
    print(__doc__)
    sys.exit(2)

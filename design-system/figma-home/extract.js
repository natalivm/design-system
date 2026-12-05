/* Read-only. Paste into a use_figma call (file xx3Wl01iiG5MWSoqtC0vz8) to read the Home, Events, Leaderboard, Treasure Trove, Tasks and
   Money Safe components as the designer left them. It returns { variables, palette, components }, the same shape as snapshot.json, so the
   two can be compared with `python3 tools/figma_home_sync.py diff <saved result>`.  Nothing is changed in the file.
   SECTIONS are "Home components", "Events and Leaderboard components" and "Events, Treasure Trove, Tasks and Money Safe components" and
   "Onboarding components" on the page PAGE. PALETTE is the collection "Palette", the shared colours; COLLECTIONS are the screens' own colours ("Home/Color",
   "Events and Leaderboard/Color", "Trove, Tasks and Money Safe/Color"), each one an alias of a palette colour, read with the colour it
   resolves to (hex) and the palette colour it points at (pal). A component set (Tab bar, Events/Card, Leaderboard/Row, Trove/Game card,
   Tasks/Task card, Money Safe/Gem bar) is read variant by variant, as "<set> / <variant>". The whole result is over the 48 KB a
   use_figma call returns: set ONLY to a pattern of component names to read a part at a time (null reads all). */
const PAGE = '31477:3594', SECTIONS = ['31505:1610', '31669:2533', '31712:2405', '31830:5441'];
const PALETTE = 'VariableCollectionId:31729:621';
const COLLECTIONS = ['VariableCollectionId:31502:1015', 'VariableCollectionId:31665:621', 'VariableCollectionId:31729:697'];
const ONLY = null;   // e.g. /^Home\// for the Home's components only
const page = await figma.getNodeByIdAsync(PAGE);
await figma.setCurrentPageAsync(page);
const hex = (c, o) => '#' + [c.r, c.g, c.b].map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('') + (o !== undefined && o < 1 ? '@' + Math.round(o * 100) : '');
const r1 = (v) => Math.round(v * 10) / 10;
const cssOf = (v) => ((v.codeSyntax && v.codeSyntax.WEB) || '').replace(/^var\((.*)\)$/, '$1');

// the palette, then the screens' colours: Figma name -> value and the CSS custom property it is written as
const names = new Map(), variables = {}, palette = {};
const pal = await figma.variables.getVariableCollectionByIdAsync(PALETTE);
for (const id of pal.variableIds) {
  const v = await figma.variables.getVariableByIdAsync(id);
  names.set(v.id, v.name);
  const c = v.valuesByMode[pal.modes[0].modeId];
  palette[v.name] = { hex: hex(c, c.a), css: cssOf(v) };
}
for (const cid of COLLECTIONS) {
  const coll = await figma.variables.getVariableCollectionByIdAsync(cid);
  for (const id of coll.variableIds) {
    const v = await figma.variables.getVariableByIdAsync(id);
    names.set(v.id, v.name);
    let val = v.valuesByMode[coll.modes[0].modeId], to = '';
    if (val && val.type === 'VARIABLE_ALIAS') { const t = await figma.variables.getVariableByIdAsync(val.id); to = t.name; val = t.valuesByMode[Object.keys(t.valuesByMode)[0]]; }
    variables[v.name] = { hex: hex(val), css: cssOf(v), pal: to };
  }
}
const paintStr = (p, bound) => {
  if (p.visible === false) return null;
  // the paint's own binding first: a node's boundVariables.fills does not always line up with its paints
  const own = p.boundVariables && p.boundVariables.color;
  const b = (own && names.get(own.id)) || (bound && bound.id && names.get(bound.id));
  if (p.type === 'SOLID') return (b ? 'var:' + b + ' ' : '') + hex(p.color, p.opacity ?? 1);
  if (p.type.startsWith('GRADIENT')) return p.type.replace('GRADIENT_', 'G') + '[' + p.gradientStops.map(s => {
    const sb = s.boundVariables && s.boundVariables.color && names.get(s.boundVariables.color.id);
    return (sb ? 'var:' + sb + ' ' : '') + hex(s.color, s.color.a) + ' ' + r1(s.position * 100);
  }).join(', ') + ']';
  if (p.type === 'IMAGE') return 'IMG';
  return p.type;
};
const paints = (n, which) => {
  const arr = n[which]; if (arr === figma.mixed) return 'mixed'; if (!arr || !arr.length) return '';
  const bv = (n.boundVariables && n.boundVariables[which]) || [];
  return arr.map((p, i) => paintStr(p, arr.length === 1 ? bv[0] : null)).filter(Boolean).join(' + ');
};
const visible = (n, root) => { for (let x = n; x && x !== root; x = x.parent) if (x.visible === false) return false; return true; };
const out = {};
const read = (comp, name, defs) => {
  const abs = comp.absoluteBoundingBox;
  const rel = (n) => { const b = n.absoluteBoundingBox; return b ? [r1(b.x - abs.x), r1(b.y - abs.y), r1(b.width), r1(b.height)] : null; };
  const props = {};
  for (const k of Object.keys(defs)) if (defs[k].type !== 'VARIANT') props[k.replace(/#[^#]+$/, '')] = defs[k].defaultValue;
  const layers = [];
  // a component that is one shape (a progress bar's Track or Fill), or that wears a screen colour itself under its layers (a button, the
  // onboarding pill), has that colour read as the layer "(itself)"
  const own = paints(comp, 'fills');
  if (!comp.children.length || [...own.matchAll(/var:(\S+)/g)].some(m => m[1] in variables)) layers.push({ k: 'shape', name: '(itself)', fill: paints(comp, 'fills'), stroke: paints(comp, 'strokes'), weight: comp.strokes.length ? comp.strokeWeight : 0, radius: comp.cornerRadius === figma.mixed ? 'mixed' : comp.cornerRadius, box: [0, 0, r1(comp.width), r1(comp.height)] });
  for (const n of comp.findAll(x => x.type === 'TEXT' || x.type === 'RECTANGLE' || x.type === 'ELLIPSE' || x.type === 'INSTANCE' || x.type === 'VECTOR')) {
    if (!visible(n, comp)) continue;
    const g = rel(n); if (!g) continue;
    if (n.type === 'TEXT') {
      let font = 'mixed', size = 'mixed';
      try { if (n.fontName !== figma.mixed) font = n.fontName.family + ' ' + n.fontName.style; if (n.fontSize !== figma.mixed) size = n.fontSize; } catch (e) {}
      layers.push({ k: 'text', name: n.name, chars: n.characters, font, size, fill: paints(n, 'fills'), box: g });
    } else if (n.type === 'INSTANCE') {
      let main = ''; try { main = (n.mainComponent && n.mainComponent.name) || ''; } catch (e) {}
      layers.push({ k: 'instance', name: n.name, main, props: Object.fromEntries(Object.entries(n.componentProperties || {}).map(([a, b]) => [a.replace(/#[^#]+$/, ''), b.value])), box: g });
    } else {
      if (g[2] < 12) continue;
      const fill = paints(n, 'fills'); if (fill === 'IMG') continue;
      if (n.type === 'VECTOR' && ![...(fill + ' ' + paints(n, 'strokes')).matchAll(/var:(\S+)/g)].some(m => m[1] in variables)) continue;   // a vector only when it wears a screen's colour
      layers.push({ k: 'shape', name: n.name, fill, stroke: paints(n, 'strokes'), weight: n.strokes && n.strokes.length ? n.strokeWeight : 0, radius: n.cornerRadius === figma.mixed ? 'mixed' : n.cornerRadius, box: g });
    }
  }
  out[name] = { id: comp.id, size: [r1(comp.width), r1(comp.height)], props, layers };
};
for (const sid of SECTIONS) {
  const section = await figma.getNodeByIdAsync(sid);
  for (const node of section.children) {
    if (node.type === 'COMPONENT' && (!ONLY || ONLY.test(node.name))) read(node, node.name, node.componentPropertyDefinitions);
    else if (node.type === 'COMPONENT_SET' && (!ONLY || ONLY.test(node.name))) for (const v of node.children) read(v, node.name + ' / ' + v.name, node.componentPropertyDefinitions);
  }
}
return { variables, palette, components: out };

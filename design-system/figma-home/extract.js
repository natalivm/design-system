/* Read-only. Paste into a use_figma call (file xx3Wl01iiG5MWSoqtC0vz8) to read the Home components as the designer left them.
   It returns { variables, components }, the same shape as snapshot.json, so the two can be compared with
   `python3 tools/figma_home_sync.py diff <saved result>`.  Nothing is changed in the file.
   SECTION is the "Home components" section on the page "home"; PAGE is that page. */
const PAGE = '31477:3594', SECTION = '31505:1610', COLLECTION = 'VariableCollectionId:31502:1015';
const page = await figma.getNodeByIdAsync(PAGE);
await figma.setCurrentPageAsync(page);
const section = await figma.getNodeByIdAsync(SECTION);
const hex = (c, o) => '#' + [c.r, c.g, c.b].map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('') + (o !== undefined && o < 1 ? '@' + Math.round(o * 100) : '');
const r1 = (v) => Math.round(v * 10) / 10;

// variables: Figma name -> value and the CSS custom property it is written as
const coll = await figma.variables.getVariableCollectionByIdAsync(COLLECTION);
const names = new Map(), variables = {};
for (const id of coll.variableIds) {
  const v = await figma.variables.getVariableByIdAsync(id);
  names.set(v.id, v.name);
  const val = v.valuesByMode[coll.modes[0].modeId];
  variables[v.name] = { hex: hex(val), css: ((v.codeSyntax && v.codeSyntax.WEB) || '').replace(/^var\((.*)\)$/, '$1') };
}
const paintStr = (p, bound) => {
  if (p.visible === false) return null;
  const b = bound && bound.id && names.get(bound.id);
  if (p.type === 'SOLID') return (b ? 'var:' + b + ' ' : '') + hex(p.color, p.opacity ?? 1);
  if (p.type.startsWith('GRADIENT')) return p.type.replace('GRADIENT_', 'G') + '[' + p.gradientStops.map(s => hex(s.color, s.color.a) + ' ' + r1(s.position * 100)).join(', ') + ']';
  if (p.type === 'IMAGE') return 'IMG';
  return p.type;
};
const paints = (n, which) => {
  const arr = n[which]; if (arr === figma.mixed) return 'mixed'; if (!arr || !arr.length) return '';
  const bv = (n.boundVariables && n.boundVariables[which]) || [];
  return arr.map((p, i) => paintStr(p, bv[i])).filter(Boolean).join(' + ');
};
const visible = (n, root) => { for (let x = n; x && x !== root; x = x.parent) if (x.visible === false) return false; return true; };
const out = {};
for (const comp of section.children) {
  if (comp.type !== 'COMPONENT') continue;
  const abs = comp.absoluteBoundingBox;
  const rel = (n) => { const b = n.absoluteBoundingBox; return b ? [r1(b.x - abs.x), r1(b.y - abs.y), r1(b.width), r1(b.height)] : null; };
  const props = {};
  const defs = comp.componentPropertyDefinitions;
  for (const k of Object.keys(defs)) props[k.replace(/#[^#]+$/, '')] = defs[k].defaultValue;
  const layers = [];
  for (const n of comp.findAll(x => x.type === 'TEXT' || x.type === 'RECTANGLE' || x.type === 'ELLIPSE' || x.type === 'INSTANCE')) {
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
      layers.push({ k: 'shape', name: n.name, fill, stroke: paints(n, 'strokes'), weight: n.strokes && n.strokes.length ? n.strokeWeight : 0, radius: n.cornerRadius === figma.mixed ? 'mixed' : n.cornerRadius, box: g });
    }
  }
  out[comp.name] = { id: comp.id, size: [r1(comp.width), r1(comp.height)], props, layers };
}
return { variables, components: out };

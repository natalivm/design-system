// Run in the Figma file "Best-Play_App" (use_figma, read-only) to measure its pages for the Dashboard tab.
// Nothing is written to the file. Results go to figma/pages-snapshot.json: see "The Dashboard" in the README.
//
// 1. Run it once with IDS = [] to get the list of pages (id and name, in the order they are in Figma).
// 2. Then run it with IDS set to about nine page ids per call, several calls at once. A big page takes several
//    seconds to load, so one call for all 70-odd pages would time out. (Do not switch pages in a loop and do not
//    use loadAllPagesAsync: page.loadAsync() reads one page without changing the one that is open.)
// 3. Comments are not in the plugin API. Read them with the Figma MCP `get_comments` (rootOnly, limit 50, follow
//    nextCursor) and tally by pageId: threads, open (resolvedAt is null), last and first createdAt.
//
// Each page comes back as: id, name, layers (top-level), sections, inSections (layers inside those sections),
// frames (top-level), w and h (the canvas the layers cover), and `dev`, the Dev Mode statuses found on top-level
// sections and frames. Keep the names of frames and sections that say a version is old ("DEPRECATED", "(old)",
// "outdated") in `stale`, by hand from `sections` and `frames`.
const IDS = [];

if (!IDS.length) return figma.root.children.map(p => ({ id: p.id, name: p.name }));

const out = [];
for (const id of IDS) {
  const page = await figma.getNodeByIdAsync(id);
  if (!page || page.type !== 'PAGE') { out.push({ id, missing: true }); continue; }
  try {
    await page.loadAsync();
    const kids = page.children;
    const types = {}, dev = {};
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const k of kids) {
      types[k.type] = (types[k.type] || 0) + 1;
      if ('devStatus' in k && k.devStatus) dev[k.devStatus.type] = (dev[k.devStatus.type] || 0) + 1;
      if ('x' in k) { x0 = Math.min(x0, k.x); y0 = Math.min(y0, k.y); x1 = Math.max(x1, k.x + k.width); y1 = Math.max(y1, k.y + k.height); }
    }
    const secs = kids.filter(k => k.type === 'SECTION');
    out.push({
      id, name: page.name, layers: kids.length, sections: secs.length,
      inSections: secs.reduce((n, s) => n + s.children.length, 0), frames: types.FRAME || 0,
      w: kids.length ? Math.round(x1 - x0) : 0, h: kids.length ? Math.round(y1 - y0) : 0, dev,
      sectionNames: secs.slice(0, 16).map(s => s.name.slice(0, 50)),
      frameNames: kids.filter(k => k.type === 'FRAME').slice(0, 6).map(k => k.name.slice(0, 40))
    });
  } catch (e) { out.push({ id, error: String(e).slice(0, 120) }); }
}
return out;

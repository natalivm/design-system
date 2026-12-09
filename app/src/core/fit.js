/* A text that does not fit its box takes the next smaller size of its own scale, never a size in between (the type scale of
   design-system/rules.md): Baloo 100 > 72 > 60 > 52 > 48, Jakarta Bold 100 > 72 > 60 > 52 > 48 > 42 > 36, Jakarta Medium 48 > 42 > 36 > 28.
   It stops at the smallest of its scale. This is for words longer than the design's, a translation's above all (the debug menu's Language).

   The boxes are the placed texts, .t (one line: it fits when it is no wider than its box; a text that wraps, with no height of its own:
   when it ends above the next thing placed under it), and the placed boxes with words of their own, .f with a text in it (a pill: it
   fits when its lines stay in its height, a fifth of it given). Every English text of the design fits its box, so none of them changes.

   The smaller size is the attribute data-fit, set here and read by app/styles.css ([data-fit="72"] and the rest): the app's own style
   attributes stay the app's. A text is looked at again when its words change, when its box is drawn or resized, and when a font has
   loaded. */
const SCALE = { baloo: [48, 52, 60, 72, 100], bold: [36, 42, 48, 52, 60, 72, 100], medium: [28, 36, 42, 48] };
const BOX = ".t, .f";
const units = new WeakMap();   // a parent -> its --u in px, measured once
const seen = new WeakMap();    // a box -> what it was fitted for (words, width, height), so a box is not measured again for nothing

const isBox = (el) => el.nodeType === 1 && (el.matches(".t") || (el.matches(".f") && [...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim())));
const scaleOf = (cs) => (/Baloo/i.test(cs.fontFamily) ? SCALE.baloo : +cs.fontWeight >= 600 ? SCALE.bold : SCALE.medium);
function unit(el) {
  const at = el.parentElement;
  if (!units.has(at)) {
    const probe = at.appendChild(Object.assign(document.createElement("i"), { style: "position:absolute;visibility:hidden;width:calc(1000 * var(--u))" }));
    units.set(at, probe.getBoundingClientRect().width / 1000);
    probe.remove();
  }
  return units.get(at);
}
// the top of the first thing placed under a box, across its width: a text with no height of its own ends there
function floor(el) {
  const r = el.getBoundingClientRect();
  let at = Infinity;
  for (const s of el.parentElement.children) {
    if (s === el) continue;
    const b = s.getBoundingClientRect();
    if (b.width && b.height && b.top > r.top + 1 && b.left < r.right && b.right > r.left) at = Math.min(at, b.top);
  }
  return at;
}
function over(el, cs) {
  if (cs.whiteSpace === "nowrap") return el.scrollWidth > el.clientWidth + 1;
  if (!el.style.getPropertyValue("--h")) {   // no height of its own (an inherited --h is its frame's): where its last line ends
    const words = document.createRange();
    words.selectNodeContents(el);
    return words.getBoundingClientRect().bottom > floor(el) + 1;
  }
  const dh = el.scrollHeight - el.clientHeight;
  return dh > Math.max(2, el.clientHeight / 5);
}
const state = (el) => el.textContent + "|" + el.clientWidth + "|" + el.clientHeight;
function fit(el) {
  if (seen.get(el) === state(el)) return;   // as it was last fitted (its own new size resizing it, too)
  delete el.dataset.fit;   // its own size first
  const cs = getComputedStyle(el);
  if (el.clientWidth > 0 && over(el, cs)) {
    const u = unit(el), size = u ? parseFloat(cs.fontSize) / u : 0;
    for (const step of scaleOf(cs).filter((s) => s < size - 0.5).reverse()) {
      el.dataset.fit = step;
      if (!over(el, getComputedStyle(el))) break;
    }
  }
  seen.set(el, state(el));
}

export function startFit(root) {
  const boxes = new Set(), due = new Set();
  let frame = 0;
  const later = (el) => { due.add(el); if (!frame) frame = requestAnimationFrame(run); };
  const run = () => { frame = 0; const list = [...due]; due.clear(); list.forEach((el) => el.isConnected && fit(el)); };
  const sizes = new ResizeObserver((entries) => entries.forEach((e) => later(e.target)));
  const add = (el) => { if (boxes.has(el)) return later(el); boxes.add(el); sizes.observe(el); later(el); };
  const scan = (node) => {
    if (node.nodeType === 3) { const box = node.parentElement && node.parentElement.closest(BOX); if (box && isBox(box)) add(box); return; }
    if (node.nodeType !== 1) return;
    if (isBox(node)) add(node);
    node.querySelectorAll(BOX).forEach((el) => isBox(el) && add(el));
  };
  new MutationObserver((list) => {
    let gone = false;
    for (const m of list) {
      if (m.type === "characterData") scan(m.target);
      else { m.addedNodes.forEach(scan); if (m.target.nodeType === 1 && isBox(m.target)) add(m.target); gone = gone || m.removedNodes.length > 0; }
    }
    if (gone) for (const b of boxes) if (!b.isConnected) { boxes.delete(b); sizes.unobserve(b); }
  }).observe(root, { subtree: true, childList: true, characterData: true });
  // a font that has loaded changes every width: all again
  if (document.fonts) document.fonts.addEventListener("loadingdone", () => boxes.forEach((b) => { seen.delete(b); later(b); }));
  scan(root);
}

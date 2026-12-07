/* A short message at the bottom of the screen (Figma "Toast": Line): the first cash out's coins that became cash, and for a button whose
   screen is not built yet ("Events: coming next"). It goes in #overlay, above the screens, and takes itself away. */
let el = null, timer = 0;

/** the line itself, not shown yet (.show shows it): the element toast() keeps, and the one the Storybook draws */
export function toastLine(text, node = document.createElement("div")) {
  node.className = "toast";
  node.setAttribute("role", "status");
  node.textContent = text;
  return node;
}

export function toast(text) {
  if (!el) {
    el = document.createElement("div");
    document.getElementById("overlay").appendChild(el);
  }
  toastLine(text, el);
  void el.offsetWidth;   // so the same message twice plays again
  el.classList.add("show");
  clearTimeout(timer);
  timer = setTimeout(() => el.classList.remove("show"), 1900);
}

// a button that leads nowhere yet
export const soon = (what) => () => toast(what + ": coming next");

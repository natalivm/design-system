/* A short message at the bottom of the screen, for a button whose screen is not built yet ("Events: coming next"). It goes in #overlay,
   above the screens, and takes itself away. */
let el = null, timer = 0;

export function toast(text) {
  if (!el) {
    el = document.createElement("div");
    el.className = "toast";
    el.setAttribute("role", "status");
    document.getElementById("overlay").appendChild(el);
  }
  el.textContent = text;
  el.classList.remove("show");
  void el.offsetWidth;   // so the same message twice plays again
  el.classList.add("show");
  clearTimeout(timer);
  timer = setTimeout(() => el.classList.remove("show"), 1900);
}

// a button that leads nowhere yet
export const soon = (what) => () => toast(what + ": coming next");

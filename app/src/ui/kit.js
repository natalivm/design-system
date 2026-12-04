/* The small pieces every screen reuses. Real screens from Figma should build on tokens.css and add their components here (or beside the
   screen that owns them) as they are needed. */
import { html, useState, useEffect } from "../../vendor/htm-preact.js";
import { tick } from "../core/platform.js";

export const BackIcon = () => html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>`;

// a button that ticks under the finger (on a phone that can)
export const press = (fn) => (e) => { tick(); fn(e); };

// the way back on a pushed screen with no tab bar (the Treasure Trove, Tasks, the Money Safe): the Back disc in the top-left corner, over
// the picture (.scr-back in styles.css)
export const BackButton = ({ nav }) => html`<button class="disc scr-back" aria-label="Back" onClick=${press(() => nav.back())}><${BackIcon} /></button>`;

// true once the screen is in place: when its layer has finished sliding in, or at once when it was swapped in without a slide. For an
// entrance animation that should be seen rather than played under the slide (const ready = useEntered(ref), ref on the screen's element)
export function useEntered(ref) {
  const [ready, set] = useState(false);
  useEffect(() => {
    const layer = ref.current && ref.current.closest(".layer");
    const moving = () => layer && (!layer.classList.contains("on") || getComputedStyle(layer).transform !== "none");
    if (!moving()) { set(true); return; }
    let done = false;
    const go = () => { if (!done) { done = true; set(true); } };
    const end = (e) => { if (e.target === layer && e.propertyName === "transform") go(); };
    layer.addEventListener("transitionend", end);
    const late = setTimeout(go, 650);   // the slide is 0.4 s; never wait longer than this
    return () => { done = true; layer.removeEventListener("transitionend", end); clearTimeout(late); };
  }, []);
  return ready;
}

// the bar at the top of a screen that scrolls: the way back, and a title
export function NavBar({ title, nav }) {
  return html`<header class="navbar">
    <button class="disc" aria-label="Back" onClick=${press(() => nav.back())}><${BackIcon} /></button>
    <h1>${title}</h1>
  </header>`;
}

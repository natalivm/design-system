/* Navigation: screens are layers that slide over each other, the way a native app's do, and the address (#/referral/friend/2) says
   where you are, so a link, a home-screen shortcut and the system back all work.

   A path is a stack: /referral/friend/2 is Home, then the invite hub, then the friend's page, so back from the friend lands on the hub even
   when the app was opened straight onto it. Screens are Preact components; a route is { pattern, screen }, and pattern may have :params.

     const nav = createNav(layersEl, routes)
     nav.go("/referral")        push (adds a history entry)
     nav.back()                 pop (the history entry, or, for a link that opened deep, up one level)
     nav.replace("/")           swap without an animation
     nav.home()                 back to the Home, through the history entries that led here (never a new one)
     nav.path / nav.route       where we are; nav.subscribe(fn) hears every change (core/store.js)

   In a frame (the website's Flows tab frames the app once per flow, every flow on one page) the app adds no history entries. A frame's
   history is the page's: an entry the app pushed sits among the page's own and the other frames', so a step back could land on one of
   theirs (the website jumped to its first flow, the onboarding, when Back in the Help's chat landed on the page's #onboarding), and the
   page's own Back stepped the app. There, go, back and home rewrite the one entry the app has: its trail says what back and home reach. */
import { html, render } from "../../vendor/htm-preact.js";
import { isIOS, installed } from "./platform.js";
import { createStore } from "./store.js";

function compile(pattern) {
  const names = [], re = pattern.replace(/\/:([a-z]+)/g, (_, n) => { names.push(n); return "/([^/]+)"; });
  return { re: new RegExp("^" + re + "$"), names };
}

export function createNav(layersEl, routes) {
  const table = routes.map((r) => ({ ...r, ...compile(r.pattern) }));
  const layers = [];   // [{ path, route, params, el }], bottom first
  const store = createStore();
  let swiped = false;

  const match = (path) => {
    for (const r of table) { const m = r.re.exec(path); if (m) return { route: r, params: Object.fromEntries(r.names.map((n, i) => [n, decodeURIComponent(m[i + 1])])) }; }
    return null;
  };
  const here = () => (location.hash.replace(/^#/, "") || "/").replace(/\/+$/, "") || "/";
  // the paths of the history entries the app made, up to this one (each entry carries its own), so home() knows how far back the Home is
  const trail = () => (history.state && history.state.trail) || [here()];
  // framed (see above): the history entries are not the app's alone
  const framed = window.parent !== window;
  // framed, k entries back on the trail, where history.go(-k) would have gone: the entry is rewritten, and the screens slide as they do on Back
  function rewind(k) {
    const t = trail().slice(0, -k), app = ((history.state && history.state.app) || 0) - k;
    history.replaceState(app > 0 ? { app, trail: t } : { trail: t }, "", "#" + t[t.length - 1]);
    sync();
  }
  // the stack for a path: every prefix of it that is a screen
  function stackFor(path) {
    const parts = path.split("/").filter(Boolean), out = [];
    for (let i = 0; i <= parts.length; i++) {
      const p = "/" + parts.slice(0, i).join("/"), m = match(p);
      if (m) out.push({ path: p, route: m.route, params: m.params });
    }
    return out;
  }

  function mount(entry, cls) {
    const el = document.createElement("div");
    el.className = "layer " + cls;
    layersEl.appendChild(el);
    render(html`<${entry.route.screen} params=${entry.params} nav=${api} />`, el);
    return { ...entry, el };
  }
  function destroy(l) { render(null, l.el); l.el.remove(); }
  // only the layer under the top one needs to be there to slide back to; the rest are hidden
  function settle() {
    layers.forEach((l, i) => {
      l.el.classList.toggle("hide", i < layers.length - 2);
      l.el.classList.toggle("under", i === layers.length - 2);
    });
  }

  function sync() {
    const next = stackFor(here());
    if (!next.length) { location.replace("#/"); return; }
    const end = next[next.length - 1].path;
    if (end !== here()) history.replaceState(history.state, "", "#" + end);   // e.g. a link to a screen that no longer exists
    let i = 0;
    while (i < layers.length && i < next.length && layers[i].path === next[i].path) i++;
    const animate = !swiped && layers.length > 0;
    if (i === layers.length && i === next.length) return;                         // nowhere new
    // pop what is no longer in the stack; the top one slides out, the rest go at once
    const gone = layers.splice(i);
    gone.slice(0, -1).forEach(destroy);
    const top = gone[gone.length - 1];
    const pushing = next.length > i;
    if (top) {
      if (animate && !pushing) { top.el.classList.remove("on"); top.el.classList.add("leave"); const t = top; setTimeout(() => destroy(t), 450); }
      else destroy(top);
    }
    // push what is new: the last one slides in, the ones before it are simply there
    next.slice(i).forEach((entry, k, all) => {
      const last = k === all.length - 1;
      const l = mount(entry, animate && last && i > 0 && gone.length === 0 ? "" : "on");
      layers.push(l);
      if (l.el.className.indexOf(" on") < 0) { void l.el.offsetWidth; requestAnimationFrame(() => l.el.classList.add("on")); }
    });
    swiped = false;
    settle();
    store.emit();
  }

  // ---- the swipe from the left edge (an installed iPhone app has no back of its own) ----
  const edge = document.getElementById("edge") || Object.assign(document.createElement("div"), { id: "edge" });
  if (!edge.parentNode) layersEl.parentNode.appendChild(edge);
  function edgeSwipe() {
    let x0 = 0, y0 = 0, dx = 0, on = false, top, below;
    const w = () => layersEl.clientWidth;
    edge.addEventListener("touchstart", (e) => {
      if (layers.length < 2) return;
      const t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; dx = 0; on = true;
      top = layers[layers.length - 1].el; below = layers[layers.length - 2].el; top.classList.add("drag"); below.classList.add("drag");
    }, { passive: true });
    edge.addEventListener("touchmove", (e) => {
      if (!on) return;
      const t = e.touches[0]; dx = Math.max(0, t.clientX - x0);
      top.style.transform = `translateX(${dx}px)`;
      below.style.transform = `translateX(${-26 + 26 * Math.min(1, dx / w())}%)`;
      below.style.filter = `brightness(${.8 + .2 * Math.min(1, dx / w())})`;
    }, { passive: true });
    const end = () => {
      if (!on) return; on = false;
      const done = dx > w() * .33;
      top.classList.remove("drag"); below.classList.remove("drag");
      top.style.transform = done ? "translateX(100%)" : "";
      // let go far enough: the screen below goes on to its place from where the finger left it (not back under, to slide in again)
      if (done) below.classList.remove("under");
      below.style.transform = ""; below.style.filter = "";
      if (done) { swiped = true; setTimeout(() => history.back(), 360); }
    };
    edge.addEventListener("touchend", end); edge.addEventListener("touchcancel", end);
  }
  if (isIOS && installed) edgeSwipe(); else edge.hidden = true;

  const api = {
    get path() { return here(); },
    get route() { const l = layers[layers.length - 1]; return l ? l.route : null; },
    get depth() { return layers.length; },
    subscribe: store.subscribe,
    get version() { return store.version; },
    go(path) {
      const state = { app: (history.state && history.state.app || 0) + 1, trail: [...trail(), path] };
      if (framed) history.replaceState(state, "", "#" + path); else history.pushState(state, "", "#" + path);
      sync();
    },
    replace(path) { history.replaceState({ ...history.state, trail: [...trail().slice(0, -1), path] }, "", "#" + path); swiped = true; sync(); },
    home() {
      const t = trail(), k = t.length - 1 - t.lastIndexOf("/");
      if (k > 0 && k < t.length) { if (framed) rewind(k); else history.go(-k); }       // the Home is k entries back: go there, as Back would
      else if (here() !== "/") { history.replaceState(null, "", "#/"); sync(); }       // opened deep, by a link: the Home in its place
    },
    back() {
      if (history.state && history.state.app) { if (framed) rewind(1); else history.back(); return; }   // we pushed it: step back through history
      const up = stackFor(here()); const parent = up.length > 1 ? up[up.length - 2].path : "/";   // opened by a link: up one level
      history.replaceState(null, "", "#" + parent); sync();
    },
  };
  // a back the browser has already animated (Safari's swipe, Chrome's back gesture) is not slid a second time
  window.addEventListener("popstate", (e) => { if (e.hasUAVisualTransition) swiped = true; sync(); });
  sync();
  return api;
}

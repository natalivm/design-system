/* A prototype, full screen. The prototype is the page prototype/<id> in a frame, opened in its phone mode (?play=auto or ?play=manual, see
   tools/src/kit.js), which draws just the screen. The frame is the prototype's own shape (393 x 852) as large as the window allows, so the
   screen fills it and the Back button sits on its corner.

   ?app=1 tells the prototype it is inside the app: a tick under the finger, and no menu of its own. Its menu is the app's debug dashboard: the
   prototype posts its buttons (its panel, and "Suggested next") and this screen hands them to debug.feature, so what the dashboard shows is
   what is open; a press in the dashboard is posted back and the prototype clicks the button. See K.bridge in tools/src/kit.js for the messages. */
import { html, useEffect, useRef, useState } from "../../vendor/htm-preact.js";
import { prototypes } from "../registry.js";
import { keepAwake } from "../core/platform.js";
import { startAs } from "../core/player.js";
import { cashout } from "../core/cashout.js";
import { debug } from "../core/debug.js";
import { BackIcon, press } from "../ui/kit.js";

export function Player({ params, nav }) {
  const p = prototypes.find((x) => x.id === params.id), mode = params.mode === "auto" ? "auto" : "manual";
  const [ready, setReady] = useState(false);
  const [ownBack, setOwnBack] = useState(false);   // the prototype draws a Back of its own: this one steps aside, so there is one Back in the corner
  const frame = useRef(null);
  /* A link to a prototype that is gone goes Home. Two were: the onboarding (#/prototypes/onboarding/manual), which starts a first-time
     player, and the cash out (#/prototypes/cashout/manual), which opens the real cash-out sheet for a player of a week. Both are
     the real Home now. */
  useEffect(() => {
    if (p) return;
    nav.replace("/");
    if (params.id === "onboarding") startAs(nav, "first");
    if (params.id === "cashout") { startAs(nav, "week"); cashout.show("S1"); }
  }, []);
  useEffect(() => { keepAwake(true); return () => keepAwake(false); }, []);
  useEffect(() => {
    const send = (msg) => { const w = frame.current && frame.current.contentWindow; if (w) w.postMessage(msg, location.origin); };
    const onMessage = (e) => {
      if (e.origin !== location.origin || !frame.current || e.source !== frame.current.contentWindow || !e.data) return;
      if (e.data.kit === "chrome") { setOwnBack(!!e.data.back); return; }
      if (e.data.kit !== "model") return;
      const m = e.data.model;
      debug.feature({ title: m.title, groups: m.groups.map((g) => ({ title: g.title, items: g.items.map((it) => ({ label: it.label, pick: it.pick, run: () => send({ kit: "run", i: it.i }) })) })) });
      debug.suggest(m.next && m.next.text, m.next && m.next.label, () => send({ kit: "run", i: -1 }));
    };
    window.addEventListener("message", onMessage);
    return () => { window.removeEventListener("message", onMessage); debug.feature(null); debug.suggest(null); };
  }, []);
  if (!p) return null;
  const src = `p/${p.id}.html?play=${mode}&app=1`;
  const loaded = () => { setReady(true); const w = frame.current && frame.current.contentWindow; if (w) w.postMessage({ kit: "hello" }, location.origin); };
  return html`<section class="screen player" style=${p.bg ? `--proto-bg:${p.bg}` : ""}>
    <div class="stage">
      <iframe ref=${frame} class=${ready ? "ready" : ""} src=${src} title=${p.name + " prototype"} onLoad=${loaded}></iframe>
      ${!ready && html`<p class="loading" role="status">Loading…</p>`}
    </div>
    <button class=${"disc back" + (ownBack ? " away" : "")} aria-label="Back" tabindex=${ownBack ? -1 : null} onClick=${press(() => nav.back())}><${BackIcon} /></button>
  </section>`;
}

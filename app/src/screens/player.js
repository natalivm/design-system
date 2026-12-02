/* A prototype, full screen. The prototype is the page prototype/<id> in a frame, opened in its phone mode (?play=auto or ?play=manual, see
   tools/src/kit.js), which draws just the screen and puts its own debug menu behind an "i". The frame is the prototype's own shape (393 x 852)
   as large as the window allows, so the screen fills it and the Back button sits on its corner.

   ?app=1 tells it it is inside the app (a tick under the finger); ?top=<px> is the height the status bar takes on this phone (an iPhone
   draws it over the app), so the prototype keeps its own button below it. */
import { html, useEffect, useState } from "../../vendor/htm-preact.js";
import { prototypes } from "../registry.js";
import { insets, keepAwake } from "../core/platform.js";
import { BackIcon, press } from "../ui/kit.js";

export function Player({ params, nav }) {
  const p = prototypes.find((x) => x.id === params.id), mode = params.mode === "auto" ? "auto" : "manual";
  const [ready, setReady] = useState(false);
  useEffect(() => { if (!p) nav.replace("/prototypes"); }, []);
  useEffect(() => { keepAwake(true); return () => keepAwake(false); }, []);
  if (!p) return null;
  const src = `p/${p.id}.html?play=${mode}&app=1&top=${Math.round(insets().top)}`;
  return html`<section class="screen player" style=${p.bg ? `--proto-bg:${p.bg}` : ""}>
    <div class="stage">
      <iframe class=${ready ? "ready" : ""} src=${src} title=${p.name + " prototype"} onLoad=${() => setReady(true)}></iframe>
      ${!ready && html`<p class="loading" role="status">Loading…</p>`}
    </div>
    <button class="disc back" aria-label="Back" onClick=${press(() => nav.back())}><${BackIcon} /></button>
  </section>`;
}

/* Home. For now a stand-in: the name, a way into the Prototypes shelf, and the build. The real Home comes from Figma; when it does, this
   file is where it goes, and the shelf stays reachable from it. */
import { html } from "../../vendor/htm-preact.js";
import { build, prototypes } from "../registry.js";
import { Chevron, press } from "../ui/kit.js";

export function Home({ nav }) {
  return html`<section class="screen home">
    <div class="scroll">
      <header class="home-head">
        <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M11 20.5c0 1.9 2.2 3.2 5 3.2s5-1.3 5-3.4c0-2.2-1.8-3-4.6-3.6-2.4-.5-3.6-1-3.6-2.3 0-1.4 1.5-2.3 3.4-2.3 2 0 3.4.9 3.7 2.4m-4.2-4.6v-2m0 16v-2" stroke="#8df06f" stroke-width="2" stroke-linecap="round" fill="none" /></svg>
        <h1>BestPlay</h1>
        <p>The app, built screen by screen.</p>
      </header>
      <button class="card go" onClick=${press(() => nav.go("/prototypes"))}>
        <span class="k">Prototypes</span>
        <b>${prototypes.length} working flows</b>
        <span class="d">${prototypes.map((p) => p.name).join(", ")}. Each plays by itself (Auto) or by hand (Manual), with a debug menu behind the i.</span>
        <${Chevron} />
      </button>
      <p class="build">Build ${build.id}${build.date ? " · " + build.date : ""}</p>
    </div>
  </section>`;
}

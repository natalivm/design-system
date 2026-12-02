/* Home. For now a stand-in: the name and the build. The real Home comes from Figma; when it does, this file is where it goes, and the
   screens it leads to (the prototypes among them: nav.go("/prototypes/<id>/manual")) are linked from it. Parts with class "rise" come in one
   after another when the app opens; --i is their place in the order. */
import { html } from "../../vendor/htm-preact.js";
import { build } from "../registry.js";

export function Home() {
  return html`<section class="screen home">
    <div class="scroll">
      <header class="home-head">
        <svg class="rise" style="--i:0" viewBox="0 0 32 32" aria-hidden="true"><path d="M11 20.5c0 1.9 2.2 3.2 5 3.2s5-1.3 5-3.4c0-2.2-1.8-3-4.6-3.6-2.4-.5-3.6-1-3.6-2.3 0-1.4 1.5-2.3 3.4-2.3 2 0 3.4.9 3.7 2.4m-4.2-4.6v-2m0 16v-2" stroke="#8df06f" stroke-width="2" stroke-linecap="round" fill="none" /></svg>
        <h1 class="rise" style="--i:1">BestPlay</h1>
        <p class="rise" style="--i:2">The app, built screen by screen.</p>
      </header>
      <p class="build rise" style="--i:3">Build ${build.id}${build.date ? " · " + build.date : ""}</p>
    </div>
  </section>`;
}

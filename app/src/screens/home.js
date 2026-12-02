/* Home. Two ways in, depending on who is playing: a first-time player gets the tutorials and the onboarding, a player of a week does not
   (see core/player.js for where each begins). The real Home comes from Figma; when it does, it goes here or in main.js, and these two
   choices can move into the debug dashboard ("Start from", already there). Parts with class "rise" come in one after another when the app
   opens; --i is their place in the order. */
import { html } from "../../vendor/htm-preact.js";
import { build } from "../registry.js";
import { SCENARIOS, startAs } from "../core/player.js";
import { press } from "../ui/kit.js";

const ICON = {
  first: html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3zM18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2z" /></svg>`,
  week: html`<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5.5" width="16" height="14.5" rx="2.5" /><path d="M4 10.5h16M8.5 3.5v4M15.5 3.5v4M9.7 14.2h4.6l-2 3.6" /></svg>`,
};
const GO = () => html`<svg class="go" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>`;

export function Home({ nav }) {
  return html`<section class="screen home">
    <div class="scroll">
      <header class="home-head">
        <svg class="rise" style="--i:0" viewBox="0 0 32 32" aria-hidden="true"><path d="M11 20.5c0 1.9 2.2 3.2 5 3.2s5-1.3 5-3.4c0-2.2-1.8-3-4.6-3.6-2.4-.5-3.6-1-3.6-2.3 0-1.4 1.5-2.3 3.4-2.3 2 0 3.4.9 3.7 2.4m-4.2-4.6v-2m0 16v-2" stroke="#8df06f" stroke-width="2" stroke-linecap="round" fill="none" /></svg>
        <h1 class="rise" style="--i:1">BestPlay</h1>
        <p class="rise" style="--i:2">Who is playing?</p>
      </header>
      <div class="scn-list">
        ${Object.entries(SCENARIOS).map(([id, s], k) => html`<button class="scn rise" style=${"--i:" + (3 + k)} key=${id} onClick=${press(() => startAs(nav, id))}>
          <span class="ic">${ICON[id]}</span>
          <span class="tx"><b>${s.name}</b><span class="d">${s.about}</span></span>
          <${GO} />
        </button>`)}
      </div>
      <p class="build rise" style="--i:5">Build ${build.id}${build.date ? " · " + build.date : ""}</p>
    </div>
  </section>`;
}

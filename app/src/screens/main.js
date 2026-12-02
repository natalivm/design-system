/* The app proper, for a player who is past the onboarding. A stand-in: the real Home from Figma goes here, and it reads core/player.js
   to know whether to show tutorials (a player of a week sees none). */
import { html } from "../../vendor/htm-preact.js";
import { player } from "../core/player.js";
import { NavBar } from "../ui/kit.js";

export function Main({ nav }) {
  const s = player.info || {};
  return html`<section class="screen home">
    <div class="scroll">
      <${NavBar} title=${s.name || "Home"} nav=${nav} />
      <div class="main-body">
        <p class="lead">Home</p>
        <h1 class="big">${s.name || "BestPlay"}</h1>
        <p class="note">${s.line || ""}. The Home from Figma goes here.</p>
      </div>
    </div>
  </section>`;
}

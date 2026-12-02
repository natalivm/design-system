/* The Prototypes shelf: every prototype in tools/prototypes.json, with Auto (it plays itself) and Manual (you tap through it). The list is
   generated from that file, so a new prototype appears here, and in the offline copy, as soon as it is added there. */
import { html } from "../../vendor/htm-preact.js";
import { prototypes } from "../registry.js";
import { NavBar, PlayIcon, press } from "../ui/kit.js";

export function Prototypes({ nav }) {
  return html`<section class="screen">
    <div class="scroll">
      <${NavBar} title="Prototypes" nav=${nav} />
      <ul class="list">
        ${prototypes.map((p) => html`<li class="item" key=${p.id}>
          <div><h2>${p.name}</h2><p>${p.description}</p></div>
          <div class="btns">
            <button class="btn auto" aria-label=${"Auto, " + p.name} onClick=${press(() => nav.go(`/prototypes/${p.id}/auto`))}><${PlayIcon} />Auto</button>
            <button class="btn" aria-label=${"Manual, " + p.name} onClick=${press(() => nav.go(`/prototypes/${p.id}/manual`))}>Manual</button>
          </div>
        </li>`)}
      </ul>
    </div>
  </section>`;
}

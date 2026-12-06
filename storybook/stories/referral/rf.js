/* Where a Referral part is drawn here, as in the app: a part of the pages on the page's grey inside its 44 margins (parameters PAGE, the
   frame a .screen.rf, so --u is a Figma pixel of the 1080-wide screens), a part of the layer over everything (the popups, the sheet, the
   notification) in .rfx on a stage of its size. A small part (an Avatar, a Badge, the bars) is shown on a white card (.rf-card), as it sits in
   the app. */
import { html } from "../../../app/vendor/htm-preact.js";

export const PAGE = { screen: "rf" };
export const page = (vnode) => html`<div class="sb-rf">${vnode}</div>`;
export const layer = (vnode) => html`<div class="rfx">${vnode}</div>`;

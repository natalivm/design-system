/* The pill that says where the player is with the Treasure Trove (Figma "Trove/Qualification", Status = Passed, Missed or Ended):
   Qualification Passed in cyan on You're in!, Qualification Missed in red on Oh, no!, and Event Ended, red and smaller, under the
   event's title once it has ended: on Previous rewards (Trove/Header's Ended) and on the Home event banner until the next event starts
   (Home/Event banner's Ended). One component for the three, as in Figma; the styles are .tp-qual in trove.css. x, y: where its top left
   sits, in Figma pixels of the picture it is on (--u is the screen's). */
import { html } from "../../vendor/htm-preact.js";

/** status: "passed", "missed" or "ended" (Passed and Missed 549 x 99, Ended 331 x 79) */
export const Qualification = ({ status = "passed", x = 0, y = 0 }) => {
  const ended = status === "ended", w = ended ? 331 : 549, h = ended ? 79 : 99;
  return html`<span class=${"f tp-qual " + status} style=${`--x:${x};--y:${y};--w:${w};--h:${h}`}>
    <span class="t c" style=${`--x:0;--y:${ended ? 17 : 20};--w:${w};--fs:${ended ? 36 : 48}`}>${ended ? "Event Ended" : `Qualification ${status === "passed" ? "Passed" : "Missed"}`}</span>
  </span>`;
};

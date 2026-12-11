/* The Home as the app looks today, with the Referral's banner in it (Figma "Current UI/Home screen", in "Referral components" on the page
   "Engage · Referral flow"): for testing the referral on the UI players have now. The debug menu's "Home design" switches to it (Home in
   screens/home.js draws this when home.state.ui is "current", for a player of a week and, on the website, in the Referral flow only).

   The current UI is not built from our library (its parts are another file's, its colours loose), so it is pictures here, exported from
   that frame (app/assets/home-current/, masters in tools/assets/home-current/): what is above the banner, what is under it and the tab bar.
   The live part is the banner between them, InviteBanner (screens/referral-ui.js), the same as on our Home. The coins and the cash in the
   picture stay as they are; the status bar keeps the picture's blue, so the page scrolls under it; Cash out opens the cash-out sheet, and the tabs go to the screens we have (Home takes the page to the top). */
import { html, useRef } from "../../vendor/htm-preact.js";
import { press } from "../ui/kit.js";
import { cashout } from "../core/cashout.js";
import { CashoutLayer } from "./cashout-ui.js";
import { InviteBanner } from "./referral-ui.js";

const A = "assets/home-current/";
// the five tabs of the picture, each a fifth of its width
const TABS = [["Home", null], ["Tasks", "/tasks"], ["Safe", "/safe"], ["Events", "/events"], ["Leaderboard", "/leaders"]];

export function CurrentHome({ nav }) {
  const scroller = useRef(null);
  const top = () => scroller.current && scroller.current.scrollTo({ top: 0, behavior: "smooth" });
  return html`<section class="screen home hc">
    <div class="hc-status"></div>
    <div class="hm-scroll hc-scroll" ref=${scroller}>
      <div class="hc-top">
        <img src=${A + "top.webp"} alt="" />
        <button class="hc-hit hc-cash" aria-label="Cash out" onClick=${press(() => cashout.open())}></button>
      </div>
      <${InviteBanner} nav=${nav} />
      <img class="hc-rest" src=${A + "rest.webp"} alt="" loading="lazy" />
    </div>
    <nav class="hc-tabs" aria-label="Main">
      <img src=${A + "tabs.webp"} alt="" />
      ${TABS.map(([label, path], i) => html`<button class="hc-hit" key=${label} style=${"--i:" + i} aria-label=${label}
        aria-current=${path ? null : "page"} onClick=${press(() => (path ? nav.go(path) : top()))}></button>`)}
    </nav>
    <${CashoutLayer} />
  </section>`;
}

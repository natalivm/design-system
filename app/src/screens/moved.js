/* An old link to a prototype the app used to open full screen (#/prototypes/<id>/auto or /manual, from Slack, Figma or a home-screen
   shortcut). All three are the app's real screens now, so the link goes there: the onboarding starts a first-time player on the Home, the
   cash out opens its sheet for a player of a week, and the referral program opens its invite hub. Anything else goes to the Home. */
import { useEffect } from "../../vendor/htm-preact.js";
import { startAs } from "../core/player.js";
import { cashout } from "../core/cashout.js";

export function Moved({ params, nav }) {
  useEffect(() => {
    nav.replace("/");
    if (params.id === "onboarding") startAs(nav, "first");
    if (params.id === "cashout") { startAs(nav, "week"); cashout.show("S1"); }
    if (params.id === "referral") { startAs(nav, "week"); nav.go("/referral"); }
  }, []);
  return null;
}

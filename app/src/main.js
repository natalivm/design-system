/* The app starts here: the screens and their routes, the debug dashboard on top, the updates, and the end of the launch animation. To add
   a screen: write it in screens/, add a route here, and link to it with nav.go("/path"). The debug dashboard (core/debug.js) shows what
   is open: a screen puts its groups in with debug.set. */
import { html, render } from "../vendor/htm-preact.js";
import { createNav } from "./core/nav.js";
import { DebugLayer, debug } from "./core/debug.js";
import { SCENARIOS, player, startAs } from "./core/player.js";
import { onboarding } from "./core/onboarding.js";
import { FLOW as FLOW_OB } from "./core/onboarding-flow.js";
import { cashout } from "./core/cashout.js";
import { FLOW as CASHOUT } from "./core/cashout-flow.js";
import { embed, startEmbed } from "./core/embed.js";
import { referral, SCENARIOS as RF_SCENARIOS, CODES as RF_CODES, LABEL as RF_LABEL } from "./core/referral.js";
import { startUpdates } from "./core/update.js";
import { Home } from "./screens/home.js";
import { Events } from "./screens/events.js";
import { Leaders } from "./screens/leaders.js";
import { Trove } from "./screens/trove.js";
import { Tasks, Safe, progress } from "./screens/tasks.js";
import { onboardingStory } from "./screens/onboarding-ui.js";
import { cashoutStory } from "./screens/cashout-ui.js";
import { Moved } from "./screens/moved.js";
import { ReferralHub, ReferralPass, ReferralWelcome, ReferralLayer, referralStory } from "./screens/referral-ui.js";

// Events and the Leaderboard open over the Home (its tabs), so back from either is the Home; the Treasure Trove opens over Events (its
// August card) and over the Home (its event banner). Tasks and the Money Safe open over the Home, from its tiles.
// The referral program's pages are stacked as they are reached: Home, the invite hub, then a friend's page or the welcome bonus. The
// prototypes the app used to open full screen (/prototypes/<id>/auto or /manual) are its real screens now: an old link goes to them.
const routes = [
  { pattern: "/", screen: Home },
  { pattern: "/events", screen: Events },
  { pattern: "/events/trove", screen: Trove },
  { pattern: "/trove", screen: Trove },   // the same page from the Home's event banner: back is the Home
  { pattern: "/leaders", screen: Leaders },
  { pattern: "/tasks", screen: Tasks },
  { pattern: "/safe", screen: Safe },
  { pattern: "/referral", screen: ReferralHub },
  { pattern: "/referral/friend/:n", screen: ReferralPass },
  { pattern: "/referral/welcome", screen: ReferralWelcome },
  { pattern: "/prototypes/:id/:mode", screen: Moved },
];

const nav = createNav(document.getElementById("layers"), routes);
const overlay = document.getElementById("overlay");
render(html`<${DebugLayer} nav=${nav} />`, overlay);

// The referral program's layer (the share sheet, the popups, the notification) goes over every screen. It is added after the debug
// dashboard is drawn, because drawing into #overlay clears whatever else is in it.
const rfHost = Object.assign(document.createElement("div"), { className: "rfx" });
overlay.appendChild(rfHost);
render(html`<${ReferralLayer} nav=${nav} />`, rfHost);

// "Start from", as in the prototypes' menus: the same two players as in the sheet Home opens with, with the chosen one lit
const scenarios = () => debug.set("scenarios", { title: "Start from", scope: ["/"], items: Object.entries(SCENARIOS).map(([id, s]) => ({ label: s.name, pick: player.scenario === id, run: () => startAs(nav, id) })) });
scenarios();
player.subscribe(scenarios);

// where to start the first-time player's onboarding from, as the prototype's menu had it
const ob = (label, scenario) => ({ label, pick: onboarding.on && onboarding.state.scenario === scenario, run: () => { player.set("first"); onboarding.start(scenario); if (nav.path !== "/") nav.go("/"); } });
// the flow's scenarios (design-system/onboarding-flow.json). "No ad available": no rewarded video loads (as when the ad network has none):
// the video icons go and the 2x coins offer cannot be taken (the states A1 and A2). A feature's groups have ids that start with its own
// ("onboarding", "onboarding-ads"): the website's web-app page shows them beside the phone (core/embed.js), the first as "Start from".
const onboardingGroup = () => {
  debug.set("onboarding", { title: "Onboarding", scope: ["/"], items: Object.entries(FLOW_OB.scenarios).map(([id, sc]) => ob(sc.name, id)) });
  debug.set("onboarding-ads", { title: "Onboarding: rewarded video", scope: ["/"], items: [
    { label: "No ad available", pick: onboarding.noAd, run: () => onboarding.setNoAd(!onboarding.noAd) }] });
};
onboardingGroup();
onboarding.subscribe(onboardingGroup);

// where the cash-out starts from: the flow's scenarios (design-system/cashout-flow.json), each on the Home with its balance
const cashGroup = () => debug.set("cashout", { title: "Cash out", scope: ["/"], items: Object.entries(CASHOUT.scenarios).map(([id, sc]) => ({
  label: sc.name, pick: cashout.state.scenario === id, run: () => { cashout.start(id); if (nav.path !== "/") nav.go("/"); } })) });
cashGroup();
cashout.subscribe(cashGroup);

// Tasks and the Money Safe: jump to any of their states (PLAY finishes one task at a time; both start with none done)
const taskGroups = () => {
  debug.set("tasks", { title: "Tasks", scope: ["/tasks"], items: [0, 1, 2, 3, 4, 5].map((n) => ({
    label: n === 0 ? "None done" : n === 5 ? "All 5 done" : `${n} of 5 done`, pick: progress.dots() === n, run: () => progress.jump("tasks", n) })) });
  debug.set("safe", { title: "Money Safe", scope: ["/safe"], items: [5, 6, 7, 8, 9, 10].map((n) => ({
    label: `${n}/10` + (n === 5 ? " (none done)" : n === 10 ? ": ready to open" : ""), pick: progress.gems() === n, run: () => progress.jump("safe", n - 5) })) });
};
taskGroups();
progress.subscribe(taskGroups);


// The referral program, for a player of a week: where to start it from, what makes it happen (a friend joins, time passes), and the
// codes to try (the three lists are core/referral.js's). They are in the dashboard on the Home and on its pages, with "Suggested next" and
// its dot on the "i", and so beside the phone on the website's web-app page.
const RF_SCOPE = ["/", "/referral", "/referral/friend/:n", "/referral/welcome"];
const RF_ROUTE = { "/referral": "hub", "/referral/friend/:n": "pass", "/referral/welcome": "welcome" };
const rfPattern = () => (nav.route && nav.route.pattern) || "";
const rfWhere = () => ({ route: RF_ROUTE[rfPattern()] || "home" });
const rfLive = () => player.scenario === "week" && referral.on;
// from the Home a link or a start slides the page in; from one of the pages it swaps in place (never a second history entry for the same page)
const rfGo = (to) => { if (nav.path === to) return; if (nav.path === "/") nav.go(to); else nav.replace(to); };
const rfStart = (id) => () => { referral.start(id); rfGo(referral.pathFor(id)); };
const rfAct = (id) => ({ label: RF_LABEL[id], run: () => { const to = referral.sim(id); if (to) rfGo(to); } });
let rfMine = false;   // is the "Suggested next" on the dashboard the referral's?
function rfRefresh() {
  if (!rfLive()) { debug.remove("referral"); debug.remove("referral-act"); debug.remove("referral-codes"); }
  else {
    const now = referral.state && referral.state.scn, hint = referral.hint(rfWhere());
    debug.set("referral", { title: "Referral", scope: RF_SCOPE, items: RF_SCENARIOS.map((x) => ({ label: x.label, pick: now === x.id, run: rfStart(x.id) })) });
    debug.set("referral-act", { title: "Referral: make it happen", scope: RF_SCOPE, items: Object.keys(RF_LABEL).map((id) => ({ ...rfAct(id), pick: !!hint && hint.pick === id })) });
    debug.set("referral-codes", { title: "Referral: try a code", scope: RF_SCOPE, items: RF_CODES.map(([label, code]) => ({ label, run: () => referral.tryCode(code, rfWhere()) })) });
  }
  const here = RF_SCOPE.includes(rfPattern());
  if (rfLive() && here) {
    const h = referral.hint(rfWhere());
    if (h) { rfMine = true; debug.suggest(h.text, h.label, h.pick ? () => rfAct(h.pick).run() : null, "referral"); return; }
  }
  if (rfMine) { rfMine = false; debug.suggest(null); }
}
let rfLater = 0;
const rfSoon = () => { clearTimeout(rfLater); rfLater = setTimeout(rfRefresh, 520); };   // a screen leaving takes its own hint away about half a second after
referral.subscribe(rfRefresh);
player.subscribe(rfRefresh);
nav.subscribe(() => { rfRefresh(); rfSoon(); });
rfRefresh();

// A player of a week who comes back (the choice is kept) or opens a link straight onto one of the pages has the program running
if (player.scenario === "week" && !referral.on) referral.start("invite");

if (!embed) startUpdates();   // framed by the website, an update must not reload the frame

// The launch animation (index.html, styles.css) plays for about 1.2 s from the first paint. Home is already there underneath; when the
// animation has had its time the splash fades out and Home's parts rise in (#app.launched). A slow start only shortens the wait.
const SPLASH_MS = embed ? 0 : matchMedia("(prefers-reduced-motion: reduce)").matches ? 450 : 1300;
const painted = performance.getEntriesByType("paint").map((e) => e.startTime).filter(Boolean);
const since = painted.length ? Math.min(...painted) : performance.now();   // not painted yet (rare): it plays in full from now
setTimeout(() => {
  document.getElementById("app").classList.add("launched");
  const splash = document.getElementById("splash");
  if (splash) { splash.classList.add("gone"); setTimeout(() => splash.remove(), 450); }
}, Math.max(0, SPLASH_MS - (performance.now() - since)));
// framed by the website's web-app page (core/embed.js): a flow, on the Home, with its part of the debug menu beside the phone. The
// onboarding is a first-time player's; the cash-out is shown on the Home of a player of a week, with no onboarding over it. The referral
// program is a player of a week's too, with the cash at its start each time (a claim adds to it); it has no states to open, only scenarios.
const homeFirst = () => { if (nav.path !== "/") nav.replace("/"); };
const referralMachine = {
  start: (id = "invite") => { if (!RF_SCENARIOS.some((x) => x.id === id)) throw new Error(id); referral.start(id); rfGo(referral.pathFor(id)); },
  show: () => false,
  stateId: () => null,
  subscribe: (f) => referral.subscribe(f),
};
if (embed) startEmbed({
  onboarding: { name: "Onboarding", machine: onboarding, scenario: () => onboarding.state && onboarding.state.scenario,
    setup: () => { player.set("first"); homeFirst(); }, story: onboardingStory },
  cashout: { name: "Cash out", machine: cashout, scenario: () => cashout.state && cashout.state.scenario,
    setup: () => { player.set("week"); onboarding.stop(); homeFirst(); }, story: cashoutStory },
  referral: { name: "Referral", machine: referralMachine, scenario: () => referral.state && referral.state.scn,
    setup: () => { player.set("week"); onboarding.stop(); cashout.start("earned"); homeFirst(); },
    story: () => referralStory(nav, (id) => rfAct(id).run()) },
}, nav);

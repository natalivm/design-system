/* The Home, from the Figma design: coins, the convert timer and Cash out on top; the event, today's goal, the three tiles, the ad and the
   games scrolling under them; the tabs at the bottom. home.css says how it is sized, home-cards.js has the parts that scroll.

   What opens what: Cash out opens the cash-out sheet over this Home (core/cashout.js, screens/cashout-ui.js: the Figma page "Home - Cash
   out"), and its amount is the cash-out's balance, grey at $0.00; today's goal ("Double Your Coins") opens the 2x coins prototype; the
   rest says what is coming next (ui/toast.js) until its screen is built.

   When the app opens, a sheet over the Home asks who is playing (core/player.js): a first-time player gets the onboarding (core/onboarding.js:
   its missions card sits above the Tasks and Money Safe tiles, and its coach marks and popups come over this Home), a player of a week gets
   none of it. Closing the sheet without choosing keeps whoever played last. It asks once a launch, and only when the app opened on Home (a link or a shortcut into a prototype goes straight there).
   The same two are in the debug dashboard ("Start from", main.js) for switching later. In a phone's browser the sheet also has an Install
   button under the two players (ui/install-block.js), because Chrome often does not show its own install popup. */
import { html, useState, useEffect, useRef } from "../../vendor/htm-preact.js";
import { SCENARIOS, player, startAs } from "../core/player.js";
import { embed } from "../core/embed.js";
import { money } from "../core/onboarding.js";
import { usd } from "../core/referral.js";
import { press } from "../ui/kit.js";
import { soon } from "../ui/toast.js";
import { InstallBlock } from "../ui/install-block.js";
import { TopStrip, Banner, Goal, Missions, Ad, Recent, Games, Offer } from "./home-cards.js";
import { MissionCard, OnboardingLayer, useOnboarding } from "./onboarding-ui.js";
import { cashout, cash } from "../core/cashout.js";
import { CashoutLayer, useCashout } from "./cashout-ui.js";
import { InviteBanner, useReferral } from "./referral-ui.js";

const A = (f) => "assets/home/" + f;
const ONBOARDING_CASH = 5.37;   // what a first-time player's Cash out button shows (the Figma page "Home - Onboarding")
const openedOnHome = !location.hash || location.hash === "#/" || location.hash === "#";
let asked = false;

const ICON = {
  first: html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3zM18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2z" /></svg>`,
  week: html`<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5.5" width="16" height="14.5" rx="2.5" /><path d="M4 10.5h16M8.5 3.5v4M15.5 3.5v4M9.7 14.2h4.6l-2 3.6" /></svg>`,
};

// the four tabs; the icon of each is placed as the design has it (x, y, w, h in the tab's own box)
const TABS = [
  { id: "home", label: "Home", src: "tab-home.svg", at: [11.52, 11.52, 69.12, 69.12] },
  { id: "events", label: "Events", src: "tab-events.svg", at: [11.57, 11.58, 69, 69] },
  { id: "leaders", label: "Leaderboard", src: "tab-leaders.svg", at: [3.89, 1.2, 84, 92] },
  { id: "profile", label: "Profile", src: "tab-profile.svg", at: [11.52, 11.52, 69.12, 69.12] },
];

function StartSheet({ nav, state, close, dismiss }) {
  const pick = (id) => () => { close(); startAs(nav, id); };
  return html`<div class=${"sheet-wrap " + (state === "in" ? "in" : "")}>
    <div class="sheet-scrim" onClick=${dismiss}></div>
    <section class="sheet" role="dialog" aria-label="Who is playing?">
      <i class="grab"></i>
      <h2>Who is playing?</h2>
      <p class="lead">Pick who the app starts as. You can switch any time from the “i” menu.</p>
      ${Object.entries(SCENARIOS).map(([id, s]) => html`<button class=${"opt" + (player.scenario === id ? " cur" : "")} key=${id} onClick=${press(pick(id))}>
        <span class="ic">${ICON[id]}</span>
        <span class="tx"><b>${s.name}</b><span class="d">${s.about}</span></span>
        <svg class="go" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
      </button>`)}
      <${InstallBlock} />
    </section>
  </div>`;
}

// the balance in the top bar: the Home's own number, or the onboarding's, which counts up when coins land
function useBalance(to, run) {
  const [v, setV] = useState(to), shown = useRef(to), lastRun = useRef(run);
  shown.current = v;
  useEffect(() => {
    if (to == null) { setV(null); return; }
    const again = lastRun.current !== run; lastRun.current = run;   // a new run starts at its own number at once
    const from = shown.current == null || again ? to : shown.current;
    if (from >= to || matchMedia("(prefers-reduced-motion: reduce)").matches) { setV(to); return; }   // it only counts up; a new run starts at once
    let raf = 0, t0 = 0;
    const start = setTimeout(() => {   // the coins take a moment to get there
      const f = (ts) => { t0 = t0 || ts; const p = Math.min(1, (ts - t0) / 800); setV(Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(f); };
      raf = requestAnimationFrame(f);
    }, 700);
    return () => { clearTimeout(start); cancelAnimationFrame(raf); };
  }, [to]);
  return v;
}

export function Home({ nav }) {
  // "" (not asking), "in" (the sheet is up), "out" (on its way down)
  const [sheet, setSheet] = useState(() => { if (embed || !openedOnHome || asked) return ""; asked = true; return "in"; });
  const scroller = useRef(null);
  const close = () => { setSheet("out"); setTimeout(() => setSheet(""), 500); };
  const dismiss = () => { close(); startAs(nav, player.scenario || "week"); };   // closed without choosing: the same player as last time
  const go = (path) => () => nav.go(path);
  // the balances. Coins: the onboarding's for a first-time player, the Referral's for a player of a week (both start from the Home's own
  // number and count up as coins land). Cash: one wallet, the cash-out's (core/cashout.js), which the Cash out sheet pays out and the
  // Referral's claims add to; a first-time player's button shows the onboarding's amount, and the sheet says the same.
  const ob = useOnboarding(), rf = useReferral(), co = useCashout();
  const own = ob ? ob.coins : rf ? rf.coins : null;
  const shown = useBalance(own, ob ? ob.id : rf ? rf.id : 0);
  const balance = ob ? ONBOARDING_CASH : co.balance;
  const coins = own != null ? money(shown == null ? own : shown) : "5.900.378", amount = cash(balance);

  return html`<section class="screen home">
    <${TopStrip} coins=${coins} cash=${amount} zero=${!(balance > 0)} onCash=${() => cashout.open(ob ? ONBOARDING_CASH : null)} />

    <div class="hm-scroll" ref=${scroller}>
      <${Banner} onOpen=${soon("Events")} onInfo=${soon("Event rules")} />
      <${Goal} onOpen=${go("/prototypes/boost/manual")} />
      <${InviteBanner} nav=${nav} />
      <${MissionCard} />
      <${Missions} onTasks=${soon("Tasks")} onSafe=${soon("Money Safe")} onSpin=${soon("Roulette")} />
      <${Ad} onOpen=${soon("Watch a video")} />
      <${Recent} onOpen=${(name) => soon(name)()} />
      <${Games} onOpen=${(name) => soon(name)()} />
      <${Offer} onOpen=${soon("Unique Deals")} />
    </div>

    <nav class="hm-tabs" aria-label="Main">
      ${TABS.map((t) => html`<button class=${"hm-btn tab" + (t.id === "home" ? " on" : "")} key=${t.id} aria-current=${t.id === "home" ? "page" : null}
        onClick=${press(t.id === "home" ? () => scroller.current && scroller.current.scrollTo({ top: 0, behavior: "smooth" }) : soon(t.label))}>
        <img style=${`left:calc(${t.at[0]} * var(--u));top:calc(${t.at[1]} * var(--u));width:calc(${t.at[2]} * var(--u));height:calc(${t.at[3]} * var(--u))`} src=${A(t.src)} alt="" />
        <span>${t.label}</span>
      </button>`)}
    </nav>

    <${OnboardingLayer} scroller=${scroller} />
    <${CashoutLayer} />
    ${sheet && html`<${StartSheet} nav=${nav} state=${sheet} close=${close} dismiss=${dismiss} />`}
  </section>`;
}

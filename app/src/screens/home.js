/* The Home, from the Figma design (Home/Screen, which the frames "Home screen" and "Home screen - Convert sooner" are instances of, and
   Home/Page, the part that scrolls, which "Home screen - full length" is an instance of: Home and HomePage below): coins, the time to the next conversion
   and Cash out on top; Convert sooner (while boosts are left), the event, the Streak and Double your coins, the 2x coins, Watch & Earn, the
   three tiles, the ad and the games scrolling under them; the tabs at the bottom. home.css says how it is sized, home-cards.js has the
   parts that scroll, core/home.js what the Home keeps (the boosts, the videos watched, when the Trove was last opened).

   What opens what: the event banner and the Events tab open Events (screens/events.js), the Leaderboard tab the Leaderboard
   (screens/leaders.js); Cash out opens the cash-out sheet over this Home (core/cashout.js, screens/cashout-ui.js: the Figma page "Home -
   Cash out"), and its amount is the cash-out's balance, grey at $0.00. Convert sooner's -1h and Watch & Earn's Go! play a rewarded video
   (Rewarded video over the dim, as in the onboarding): -1h takes an hour off the conversion, Go! fills one more of the ten, and ten open the
   giftbox. The rest (the Streak, Double your coins, the giftbox) says what is coming next (ui/toast.js) until its screen is built. The tabs
   are ui/tab-bar.js, shared with Events and the Leaderboard.

   When the app opens, a sheet over the Home asks who is playing (core/player.js): a first-time player gets the onboarding (core/onboarding.js:
   its missions card, then its 2x coins, sits under the Streak and Double your coins, and its coach marks and popups come over this Home),
   a first-time player of the cash version gets it paying cash, with the first cash out's bar under the top strip, the Turn on alerts card
   under the missions card and their popups (core/first-cash.js, screens/first-cash-ui.js), and a player of a week gets none of it (no 2x
   coins either: it is the onboarding's), and gets Convert sooner instead. Closing the sheet without choosing keeps whoever played last. It asks once a launch, and only when the app opened on Home (a link straight into another screen goes there).
   The same two are in the debug dashboard ("Start from", homeFeature below) for switching later. In a phone's browser the sheet also has an Install
   button under the two players (ui/install-block.js), because Chrome often does not show its own install popup. */
import { html, useState, useRef, useEffect } from "../../vendor/htm-preact.js";
import { SCENARIOS, player, startAs } from "../core/player.js";
import { embed } from "../core/embed.js";
import { fmt } from "../core/format.js";
import { press, useCount } from "../ui/kit.js";
import { soon } from "../ui/toast.js";
import { InstallBlock } from "../ui/install-block.js";
import { TabBar } from "../ui/tab-bar.js";
import { TopStrip, ConvertSooner, Banner, StreakRow, WatchEarn, Missions, Ad, Recent, Games, Offer } from "./home-cards.js";
import { MissionCard, OnboardingLayer, useOnboarding } from "./onboarding-ui.js";
import { cashout } from "../core/cashout.js";
import { progress } from "../core/progress.js";
import { useStore } from "../core/store.js";
import { CashoutLayer, useCashout } from "./cashout-ui.js";
import { FirstCashRow, AlertsRow, FirstCashLayer } from "./first-cash-ui.js";
import { InviteBanner, useReferral } from "./referral-ui.js";
import { CurrentHome } from "./home-current.js";
import { roulette, left } from "../core/roulette.js";
import { RouletteLayer, useRoulette } from "./roulette-ui.js";
import { debug } from "../core/debug.js";
import { home, BOOSTS, VIDEOS } from "../core/home.js";
import { FLOW } from "../core/onboarding-flow.js";
import { WaitLine } from "../ui/onboarding-parts.js";

// the debug dashboard's "Start from": the same two players as in the sheet, with the chosen one lit; and the Home's own states: Convert
// sooner with its boosts or gone (the two Figma frames) and Watch & Earn empty, as designed and full (three states of progress). main.js
// calls it once.
export function homeFeature(nav) {
  const group = () => {
    debug.set("scenarios", { title: "Start from", scope: ["/"], items: Object.entries(SCENARIOS).map(([id, s]) => ({
      label: s.name, pick: player.scenario === id, run: () => startAs(nav, id) })) });
    const st = home.state;
    debug.set("home-sooner", { title: "Convert sooner", scope: ["/"], items: [
      { label: `${BOOSTS} boosts left`, pick: st.boosts === BOOSTS, run: () => home.setBoosts(BOOSTS) },
      { label: "1 boost left", pick: st.boosts === 1, run: () => home.setBoosts(1) },
      { label: "None left (no strip)", pick: st.boosts === 0, run: () => home.setBoosts(0) }] });
    debug.set("home-watch", { title: "Watch & Earn", scope: ["/"], items: [0, 6, VIDEOS].map((n) => (
      { label: `${n}/${VIDEOS}`, pick: st.watched === n, run: () => home.setWatched(n) })) });
  };
  group();
  player.subscribe(group);
  home.subscribe(group);
}

const openedOnHome = !location.hash || location.hash === "#/" || location.hash === "#";
let asked = false;
const FOLD_MS = 1500;   // Convert sooner folding away after its last boost (.fold in home.css: .9 s, then .45 s)

const ICON = {
  first: html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3zM18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2z" /></svg>`,
  cash: html`<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="6" width="19" height="12" rx="2.5" /><circle cx="12" cy="12" r="2.8" /><path d="M6 9.5v5M18 9.5v5" /></svg>`,
  week: html`<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5.5" width="16" height="14.5" rx="2.5" /><path d="M4 10.5h16M8.5 3.5v4M15.5 3.5v4M9.7 14.2h4.6l-2 3.6" /></svg>`,
};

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

/** the Home's page (Figma "Home/Page"), the part that scrolls under the top strip, top to bottom: Convert sooner, the event banner, the
    Streak and Double your coins, the Referral's banner, the onboarding's card, the Turn on alerts card (alerts: the Home passes AlertsRow,
    there for the cash onboarding's player while notifications are off), Watch & Earn, the three tiles, the ad, Keep Playing, the
    games and the offer wall. Each part's gap above it and its left offset are home.css's, Figma's rows' top and left padding (the banner
    22 under the top strip, 10 under Convert sooner). sooner: the boosts left, none for no Convert sooner (Figma "Convert sooner"); invite:
    the Referral's banner or nothing (Figma "Invite banner": the Home passes InviteBanner, there while a friend flow is on); boost: the
    onboarding's 2x coins is on, and the tiles and the ad wear its badge */
export function HomePage({ nav, sooner = 0, invite = null, alerts = null, boost = false }) {
  useStore(home);
  useStore(progress);   // the tiles say how far Tasks and the Money Safe are
  const hs = home.state, rl = useRoulette();
  const go = (path) => () => nav.go(path);
  // none left: Convert sooner stays a moment, folding away once the last hour has landed on the time (.fold, home.css), and what is under
  // it moves up, rather than going at once
  const had = useRef(sooner), [folding, setFolding] = useState(false);
  const leaving = sooner === 0 && (folding || had.current > 0);
  useEffect(() => {
    const was = had.current; had.current = sooner;
    if (!(was > 0 && sooner === 0)) { setFolding(false); return; }
    setFolding(true);
    const t = setTimeout(() => setFolding(false), FOLD_MS);
    return () => clearTimeout(t);
  }, [sooner]);
  return html`
    ${(sooner > 0 || leaving) && html`<${ConvertSooner} boosts=${sooner} busy=${!!hs.ad} fold=${leaving} onBoost=${() => home.boost()} />`}
    <${Banner} onOpen=${() => nav.go("/trove")} onRewards=${() => nav.go("/trove/rewards")} />
    <${StreakRow} onStreak=${soon("Streak")} onDouble=${soon("Double Your Coins")} />
    ${invite}
    <${MissionCard} />
    ${alerts}
    <${WatchEarn} watched=${hs.watched} of=${VIDEOS} busy=${!!hs.ad} onGo=${() => home.watch(soon("Giftbox"))} />
    <${Missions} tasks=${progress.dots()} gems=${progress.gems()} onTasks=${go("/tasks")} onSafe=${go("/safe")} onSpin=${() => roulette.open()} boost=${boost} refresh=${left(rl) > 0 ? null : rl.back} />
    <${Ad} onOpen=${soon("Watch a video")} boost=${boost} />
    <${Recent} onOpen=${(name) => soon(name)()} />
    <${Games} onOpen=${(name) => soon(name)()} />
    <${Offer} onOpen=${soon("Unique Deals")} />`;
}

/** the Home screen: ours (NewHome), or the app as it is today with the Referral's banner (CurrentHome in home-current.js), as the debug
    menu's "Home design" says (home.state.ui). The current UI is the Referral's test, so only a player of a week has it, and on the
    website only the Referral flow: the choice is kept on the device, and every other flow (the onboarding, the Treasure Trove, the Help)
    plays on our Home, whatever was picked there. */
const currentUi = () => home.state.ui === "current" && player.scenario === "week" && (!embed || embed.flow === "referral");
export function Home(props) {
  useStore(home); useStore(player);
  return currentUi() ? html`<${CurrentHome} nav=${props.nav} />` : html`<${NewHome} ...${props} />`;
}

/** our Home (Figma "Home/Screen"): the top strip, HomePage scrolling under it, the tabs; ask: put up the "who is playing" sheet
    when the app opened on Home (off in the Storybook) */
function NewHome({ nav, ask = true }) {
  // "" (not asking), "in" (the sheet is up), "out" (on its way down)
  const [sheet, setSheet] = useState(() => { if (!ask || embed || !openedOnHome || asked) return ""; asked = true; return "in"; });
  const scroller = useRef(null);
  const close = () => { setSheet("out"); setTimeout(() => setSheet(""), 500); };
  const dismiss = () => { close(); startAs(nav, player.scenario || "week"); };   // closed without choosing: the same player as last time
  // the balances. Coins: the onboarding's for a first-time player, the Referral's for a player of a week (both start from the Home's own
  // number and count up as coins land), plus what the Cash Roulette has paid (core/roulette.js). Cash: one wallet, the cash-out's
  // (core/cashout.js), which the Cash out sheet pays out and the Referral's claims and the Roulette's $2 add to; a first-time player's
  // starts with the onboarding's amount (become() in core/player.js).
  const ob = useOnboarding(), rf = useReferral(), co = useCashout(), rl = useRoulette();
  useStore(home);
  const hs = home.state, week = !ob;   // a player of a week: Convert sooner; a first-time player has the onboarding's card
  const boost = !!ob && ob.card === "on";   // the onboarding's 2x coins: the tiles and the ad wear its badge while it runs (Figma D7, D8)
  const own = ob ? ob.coins : rf ? rf.coins : null, total = (own == null ? 5900378 : own) + rl.coins;
  // the balance counts up when coins land, once they get there; a new run starts at its own number at once
  const shown = useCount(total, { ms: 800, delay: 700, up: true, run: ob ? ob.id : rf ? rf.id : 0 });
  const balance = co.balance;
  const coins = fmt.coins(shown == null ? total : shown), amount = fmt.cash(balance);

  return html`<section class="screen home">
    <${TopStrip} coins=${coins} cash=${amount} zero=${!(balance > 0)} boosted=${hs.boosted} onCash=${() => cashout.open()} below=${html`<${FirstCashRow} />`} />

    <div class="hm-scroll" ref=${scroller}>
      <${HomePage} nav=${nav} sooner=${week ? hs.boosts : 0} invite=${html`<${InviteBanner} nav=${nav} />`} alerts=${html`<${AlertsRow} />`} boost=${boost} />
    </div>

    <${TabBar} nav=${nav} on="home" onTop=${() => scroller.current && scroller.current.scrollTo({ top: 0, behavior: "smooth" })} />

    <${OnboardingLayer} scroller=${scroller} />
    <${FirstCashLayer} />
    ${hs.ad && html`<div class="ob-layer"><${WaitLine} line=${FLOW.video.title} /></div>`}
    <${CashoutLayer} />
    <${RouletteLayer} />
    ${sheet && html`<${StartSheet} nav=${nav} state=${sheet} close=${close} dismiss=${dismiss} />`}
  </section>`;
}

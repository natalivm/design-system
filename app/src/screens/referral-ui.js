/* What the referral program looks like in the app (the logic is core/referral.js, a small state machine; these only draw what it says and
   call its actions): the invite banner on the Home, the three pages (the invite hub with My referrals, a friend's page, the welcome bonus)
   and the layer over everything with the share sheet (only where the browser has no share menu of its own), the popups and the notification, and
   the story Play taps through (referralStory). It is the Figma section "Referral components" and the screens "Referral screens" (page
   "Engage · Referral flow"), drawn as the Home is: Figma pixels times --u, the shared palette, the text styles (referral.css has every
   style). Each part says which Figma component it is. */
import { html, useState, useEffect, useRef } from "../../vendor/htm-preact.js";
import { referral, hooks, SCENARIOS, LABEL, CODES, FR, ME, MY_CODE, FRIEND_CODE, LINK, SHARE, SHARE_TITLE, MSG, stateOf, nDone, readyOf, nextTarget, readyCash, readyCount, earnedCash, earnedCoins, ago, frStatus, frRank, bannerKind } from "../core/referral.js";
import { fmt } from "../core/format.js";
import { debug } from "../core/debug.js";
import { player, become } from "../core/player.js";
import { press, BackIcon, Fragment, useCount } from "../ui/kit.js";
import { reducedMotion } from "../core/platform.js";
import { rectOf, flyTo } from "../ui/fly.js";
import { TopStrip } from "./home-cards.js";
import { useStore } from "../core/store.js";
import { home } from "../core/home.js";

hooks.rect = rectOf;
hooks.flyTo = flyTo;

const R = (f) => "assets/referral/" + f, H = (f) => "assets/home/" + f, O = (f) => "assets/onboarding/" + f;
const COIN = H("top-coin.png");   // Onboarding/Coin, the Home's coin
// which of the program's places is on top: "home", "hub" (the invite hub), "pass" (a friend's page) or "welcome" (the welcome bonus), as
// referral.hint and tryCode take it. The routes are main.js's.
const PLACE = { "/referral": "hub", "/referral/friend/:n": "pass", "/referral/welcome": "welcome" };
const placeOf = (nav) => PLACE[(nav.route && nav.route.pattern) || ""] || "home";

export function useReferral() {
  useStore(referral);
  return referral.state;
}
// a page of the program starts it when it is opened with none running (a link, a shortcut), never when it is stopped under the page.
// A first-time player has none of the program: a link to it takes them to the Home.
function useRun(nav) {
  const s = useReferral();
  useEffect(() => {
    if (referral.on) return;
    if (player.info && player.info.onboarding) nav.replace("/");   // a first-time player, of either version
    else referral.start("invite");
  }, []);
  return s;
}

// A friend's page for a friend this run does not have, or the welcome bonus with no code used (the page was reloaded and the program
// started again, or an old link): the invite hub instead of an empty page.
function useGone(nav, s, what) {
  useEffect(() => { if (s && !what) nav.replace("/referral"); }, [s && s.id, !!what]);
}

// an overlay that fades in once it is there and stays a moment after it is done with, so it fades out; v is what it showed last
function useShown(value, ms = 340) {
  const last = useRef(value), open = !!value;
  if (open) last.current = value;
  const [mounted, setMounted] = useState(open), [on, setOn] = useState(false);
  useEffect(() => {
    if (open) { setMounted(true); const r = requestAnimationFrame(() => requestAnimationFrame(() => setOn(true))); return () => cancelAnimationFrame(r); }
    setOn(false);
    const t = setTimeout(() => setMounted(false), ms);
    return () => clearTimeout(t);
  }, [open]);
  return { v: last.current, show: open || mounted, on: on && open };
}

// the icons, drawn on a 24 grid; referral.css gives them their size and colour (Figma's strokes, scaled)
const I = {
  info: html`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 11v5.5M12 7.6v.1" /></svg>`,
  chev: html`<svg class="rf-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>`,
  copy: html`<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2.5" /><path d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H15" /></svg>`,
  close: html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>`,
  check: html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l4.5 4.5L19 7.5" /></svg>`,
  gift: html`<svg viewBox="0 0 24 24" aria-hidden="true"><rect class="b" x="3.5" y="10" width="17" height="10.5" rx="1.8" /><rect class="b" x="2.5" y="7" width="19" height="4" rx="1.4" /><path class="r" d="M12 7v13.5" /><path class="r" d="M12 7c-1-3.2-5.2-3.4-5.2-1s3.6 2.2 5.2 1Zm0 0c1-3.2 5.2-3.4 5.2-1s-3.6 2.2-5.2 1Z" /></svg>`,
  warn: html`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5.5M12 16.4v.1" /></svg>`,
  link: html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" /></svg>`,
};

/* ---------- the parts: one per Figma component of "Referral components", drawn from its properties ----------
   Each takes the component's properties (a text, a boolean, a variant) and what a tap does; the pages and the layer below put them
   together from the program's state. The Storybook has a story per part (storybook/stories/referral/). */
const noop = () => {};
const lines = (t) => String(t).split("\n").map((l, i) => (i ? html`<br />${l}` : l));
const TONE = { Default: "", Done: " done", Inactive: " idle" };

// Referral/Back: the disc with the arrow (placed in the header at 22, 115.4; style moves it)
export const Back = ({ onBack = noop, style = "--x:22;--y:115.4;--w:120.9;--h:120.9" }) =>
  html`<button class="f rf-back" style=${style} aria-label="Back" onClick=${press(onBack)}><${BackIcon} /></button>`;

// Referral/Balance: the coins on alpha/black 25%, by Back: in the Header (Show balance: the welcome bonus) and over the dim of the code
// accepted, where the +200K fly to
export const Balance = ({ coins, mark, style }) => html`<div class="rf-bal" data-rf=${mark} style=${style}><span>${typeof coins === "number" ? fmt.coins(coins) : coins}</span><img src=${COIN} alt="coins" /></div>`;

// Referral/Header (Kind=Hub or Pass): blue/550 with the pattern, the two foxes, Back and the "i"; balance (a Balance) is Show balance
export function Header({ kind = "Hub", title = "Referral\nprogram", eyebrow = "Invite a friend, get", amount = "$20", perFriend = "PER\nFRIEND", balance = null, onBack = noop, onInfo = noop }) {
  const hub = kind === "Hub";
  return html`<header class=${"rf-head" + (hub ? "" : " pass")}>
    <div class="in">
      <img class="f duo" style=${`--x:612.8;--y:${hub ? 5.5 : 16.5};--w:483.7;--h:467.2`} src=${R("fox-duo.webp")} alt="" />
      ${hub
        ? html`<h1 class="t" style="--x:66;--y:230.8;--fs:72">${lines(title)}</h1>`
        : html`<div class="rf-title"><span>${eyebrow}</span><span class="row"><span class="amt">${amount}</span><span>${lines(perFriend)}</span></span></div>`}
      <${Back} onBack=${onBack} />
      <button class="f rf-info" style="--x:937.6;--y:148.9;--w:120;--h:120" aria-label="How it works" onClick=${press(onInfo)}>${I.info}</button>
      ${balance}
    </div>
  </header>`;
}

// Referral/Segments: 7 parts of Referral/Progress bar, each "done" (Fill), "ready" (Ready, a reward to claim) or anything else (Track)
export const Segments = ({ states }) => html`<div class="rf-seg" aria-hidden="true">${states.map((st, i) => html`<i key=${i} class=${st === "done" ? "on" : st === "ready" ? "rd" : ""}></i>`)}</div>`;
const segs = (p, list) => html`<${Segments} states=${list.map((_, i) => stateOf(p, i, list))} />`;

// Referral/Progress bar as the Pass card places it: the Track at its full length, the Fill as long as the progress (pct, 0 to 100)
export const ProgressBar = ({ pct }) => html`<div class="rf-bar" aria-hidden="true"><i style=${"width:" + pct + "%"}></i></div>`;

// Referral/Tabs (Selected = Invite or Referrals; Reward ready is the red pip)
export const Tabs = ({ selected = "Invite", ready = false, onTab = noop }) => html`<div class="rf-tabs" role="tablist" aria-label="Referral program">
  <button class="rf-tab" role="tab" aria-selected=${selected === "Invite"} onClick=${press(() => onTab("Invite"))}>Invite Friends</button>
  <button class="rf-tab" role="tab" aria-selected=${selected === "Referrals"} onClick=${press(() => onTab("Referrals"))}>My referrals${ready && html`<span class="pip" aria-label="Reward ready"></span>`}</button>
</div>`;

// Referral/Code ticket: your code and the copy disc
export const CodeTicket = ({ code = MY_CODE, onCopy = noop }) => html`<button class="rf-ticket" aria-label=${"Your invite code " + code + ". Tap to copy"} onClick=${press(onCopy)}>
  <span><small>Your invite code</small><b>${code}</b></span><span class="cp">${I.copy}</span>
</button>`;

// Referral/Hub card, with the Code ticket
export const HubCard = ({ amount = "$20", subtitle = "per friend through 7 milestones", friendGets = "2,000,000", code = MY_CODE, onCopy = noop }) => html`<div class="rf-hub">
  <span class="k">Earn up to</span><span class="amt">${amount}</span><p class="s">${subtitle}</p>
  <span class="gets">Your friend gets up to <b>${friendGets}</b><img src=${COIN} alt="coins" /></span>
  <${CodeTicket} code=${code} onCopy=${onCopy} />
</div>`;

// Referral/Code input (State = Empty, Filled or Error) and its Redeem button, which waits for a whole code
export const CodeInput = ({ value = "", error = false, checking = false, onInput = (v) => v, onRedeem = noop, inputRef }) => html`<div class=${"rf-fld" + (error ? " bad" : "")}>
  <input ref=${inputRef} type="text" inputmode="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Enter code" aria-label="Invite code" aria-describedby="rf-note" value=${value}
    onInput=${(e) => { e.target.value = onInput(e.target.value); }} onKeyDown=${(e) => { if (e.key === "Enter") onRedeem(); }} />
  <button class="go" disabled=${value.length < 9 || checking} onClick=${press(onRedeem)}>${checking ? "Checking" : "Redeem"}</button>
</div>`;

// Referral/Redeem box: the title, the Code input, then the Error row (Error) or the Note row (Show note)
export const RedeemBox = ({ title = "Got an invite code?", value = "", error = "", note = "", checking = false, onInput, onRedeem, inputRef }) => html`<div class="rf-card rf-redeem">
  <p>${title}</p>
  <${CodeInput} value=${value} error=${!!error} checking=${checking} onInput=${onInput} onRedeem=${onRedeem} inputRef=${inputRef} />
  ${error && html`<div class="rf-err" role="alert">${I.warn}<span>${error}</span></div>`}
  ${note && !error && html`<div class="note" id="rf-note">${I.link}<span>${note}</span></div>`}
</div>`;

// Referral/Rewards summary: Your rewards, the count and the Segments, opens the welcome bonus
export const RewardsSummary = ({ count = "2/7", states, fresh = false, onOpen = noop }) => html`<button class=${"rf-card rf-mine" + (fresh ? " fresh" : "")} onClick=${press(onOpen)}>
  <span class="rf-gift">${I.gift}</span>
  <span class="mid"><span class="row"><b>Your rewards</b><span class="n">${count}</span></span><${Segments} states=${states} /></span>
  ${I.chev}
</button>`;

// Referral/Earnings card: Cash and Coins
export const EarningsCard = ({ cash = "$0.00", coins = "75K" }) => html`<div class="rf-card rf-earn"><small>My referral earnings</small>
  <div class="two"><div class="c"><b>${cash}</b><span>Cash</span></div><i class="sep"></i><div class="c"><b>${coins}<img src=${COIN} alt="" /></b><span>Coins</span></div></div>
</div>`;

// Referral/Empty state: the fox with the phone, the title and the text
export const EmptyState = ({ title = "No friends yet", text = "Share your code. When a friend joins and plays, they show up here and you earn up to $20 each." }) =>
  html`<div class="rf-empty"><img src=${R("fox-phone.webp")} alt="" /><h3>${title}</h3><p>${text}</p></div>`;

// Referral/Section title and Referral/Note (warn: the red one, a streak that broke)
export const SectionTitle = ({ title }) => html`<h3 class="rf-h2">${title}</h3>`;
export const Note = ({ text, warn = false }) => html`<p class=${"rf-foot" + (warn ? " warn" : "")}>${text}</p>`;

// Referral/Avatar (Tone = Default, Done or Inactive) and Referral/Pill (Tone = Earned or Muted)
export const Avatar = ({ n, tone = "Default" }) => html`<span class=${"rf-av" + TONE[tone]}>${n}</span>`;
export const Pill = ({ label, tone = "Earned" }) => html`<span class=${"rf-pill" + (tone === "Muted" ? " mute" : "")}>${label}</span>`;

// Referral/Friend row: the Avatar, the name and status, Claim (its label) or a Pill, the Chevron, the Segments
export const FriendRow = ({ n, name, status, tone = "Default", claim = "", pill = null, chevron = true, states, onOpen = noop }) => html`<button class="rf-card rf-fr" onClick=${press(onOpen)}>
  <span class="top"><${Avatar} n=${n} tone=${tone} /><span class="rf-nm"><b>${name}</b><small>${status}</small></span>${claim ? html`<span class="rf-claim">${claim}</span>` : pill && html`<${Pill} ...${pill} />`}${chevron && I.chev}</span>
  <${Segments} states=${states} />
</button>`;

// Referral/Badge (State = Done, Ready or Locked) and Referral/Reward (Kind = Cash or Coins)
export const Badge = ({ n, state = "Locked" }) => html`<span class=${"rf-no" + (state === "Done" ? " done" : state === "Ready" ? " ready" : "")}>${state === "Done" ? I.check : n}</span>`;
export const Reward = ({ label = "You get:", value, kind = "Cash" }) => html`<div class="rf-rw"><span>${label}</span>${kind === "Coins" ? html`<em class="coins">${value}<img src=${COIN} alt="coins" /></em>` : html`<em>${value}</em>`}</div>`;

// Referral/Milestone row: the Badge, the title, the chips (Show progress, Show streak), the Reward, and Claim when it is Ready
export const MilestoneRow = ({ n, title, state = "Locked", progress = "", streak = "", label, value, kind, claimLabel = "Claim", onClaim = noop }) => html`<div class=${"rf-card rf-row " + state.toLowerCase()}>
  <${Badge} n=${n} state=${state} />
  <div class="tx"><b>${title}</b>${progress || streak ? html`<div class="chips2">${progress && html`<span>${progress}</span>`}${streak && html`<span>${streak}</span>`}</div>` : null}<${Reward} label=${label} value=${value} kind=${kind} /></div>
  ${state === "Ready" && html`<button class="rf-claim claim" aria-label=${claimLabel} onClick=${press((e) => onClaim(e.currentTarget))}>Claim</button>`}
</div>`;

// Referral/Pass card (Kind = Friend or Welcome): who it is, then, with Show progress, the Label, Earned, the Progress bar, the Goal (Ready
// makes it the green "claim it" line) and the Note
export const PassCard = ({ kind = "Friend", n = 1, tone = "Default", name = "Friend #1", joined = "Joined with your code 3 days ago", upto = "$20", count = "2/7 claimed", progress = null }) => html`<div class="rf-card rf-pass">
  ${kind === "Welcome"
    ? html`<div class="rf-who"><span class="rf-gift">${I.gift}</span><div class="rf-nm"><b>${name}</b></div><span class="n">${count}</span></div>`
    : html`<div class="rf-who"><${Avatar} n=${n} tone=${tone} /><div class="rf-nm"><b>${name}</b><small>${joined}</small></div><div class="upto"><small>Earn up to</small><b>${upto}</b></div></div>`}
  ${progress && html`<div class="rf-prog"><small>${progress.label}</small><b class="v">${progress.earned}</b><${ProgressBar} pct=${progress.pct} />${progress.goal && html`<p class=${progress.ready ? "ok" : ""}>${progress.goal}</p>`}<em>${progress.note}</em></div>`}
</div>`;

// the Info row under a Pass card once all 7 are done (the cash out's InfoRow, with its bulb)
export const InfoRow = ({ children }) => html`<div class="rf-info-row"><span class="tile"><img src="assets/cashout/tip-bulb.png" alt="" /></span><p>${children}</p></div>`;

/* Referral/Home banner, on the Home between the streak row and the 2x coins. Four faces (Kind): Invite, the invitation; Friends, friends
   who are playing; Claim, a reward to claim (the red Count in the corner); Welcome, the welcome bonus of a friend's code. It sits on the
   Home, so its pieces are placed in the Home's units with Figma's numbers. */
const BANNER = { Invite: "hero", Friends: "friends", Claim: "ready", Welcome: "gift" };
export function HomeBanner({ kind = "Invite", eyebrow = "Invite a friend, get", amount = "$20", perFriend = "PER\nFRIEND", caption = "Paid in cash as they play", title = "", text = "", count = "1", label, swap = false, onOpen = noop }) {
  const face = kind === "Invite"
    ? html`
      <span class="t" style="--x:55;--y:33;--fs:36">${eyebrow}</span>
      <span class="t" style="--x:55;--y:83.5;--fs:100">${amount}</span>
      <span class="t" style="--x:272.9;--y:101.5;--fs:36">${lines(perFriend)}</span>
      <img class="f" style="--x:55;--y:218;--w:55;--h:38.5" src=${H("cash.webp")} alt="" />
      <span class="t" style="--x:123.7;--y:215;--fs:36">${caption}</span>`
    : html`${kind === "Claim" && html`<span class="f rf-count" style="--x:27.5;--y:22;--w:60.5;--h:60.5" aria-hidden="true">${count}</span>`}<span class="rf-bt"><b>${title}</b><span>${text}</span></span>`;
  return html`<button class=${"hm-btn hm-sec hm-invite " + BANNER[kind] + (swap ? " swap" : "")} aria-label=${label || [eyebrow, amount, title, text].join(" ")} onClick=${press(onOpen)}>
    <img class="f duo" style="--x:667.8;--y:-41.2;--w:390;--h:376.5" src=${R("fox-duo.webp")} alt="" />
    ${face}
  </button>`;
}

// Referral/Claim popup: the title, the onboarding's Coin pile (PILE), the amount, what it was for, Next reward (Show next reward: { t, v })
// and one button (Onboarding/Button Tone=Claim, Size=Popup)
const PILE = O("coin-pile.webp");   // Onboarding/Coin pile, the welcome reward's
export const ClaimPopup = ({ title = "Milestone 3 reached!", amount = "+$0.50", message = "Your friend earned $2.\nYour reward went straight to your Money Balance.", next = null, button = "Awesome!", disabled = false, onButton = noop, pileMark }) => html`<div class="pp rf-pop">
  <h2 class="pp-title">${title}</h2>
  <img class="pile" data-rf=${pileMark} src=${PILE} alt="" />
  <div class="pp-amount">${amount}</div>
  <p class="pp-text">${lines(message)}</p>
  ${next && html`<div class="next"><div><small>Next reward</small><span>${next.t}</span></div><b>${next.v}</b></div>`}
  <button class="pp-btn" disabled=${disabled} onClick=${press(onButton)}>${button}</button>
</div>`;

// Referral/How it works: the white card with the purple head, five rows and Got it
const HOW = [
  [html`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.6" /><path d="M5 20c.8-3.6 3.8-5.4 7-5.4s6.2 1.8 7 5.4" /></svg>`, html`<b>One code per player.</b> Share yours; you can use one friend's code too.`],
  [html`<img src=${COIN} alt="" />`, html`<b>Only money earned after joining counts</b> toward your friend's targets.`],
  [html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 21V4M7 5h11l-2 4 2 4H7" /></svg>`, html`<b>7 milestones</b> pay up to $20. The last three also need a 7, 14 and 30-day streak.`],
  [html`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c2.6 2.4 3.6 5.4 3.6 8.5s-1 6.1-3.6 8.5c-2.6-2.4-3.6-5.4-3.6-8.5s1-6.1 3.6-8.5Z" /></svg>`, html`<b>Targets are shown in your</b> local currency.`],
  [html`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>`, html`<b>Cash goes to your Money Balance</b> the moment you claim it.`],
];
export const HowItWorks = ({ onClose = noop, cardRef }) => html`<div class="pp rf-how" tabindex="-1" ref=${cardRef}>
  <div class="head">Referral program</div>
  <div class="body">
    <h2>How it works</h2>
    <ul class="rf-ul">${HOW.map(([icon, text], i) => html`<li key=${i}><span class="ic">${icon}</span><span>${text}</span></li>`)}</ul>
    <button class="pp-btn" onClick=${press(onClose)}>Got it</button>
  </div>
</div>`;

// Referral/Share sheet: the app's own, for a browser that has no share menu of its own (a phone opens its own, see referral.share()).
// The apps' tiles are palette colours, as in Figma.
const G = {
  msg: html`<path d="M20 11.5c0 3.6-3.6 6.5-8 6.5-1 0-2-.15-2.9-.4L5 19.5l1.2-3.3C4.9 15 4 13.4 4 11.5 4 7.9 7.6 5 12 5s8 2.9 8 6.5Z" />`,
  tel: html`<path d="M6.5 4h3L11 8l-2 1.2a11 11 0 0 0 5.8 5.8L16 13l4 1.5v3A2.5 2.5 0 0 1 17.5 20 13.5 13.5 0 0 1 4 6.5 2.5 2.5 0 0 1 6.5 4Z" />`,
  mail: html`<rect x="3.5" y="5.5" width="17" height="13" rx="2.5" /><path d="M4 7.5l8 6 8-6" />`,
  note: html`<path d="M5 7h14M5 12h14M5 17h8" />`,
  more: html`<circle cx="6" cy="12" r="1.2" /><circle cx="12" cy="12" r="1.2" /><circle cx="18" cy="12" r="1.2" />`,
};
const APPS = [["Messages", "green-200", "msg"], ["WhatsApp", "green-200", "tel"], ["Mail", "blue-450", "mail"], ["Notes", "yellow-200", "note"], ["More", "grey-500", "more"]];
export const ShareSheet = ({ onApp = noop, onCopy = noop, onCancel = noop, sheetRef }) => html`<div class="rf-sheet" role="dialog" aria-modal="true" aria-label="Share your code" tabindex="-1" ref=${sheetRef}>
  <span class="grab" aria-hidden="true"></span>
  <h2>Share your code</h2>
  <div class="sharecard"><b>${SHARE_TITLE}</b><p>${SHARE}<br /><u>${LINK}</u></p></div>
  <div class="apps">${APPS.map(([name, color, g]) => html`<button class="app" key=${name} onClick=${press(() => onApp(name))}><i style=${`background:var(--p-${color})`}><svg viewBox="0 0 24 24" aria-hidden="true">${G[g]}</svg></i>${name}</button>`)}</div>
  <div class="acts2">
    <button class="act" onClick=${press(onCopy)}>Copy message${I.copy}</button>
    <button class="act" onClick=${press(onCancel)}>Cancel${I.close}</button>
  </div>
</div>`;

// Referral/Push notification (Figma set, Layout = Collapsed, Expanded, Basic; Title, Text): a reward is available. The app slides the Basic one
// in over the page (on); Collapsed (in the shade) and Expanded (pulled open, with CLAIM) are the phone's own, drawn for the Storybook
const PUSH_ICON = html`<span class="f rf-pi" style="--x:36.4;--y:42;--w:126;--h:123.2"><img src=${R("app-icon.webp")} alt="" /></span>`;
const PUSH_FOXES = (x, y, s, r) => html`<span class="f rf-pf" style=${`--x:${x};--y:${y};--w:${s};--h:${s};border-radius:calc(${r} * var(--u))`}><img class="fill" src=${R("fox-duo.webp")} alt="" /></span>`;
export const PushNotification = ({ layout = "Basic", title = "💸 You earned $2!", text = "Tap to claim your reward 🤑", on = true, onTap = noop }) => {
  const label = "Notification: " + title + (layout === "Collapsed" ? "" : " " + text);
  if (layout === "Collapsed") return html`<button class=${"rf-push collapsed" + (on ? " on" : "")} aria-label=${label} onClick=${press(onTap)}>
    ${PUSH_ICON}<span class="f rf-pg" style="--x:204;--y:45;--w:708;--h:115"></span>${PUSH_FOXES(213, 50, 104, 52)}
    <b class="t" style="--x:339;--y:72;--w:560;--h:45;--fs:36">${title}</b><svg class="f rf-pchev" style="--x:938;--y:98;--w:30.8;--h:16.8" viewBox="0 0 30.8 16.8" aria-hidden="true"><path d="M0 0 15.4 16.8 30.8 0" /></svg>
  </button>`;
  if (layout === "Expanded") return html`<button class=${"rf-push expanded" + (on ? " on" : "")} aria-label=${label} onClick=${press(onTap)}>
    ${PUSH_ICON}<span class="t m w" style="--x:204;--y:28;--w:119;--h:35;--fs:28">BestPlay</span><span class="t m w" style="--x:361;--y:28;--w:116;--h:35;--fs:28">11:08 AM</span>
    <svg class="f rf-pchev" style="--x:941;--y:33.2;--w:30.8;--h:16.8" viewBox="0 0 30.8 16.8" aria-hidden="true"><path d="M0 16.8 15.4 0 30.8 16.8" /></svg>
    <span class="f rf-pg" style="--x:204;--y:81;--w:781;--h:336"></span>${PUSH_FOXES(224, 101, 218, 21)}
    <b class="t" style="--x:462;--y:120;--w:500;--h:45;--fs:36">${title}</b><span class="t m" style="--x:462;--y:218;--w:500;--h:35;--fs:28">${text}</span>
    <span class="f rf-pclaim" style="--x:244;--y:336;--w:703;--h:56"></span><span class="t m c w" style="--x:244;--y:346;--w:703;--h:35;--fs:28">CLAIM</span>
  </button>`;
  return html`<button class=${"rf-push basic" + (on ? " on" : "")} aria-label=${label} onClick=${press(onTap)}>
    ${PUSH_ICON}<b class="t" style="--x:213;--y:39;--w:640;--h:45;--fs:36">${title}</b><span class="t m" style="--x:213;--y:106;--w:640;--h:35;--fs:28">${text}</span>
    <b class="t rf-now" style="--x:890;--y:53;--w:82;--h:45;--fs:36">Now</b>
  </button>`;
};

// Referral/Cash landed: the Home's own top bar over the dim, the Added amount by the cash, the Message and the Hint
export const CashLanded = ({ coins = "236,378", cash = "$2.60", added = "+$0.50", message = "+$0.50 added to your cash balance", hint = "Tap anywhere to continue", plus = true }) => html`<div class="screen home cfhome">
  <${TopStrip} still=${true} mark="cfCash" coins=${coins} cash=${cash} />
  <span class=${"cfplus" + (plus ? " on" : "")}>${added}</span>
  <div class="cfmsg"><b>${message}</b><small>${hint}</small></div>
</div>`;

/* ---------- the invite banner on the Home: Referral/Home banner from the program's state ----------
   A player of a week has it; a first-time player (the onboarding's missions card is there) has none. */
export function InviteBanner({ nav }) {
  const s = useReferral();
  const kind = s ? bannerKind(s) : "", was = useRef(null), swapped = was.current !== null && was.current !== kind;
  useEffect(() => { was.current = kind; });
  if (!s) return null;
  const open = () => { referral.bannerOpen(); nav.go("/referral"); };
  if (kind === "ready") {
    const n = readyCount(s), c = fmt.cash(readyCash(s)), line = (n > 1 ? "Your friends hit " + n + " milestones." : "A friend hit a milestone.") + " Earn up to $20 per friend!";
    return html`<${HomeBanner} key=${kind} kind="Claim" count=${n} title=${`Claim ${c}!`} text=${line} label=${`Claim ${c}. ${line}`} swap=${swapped} onOpen=${open} />`;
  }
  if (kind === "gift") {
    const d = nDone(s.me);
    return html`<${HomeBanner} key=${kind} kind="Welcome" title="Welcome bonus" text=${`${d}/7 rewards claimed. Keep playing!`} label=${`Welcome bonus. ${d} of 7 rewards claimed`} swap=${swapped} onOpen=${open} />`;
  }
  if (kind === "friends") {
    const k = s.friends.length, c = fmt.cash(earnedCash(s));
    return html`<${HomeBanner} key=${kind} kind="Friends" title=${k === 1 ? "1 friend is playing" : k + " friends are playing"} text=${`${c} earned so far. Up to $20 per friend!`}
      label=${`${k} ${k === 1 ? "friend is" : "friends are"} playing. ${c} earned so far`} swap=${swapped} onOpen=${open} />`;
  }
  return html`<${HomeBanner} key=${kind} kind="Invite" label="Invite a friend, get $20 per friend. Paid in cash as they play" swap=${swapped} onOpen=${open} />`;
}

/* ---------- the pages ---------- */
const Head = ({ nav, s, kind, balance }) => html`<${Header} kind=${kind} balance=${balance} onBack=${() => { if (!s.busy) nav.back(); }} onInfo=${() => referral.openInfo()} />`;

/* the invite hub, with My referrals beside it (screens "Invite hub" and "My referrals") */
export function ReferralHub({ nav }) {
  const s = useRun(nav);
  if (!s) return html`<section class="screen rf"></section>`;
  const inv = s.hubTab !== "friends";
  return html`<section class="screen rf" aria-label="Referral program">
    <${Head} nav=${nav} s=${s} kind="Hub" />
    <div class="rf-scroll cta" key=${inv ? "hub" : "friends"}>
      <${Tabs} selected=${inv ? "Invite" : "Referrals"} ready=${s.friends.some((f) => readyOf(f, FR).length)} onTab=${(t) => referral.setTab(t === "Invite" ? "hub" : "friends")} />
      ${inv ? html`<${Invite} s=${s} nav=${nav} />` : html`<${Refs} s=${s} nav=${nav} />`}
    </div>
    <div class="rf-dock"><button class="rf-cta" onClick=${press(() => (inv ? referral.share() : referral.setTab("hub")))}>${inv ? "Share your code" : "Invite Friends"}</button></div>
  </section>`;
}

// the Hub card, then Got an invite code? or, once a code is used, Your rewards
function Invite({ s, nav }) {
  const rewards = s.redeemed && !s.won;   // while the "Code accepted" popup is up, the box stays under it
  const d = s.me ? nDone(s.me) : 0;
  return html`<${Fragment}>
    <${HubCard} onCopy=${() => referral.copyCode()} />
    ${rewards
      ? html`<${Fragment}>
          ${s.notice && html`<div class="rf-card rf-notice" role="status"><div class="rf-err">${I.warn}<span>This invite link can't be used. ${MSG.used}</span></div></div>`}
          <${RewardsSummary} count=${d === 7 ? "All 7 claimed" : d + "/7"} states=${ME.map((_, i) => stateOf(s.me, i, ME))} fresh=${s.fresh} onOpen=${() => nav.go("/referral/welcome")} />
        </${Fragment}>`
      : html`<${Redeem} s=${s} />`}
  </${Fragment}>`;
}

// the Redeem box from the state: what is typed, the error, the note of a code filled in from a link
function Redeem({ s }) {
  const input = useRef(null);
  // What maxlength did for typing stays: a full code takes no more typed characters (a paste is cut down by tidy() instead).
  useEffect(() => {
    const el = input.current; if (!el) return;
    const before = (e) => { if (e.inputType === "insertText" && el.value.length > 8 && el.selectionStart === el.selectionEnd) e.preventDefault(); };
    el.addEventListener("beforeinput", before);
    return () => el.removeEventListener("beforeinput", before);
  }, []);
  useEffect(() => { if (s.err && input.current) input.current.focus({ preventScroll: true }); }, [s.err]);
  return html`<${RedeemBox} value=${s.field} error=${s.err} checking=${s.checking} inputRef=${input}
    note=${s.linked ? "Code filled in from your friend's invite link. Tap Redeem to use it." : ""}
    onInput=${(v) => referral.setField(v)} onRedeem=${() => referral.redeem()} />`;
}

/* My referrals: the Earnings card, then the friends (ready to claim first) or the Empty state */
function Refs({ s, nav }) {
  const friends = s.friends.slice().sort((a, b) => frRank(a) - frRank(b) || a.n - b.n);
  return html`<${Fragment}>
    <${EarningsCard} cash=${fmt.cash(earnedCash(s))} coins=${fmt.short(earnedCoins(s))} />
    ${!friends.length
      ? html`<${EmptyState} />`
      : html`<${Fragment}>
          <${SectionTitle} title=${`Friends (${friends.length})`} />
          <div class="rf-list">${friends.map((f) => {
            const rd = readyOf(f, FR), n = nDone(f), cash = rd.reduce((a, i) => a + FR[i].cash, 0);
            return html`<${FriendRow} key=${f.n} n=${f.n} name=${`Friend #${f.n}`} status=${`${frStatus(f)} · ${n}/7`} tone=${n === 7 ? "Done" : f.inactive ? "Inactive" : "Default"}
              claim=${rd.length ? "Claim " + fmt.cash(cash) : ""} pill=${n === 7 ? { label: "$20 earned" } : f.inactive ? { label: "Inactive", tone: "Muted" } : null}
              states=${FR.map((_, i) => stateOf(f, i, FR))} onOpen=${() => nav.go("/referral/friend/" + f.n)} />`;
          })}</div>
        </${Fragment}>`}
  </${Fragment}>`;
}

/* the 7 milestones of a person, as Milestone rows: the inviter's rewards (a friend's page) or the invited friend's coins (the welcome
   bonus). A reward that is in shows what it paid: "You got" for cash, "Collected" for coins */
const STATE = { done: "Done", ready: "Ready", locked: "Locked" };
function Milestones({ p, list, onClaim }) {
  return html`<div class="rf-ms">${list.map((m, i) => {
    const st = stateOf(p, i, list);
    return html`<${MilestoneRow} key=${i} n=${i + 1} title=${m.t} state=${STATE[st]}
      progress=${i >= 2 ? `${fmt.cash(p.earned)} / $${m.at}` : ""} streak=${i >= 2 && m.days ? `${st === "done" ? m.days : Math.min(p.days, m.days)}/${m.days} days` : ""}
      label=${st === "done" ? (m.cash ? "You got:" : "Collected:") : "You get:"} kind=${m.cash ? "Cash" : "Coins"} value=${m.cash ? "+" + fmt.cash(m.cash) : "+" + fmt.short(m.coins)}
      claimLabel=${"Claim " + (m.cash ? fmt.cash(m.cash) : fmt.short(m.coins) + " coins")} onClaim=${(btn) => onClaim(i, btn)} />`;
  })}</div>`;
}

const StreakNote = ({ p, me }) => (p.streakBroke && !(p.done[4] && p.done[5] && p.done[6])
  ? html`<${Note} warn=${true} text=${`Streak reset: ${me ? "you" : "your friend"} missed a day. The streak targets start again from day 1.`} />` : null);

// the Pass card's Show progress: how far the next dollar target is
function progressOf(p, list, label, note) {
  const i = nextTarget(p, list), to = i < 0 ? 15 : list[i].at, pct = Math.max(0, Math.min(100, (p.earned / to) * 100));
  const ready = readyOf(p, list).length > 0;
  const goal = ready ? "A reward is ready. Claim it below!" : p.earned < to ? fmt.cash(to - p.earned) + " to go until $" + to : "Dollar target reached. Keep the streak going.";
  return { label, earned: fmt.cash(p.earned), pct, goal, ready, note };
}

/* a friend's page (the inviter's side: a reward for each milestone; screens "Friend Pass") */
export function ReferralPass({ params, nav }) {
  const s = useRun(nav), n = +params.n, f = s && s.friends.find((x) => x.n === n);
  useEffect(() => { referral.seen(f); }, [f && f.streakBroke]);
  useGone(nav, s, f);
  if (!s || !f) return html`<section class="screen rf"></section>`;
  const all = nDone(f) === 7;
  return html`<section class="screen rf" aria-label="Friend Pass">
    <${Head} nav=${nav} s=${s} kind="Pass" />
    <div class="rf-scroll">
      <${PassCard} n=${f.n} tone=${all ? "Done" : f.inactive ? "Inactive" : "Default"} name=${`Friend #${f.n}`} joined=${f.inactive ? "Inactive for " + f.inactive + " days" : "Joined with your code " + ago(f.age)}
        progress=${all ? null : progressOf(f, FR, "Your friend earned since joining", "Only money earned after joining counts")} />
      ${all && html`<${InfoRow}>All 7 milestones done. $20 earned from Friend #${f.n}.</${InfoRow}>`}
      <${SectionTitle} title="Your rewards" />
      <${Milestones} p=${f} list=${FR} onClaim=${(i) => referral.claimFriend(f.n, i)} />
      <${StreakNote} p=${f} />
      <${Note} text="Cash rewards go straight to your Money Balance." />
    </div>
  </section>`;
}

/* the welcome bonus: the invited friend's side, seven coin gifts (screens "Welcome bonus"); its coins fly to the header's balance */
export function ReferralWelcome({ nav }) {
  const s = useRun(nav), p = s && s.me;
  useGone(nav, s, p);
  const coins = useCount(s ? s.coins : 0);
  if (!s || !p) return html`<section class="screen rf"></section>`;
  const all = nDone(p) === 7;
  return html`<section class="screen rf" aria-label="Welcome bonus">
    <${Head} nav=${nav} s=${s} kind="Pass" balance=${html`<${Balance} coins=${coins} mark="welBal" style="left:calc(153.9 * var(--u));top:calc(131.9 * var(--u))" />`} />
    <div class="rf-scroll cta">
      <${PassCard} kind="Welcome" name="Your welcome bonus" count=${`${nDone(p)}/7 claimed`}
        progress=${all ? null : progressOf(p, ME, "Earned since you joined", "Only money earned after you used the code counts")} />
      ${all && html`<${InfoRow}>All 7 rewards claimed. 2,000,000 coins are in your balance.</${InfoRow}>`}
      <${SectionTitle} title="Your rewards" />
      <${Milestones} p=${p} list=${ME} onClaim=${(i, btn) => referral.claimMine(i, rectOf(btn))} />
      <${StreakNote} p=${p} me=${true} />
      <${Note} text="Every reward you collect also pays the friend who invited you." />
    </div>
    <div class="rf-dock"><button class="rf-cta" onClick=${press(() => nav.home())}>Play now</button></div>
  </section>`;
}

/* ---------- the layer over everything: the share sheet, the popups, the notification ----------
   They are drawn in #overlay (main.js puts the layer there), above the pages and the Home, and below the debug dashboard's "i". */
export function ReferralLayer({ nav }) {
  const s = useReferral();
  useEffect(() => {
    const esc = (e) => { if (e.key !== "Escape") return; const r = referral.state; if (r && r.info) referral.closeInfo(); else if (r && r.share) referral.closeShare(); };
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, []);
  return html`<${Fragment}>
    <${Share} s=${s} />
    <${Won} s=${s} />
    <${Recap} s=${s} />
    <${CashLands} s=${s} />
    <${How} s=${s} />
    <${Push} s=${s} nav=${nav} />
  </${Fragment}>`;
}

// an overlay takes the focus when it opens, so the keyboard works in it, and gives it back by being gone
function useFocus(on) {
  const ref = useRef(null);
  useEffect(() => { if (on && ref.current) ref.current.focus({ preventScroll: true }); }, [on]);
  return ref;
}

// the Share sheet over the dim, at the bottom
function Share({ s }) {
  const { show, on } = useShown(s && s.share), ref = useFocus(on);
  if (!show) return null;
  return html`<div class=${"rf-ov bottom" + (on ? " on" : "")} onClick=${(e) => { if (e.target === e.currentTarget) referral.closeShare(); }}>
    <${ShareSheet} sheetRef=${ref} onApp=${(name) => referral.sendTo(name)} onCopy=${() => referral.copyMessage()} onCancel=${() => referral.closeShare()} />
  </div>`;
}

// a popup over the dim
const Pop = ({ on, label, children, onScrim }) => html`<div class=${"pp-scrim" + (on ? " on" : "")} role="dialog" aria-modal="true" aria-label=${label} onClick=${onScrim}>${children}</div>`;

// the code was accepted: the +200K land on a clean screen and fly to the header's balance
function Won({ s }) {
  const { v, show, on } = useShown(s && s.won);
  return show ? html`<${WonCard} v=${v} on=${on} />` : null;
}
function WonCard({ v, on }) {
  const amt = useCount(v.amt, { ms: 900, from: 0 }), coins = useCount(v.coins, { ms: 600 });
  return html`<${Pop} on=${on} label="Code accepted">
    <${Balance} coins=${coins} mark="wonBal" />
    <${ClaimPopup} title="Code accepted!" pileMark="wonPile" amount=${"+" + fmt.coins(amt)} message="Keep playing to open 7 gifts, 2,000,000 coins in all."
      button="See my rewards" disabled=${!v.ready} onButton=${() => referral.wonDone()} />
  </${Pop}>`;
}

// a milestone was claimed: what it paid and what comes next (Show next reward)
function Recap({ s }) {
  const { v, show, on } = useShown(s && s.recap);
  if (!show) return null;
  return html`<${Pop} on=${on} label="Reward claimed">
    <${ClaimPopup} title=${v.k} amount=${"+" + fmt.cash(v.amt)} message=${`Your friend earned $${v.at}.\nYour reward went straight to your Money Balance.`}
      next=${v.next && { t: v.next.t, v: "+" + fmt.cash(v.next.v) }} button="Awesome!" disabled=${!on} onButton=${(e) => referral.recapGo(rectOf(e.currentTarget))} />
  </${Pop}>`;
}

// the cash lands: Cash landed over the dim, the cash flies to its top bar and counts up; a tap anywhere closes it
function CashLands({ s }) {
  const { v, show, on } = useShown(s && s.cf);
  return show ? html`<${CashCard} v=${v} on=${on} />` : null;
}
function CashCard({ v, on }) {
  const cash = useCount(v.cash), ref = useRef(null);
  useEffect(() => { if (v.plus && document.hasFocus() && ref.current) ref.current.focus({ preventScroll: true }); }, [v.plus]);   // so Enter or Space can close it
  const done = () => referral.cfDone();
  return html`<div class=${"rf-ov cf" + (on ? " on" : "")} role="button" tabindex="-1" aria-label="Continue" ref=${ref} onClick=${done} onKeyDown=${(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); done(); } }}>
    <${CashLanded} coins=${fmt.coins(v.coins)} cash=${fmt.cash(cash)} added=${"+" + fmt.cash(v.amt)} message=${`+${fmt.cash(v.amt)} added to your cash balance`} plus=${!!v.plus} />
  </div>`;
}

// How it works over the dim
function How({ s }) {
  const { show, on } = useShown(s && s.info), ref = useFocus(on);
  if (!show) return null;
  return html`<${Pop} on=${on} label="How it works" onScrim=${(e) => { if (e.target === e.currentTarget) referral.closeInfo(); }}>
    <${HowItWorks} cardRef=${ref} onClose=${() => referral.closeInfo()} />
  </${Pop}>`;
}

// the Push notification: tapping it opens that friend
function Push({ s, nav }) {
  const { v, show, on } = useShown(s && s.push);
  if (!show) return null;
  const tap = () => { const to = referral.tapPush(); if (to) nav.go(to); };
  return html`<div role="alert"><${PushNotification} title=${v.title} text=${v.body} on=${on} onTap=${tap} /></div>`;
}


/* ---------- Play: the story, tapped through ----------
   What a player would tap now, for the website's web-app page (core/embed.js, tools/src/kit.js taps it): a control, null to wait, or "done".
   It follows the story's chapters (core/referral.js), one goal each, with the same buttons as someone playing by hand. What nobody taps
   (a friend joins, a week passes) Play makes happen itself with act(id), the debug menu's own, after a pause so the screen before it can be
   seen; the toast says what happened. nav says which page is on top. */
function referralStory(nav, act) {
  const q = (sel) => document.querySelector(".layer.on " + sel) || null;   // on the page on top, not the one sliding away under it
  const top = (sel) => document.querySelector(sel);                       // the layer over every page: the popups, the sheet, the push
  let atCh = -1, at = 0, read = 0;
  const fire = (c, id) => {
    const now = Date.now();
    if (atCh !== c) { atCh = c; at = now; }
    if (now - at < 1800) return null;
    at = now; act(id); return null;
  };
  const route = () => placeOf(nav);
  const friendBtn = (n) => [...document.querySelectorAll(".layer.on .rf-fr")].find((b) => b.querySelector(".rf-av").textContent === String(n)) || null;
  return () => {
    const s = referral.state;
    if (!s) return "done";
    if (s.busy) return null;
    if (s.info) return top(".pp-scrim.on .rf-how .pp-btn");
    if (s.won) { const b = top(".pp-scrim.on .pp-btn"); return b && !b.disabled ? b : null; }
    if (s.recap) { const b = top(".pp-scrim.on .pp-btn"); return b && !b.disabled ? b : null; }
    if (s.cf) return top(".rf-ov.cf.on");
    if (s.share) return top(".rf-ov.on .rf-sheet .app");
    const r = route(), onFriends = r === "hub" && s.hubTab === "friends";
    // the list of friends: back out of a page, open the tab, or open the hub from the banner
    const toFriends = () => (r === "pass" || r === "welcome" ? q(".rf-back") : r === "hub" ? q(".rf-tab:nth-child(2)") : q(".hm-invite"));
    // a friend's page after a streak broke: scroll to what it says about it and let it be read
    if (s.did.broke && s.did.seen && r === "pass" && read < 7) {
      if (!read++) { const note = q(".rf-foot.warn"); if (note) note.scrollIntoView({ block: "center", behavior: reducedMotion() ? "auto" : "smooth" }); }
      return null;
    }
    const c = referral.chapter();
    if (c >= referral.chapters) return "done";
    if (c === 0) return r === "home" ? q(".hm-invite") : r === "hub" ? q(".rf-cta") : q(".rf-back");   // share the code
    if (c === 1 || c === 4) return onFriends ? fire(c, "join") : toFriends();                           // a friend joins
    if (c === 2) return onFriends ? fire(c, "week") : toFriends();                                      // time passes: a reward is ready
    if (c === 3) {                                                                                        // claim it, from the push or the list
      if (s.push) return top(".rf-push.on");
      if (r === "pass") return q(".rf-row.ready .claim") || q(".rf-back");
      if (r === "welcome") return q(".rf-back");
      if (onFriends) { const f = s.friends.find((x) => readyOf(x, FR).length); return f ? friendBtn(f.n) : null; }
      return toFriends();
    }
    if (c === 5) {                                                                                        // a streak breaks
      if (!s.did.broke) {
        if (!s.friends.concat(s.me ? [s.me] : []).some((p) => p.days > 0)) { referral.skip(); return null; }   // nothing to break
        return onFriends ? fire(c, "break") : toFriends();
      }
      if (onFriends) { const f = s.friends.find((x) => x.streakBroke) || s.friends[0]; return f ? friendBtn(f.n) : null; }
      return toFriends();
    }
    if (c === 6) {                                                                                        // the other side: a friend's code
      if (s.redeemed) return null;
      if (s.field !== FRIEND_CODE) {
        if (s.scn !== "redeem") return fire(c, "link2");                     // opened from the friend's link, which fills it in
        if (r !== "hub") return r === "home" ? q(".hm-invite") : q(".rf-back");
        if (s.hubTab !== "hub") return q(".rf-tab:nth-child(1)");
        referral.setField(FRIEND_CODE); return null;                         // typed, as in the scenario
      }
      return r === "hub" && s.hubTab === "hub" ? q(".rf-redeem .go") : r === "hub" ? q(".rf-tab:nth-child(1)") : r === "home" ? q(".hm-invite") : q(".rf-back");
    }
    // c === 7: the welcome bonus, which needs time to pass before there is something to claim
    if (r === "home") return q(".hm-invite");
    if (r === "hub") return s.hubTab === "friends" ? q(".rf-tab:nth-child(1)") : q(".rf-mine");
    if (r === "welcome") return s.me && readyOf(s.me, ME).length ? q(".rf-row.ready .claim") : fire(c, "week");
    return q(".rf-back");
  };
}

/* ---------- around the screens: the debug dashboard and the website's web-app page ----------
   For a player of a week, on the Home and on the program's pages, the debug dashboard (core/debug.js) has where to start the program from,
   what makes it happen (a friend joins, time passes: what a server would tell the app) and the codes to try (the three lists are
   core/referral.js's), with "Suggested next" and its dot on the "i". What it returns is how the website's web-app page runs it
   (core/embed.js): a player of a week's, with the cash at its start each time (a claim adds to it), and the story above. It has no states
   to open, only scenarios. main.js calls it once. */
const SCOPE = ["/", ...Object.keys(PLACE)];
// from the Home a link or a start slides the page in; from one of the pages it swaps in place (never a second history entry for the same
// page); the Home is gone back to
const goTo = (nav, to) => { if (nav.path === to) return; if (to === "/") nav.home(); else if (nav.path === "/") nav.go(to); else nav.replace(to); };

export function referralFeature(nav) {
  const live = () => player.scenario === "week" && referral.on;
  const where = () => ({ route: placeOf(nav) });
  const start = (id) => { referral.start(id); goTo(nav, referral.pathFor(id)); };
  const act = (id) => { const to = referral.sim(id); if (to) goTo(nav, to); };
  let mine = false;   // is the "Suggested next" on the dashboard the referral's?
  const refresh = () => {
    if (!live()) { debug.remove("referral"); debug.remove("referral-act"); debug.remove("referral-codes"); }
    else {
      const now = referral.state.scn, hint = referral.hint(where());
      debug.set("referral", { title: "Referral", scope: SCOPE, items: SCENARIOS.map((x) => ({ label: x.label, pick: now === x.id, run: () => start(x.id) })) });
      debug.set("referral-act", { title: "Referral: make it happen", scope: SCOPE, items: Object.keys(LABEL).map((id) => ({
        label: LABEL[id], pick: !!hint && hint.pick === id, run: () => act(id) })) });
      debug.set("referral-codes", { title: "Referral: try a code", scope: SCOPE, items: CODES.map(([label, code]) => ({ label, run: () => referral.tryCode(code, where()) })) });
    }
    // which Home the banner is on: ours, or the app as players have it today (screens/home-current.js)
    debug.set("referral-home", { title: "Home design", scope: SCOPE, items: [["new", "New design"], ["current", "Current UI"]].map(([v, label]) => ({
      label, pick: home.state.ui === v, run: () => { home.setUi(v); if (placeOf(nav) !== "home") goTo(nav, "/"); } })) });
    const h = live() && SCOPE.includes(nav.route && nav.route.pattern) ? referral.hint(where()) : null;
    if (h) { mine = true; debug.suggest(h.text, h.label, h.pick ? () => act(h.pick) : null, "referral"); }
    else if (mine) { mine = false; debug.suggest(null); }
  };
  referral.subscribe(refresh);
  player.subscribe(refresh);
  home.subscribe(refresh);
  nav.subscribe(refresh);
  refresh();
  // a player of a week who comes back (the choice is kept) or opens a link straight onto one of the pages has the program running
  if (player.scenario === "week" && !referral.on) referral.start("invite");
  return {
    id: "referral", name: "Referral",
    machine: {
      start: (id = "invite") => { if (!SCENARIOS.some((x) => x.id === id)) throw new Error(id); start(id); },
      show: () => false,
      stateId: () => null,
      subscribe: referral.subscribe,
    },
    scenario: () => referral.state && referral.state.scn,
    setup: () => become("week"),   // the cash at its start each time (a claim adds to it)
    story: () => referralStory(nav, act),
  };
}

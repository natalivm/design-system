/* What the referral program looks like in the app (the logic is core/referral.js, a small state machine; these only draw what it says and
   call its actions): the invite banner on the Home, the three pages (the invite hub with My referrals, a friend's page, the welcome bonus)
   and the layer over everything with the share sheet (only where the browser has no share menu of its own), the popups and the notification, and
   the story Play taps through (referralStory). It is the Figma page "Referral Program v2", built from the design system's tokens, at real size: the pages are fluid like any native screen, the banner
   is Home-shaped (sizes are Figma pixels, home.css) and the popups have the design system's Popup's shape. referral.css has all the styles,
   the popups' too. */
import { html, useState, useEffect, useRef } from "../../vendor/htm-preact.js";
import { referral, hooks, SCENARIOS, LABEL, CODES, FR, ME, MY_CODE, FRIEND_CODE, LINK, SHARE, SHARE_TITLE, MSG, nf, usd, kfmt, stateOf, nDone, readyOf, nextTarget, readyCash, readyCount, earnedCash, earnedCoins, ago, frStatus, frRank, bannerKind } from "../core/referral.js";
import { money } from "../core/onboarding.js";
import { debug } from "../core/debug.js";
import { player, become } from "../core/player.js";
import { press, BackIcon } from "../ui/kit.js";
import { rectOf, flyTo } from "../ui/fly.js";
import { TopStrip } from "./home-cards.js";
import { useStore } from "../core/store.js";

hooks.rect = rectOf;
hooks.flyTo = flyTo;

const R = (f) => "assets/referral/" + f, H = (f) => "assets/home/" + f, O = (f) => "assets/onboarding/" + f;
const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const box = (el) => { const b = el.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height }; };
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
    if (player.scenario === "first") nav.replace("/");
    else referral.start("invite");
  }, []);
  return s;
}

// A friend's page for a friend this run does not have, or the welcome bonus with no code used (the page was reloaded and the program
// started again, or an old link): the invite hub instead of an empty page.
function useGone(nav, s, what) {
  useEffect(() => { if (s && !what) nav.replace("/referral"); }, [s && s.id, !!what]);
}

// a number that counts to its new value when it changes (and, with a `from`, counts up from there when it first shows)
function useTween(to, ms = 700, from = to) {
  const [v, setV] = useState(from), cur = useRef(from);
  cur.current = v;
  useEffect(() => {
    if (reduce()) { setV(to); return; }
    const a = cur.current;
    if (a === to) return;
    let raf = 0, t0 = 0;
    const f = (ts) => { t0 = t0 || ts; const p = Math.min(1, (ts - t0) / ms); setV(a + (to - a) * (1 - Math.pow(1 - p, 3))); if (p < 1) raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return v;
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

const I = {
  info: html`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 11v5.5M12 7.6v.1" /></svg>`,
  chev: html`<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>`,
  copy: html`<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2.5" /><path d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H15" /></svg>`,
  close: html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>`,
  check: html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l4.5 4.5L19 7.5" /></svg>`,
  gift: html`<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="9" width="17" height="11" rx="2.2" style="fill:var(--violet-500)" /><rect x="2.5" y="6.5" width="19" height="4" rx="1.6" style="fill:var(--violet-400)" /><path d="M12 6.5V20" style="stroke:var(--gold-400)" stroke-width="2.4" /><path d="M12 6.5c-1-3.2-5.2-3.4-5.2-1s3.6 2.2 5.2 1Zm0 0c1-3.2 5.2-3.4 5.2-1s-3.6 2.2-5.2 1Z" fill="none" style="stroke:var(--gold-400)" stroke-width="1.8" stroke-linejoin="round" /></svg>`,
  warn: html`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5.5M12 16.4v.1" /></svg>`,
  link: html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" /></svg>`,
  flame: html`<svg viewBox="0 0 12 14" aria-hidden="true"><path d="M6 0c.6 2.6 3.6 3.6 3.6 7A3.6 3.6 0 0 1 2.4 7C2.4 5.6 3 4.7 3.7 4c.2 1 .7 1.6 1.4 1.8C4.9 3.8 5.2 1.8 6 0Z" style="fill:var(--orange-500)" /></svg>`,
};

/* ---------- the invite banner on the Home, between today's goal and the tiles ----------
   Four faces: the invitation, friends who are playing, a reward to claim, and the welcome bonus of a friend's code. A player of a week has
   it; a first-time player (the onboarding's missions card is there) has none. It is the Figma banner, 381 x 120, drawn in Home units. */
export function InviteBanner({ nav }) {
  const s = useReferral();
  const kind = s ? bannerKind(s) : "", was = useRef(null), swapped = was.current !== null && was.current !== kind;
  useEffect(() => { was.current = kind; });
  if (!s) return null;
  const open = () => { referral.bannerOpen(); nav.go("/referral"); };
  let label, text;
  if (kind === "ready") {
    const n = readyCount(s), c = usd(readyCash(s));
    label = `Claim ${c}. ${n > 1 ? "Your friends hit " + n + " milestones" : "A friend hit a milestone"}`;
    text = html`<h4><span class="dot" aria-hidden="true">${n}</span>Claim ${c}!</h4><p>${n > 1 ? "Your friends hit " + n + " milestones." : "A friend hit a milestone."} Earn up to $20 per friend!</p>`;
  } else if (kind === "gift") {
    const d = nDone(s.me);
    label = `Welcome bonus. ${d} of 7 rewards claimed`;
    text = html`<h4>Welcome bonus</h4><p>${d}/7 rewards claimed. Keep playing!</p>`;
  } else if (kind === "friends") {
    const k = s.friends.length, c = usd(earnedCash(s));
    label = `${k} ${k === 1 ? "friend is" : "friends are"} playing. ${c} earned so far`;
    text = html`<h4>${k === 1 ? "1 friend is playing" : k + " friends are playing"}</h4><p>${c} earned so far. Up to $20 per friend!</p>`;
  } else {
    label = "Invite a friend, get $20 per friend. Paid in cash as they play";
    text = html`<span class="k">Invite a friend, get</span><span class="big"><span class="amt">$20</span><span class="pf">per<br />friend</span></span><span class="s"><img src=${H("cash.webp")} alt="" />Paid in cash as they play</span>`;
  }
  return html`<button class=${"hm-btn hm-sec hm-invite " + kind + (swapped ? " swap" : "")} key=${kind} aria-label=${label} onClick=${press(open)}>
    <span class="in"><span class="tx">${text}</span><img class="duo" src=${R("fox-duo.webp")} alt="" /></span>
  </button>`;
}

/* ---------- the pages ---------- */
function Head({ nav, s, kind, balance }) {
  const hub = kind === "hub";
  return html`<header class=${"rf-head" + (hub ? "" : " compact")}>
    <button class="rf-back" aria-label="Back" onClick=${press(() => { if (!s.busy) nav.back(); })}><${BackIcon} /></button>
    ${!balance && html`<button class="rf-info" aria-label="How it works" onClick=${press(() => referral.openInfo())}>${I.info}</button>`}
    <div class="tx">${hub ? html`<h1>Referral<br />program</h1>` : html`<span class="k">Invite a friend, get</span><span class="big"><span class="amt">$20</span><span class="pf">per<br />friend</span></span>`}</div>
    <img src=${R("fox-duo.webp")} alt="" />
    ${balance}
  </header>`;
}

const segs = (p, list) => html`<div class="rf-seg" aria-hidden="true">${list.map((_, i) => { const st = stateOf(p, i, list); return html`<i key=${i} class=${st === "done" ? "on" : st === "ready" ? "rd" : ""}></i>`; })}</div>`;

/* the invite hub, with My referrals beside it */
export function ReferralHub({ nav }) {
  const s = useRun(nav);
  if (!s) return html`<section class="screen rf"></section>`;
  const inv = s.hubTab !== "friends";
  return html`<section class="screen rf" aria-label="Referral program">
    <${Head} nav=${nav} s=${s} kind="hub" />
    <div class="rf-scroll" key=${inv ? "hub" : "friends"}>
      <${Tabs} s=${s} sel=${inv ? "hub" : "friends"} />
      ${inv ? html`<${Invite} s=${s} nav=${nav} />` : html`<${Refs} s=${s} nav=${nav} />`}
    </div>
    <div class="rf-fade"></div>
    <button class="rf-cta" onClick=${press(() => (inv ? referral.share() : referral.setTab("hub")))}>${inv ? "Share your code" : "Invite Friends"}</button>
  </section>`;
}

function Tabs({ s, sel }) {
  const pip = s.friends.some((f) => readyOf(f, FR).length);
  return html`<div class="rf-tabs" role="tablist" aria-label="Referral program">
    <button class="rf-tab" role="tab" aria-selected=${sel === "hub"} onClick=${press(() => referral.setTab("hub"))}>Invite Friends</button>
    <button class="rf-tab" role="tab" aria-selected=${sel === "friends"} onClick=${press(() => referral.setTab("friends"))}>My referrals${pip && html`<span class="pip" aria-label="Reward ready"></span>`}</button>
  </div>`;
}

function Invite({ s, nav }) {
  const rewards = s.redeemed && !s.won;   // while the "Code accepted" popup is up, the box stays under it
  const d = s.me ? nDone(s.me) : 0;
  return html`<${Fragment}>
    <div class="rf-hub">
      <span class="k">Earn up to</span><span class="amt">$20</span><p class="s">per friend through 7 milestones</p>
      <span class="gets">Your friend gets up to <b>2,000,000</b><img src=${H("coin.webp")} alt="coins" /></span>
      <button class="rf-ticket" aria-label=${"Your invite code " + MY_CODE + ". Tap to copy"} onClick=${press(() => referral.copyCode())}>
        <span><small>Your invite code</small><b>${MY_CODE}</b></span><span class="cp">${I.copy}</span>
      </button>
    </div>
    ${rewards
      ? html`<${Fragment}>
          ${s.notice && html`<div class="rf-notice" role="status">${I.warn}<span><b>This invite link can't be used.</b> ${MSG.used}</span></div>`}
          <div class="rf-card tight"><button class=${"rf-mine" + (s.fresh ? " fresh" : "")} onClick=${press(() => nav.go("/referral/welcome"))}>
            <span class="ic">${I.gift}</span>
            <span class="mid"><span class="row"><b>Your rewards</b><span class="n">${d === 7 ? "All 7 claimed" : d + "/7"}</span></span>${segs(s.me, ME)}</span>
            ${I.chev}
          </button></div>
        </${Fragment}>`
      : html`<${Redeem} s=${s} />`}
  </${Fragment}>`;
}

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
  return html`<div class=${"rf-card rf-redeem" + (s.err ? " bad" : "")}>
    <p>Got an invite code?</p>
    <div class="fld">
      <input ref=${input} type="text" inputmode="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Enter code" aria-label="Invite code" aria-describedby="rf-note" value=${s.field}
        onInput=${(e) => { e.target.value = referral.setField(e.target.value); }} onKeyDown=${(e) => { if (e.key === "Enter") referral.redeem(); }} />
      <button class="go" disabled=${s.field.length < 9 || s.checking} onClick=${press(() => referral.redeem())}>${s.checking ? "Checking" : "Redeem"}</button>
    </div>
    ${s.err && html`<div class="err" role="alert">${I.warn}<span>${s.err}</span></div>`}
    ${s.linked && !s.err && html`<div class="note" id="rf-note">${I.link}<span>Code filled in from your friend's invite link. Tap Redeem to use it.</span></div>`}
  </div>`;
}

/* My referrals: what has been earned, and the friends, ready to claim first */
function Refs({ s, nav }) {
  const friends = s.friends.slice().sort((a, b) => frRank(a) - frRank(b) || a.n - b.n);
  return html`<${Fragment}>
    <div class="rf-card rf-earn"><small>My referral earnings</small>
      <div class="two"><div class="c"><b>${usd(earnedCash(s))}</b><span>Cash</span></div><i class="sep"></i><div class="c"><b>${kfmt(earnedCoins(s))}<img src=${H("coin.webp")} alt="" /></b><span>Coins</span></div></div>
    </div>
    ${!friends.length
      ? html`<div class="rf-empty"><img src=${R("fox-phone.webp")} alt="" /><h3>No friends yet</h3><p>Share your code. When a friend joins and plays, they show up here and you earn up to $20 each.</p></div>`
      : html`<${Fragment}>
          <h3 class="rf-h2">Friends (${friends.length})</h3>
          <div class="rf-list">${friends.map((f) => {
            const rd = readyOf(f, FR), n = nDone(f), cash = rd.reduce((a, i) => a + FR[i].cash, 0);
            const right = rd.length ? html`<span class="rf-pill">Claim ${usd(cash)}</span>` : n === 7 ? html`<span class="rf-pill soft">$20 earned</span>` : f.inactive ? html`<span class="rf-pill mute">Inactive</span>` : I.chev;
            return html`<button class=${"rf-fr" + (n === 7 ? " done" : f.inactive ? " idle" : "")} key=${f.n} onClick=${press(() => nav.go("/referral/friend/" + f.n))}>
              <div class="top"><span class="rf-av">${f.n}</span><div class="nm"><b>Friend #${f.n}</b><small>${frStatus(f)} · ${n}/7</small></div>${right}</div>
              ${segs(f, FR)}
            </button>`;
          })}</div>
        </${Fragment}>`}
  </${Fragment}>`;
}

/* the 7 milestones of a person: inviter's cash (Friend page) or the invited friend's coins (welcome bonus) */
function Milestones({ p, list, who, onClaim }) {
  return html`<div class="rf-ms">${list.map((m, i) => {
    const st = stateOf(p, i, list), chips = [];
    if (i >= 2) {
      chips.push(html`<span key="e" class=${p.earned >= m.at ? "ok" : ""}>${usd(p.earned)} / $${m.at}</span>`);
      if (m.days) chips.push(html`<span key="d" class=${st === "done" || p.days >= m.days ? "ok" : p.streakBroke ? "warn" : ""}>${I.flame}${st === "done" ? m.days : Math.min(p.days, m.days)}/${m.days} days</span>`);
    }
    const label = st === "done" ? (who === "friend" ? "You got: " : "Collected: ") : "You get: ";
    const val = m.cash ? html`<em>+${usd(m.cash)}</em>` : html`<em class="coins">+${kfmt(m.coins)} <img src=${H("coin.webp")} alt="coins" /></em>`;
    return html`<div class=${"rf-row " + st + (i === 6 ? " final" : "")} key=${i}>
      <span class="no">${st === "done" ? I.check : i + 1}</span>
      <div class="tx"><b>${m.t}</b>${chips.length ? html`<div class="chips2">${chips}</div>` : null}<div class="rw">${label}${val}</div></div>
      ${st === "ready" && html`<button class="claim" aria-label=${"Claim " + (m.cash ? usd(m.cash) : kfmt(m.coins) + " coins")} onClick=${press((e) => onClaim(i, e.currentTarget))}>Claim</button>`}
    </div>`;
  })}</div>`;
}

const StreakNote = ({ p, me }) => (p.streakBroke && !(p.done[4] && p.done[5] && p.done[6])
  ? html`<p class="rf-foot warn">Streak reset: ${me ? "you" : "your friend"} missed a day. The streak targets start again from day 1.</p>` : null);

// how far the next dollar target is, for the card on top of a friend's page and the welcome bonus
function Progress({ p, list, lead, note }) {
  const i = nextTarget(p, list), to = i < 0 ? 15 : list[i].at, pct = Math.max(0, Math.min(100, (p.earned / to) * 100));
  const sub = readyOf(p, list).length ? "A reward is ready. Claim it below!" : p.earned < to ? usd(to - p.earned) + " to go until $" + to : "Dollar target reached. Keep the streak going.";
  return html`<div class="rf-prog"><small>${lead}</small><b class="v">${usd(p.earned)}</b><div class="rf-bar" aria-hidden="true"><i style=${"width:" + pct + "%"}></i></div><p>${sub}</p><em>${note}</em></div>`;
}

/* a friend's page (the inviter's side: cash for each milestone) */
export function ReferralPass({ params, nav }) {
  const s = useRun(nav), n = +params.n, f = s && s.friends.find((x) => x.n === n);
  useEffect(() => { referral.seen(f); }, [f && f.streakBroke]);
  useGone(nav, s, f);
  if (!s || !f) return html`<section class="screen rf"></section>`;
  const all = nDone(f) === 7;
  return html`<section class="screen rf" aria-label="Friend Pass">
    <${Head} nav=${nav} s=${s} kind="pass" />
    <div class="rf-scroll">
      <div class="rf-card" style="margin-top:14px">
        <div class="rf-who"><span class="rf-av">${f.n}</span><div class="nm"><b>Friend #${f.n}</b><small>${f.inactive ? "Inactive for " + f.inactive + " days" : "Joined with your code " + ago(f.age)}</small></div><div class="upto">Earn up to<b>$20</b></div></div>
        ${all
          ? html`<div class="rf-note"><span class="tile"><img src=${H("coin.webp")} alt="" /></span><div><b>All 7 milestones done.</b> $20 earned from Friend #${f.n}.</div></div>`
          : html`<${Progress} p=${f} list=${FR} lead="Your friend earned since joining" note="Only money earned after joining counts" />`}
      </div>
      <h3 class="rf-h2">Your rewards</h3>
      <${Milestones} p=${f} list=${FR} who="friend" onClaim=${(i) => referral.claimFriend(f.n, i)} />
      <${StreakNote} p=${f} />
      <p class="rf-foot">Cash rewards go straight to your Money Balance.</p>
    </div>
  </section>`;
}

/* the welcome bonus: the invited friend's side, seven coin gifts */
export function ReferralWelcome({ nav }) {
  const s = useRun(nav), p = s && s.me;
  useGone(nav, s, p);
  const coins = useTween(s ? s.coins : 0, 700);
  if (!s || !p) return html`<section class="screen rf"></section>`;
  const all = nDone(p) === 7;
  const balance = html`<div class="rf-bal" data-rf="welBal" style="left:56px;right:auto"><span>${money(Math.round(coins))}</span><img src=${H("coin.webp")} alt="coins" /></div>`;
  return html`<section class="screen rf" aria-label="Welcome bonus">
    <${Head} nav=${nav} s=${s} kind="pass" balance=${balance} />
    <div class="rf-scroll">
      <div class="rf-card" style="margin-top:14px">
        <div class="rf-wb"><span class="ic">${I.gift}</span><b>Your welcome bonus</b><span class="n">${nDone(p)}/7 claimed</span></div>
        ${all
          ? html`<div class="rf-note"><span class="tile"><img src=${H("coin.webp")} alt="" /></span><div><b>All 7 rewards claimed.</b> 2,000,000 coins are in your balance.</div></div>`
          : html`<${Progress} p=${p} list=${ME} lead="Earned since you joined" note="Only money earned after you used the code counts" />`}
      </div>
      <h3 class="rf-h2">Your rewards</h3>
      <${Milestones} p=${p} list=${ME} who="me" onClaim=${(i, btn) => referral.claimMine(i, box(btn))} />
      <${StreakNote} p=${p} me=${true} />
      <p class="rf-foot">Every reward you collect also pays the friend who invited you.</p>
    </div>
    <div class="rf-fade"></div>
    <button class="rf-cta" onClick=${press(() => nav.home())}>Play now</button>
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
    <${ShareSheet} s=${s} />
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

// The app's own share sheet, for a browser that has no share menu of its own (a phone opens its own, see referral.share()). Its apps wear the
// system's colours: it stands in for the system's sheet, it is not a BestPlay screen.
const G = {
  msg: html`<path d="M20 11.5c0 3.6-3.6 6.5-8 6.5-1 0-2-.15-2.9-.4L5 19.5l1.2-3.3C4.9 15 4 13.4 4 11.5 4 7.9 7.6 5 12 5s8 2.9 8 6.5Z" />`,
  tel: html`<path d="M6.5 4h3L11 8l-2 1.2a11 11 0 0 0 5.8 5.8L16 13l4 1.5v3A2.5 2.5 0 0 1 17.5 20 13.5 13.5 0 0 1 4 6.5 2.5 2.5 0 0 1 6.5 4Z" />`,
  mail: html`<rect x="3.5" y="5.5" width="17" height="13" rx="2.5" /><path d="M4 7.5l8 6 8-6" />`,
  note: html`<path d="M5 7h14M5 12h14M5 17h8" />`,
  more: html`<circle cx="6" cy="12" r="1.2" /><circle cx="12" cy="12" r="1.2" /><circle cx="18" cy="12" r="1.2" />`,
};
const APPS = [["Messages", "#34c759", "msg"], ["WhatsApp", "#25d366", "tel"], ["Mail", "#0a84ff", "mail"], ["Notes", "#ffcc00", "note"], ["More", "#8e8e93", "more"]];

function ShareSheet({ s }) {
  const { show, on } = useShown(s && s.share), ref = useFocus(on);
  if (!show) return null;
  return html`<div class=${"rf-ov bottom" + (on ? " on" : "")} onClick=${(e) => { if (e.target === e.currentTarget) referral.closeShare(); }}>
    <div class="rf-sheet" role="dialog" aria-modal="true" aria-label="Share your code" tabindex="-1" ref=${ref}>
      <span class="grab" aria-hidden="true"></span>
      <h2>Share your code</h2>
      <div class="sharecard"><b>${SHARE_TITLE}</b><p>${SHARE}<br /><u>${LINK}</u></p></div>
      <div class="apps">${APPS.map(([name, color, g]) => html`<button class="app" key=${name} onClick=${press(() => referral.sendTo(name))}><i style=${"background:" + color}><svg viewBox="0 0 24 24" aria-hidden="true">${G[g]}</svg></i>${name}</button>`)}</div>
      <div class="acts2">
        <button class="act" onClick=${press(() => referral.copyMessage())}>Copy message${I.copy}</button>
        <button class="act" onClick=${press(() => referral.closeShare())}>Cancel${I.close}</button>
      </div>
    </div>
  </div>`;
}

// the popup frame is the design system's: the coins fall over the card, the pile of coins, the amount and one button
const Pop = ({ on, label, children, onScrim }) => html`<div class=${"pp-scrim" + (on ? " on" : "")} role="dialog" aria-modal="true" aria-label=${label} onClick=${onScrim}>${children}</div>`;
const HERO = (children) => html`<div class="pp ob-pop" data-size="hero" data-card="dark"><div class="pp-over"><img class="bx-coins" src=${O("topcoins.webp")} alt="" /></div><div class="pp-card"><div class="pp-body">${children}</div></div></div>`;

// the code was accepted: the +200K land on a clean screen and fly to the balance up here
function Won({ s }) {
  const { v, show, on } = useShown(s && s.won);
  return show ? html`<${WonCard} v=${v} on=${on} />` : null;
}
function WonCard({ v, on }) {
  const amt = useTween(v.amt, 900, 0), coins = useTween(v.coins, 600);
  return html`<${Pop} on=${on} label="Code accepted">
    <div class="rf-bal" data-rf="wonBal"><span>${money(Math.round(coins))}</span><img src=${H("coin.webp")} alt="coins" /></div>
    ${HERO(html`
      <h2 class="pp-title">Code accepted!</h2>
      <div class="pile"><img data-rf="wonPile" src=${O("pile.webp")} alt="" /></div>
      <div class="pp-amount">+${nf.format(Math.round(amt))}</div>
      <p class="pp-text">Keep playing to open 7 gifts, 2,000,000 coins in all.</p>
      <button class="pp-btn" data-tone="claim" disabled=${!v.ready} onClick=${press(() => referral.wonDone())}>See my rewards</button>`)}
  </${Pop}>`;
}

// a milestone was claimed: what it paid and what comes next
function Recap({ s }) {
  const { v, show, on } = useShown(s && s.recap);
  if (!show) return null;
  return html`<${Pop} on=${on} label="Reward claimed">${HERO(html`
    <h2 class="pp-title">${v.k}</h2>
    <div class="pile"><img src=${O("pile.webp")} alt="" /></div>
    <div class="pp-amount">+${usd(v.amt)}</div>
    <p class="pp-text"><b>Your friend earned $${v.at}.</b><br />Your reward went straight to your Money Balance.</p>
    ${v.next && html`<div class="next"><div><small>Next reward</small><span>${v.next.t}</span></div><b>+${usd(v.next.v)}</b></div>`}
    <button class="pp-btn" data-tone="claim" disabled=${!on} onClick=${press((e) => referral.recapGo(box(e.currentTarget)))}>Awesome!</button>`)}
  </${Pop}>`;
}

// the cash lands: the Home's own top bar over a dim, the cash flies to it and counts up
function CashLands({ s }) {
  const { v, show, on } = useShown(s && s.cf);
  return show ? html`<${CashCard} v=${v} on=${on} />` : null;
}
function CashCard({ v, on }) {
  const cash = useTween(v.cash, 700), ref = useRef(null);
  useEffect(() => { if (v.plus && document.hasFocus() && ref.current) ref.current.focus({ preventScroll: true }); }, [v.plus]);   // so Enter or Space can close it
  const done = () => referral.cfDone();
  return html`<div class=${"rf-ov cf" + (on ? " on" : "")} role="button" tabindex="-1" aria-label="Continue" ref=${ref} onClick=${done} onKeyDown=${(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); done(); } }}>
    <div class="screen home cfhome">
      <${TopStrip} still=${true} mark="cfCash" coins=${money(v.coins)} cash=${usd(cash)} />
      <span class=${"cfplus" + (v.plus ? " on" : "")}>+${usd(v.amt)}</span>
      <div class="cfmsg"><b>+${usd(v.amt)} added to your cash balance</b><small>Tap anywhere to continue</small></div>
    </div>
  </div>`;
}

const HOW = [
  [html`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.6" /><path d="M5 20c.8-3.6 3.8-5.4 7-5.4s6.2 1.8 7 5.4" /></svg>`, html`<b>One code per player.</b> Share yours; you can use one friend's code too.`],
  [html`<img src=${H("coin.webp")} alt="" />`, html`<b>Only money earned after joining counts</b> toward your friend's targets.`],
  [html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 21V4M7 5h11l-2 4 2 4H7" /></svg>`, html`<b>7 milestones</b> pay up to $20. The last three also need a 7, 14 and 30-day streak.`],
  [html`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c2.6 2.4 3.6 5.4 3.6 8.5s-1 6.1-3.6 8.5c-2.6-2.4-3.6-5.4-3.6-8.5s1-6.1 3.6-8.5Z" /></svg>`, html`Targets are shown in your <b>local currency</b>.`],
  [html`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>`, html`Cash goes to your <b>Money Balance</b> the moment you claim it.`],
];
// How it works: the light card with the violet head
function How({ s }) {
  const { show, on } = useShown(s && s.info), ref = useFocus(on);
  if (!show) return null;
  return html`<${Pop} on=${on} label="How it works" onScrim=${(e) => { if (e.target === e.currentTarget) referral.closeInfo(); }}>
    <div class="pp rf-how" data-size="standard" tabindex="-1" ref=${ref}><div class="pp-card">
      <div class="pp-head" data-curve><div class="pp-eyebrow">Referral program</div></div>
      <div class="pp-body">
        <h2 class="pp-title">How it works</h2>
        <ul class="rf-ul">${HOW.map(([icon, text], i) => html`<li key=${i}><span class="ic">${icon}</span><span>${text}</span></li>`)}</ul>
        <button class="pp-btn" data-tone="claim" onClick=${press(() => referral.closeInfo())}>Got it</button>
      </div>
    </div></div>
  </${Pop}>`;
}

// the notification: a friend reached a milestone; tapping it opens that friend
function Push({ s, nav }) {
  const { v, show, on } = useShown(s && s.push);
  if (!show) return null;
  const tap = () => { const to = referral.tapPush(); if (to) nav.go(to); };
  return html`<div role="alert"><button class=${"rf-push" + (on ? " on" : "")} aria-label=${"Notification: " + v.title + ". " + v.body} onClick=${tap}>
    <span class="push-icon"><img src=${O("fox.webp")} alt="" /></span>
    <span class="push-main"><span class="push-top">BestPlay<span>now</span></span><p>${v.title}. ${v.body}</p></span>
  </button></div>`;
}

function Fragment({ children }) { return children; }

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
      if (!read++) { const note = q(".rf-foot.warn"); if (note) note.scrollIntoView({ block: "center", behavior: reduce() ? "auto" : "smooth" }); }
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
    const h = live() && SCOPE.includes(nav.route && nav.route.pattern) ? referral.hint(where()) : null;
    if (h) { mine = true; debug.suggest(h.text, h.label, h.pick ? () => act(h.pick) : null, "referral"); }
    else if (mine) { mine = false; debug.suggest(null); }
  };
  referral.subscribe(refresh);
  player.subscribe(refresh);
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

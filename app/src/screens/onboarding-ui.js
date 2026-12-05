/* What the onboarding looks like on the real Home (the logic is core/onboarding.js): the missions card that sits above the Tasks and Money
   Safe tiles for a first-time player, in the Home's own shapes (Figma pixels, home.css); and a layer over the Home with the prototype's own
   overlays: the terms and trust screens, the coach marks, the reward popups, the rewarded video and the notification. Those use the
   prototype's markup and styles (onboarding.css), drawn at its 393 px size and scaled to this screen. What they say is not written here:
   it is FLOW (design-system/onboarding-flow.json, shared with the native app); this file is how it looks. */
import { html, useState, useEffect, useLayoutEffect, useRef } from "../../vendor/htm-preact.js";
import { onboarding, hooks, MISSIONS, rich } from "../core/onboarding.js";
import { FLOW } from "../core/onboarding-flow.js";
import { hms, hm, remaining } from "../core/clock.js";
import { press } from "../ui/kit.js";
import { rectOf, fly } from "../ui/fly.js";
import { makeGlow } from "../ui/glow.js";

hooks.rect = rectOf;
hooks.fly = fly;

const A = (f) => "assets/onboarding/" + f;
const H = (f) => "assets/home/" + f;
const nf = new Intl.NumberFormat("en-US");
const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** a flow string as markup: *em* and **strong** (the missions card's bold is a <b>), and \n or a list of lines as <br /> */
const say = (v, strong = "strong") => (Array.isArray(v) ? v : [v]).flatMap((line, i) => [i ? html`<br />` : null, ...rich(line).map(([t, k]) => (k === "em" ? html`<em>${t}</em>` : k ? html`<${strong}>${t}</${strong}>` : t))]);
const CHECK = html`<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2.5 7.5 5.8 10.5 11.5 4" /></svg>`;

export function useOnboarding() {
  const [, tick] = useState(0);
  useEffect(() => {
    const f = () => tick((n) => n + 1);
    const off = onboarding.subscribe(f);
    if (onboarding.state) f();   // a run that began before this was listening (the website opens the app in the middle of one)
    return off;
  }, []);
  return onboarding.state;
}

/* ---------- the missions card ---------- */
export function MissionCard() {
  const s = useOnboarding();
  if (!s) return null;
  const done = s.m.filter((x) => x === "claimed").length;
  const title = done ? FLOW.card.titleProgress : FLOW.card.title;
  const clock = hms(s.left);
  return html`<section class=${"hm-sec hm-ob" + (s.collapsed ? " shut" : "") + (s.boosted ? " boosted" : "") + (s.bonus ? " finished" : "")} data-coach="missions" aria-label="Missions">
    <div class="hd">
      <img class="fox" src=${A("fox.webp")} alt="" />
      <span class="timer"><img src=${A("clock.svg")} alt="" />${FLOW.card.chip}</span>
      <h3 class="head" aria-label=${title.join(" ")}>
        <span class="t ttl out" style="--x:244;--y:50;--fs:52">${title[0]}<br />${title[1]}</span>
        <span class="t ttl cy" style="--x:244;--y:50;--fs:52">${title[0]}<br />${title[1]}</span>
        <span class="t ttl wh" style="--x:244;--y:49;--fs:52">${title[0]}<br />${title[1]}</span>
      </h3>
      <span class="dots" aria-label=${done + " of 3 missions done"}>${[0, 1, 2].map((i) => html`<i class=${i < done ? "on" : ""} key=${i}>${CHECK}</i>`)}</span>
      <span class="all"><img src=${H("coin.webp")} alt="" />${FLOW.card.complete}</span>
      <span class="boost">${FLOW.card.boost.replace("{time}", clock)}</span>
      <button class="tog" aria-label="Show or hide the missions" aria-expanded=${!s.collapsed} onClick=${press(() => onboarding.toggle())}><i></i></button>
    </div>
    <div class="rows">${MISSIONS.map((m, i) => {
      const st = s.m[i], label = st === "claimed" ? "Claimed" : st === "claim" ? "Claim" : "Go";
      return html`<div class=${"mr " + st} key=${i} data-coach=${"row" + i}>
        <span class="coin"><img src=${H("coin.webp")} alt="" /><b>${nf.format(m.coins)}</b></span>
        <span class="mid">
          <span class="what">${m.title.map(([t, b]) => (b ? html`<b>${t}</b>` : t))}</span>
          ${m.total ? html`<span class="bar"><i style=${"width:" + (s.p[i] / m.total) * 100 + "%"}></i></span><span class="cnt">${s.p[i]}/${m.total}</span>` : null}
        </span>
        <button class="mb" data-coach=${"btn" + i} data-fly=${"btn" + i} disabled=${st === "claimed" || st === "progress"} onClick=${press(() => onboarding.pressRow(i))}>${st === "claimed" ? CHECK : null}${label}</button>
      </div>`;
    })}</div>
  </section>`;
}

/* ---------- the layer over the Home: the prototype's overlays, drawn at 393 px wide and scaled to this screen ---------- */
// the prototype fades things in with a class once they are there
function useOn() {
  const [on, set] = useState(false);
  useEffect(() => { const r = requestAnimationFrame(() => requestAnimationFrame(() => set(true))); return () => cancelAnimationFrame(r); }, []);
  return on;
}

export function OnboardingLayer({ scroller }) {
  const s = useOnboarding();
  const ref = useRef(null);
  const [g, setG] = useState({ k: 1, h: 852 });
  useLayoutEffect(() => {
    const host = ref.current && ref.current.parentElement;
    if (!host) return;
    const fit = () => { const r = host.getBoundingClientRect(), k = r.width / 393; setG({ k, h: r.height / k }); };
    fit();
    const ro = new ResizeObserver(fit); ro.observe(host);
    return () => ro.disconnect();
  }, [!!s]);
  if (!s) return null;
  return html`<div class="obx" ref=${ref} style=${`--k:${g.k};transform:scale(${g.k});height:${g.h}px`}>
    ${s.push && html`<${Push} />`}
    ${s.step === "terms" && html`<${Terms} />`}
    ${s.step === "trust" && html`<${Trust} />`}
    <${Coach} s=${s} scroller=${scroller} g=${g} />
    <${PopupHost} s=${s} />
    ${s.ad && html`<${Ad} />`}
  </div>`;
}

function Push() {
  const on = useOn();
  const { app, when, text } = FLOW.push;
  return html`<button class=${"push" + (on ? " on" : "")} aria-label=${"Notification: " + text} onClick=${press(() => onboarding.openPush())}>
    <span class="push-icon"><img src=${A("fox.webp")} alt="" /></span>
    <span class="push-main"><span class="push-top">${app}<span>${when}</span></span><p>${text}</p><span class="push-dots"><i class="done"></i><i></i><i></i></span></span>
  </button>`;
}

// the body of the terms with its links picked out: "…our Terms of Service and…" -> text, <span>Terms of Service</span>, text
function withLinks(body, links) {
  return body.split(new RegExp("(" + links.join("|") + ")")).map((t) => (links.includes(t) ? html`<span>${t}</span>` : t));
}

function Terms() {
  const on = useOn(), t = FLOW.screens.terms;
  return html`<div class=${"full" + (on ? " on" : "")} role="dialog" aria-modal="true" aria-label=${t.title}>
    <div class="terms-body">
      <img src=${A("handshake.webp")} alt="" />
      <h2>${t.title}</h2>
      <p>${withLinks(t.body, t.links)}</p>
    </div>
    <div class="full-foot solo"><button class="primary" onClick=${press(() => onboarding.acceptTerms())}>${t.primary}</button></div>
  </div>`;
}

function Trust() {
  const on = useOn(), t = FLOW.screens.trust, co = t.cashOuts;
  const stars = html`<span class="stars" aria-hidden="true">★★★★★</span>`;
  return html`<div class=${"full" + (on ? " on" : "")} role="dialog" aria-modal="true" aria-label="Trusted by players">
    <div class="trust-top">
      <h2>${say(t.title)}</h2>
      <div class="trust-row">${t.ratings.map((r) => html`<div class="trust-card" key=${r.source}><small>${r.source}</small><b>${r.score}</b>${stars}<small>${r.note}</small></div>`)}</div>
      <h3>${t.reviewsTitle}</h3>
      <div class="trust-row">${t.reviews.map((r) => html`<div class="trust-card wide" key=${r.meta}><small>${r.meta}</small>${stars}<p>${r.body}</p></div>`)}</div>
      <h3>${co.title}</h3>
      <div class="trust-row">${co.items.map((n) => html`<div class="trust-card pay" key=${n}><b>${n}</b></div>`)}</div>
      <span class="more">${co.more}</span>
    </div>
    <div class="full-foot"><button class="primary" onClick=${press(() => onboarding.continueTrust())}>${t.primary}</button><button class="plain" onClick=${press(() => onboarding.continueTrust())}>${t.skip}</button></div>
  </div>`;
}

/* ---------- Play on the website: what a player taps next ----------
   The web-app page (tools/src/webapp.html, through core/embed.js) plays the onboarding by itself, tapping these with its finger marker as
   the retired prototype did: the full screens' buttons, the notification, the coach marks (anywhere, where they say so), Claim and Go on
   the missions card, and the popups' main buttons (the double with its video, then the boost). null: wait (a level being played, coins
   flying, a video, something fading in). "done" when the onboarding has run its course. A fresh one for every run. */
export function onboardingStory() {
  const q = (sel) => document.querySelector(sel);
  let offered = false;   // the boost offer comes half a second after the double is collected: the end is once it is answered
  return () => {
    const s = onboarding.state;
    if (!s) return "done";
    if (s.busy || s.ad) return null;
    if (s.push) return q(".push.on");
    if (s.step === "terms" || s.step === "trust") return q(".full.on .primary");
    if (s.popup === "boost") offered = true;
    if (s.popup) return q(".pp-scrim.on .pp-btn") || q(".pp-scrim.on .pp-dismiss");   // the boost with no video ready has only Skip
    if (s.step && s.dim && COACH[s.step] && COACH[s.step].next) return q(".ob-catch");
    if (s.bonus) return offered || s.boosted ? "done" : null;
    if (s.m.includes("progress")) return null;
    const i = s.m.findIndex((x) => x === "claim" || x === "go");
    if (i < 0) return null;   // all three claimed: the congrats popup is on its way
    return s.collapsed ? q(".hm-ob .tog") : q(`[data-coach="btn${i}"]`);
  };
}

/* ---------- the coach marks: what to look at lit, a hand on what to press, a line of text ---------- */
const COACH = Object.fromEntries(Object.entries(FLOW.hints).map(([step, h]) => [step, {
  say: () => say(h.say.map((line) => line.replace("{time}", hm(remaining("convert"))))),   // "In 3h 44m your coins" counts down with the Home's timer
  target: h.target, hand: h.hand, next: h.next,
}]));

function Coach({ s, scroller, g: canvas }) {
  const c = COACH[s.step] || null;
  const [g, setG] = useState(null);
  const k = canvas.k;
  useLayoutEffect(() => {
    if (!c) { setG(null); return; }
    let dead = false, t = 0;
    const sc = scroller.current;
    const find = (n) => document.querySelector(`[data-coach="${n}"]`);
    const place = () => {
      const root = document.querySelector(".screen.home");
      const els = c.target.map(find).filter(Boolean), hand = find(c.hand);
      if (dead || !root || !els.length || !hand) return;
      const R = root.getBoundingClientRect(), rs = els.map((e) => e.getBoundingClientRect());
      const x0 = Math.min(...rs.map((r) => r.left)), y0 = Math.min(...rs.map((r) => r.top)), x1 = Math.max(...rs.map((r) => r.right)), y1 = Math.max(...rs.map((r) => r.bottom));
      const hr = hand.getBoundingClientRect(), rad = parseFloat(getComputedStyle(els[0]).borderTopLeftRadius) || 14 * k;
      setG({ hole: { x: (x0 - R.left) / k, y: (y0 - R.top) / k, w: (x1 - x0) / k, h: (y1 - y0) / k, r: rad / k }, hand: { x: (hr.left - R.left + hr.width * .55) / k, y: (hr.top - R.top + hr.height * .55) / k } });
    };
    // bring the first thing to look at into view (the top bar stays where it is), then place everything
    const first = find(c.target[0]);
    let wait = 40;
    if (sc && first && sc.contains(first)) {
      const r = first.getBoundingClientRect(), b = sc.getBoundingClientRect();
      if (r.top < b.top + 6 || r.bottom > b.bottom - 6) { first.scrollIntoView({ block: "center", behavior: reduce() ? "auto" : "smooth" }); wait = reduce() ? 40 : 520; }
    }
    t = setTimeout(place, wait);
    if (sc) sc.style.overflowY = "hidden";   // what is lit must not move
    addEventListener("resize", place);
    return () => { dead = true; clearTimeout(t); removeEventListener("resize", place); if (sc) sc.style.overflowY = ""; };
  }, [s.step, k]);
  const on = useOn();
  if (!c || !g) return null;
  const { hole, hand } = g, H = canvas.h, W = 393;
  const below = hole.y + hole.h + 78 <= H - 212;   // the prototype puts the line 78 px under what is lit, and no lower than 640 on its 852
  const key = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onboarding.nextHint(); } };
  const away = () => onboarding.dismissCoach();
  const at = (x, y, w, h) => `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
  return html`<${Fragment}>
    ${s.dim && html`<div class="ob-hole" style=${at(hole.x, hole.y, hole.w, hole.h) + `;border-radius:${hole.r}px`}></div>`}
    ${s.dim && (c.next
      ? html`<div class="ob-catch" role="button" tabindex="0" aria-label="Continue" onClick=${() => onboarding.nextHint()} onKeyDown=${key}></div>`
      : html`<${Fragment}>
          <div class="ob-block" onClick=${away} style=${at(0, 0, W, hole.y)}></div>
          <div class="ob-block" onClick=${away} style=${at(0, hole.y + hole.h, W, H - hole.y - hole.h)}></div>
          <div class="ob-block" onClick=${away} style=${at(0, hole.y, hole.x, hole.h)}></div>
          <div class="ob-block" onClick=${away} style=${at(hole.x + hole.w, hole.y, W - hole.x - hole.w, hole.h)}></div>
        </${Fragment}>`)}
    ${s.dim && html`<div class=${"coach" + (on ? " on" : "")} role="status" style=${below ? `top:${hole.y + hole.h + 78}px` : `top:${Math.max(hole.y - 78 - 68, 60)}px`}>${c.say()}</div>`}
    <img class=${"hand" + (on ? " on" : "")} src=${A("hand.webp")} alt="" style=${`left:${hand.x}px;top:${hand.y}px`} />
  </${Fragment}>`;
}

/* ---------- the reward popups: welcome reward, missions complete, the 2x coins boost ---------- */
function useCountUp(to, ms = 800) {
  const [v, setV] = useState(reduce() ? to : 0);
  useEffect(() => {
    if (reduce()) { setV(to); return; }
    let raf = 0, t0 = 0;
    const f = (ts) => { t0 = t0 || ts; const p = Math.min(1, (ts - t0) / ms); setV(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return v;
}

// the popup stays a moment after it is done with, so it fades out as the prototype's does
function PopupHost({ s }) {
  const [last, setLast] = useState(null);
  const kind = s.popup;
  useEffect(() => {
    if (kind) { setLast(kind); return; }
    const t = setTimeout(() => setLast(null), 340);
    return () => clearTimeout(t);
  }, [kind]);
  const cur = kind || last;
  return cur ? html`<${Popup} s=${s} kind=${cur} live=${!!kind} key=${cur} />` : null;
}

const TINT = { reward: [1.0, 0.82, 0.18], congrats: [1.0, 0.78, 0.30], boost: [1.0, 0.62, 0.22] };

function Popup({ s, kind, live }) {
  const on = useOn() && live, reward = useCountUp(FLOW.popups.reward.amount.value), glow = useRef(null), alive = useRef(live);
  alive.current = on;
  useEffect(() => {   // the rays and the motes under and over the coins
    if (!glow.current) return;
    const gl = makeGlow(glow.current, () => alive.current, TINT[kind]);
    gl.start();
    return () => gl.destroy();
  }, [kind]);
  const AD = html`<span class="pp-adtag" role="img" aria-label="Watch ad" title="Watch ad"></span>`;
  const C = FLOW.popups[kind];   // the words; what the buttons do is below
  // no rewarded video ready: the congrats offers Claim alone (no ad chip, no x2, no link); the boost is not offered, a line says why and only
  // Skip closes it (not a tap on the dim), so a player reconnecting keeps it; when a video is ready again it is the offer as usual
  const noAd = C.ad && !onboarding.videoReady, noBoost = noAd && kind === "boost";
  const P = {
    reward: { pile: "rewardPile", main: () => onboarding.rewardOk(), back: () => onboarding.rewardOk() },
    congrats: { pile: "congratsPile", main: () => onboarding.finish(2), back: () => onboarding.finish(1) },
    boost: { pile: "boostPile", main: () => onboarding.boost(true), back: () => onboarding.boost(false) },
  }[kind];
  return html`<div class=${"pp-scrim" + (on ? " on" : "")} role="dialog" aria-modal="true" aria-label=${C.title} onClick=${(e) => { if (e.target === e.currentTarget && live && !s.busy && !noBoost) P.back(); }}>
    <div class="pp ob-pop" data-size="hero" data-card="dark">
      <div class="pp-over"><img class="bx-coins" src=${A("topcoins.webp")} alt="" /></div>
      <div class="pp-card"><div class="pp-body">
        <h2 class="pp-title">${C.title}</h2>
        ${C.subtitle && html`<p class="pp-text">${C.subtitle}</p>`}
        <div class="pile" data-fly=${P.pile}><span class="glow" ref=${glow}></span><img src=${A("pile.webp")} alt="" /></div>
        ${kind === "reward" && html`<div class="pp-amount">${C.amount.prefix}${nf.format(reward)}</div><p class="pp-text">${C.text}</p>`}
        ${kind === "congrats" && html`<div class="amount-row"><div class="pp-amount">${nf.format(C.amount.value)}</div>${!noAd && html`<span class="x2" aria-label="times two">x2</span>`}</div>`}
        ${kind === "boost" && html`<div class="boost-row">${C.text}</div>`}
        ${noBoost ? html`<p class="pp-text pp-novideo" role="status">${navigator.onLine === false ? FLOW.video.offline : FLOW.video.noBoost}</p>`
          : html`<button class="pp-btn" data-tone=${kind === "boost" ? "offer" : "claim"} disabled=${s.busy} onClick=${press(P.main)}>${noAd ? FLOW.video.claim : C.action}${C.ad && !noAd ? AD : null}</button>`}
      </div></div>
    </div>
    ${C.dismiss && !(noAd && kind === "congrats") && html`<button class="pp-dismiss" disabled=${s.busy} onClick=${press(P.back)}>${C.dismiss}</button>`}
  </div>`;
}

function Ad() {
  const on = useOn();
  return html`<div class=${"ad" + (on ? " on" : "")} role="status"><b>${FLOW.video.title}</b><div class="ad-bar"><i></i></div><small>${FLOW.video.note}</small></div>`;
}

function Fragment({ children }) { return children; }

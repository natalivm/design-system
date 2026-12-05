/* The Cash Roulette on the real Home (the logic is core/roulette.js): the layer the Roulette tile opens over the dimmed Home, from the
   Figma page "Home - Roulette" ("Cash Roulette main v1" and its states R1 · Spin by video, R2 · Free spin, R3 · Spinning). The parts are
   in roulette-parts.js, one per Figma component.

   Top to bottom: the Screen title (CASH ROULETTE), the wheel with its pin, the Super Spin bar, SPINS AVAILABLE, the button and Close x. The
   frame is 1080 wide (--u is one of its pixels here); the title keeps to the top and the rest to the bottom, as in Figma, and on a shorter
   phone the wheel gets smaller rather than run into them.

   A spin by video (Spin it! with the video icon) plays the rewarded video first: Rewarded video over the dim (Onboarding/Wait line, as
   the onboarding's claims show it) until it ends, then the wheel turns. A free spin turns it at once. SPINS AVAILABLE is what is left of
   both; at 0 the round is over and the button shows the clock and the time until the next one, and does not answer (Clock).

   The spin is the app's own motion, and it only ever ends where core/roulette.js says: a short pull back, a fast turn that slows down
   over five and a half seconds, a little past the stop and back. The pin gives as each section goes by (and the phone ticks, where it can),
   the rim's lights chase while it turns and flash when it stops, and the section that won lights up while its prize flies to where it
   goes: coins to the balance, the $2 to Cash out, free spins to SPINS AVAILABLE. With reduced motion the wheel is at its stop at once. */
import { html, useState, useEffect, useLayoutEffect, useRef } from "../../vendor/htm-preact.js";
import { roulette, SECTIONS, SCENARIOS, SPIN, SLICE, label, left } from "../core/roulette.js";
import { hms, useRemaining } from "../core/clock.js";
import { player } from "../core/player.js";
import { debug } from "../core/debug.js";
import { useStore } from "../core/store.js";
import { tick, reducedMotion } from "../core/platform.js";
import { HeadTitle } from "../ui/screen-head.js";
import { WaitLine } from "../ui/onboarding-parts.js";
import { FLOW } from "../core/onboarding-flow.js";
import { rectOf, fly, flyTo } from "../ui/fly.js";
import { Wheel, Rim, Pin, SuperSpin, Footer, G } from "./roulette-parts.js";

export function useRoulette() {
  useStore(roulette);
  return roulette.state;
}

// the turn: [angle at 0..1 of the time]. A pull back first (easing in and out), then the spin itself (fast at once, slowing down to
// a crawl: an ease-out of power 3.4), ending SETTLE past the stop, then back onto it.
const WIND = { deg: -9, ms: 300 }, SETTLE = { deg: 2.6, ms: 520 };
const easeInOut = (t) => (t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3.4);

function turn(from, to, onFrame) {
  const total = WIND.ms + SPIN.ms + SETTLE.ms;
  return new Promise((done) => {
    let t0 = 0, raf = 0;
    const step = (ts) => {
      t0 = t0 || ts;
      const t = ts - t0;
      let a;
      if (t < WIND.ms) a = from + WIND.deg * easeInOut(t / WIND.ms);
      else if (t < WIND.ms + SPIN.ms) a = from + WIND.deg + (to + SETTLE.deg - from - WIND.deg) * easeOut((t - WIND.ms) / SPIN.ms);
      else a = to + SETTLE.deg * (1 - easeInOut(Math.min(1, (t - WIND.ms - SPIN.ms) / SETTLE.ms)));
      onFrame(a);
      if (t < total) raf = requestAnimationFrame(step); else done();
    };
    raf = requestAnimationFrame(step);
  });
}

/* ---------- the layer over the Home ---------- */
export function RouletteLayer() {
  const s = useRoulette();
  const [mounted, setMounted] = useState(s.open), [on, setOn] = useState(false);
  const [lights, setLights] = useState("");
  const [won, setWon] = useState(null);       // the section lit up after a stop
  const [bump, setBump] = useState(0);        // SPINS AVAILABLE pops when free spins land on it
  const [held, setHeld] = useState(null);     // ...and says the number from before until they get there
  const root = useRef(null), stage = useRef(null), disc = useRef(null), pin = useRef(null);
  const [k, setK] = useState(1);
  const shown = useRef(s.angle);              // where the disc is drawn now (it is turned by hand while it spins)

  // in with a fade, out the same way: the layer stays until it has gone
  useEffect(() => {
    if (s.open) {
      setMounted(true);
      const r = requestAnimationFrame(() => requestAnimationFrame(() => setOn(true)));
      return () => cancelAnimationFrame(r);
    }
    setOn(false); setWon(null);
    const t = setTimeout(() => setMounted(false), 380);
    return () => clearTimeout(t);
  }, [s.open]);

  // the wheel fits between the title and the bar: its full size when there is room, smaller on a short phone
  useLayoutEffect(() => {
    const el = stage.current, host = root.current;
    if (!el || !host) return;
    const fit = () => {
      const u = host.clientWidth / 1080, room = el.clientHeight;
      setK(Math.max(.55, Math.min(1, room / (G.box * u))));
    };
    fit();
    const ro = new ResizeObserver(fit); ro.observe(el); ro.observe(host);
    return () => ro.disconnect();
  }, [mounted]);

  // a new run (the debug dashboard, a new player): the disc where the state says, nothing lit
  useEffect(() => { shown.current = s.angle; setWon(null); setLights(""); setHeld(null); }, [s.run]);

  // the spin
  useEffect(() => {
    if (!s.spinning) return;
    let live = true, last = Math.floor((shown.current + SLICE / 2) / SLICE), lastTick = 0, n = 0;
    setWon(null);
    const draw = (a) => {
      shown.current = a;
      if (disc.current) disc.current.style.transform = `rotate(${a}deg)`;
      const edge = Math.floor((a + SLICE / 2) / SLICE);   // an edge between two sections passes the pin
      if (edge !== last) {
        last = edge;
        const p = pin.current;
        if (p) { p.classList.remove("tick0", "tick1"); void p.getBoundingClientRect(); p.classList.add("tick" + (n++ % 2)); }
        const now = performance.now();
        if (now - lastTick > 70) { tick(4); lastTick = now; }
      }
    };
    const reduce = reducedMotion(), before = left(s);
    setLights("chase");
    (reduce ? new Promise((r) => { draw(s.to); setTimeout(r, 250); }) : turn(shown.current, s.to, draw)).then(() => {
      if (!live) return;
      draw(s.to);
      const sec = roulette.landed();
      if (!sec) return;
      const i = roulette.state.win;
      setWon(i); setLights("win");
      setTimeout(() => live && setLights(""), 1800);
      if (sec.prize === "spins") setHeld(before);
      pay(sec, pin.current, () => { setHeld(null); setBump((b) => b + 1); });
    });
    return () => { live = false; };
  }, [s.spinning]);

  useEffect(() => {
    if (!s.open) return;
    const key = (e) => { if (e.key === "Escape") roulette.close(); };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [s.open]);

  // no spins left: the time until the next round, on the button
  const out = left(s) === 0 && !s.spinning && !s.ad && s.back != null;
  const wait = useRemaining(out ? s.back : 0);

  if (!mounted) return null;
  const free = s.spins > 0;
  const button = s.spinning ? { label: "Spinning…", spinning: true } : out ? { label: hms(wait), clock: true }
    : { label: "Spin it!", video: !free, free, onClick: () => roulette.spin() };
  return html`<div class=${"rlx" + (on ? " on" : "")} ref=${root} role="dialog" aria-modal="true" aria-label="Cash Roulette">
    <div class="rl-dim"></div>
    <div class="rl-col">
      <div class="rl-head"><${HeadTitle} lines=${["CASH ROULETTE"]} at=${[0, 40, 1080]} /></div>
      <div class="rl-stage" ref=${stage}>
        <div class="rl-wheel" style=${`--k:${k}`}>
          <${Wheel} angle=${shown.current} win=${won} discRef=${disc} />
          <${Rim} lights=${lights} />
          <span class="rl-pinbox" ref=${pin}><${Pin} /></span>
          <span class="rl-sr" aria-live="polite">${won != null && !s.spinning ? "You won " + prizeWords(SECTIONS[won]) : ""}</span>
        </div>
      </div>
      <div class="rl-bottom">
        <${SuperSpin} x=${93} y=${20} count=${s.count} />
        <${Footer} x=${0} y=${262} spins=${held == null ? left(s) : held} pop=${bump} button=${button} onClose=${() => roulette.close()} />
      </div>
    </div>
    ${s.ad && html`<${WaitLine} line=${FLOW.video.title} />`}
  </div>`;
}

const prizeWords = (sec) => (sec.prize === "cash" ? "$" + sec.amount : sec.prize === "spins" ? sec.amount + " free spins" : label(sec) + " coins");

// what it stopped on goes where it belongs: coins to the balance, the cash to Cash out, free spins to SPINS AVAILABLE
function pay(sec, from, spinsLanded) {
  const at = rectOf(from);
  if (sec.prize === "coins") return fly(at, Math.min(14, 6 + Math.round(sec.amount / 125)));
  if (sec.prize === "cash") return flyTo(at, ".hm-cash", 6, "assets/home/cash.webp");
  return flyTo(at, ".rl-spins", sec.amount * 2, "assets/roulette/hub.webp").then(spinsLanded);
}

/* ---------- around the screens: the debug dashboard ----------
   "Roulette" opens it in any of its states (the two of Figma with a button, the bar empty and full); "The next spin wins" picks the
   section the next spin stops on; "Spins left" sets how many spins by video are left in the round (and no free ones): three, one, none
   (the cooldown from the full 02:45:35) or none with the next round in 10 seconds, to see it come. A new player starts with nothing won
   and a full round. main.js calls it once. */
const RIG = [["250", 4], ["500", 2], ["1000", 1], ["$2", 3], ["2 Spins", 0], ["3 Spins", 5]];
export function rouletteFeature(nav) {
  const group = () => {
    const s = roulette.state;
    debug.set("roulette", { title: "Roulette", scope: ["/"], items: Object.entries(SCENARIOS).map(([id, sc]) => ({
      label: sc.name, pick: s.open && s.scenario === id, run: () => { nav.home(); roulette.start(id); } })) });
    debug.set("roulette-next", { title: "Roulette: the next spin wins", scope: ["/"], items: RIG.map(([name, i]) => ({
      label: name, pick: s.next === i, run: () => { roulette.rig(s.next === i ? null : i); roulette.open(); } })) });
    const only = (n) => s.spins === 0 && s.ads === n;
    debug.set("roulette-left", { title: "Roulette: spins left", scope: ["/"], items: [
      { label: "3 left", pick: only(3), run: () => roulette.only(3) },
      { label: "1 left", pick: only(1), run: () => roulette.only(1) },
      { label: "None left", pick: only(0), run: () => roulette.only(0) },
      { label: "None, back in 10 s", run: () => roulette.only(0, 10) },
    ] });
  };
  group();
  roulette.subscribe(group);
  player.subscribe(() => roulette.reset());
}

/* The countdowns on the Home, Events and the Leaderboard. An active timer (less than a day left) is written the same way everywhere, hours:minutes:seconds, 22:20:15,
   and counts down while the app is open; one that counts in days ("3d 8h" on the missions card) is plain text and does not move.

   They all start when the app opens, from the sample times of the design (the text in the Figma components), and run while it is open: going
   to another screen and back does not restart them. At 00:00:00 a countdown shows that for a second and then starts again from its full time,
   so there is always one running. One interval serves them all, and it stops while the page is hidden; each countdown works its text out from
   the clock, so nothing drifts. <Countdown id="convert" /> is the text of one; useRemaining() is for what has to know the time left.
   shift("convert", 3600) takes an hour off one (Convert sooner on the Home); at 00:00:00 it starts again from its full time, as always.

   A countdown to a moment runs out once and stays at 00:00:00: the Roulette tile's, until the free spins come back (core/roulette.js).
   It takes the moment (ms, as Date.now()) in place of the id: <Countdown at=${back} />, useRemaining(back). */
import { useState, useEffect } from "../../vendor/htm-preact.js";

// where each one starts, in seconds
export const START = {
  convert: 2 * 3600 + 25 * 60 + 15,   // "Converts to cash in" in the top bar (design: 02:25:15)
  event: 22 * 3600 + 30 * 60,         // "Starts in" on the Events August card and the Treasure Trove (design: 22h:30m)
  banner: 4 * 3600 + 15 * 60 + 25,    // the event banner's timer on the Home (design: 04:15:25)
  boost: 15 * 60 + 25,                // the 2x coins, It's ON, on the Home of a player of a week (design: 00:15:25)
  july: 4 * 3600 + 15 * 60 + 25,      // the July event on Events, running now (design: 04:15:25)
  tournament: 22 * 3600 + 15 * 60 + 22,   // the weekly tournament on the Leaderboard (design: 22:15:22)
};
const t0 = Date.now();
const ahead = {};   // seconds taken off a countdown (shift)

/** seconds left on a countdown, now (it goes 2, 1, 0, then back to the full time) */
function remaining(which, now = Date.now()) {
  const total = START[which], elapsed = Math.floor((now - t0) / 1000) + (ahead[which] || 0);
  return total - (elapsed % (total + 1));
}

/** seconds left until a moment (ms, as Date.now()), never under 0 */
const until = (at, now = Date.now()) => Math.max(0, Math.ceil((at - now) / 1000));

const two = (n) => String(n).padStart(2, "0");
/** 22:20:15 */
export function hms(secs) {
  const s = Math.max(0, Math.floor(secs));
  return `${two(Math.floor(s / 3600))}:${two(Math.floor(s % 3600 / 60))}:${two(s % 60)}`;
}
/** "3h 44m", for a sentence */
export function hm(secs) {
  const s = Math.max(0, Math.floor(secs));
  return `${Math.floor(s / 3600)}h ${two(Math.floor(s % 3600 / 60))}m`.replace(/ 0(\d)m/, " $1m");
}
/** "4 hours 15 minutes", for a screen reader */
export function words(secs) {
  const s = Math.max(0, Math.floor(secs)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60);
  const part = (n, one) => `${n} ${one}${n === 1 ? "" : "s"}`;
  return [h ? part(h, "hour") : "", m || !h ? part(m, "minute") : ""].filter(Boolean).join(" ");
}

// one interval for every countdown on screen, stopped while nobody is looking
const subs = new Set();
let timer = 0;
const tick = () => subs.forEach((f) => f());
function sync() {
  const want = subs.size > 0 && !document.hidden;
  if (want && !timer) timer = setInterval(tick, 1000);
  else if (!want && timer) { clearInterval(timer); timer = 0; }
}
document.addEventListener("visibilitychange", () => { sync(); if (!document.hidden) tick(); });

/** the seconds left on a countdown (its id, or the moment it runs out), kept up to date; grain 60 changes (and draws again) once a minute,
    for a label rather than a clock */
export function useRemaining(which, grain = 1) {
  const read = () => { const s = typeof which === "number" ? until(which) : remaining(which); return grain > 1 ? Math.floor(s / grain) * grain : s; };
  const [value, set] = useState(read);
  useEffect(() => {
    const f = () => set(read());
    subs.add(f); sync(); f();
    return () => { subs.delete(f); sync(); };
  }, [which, grain]);
  return value;
}

/** take secs off a countdown, now: every one on screen shows it at once */
export function shift(which, secs) { ahead[which] = (ahead[which] || 0) + secs; tick(); }

/** the text of a countdown: <${Countdown} id="banner" />, or to a moment: <${Countdown} at=${back} /> */
export function Countdown({ id, at }) { return hms(useRemaining(at != null ? at : id)); }

/* What the phone is, and the few native-feeling things a web app can do: where the screen is safe to draw, a tick under the finger,
   and keeping the screen awake. Everything here fails quietly where a browser does not have it. */
const ua = navigator.userAgent;
export const isIOS = /iP(hone|ad|od)/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
export const isAndroid = /Android/.test(ua);
// opened from the home screen (full screen or standalone), not in a browser tab
export const installed = matchMedia("(display-mode: fullscreen)").matches || matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

// a light tick, where the phone can (Android; iOS has no web vibration)
export function tick(ms = 8) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }

// keep the screen on while a prototype is open (a demo should not dim); the lock is let go when the page is hidden, so it is asked for again
let lock = null, wanted = false;
async function ask() {
  if (!wanted || lock || !("wakeLock" in navigator)) return;
  try { lock = await navigator.wakeLock.request("screen"); lock.addEventListener("release", () => { lock = null; }); } catch (e) { lock = null; }
}
export function keepAwake(on) {
  wanted = on;
  if (on) ask(); else if (lock) { lock.release().catch(() => {}); lock = null; }
}
document.addEventListener("visibilitychange", () => { if (!document.hidden) ask(); });

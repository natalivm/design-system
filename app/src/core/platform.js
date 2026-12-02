/* What the phone is, and the few native-feeling things a web app can do: where the screen is safe to draw, a tick under the finger,
   and keeping the screen awake. Everything here fails quietly where a browser does not have it. */
const ua = navigator.userAgent;
export const isIOS = /iP(hone|ad|od)/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
export const isAndroid = /Android/.test(ua);
// opened from the home screen (full screen or standalone), not in a browser tab
export const installed = matchMedia("(display-mode: fullscreen)").matches || matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

// The safe-area insets in px, measured (CSS env() cannot be read from script directly). Prototypes in frames get the top one passed in.
export function insets() {
  const p = document.createElement("div");
  p.style.cssText = "position:fixed;left:0;top:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)";
  document.body.appendChild(p);
  const c = getComputedStyle(p), r = { top: parseFloat(c.paddingTop) || 0, right: parseFloat(c.paddingRight) || 0, bottom: parseFloat(c.paddingBottom) || 0, left: parseFloat(c.paddingLeft) || 0 };
  p.remove();
  return r;
}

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

/* What the phone is (iOS or Android, installed from the home screen or in a browser tab, set to reduce motion), and a tick under the
   finger. Everything here fails quietly where a browser does not have it. */
const ua = navigator.userAgent;
export const isIOS = /iP(hone|ad|od)/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
export const isAndroid = /Android/.test(ua);
// opened from the home screen (full screen or standalone), not in a browser tab
export const installed = matchMedia("(display-mode: fullscreen)").matches || matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

// a light tick, where the phone can (Android; iOS has no web vibration)
export function tick(ms = 8) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }


// the phone is set to reduce motion: no counting, flying or smooth scrolling, only the end of it. Asked each time, as it can change.
export const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

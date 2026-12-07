/* What the phone is (iOS or Android, installed from the home screen or in a browser tab, set to reduce motion), and a tick under the
   finger. Everything here fails quietly where a browser does not have it. */
const ua = navigator.userAgent;
export const isIOS = /iP(hone|ad|od)/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
export const isAndroid = /Android/.test(ua);
// opened from the home screen (full screen or standalone), not in a browser tab
export const installed = matchMedia("(display-mode: fullscreen)").matches || matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

/* Installed full screen (Android), the phone shows its status bar again for a moment on a swipe from an edge (the back gesture too), and
   the window shrinks under it and grows back: the app would jump. So the app keeps the height and the top inset it had (#app.held in
   styles.css, anchored at the bottom: what shrinks is the top, which goes under the bar for that moment). It follows a real change: the
   phone turned (another width), the window growing, or shrinking by more than a bar (the keyboard). Nothing anywhere else. */
export function holdFullScreen(app) {
  if (!matchMedia("(display-mode: fullscreen)").matches || !app) return;
  const probe = document.createElement("div");
  probe.style.cssText = "position:fixed;visibility:hidden;pointer-events:none;height:env(safe-area-inset-top,0px)";
  document.body.appendChild(probe);
  let w = 0, h = 0;
  const fit = () => {
    if (innerWidth !== w || innerHeight > h || h - innerHeight > 120) {
      w = innerWidth; h = innerHeight;
      app.style.setProperty("--safe-t", probe.offsetHeight + "px");
    }
    app.style.height = h + "px";
  };
  app.classList.add("held");
  fit();
  addEventListener("resize", fit);
}

// a light tick, where the phone can (Android; iOS has no web vibration)
export function tick(ms = 8) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }


// the phone is set to reduce motion: no counting, flying or smooth scrolling, only the end of it. Asked each time, as it can change.
export const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

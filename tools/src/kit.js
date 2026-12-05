/* The web-app page's phone kit (tools/src/webapp.html, where tools/build.py copies it in): Play (autoplay and the tap marker), the menu on a
   phone, and fitting the phone to the window. It was the prototypes' kit; the app's flows play with it now. */
var KIT = (function () {
  var $ = function (id) { return document.getElementById(id); };
  var K = { runId: 0, playing: false };
  // Inside the website's frame, the page has no background of its own, so the page reads as one colour.
  if (window.self !== window.top) document.documentElement.style.setProperty("--page", "transparent");

  /* ---------- phone mode ----------
     The website's phone version opens the page as webapp.html?flow=<flow>&play=auto or &play=manual. That shows only the screen,
     as large as the window allows (see K.fit): no bezel, square corners. It also leaves out the iPhone's own status bar (time,
     signal, battery) and home bar: the phone in the hand has its own, and the website puts its Back button over that top-left
     corner. The scenario panel is not beside the phone any more: it is a menu that an "i" at the top right opens (see K.debug),
     with the same buttons: start from a scenario, make something happen, try a code, Play, Reset. Auto starts by itself once the
     page has loaded (see K.wire); Manual waits for taps. Touching the screen, or pressing a key, takes over from Auto either way. */
  var pm = /[?&]play=(auto|manual)(?:&|$)/.exec(location.search);
  K.phone = pm ? pm[1] : null;
  if (K.phone) {
    document.documentElement.classList.add("kit-phone");
    var ps = document.createElement("style");
    ps.textContent =
      "html.kit-phone, html.kit-phone body { height: 100%; margin: 0; overflow: hidden; overscroll-behavior: none; touch-action: manipulation; -webkit-tap-highlight-color: transparent; }" +
      "html.kit-phone .statusbar, html.kit-phone .home-indicator { display: none !important; }" +
      // the menu: the panel, shut until the "i" opens it
      "html.kit-phone .panel { display: none; position: fixed; z-index: 300; top: 44px; right: 8px; left: 8px; width: auto; max-width: none; max-height: calc(100% - 56px); overflow-y: auto; overscroll-behavior: contain; background: #0b2a22; box-shadow: 0 18px 50px rgba(0,0,0,.55); outline: 0; }" +
      "html.kit-phone.kit-open .panel { display: flex; }" +
      ".kit-dbg { position: fixed; z-index: 310; top: 0; right: 0; display: grid; place-items: center; box-sizing: border-box; width: 44px; height: 44px; padding: 0 4px 4px 0; border: 0; background: none; color: #fff; cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent; }" +
      ".kit-dbg::before { content: ''; position: absolute; top: 5px; right: 5px; width: 30px; height: 30px; border-radius: 50%; background: rgba(0,0,0,.45); box-shadow: inset 0 0 0 1px rgba(255,255,255,.25); }" +
      ".kit-dbg:active::before { background: rgba(0,0,0,.62); }" +
      ".kit-dbg:focus-visible { outline: 0; } .kit-dbg:focus-visible::before { box-shadow: 0 0 0 2px #fff, 0 0 0 4px #000; }" +
      ".kit-dbg svg { position: relative; width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }" +
      ".kit-dbg .x { display: none; } html.kit-open .kit-dbg .i { display: none; } html.kit-open .kit-dbg .x { display: block; }" +
      // a dot on the "i" when the flow has a next step to suggest
      ".kit-dbg.hint::after { content: ''; position: absolute; top: 3px; right: 3px; width: 10px; height: 10px; border-radius: 50%; background: #8df06f; box-shadow: 0 0 0 2px rgba(0,0,0,.55); animation: kit-pulse 1.6s ease-in-out infinite; }" +
      "html.kit-open .kit-dbg.hint::after { display: none; }" +
      "@keyframes kit-pulse { 50% { transform: scale(1.35); } } @media (prefers-reduced-motion: reduce) { .kit-dbg.hint::after { animation: none; } }" +
      ".kit-scrim { position: fixed; z-index: 290; inset: 0; background: rgba(0,0,0,.25); } .kit-scrim[hidden] { display: none; }" +
      ".kit-story { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; padding: 16px 22px 18px; border-bottom: 1px solid rgba(255,255,255,.14); } .kit-story[hidden] { display: none; }" +
      ".kit-story small { font: 500 11px/14px ui-monospace, monospace; letter-spacing: .12em; text-transform: uppercase; color: #8df06f; } .kit-story p { margin: 0; font: 600 16px/22px system-ui, sans-serif; color: #fff; }" +
      ".sim.pick, .kit-story .sim { border-color: #8df06f; background: #8df06f; color: #072c1d; }" +
      "html.kit-phone .page { height: 100%; min-height: 0; padding: 0; gap: 0; align-items: center; justify-content: center; }" +
      "html.kit-phone .device { width: 393px; height: 852px; padding: 0; border-radius: 0; background: none; box-shadow: none; }" +
      "html.kit-phone .screen { border-radius: 0; box-shadow: 0 18px 50px rgba(1,30,22,.35); }";
    document.head.appendChild(ps);
  }
  K.sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  K.scale = function () { var s = $("screen"); return s.getBoundingClientRect().width / s.offsetWidth; };
  // A control can also be inside a frame on the screen (the web-app page frames the real app, tools/src/webapp.html): its rect is in
  // the frame's own pixels, which are the screen's, so it is moved by where the frame sits and not scaled.
  function frameOf(el) { var w = el.ownerDocument.defaultView; return w && w !== window ? w.frameElement : null; }
  K.local = function (el) {
    var sr = $("screen").getBoundingClientRect(), k = K.scale(), r = el.getBoundingClientRect(), f = frameOf(el);
    if (f) { var fr = f.getBoundingClientRect(); return { x: (fr.left - sr.left) / k + r.left, y: (fr.top - sr.top) / k + r.top, w: r.width, h: r.height }; }
    return { x: (r.left - sr.left) / k, y: (r.top - sr.top) / k, w: r.width / k, h: r.height / k };
  };

  /* ---------- Play / Pause ---------- */
  K.setPlaying = function (on) {
    K.playing = on;
    $("playBtn").setAttribute("aria-pressed", on ? "true" : "false");
    $("pauseBtn").setAttribute("aria-pressed", on ? "false" : "true");
    if (!on) { $("tap").classList.remove("show", "down"); $("ring").classList.remove("show"); }
  };
  K.stopPlay = function () { K.runId++; K.setPlaying(false); };

  // Scroll any scrolling area inside the phone so the control is visible.
  function reveal(el) {
    var scr = $("screen"), p = el.parentElement, k = frameOf(el) ? 1 : K.scale(), view = el.ownerDocument.defaultView;
    for (; p && p !== scr; p = p.parentElement) {
      if (!/(auto|scroll)/.test(view.getComputedStyle(p).overflowY) || p.scrollHeight <= p.clientHeight) continue;
      var r = el.getBoundingClientRect(), pr = p.getBoundingClientRect();
      if (r.top < pr.top) p.scrollTop -= (pr.top - r.top) / k + 16;
      else if (r.bottom > pr.bottom) p.scrollTop += (r.bottom - pr.bottom) / k + 16;
    }
  }
  // Put the tap marker on the control and the ring around it. Measured again before the press, so controls
  // that are still sliding in are ringed where they end up.
  function place(el) {
    var tap = $("tap"), ring = $("ring"), r = K.local(el), pad = 5, rad = parseFloat(el.ownerDocument.defaultView.getComputedStyle(el).borderTopLeftRadius) || 12;
    tap.style.left = (r.x + r.w / 2) + "px"; tap.style.top = (r.y + r.h / 2) + "px";
    ring.style.left = (r.x - pad) + "px"; ring.style.top = (r.y - pad) + "px";
    ring.style.width = (r.w + pad * 2) + "px"; ring.style.height = (r.h + pad * 2) + "px";
    ring.style.borderRadius = Math.min(rad + pad, (r.h + pad * 2) / 2) + "px";
  }
  K.tapOn = function (el, id) {
    if (!el || id !== K.runId) return Promise.resolve();
    var tap = $("tap"), ring = $("ring");
    reveal(el); place(el); tap.classList.add("show");
    setTimeout(function () { if (id === K.runId) { place(el); ring.classList.add("show"); } }, 350);
    return K.sleep(950).then(function () { if (id !== K.runId) return; place(el); tap.classList.add("down"); return K.sleep(220); })
      .then(function () { if (id !== K.runId) return; tap.classList.remove("down"); ring.classList.remove("show"); el.click(); return K.sleep(300); })
      .then(function () { if (id === K.runId) tap.classList.remove("show"); });
  };
  // next() returns the control to tap now, null to wait, or "done" to stop.
  K.autoplay = function (next) {
    var id = ++K.runId, idle = 0; K.setPlaying(true);
    $("tap").classList.remove("show", "down"); $("ring").classList.remove("show");   // a press cut short by a scenario switch must not stay on screen
    (function step() {
      if (id !== K.runId) return;
      var t = next();
      if (t === "done" || idle > 80) { K.setPlaying(false); return; }
      if (!t) { idle++; K.sleep(300).then(step); return; }
      idle = 0; K.tapOn(t, id).then(function () { return K.sleep(900); }).then(step);
    })();
  };
  K.wire = function (start, reset) {
    $("playBtn").onclick = function () { if (!K.playing) start(); };
    $("pauseBtn").onclick = function () { if (K.playing) K.stopPlay(); };
    $("reset").onclick = reset;
    // A touch on the screen (in phone mode also a key press) takes over from Auto. K.touched makes it count even when it
    // comes before Auto has started (see below), so Auto never starts under someone who is already using the screen.
    $("screen").addEventListener("pointerdown", function (e) { if (e.isTrusted) { K.touched = true; K.stopPlay(); } }, true);
    if (K.phone) document.addEventListener("keydown", function (e) { if (e.isTrusted) { K.touched = true; K.stopPlay(); } }, true);
    if (K.phone) K.debug();
    // Phone mode, Auto: let the first screen be seen for a moment, then start. The page's setup runs after
    // this call and may stop playback, so it waits for the page to finish loading before pressing Play.
    if (K.phone === "auto") {
      var go = function () { setTimeout(function () { if (!K.playing && !K.touched) start(); }, 700); };
      if (document.readyState === "complete") go(); else window.addEventListener("load", go);
    }
  };

  /* ---------- the menu on a phone ----------
     The panel beside the phone is where a flow's scenarios and "make it happen" buttons live. A phone has no room beside the
     screen, so in phone mode the same panel is a menu: an "i" at the top right opens it over the screen, and it shuts again once
     a button in it is pressed, so what the button did can be seen. Tapping outside it, the "i" again, or Escape also shuts it. */
  K.debug = function () {
    var h = document.documentElement, panel = document.querySelector(".panel");
    if (!panel || $("kitDbg")) return;
    panel.id = panel.id || "kitPanel"; panel.tabIndex = -1;
    var btn = document.createElement("button"); btn.id = "kitDbg"; btn.type = "button"; btn.className = "kit-dbg";
    btn.setAttribute("aria-label", "Prototype controls"); btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", panel.id);
    btn.innerHTML = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 11v6M12 7.2v.1"/></svg><svg class="x" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>';
    var scrim = document.createElement("div"); scrim.className = "kit-scrim"; scrim.hidden = true;
    document.body.appendChild(scrim); document.body.appendChild(btn);
    function open(on) {
      on = on === undefined ? !h.classList.contains("kit-open") : on;
      h.classList.toggle("kit-open", on); btn.setAttribute("aria-expanded", String(on)); scrim.hidden = !on;
      if (on) { panel.scrollTop = 0; panel.focus({ preventScroll: true }); }
      else if (panel.contains(document.activeElement)) btn.focus({ preventScroll: true });
    }
    btn.onclick = function () { open(); };
    scrim.onclick = function () { open(false); };
    panel.addEventListener("click", function (e) { if (e.target.closest("button")) setTimeout(function () { open(false); }, 60); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && h.classList.contains("kit-open")) { e.preventDefault(); open(false); } }, true);
  };
  /* While the app shows a page with a Back of its own (its top-left corner), the page says so to whatever frames it, so the host does not
     draw a second Back over it: { kit: "chrome", back: true } up while the app's own Back is showing, false when it is not. The website's
     phone player fades its own out while it is true. Only inside a frame, same origin. */
  K.chrome = function (o) {
    if (window.parent === window) return;
    try { window.parent.postMessage({ kit: "chrome", back: !!(o && o.back) }, location.origin); } catch (e) {}
  };
  // A flow with a story says what to try next: the line goes at the top of the menu with the button for it, and a dot on
  // the "i" says there is something to try. text "" removes it. Only on a phone, where the menu is how those buttons are reached.
  K.suggest = function (text, label, run) {
    K._next = text ? { text: text, label: label, run: run } : null;
    var btn = $("kitDbg"), panel = document.querySelector(".panel");
    if (!K.phone || !btn || !panel) return;
    var box = $("kitStory");
    if (!text) { if (box) box.hidden = true; btn.classList.remove("hint"); return; }
    if (!box) {
      box = document.createElement("div"); box.id = "kitStory"; box.className = "kit-story";
      box.innerHTML = '<small>Suggested next</small><p></p><button type="button" class="sim"></button>';
      panel.insertBefore(box, panel.firstChild);
    }
    var p = box.querySelector("p"), b = box.querySelector("button");
    if (p.textContent !== text) p.textContent = text;
    b.hidden = !label; if (label && b.textContent !== label) b.textContent = label;
    b.onclick = run || null; box.hidden = false;
    btn.classList.toggle("hint", !!label);
  };

  /* ---------- fit the phone to the window (also inside the site's iframe) ---------- */
  // 417 x 876 is the phone with its bezel; in phone mode the bezel is gone and the screen alone (393 x 852) fills the window.
  // Its corners are square there on purpose. Rounded, Chrome painted black into them: a rounded overflow clip fails inside some
  // raster tiles, at the window's bottom edge, and at 3x pixel density (most phones) even with a margin. Nothing is clipped
  // to a curve now, so there is nothing to fail.
  K.fit = function () {
    var w = K.phone ? 393 : 417, h = K.phone ? 852 : 876;
    var availH = K.phone ? window.innerHeight : window.innerHeight - 48, availW = K.phone ? window.innerWidth : Math.min(window.innerWidth - 32, 417);
    var s = Math.max(0.25, Math.min(K.phone ? 1.3 : 1, availW / w, availH / h));
    $("device").style.transform = "scale(" + s + ")";
    $("deviceWrap").style.width = (w * s) + "px"; $("deviceWrap").style.height = (h * s) + "px";
    // The controls panel beside the phone. The referral's, with its two more groups, is taller than most windows: when the panel is
    // taller than the window and there is room beside the phone for a second column (the phone gets narrower as the window gets
    // shorter, so this is measured, not a fixed width), it takes two columns instead of making the page scroll.
    var pn = K.phone ? null : document.querySelector(".panel");
    if (pn) {
      pn.classList.remove("cols");
      if (pn.offsetHeight > window.innerHeight - 48 && window.innerWidth >= w * s + 32 + 2 * pn.offsetWidth + 32) pn.classList.add("cols");
    }
  };
  if (!K.phone) {
    var colStyle = document.createElement("style");
    colStyle.textContent = ".panel.cols { width: 640px; display: block; columns: 2; column-gap: 0; column-rule: 1px solid var(--line, rgba(255,255,255,.2)); } .panel.cols > * { break-inside: avoid; }";
    document.head.appendChild(colStyle);
  }
  window.addEventListener("resize", K.fit);
  window.addEventListener("load", K.fit);   // fonts arrive late and change how tall the panel is

  return K;
})();

/* Shared by the five prototypes: autoplay, the tap marker, coin flights, counting, overlays and fitting the
   phone to the window. Source: tools/src/kit.js, copied into each prototype by tools/build.py. */
var KIT = (function () {
  var $ = function (id) { return document.getElementById(id); };
  var K = { runId: 0, playing: false };
  // Inside the website's frame, the prototype has no background of its own, so the page reads as one colour.
  if (window.self !== window.top) document.documentElement.style.setProperty("--page", "transparent");
  K.reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* ---------- phone mode ----------
     The website's phone version opens a prototype as <file>?play=auto or ?play=manual. That shows only the screen,
     as large as the window allows (see K.fit): no scenario panel, no Play/Pause/Reset, no bezel, square corners. It also
     leaves out the iPhone's own status bar (time, signal, battery) and home bar: the phone in the hand has its own, and the
     website puts its Back button over that top-left corner. Auto starts by itself once the page has loaded (see K.wire);
     Manual waits for taps. Touching the screen, or pressing a key, takes over from Auto either way. */
  var pm = /[?&]play=(auto|manual)(?:&|$)/.exec(location.search);
  K.phone = pm ? pm[1] : null;
  if (K.phone) {
    document.documentElement.classList.add("kit-phone");
    var ps = document.createElement("style");
    ps.textContent =
      "html.kit-phone, html.kit-phone body { height: 100%; margin: 0; overflow: hidden; overscroll-behavior: none; touch-action: manipulation; -webkit-tap-highlight-color: transparent; }" +
      "html.kit-phone .panel, html.kit-phone .statusbar, html.kit-phone .home-indicator { display: none !important; }" +
      "html.kit-phone .page { height: 100%; min-height: 0; padding: 0; gap: 0; align-items: center; justify-content: center; }" +
      "html.kit-phone .device { width: 393px; height: 852px; padding: 0; border-radius: 0; background: none; box-shadow: none; }" +
      "html.kit-phone .screen { border-radius: 0; box-shadow: 0 18px 50px rgba(1,30,22,.35); }";
    document.head.appendChild(ps);
  }
  K.sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  K.scale = function () { var s = $("screen"); return s.getBoundingClientRect().width / s.offsetWidth; };
  K.local = function (el) {
    var sr = $("screen").getBoundingClientRect(), k = K.scale(), r = el.getBoundingClientRect();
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
    var scr = $("screen"), p = el.parentElement, k = K.scale();
    for (; p && p !== scr; p = p.parentElement) {
      if (!/(auto|scroll)/.test(getComputedStyle(p).overflowY) || p.scrollHeight <= p.clientHeight) continue;
      var r = el.getBoundingClientRect(), pr = p.getBoundingClientRect();
      if (r.top < pr.top) p.scrollTop -= (pr.top - r.top) / k + 16;
      else if (r.bottom > pr.bottom) p.scrollTop += (r.bottom - pr.bottom) / k + 16;
    }
  }
  // Put the tap marker on the control and the ring around it. Measured again before the press, so controls
  // that are still sliding in are ringed where they end up.
  function place(el) {
    var tap = $("tap"), ring = $("ring"), r = K.local(el), pad = 5, rad = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 12;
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
    // Phone mode, Auto: let the first screen be seen for a moment, then start. Each prototype's setup runs after
    // this call and may stop playback, so it waits for the page to finish loading before pressing Play.
    if (K.phone === "auto") {
      var go = function () { setTimeout(function () { if (!K.playing && !K.touched) start(); }, 700); };
      if (document.readyState === "complete") go(); else window.addEventListener("load", go);
    }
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
    // The controls panel beside the phone. Referral's is 882px tall (the others 443px), more than most windows: when the panel is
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

  /* ---------- numbers and coins ---------- */
  // Animate a number into el. Stops as soon as alive() is false, so a reset can't be overwritten.
  K.countTo = function (el, from, to, ms, format, alive) {
    var t0 = null;
    function f(ts) {
      if (alive && !alive()) return;
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / ms);
      el.textContent = format(from + (to - from) * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(f);
    }
    requestAnimationFrame(f);
  };
  // Coins fly from one element to another; resolves after the last one lands.
  K.flyCoins = function (fromEl, toEl, n, src) {
    var a = K.local(fromEl), t = K.local(toEl), scr = $("screen");
    var sx = a.x + a.w / 2 - 15, sy = a.y + a.h / 2 - 15, tx = t.x + t.w / 2 - 15, ty = t.y + t.h / 2 - 15;
    for (var i = 0; i < n; i++) (function (i) {
      var c = document.createElement("img"); c.src = src; c.className = "fly"; c.alt = "";
      var ox = (Math.random() - .5) * 120, oy = (Math.random() - .5) * 70;
      c.style.left = sx + "px"; c.style.top = sy + "px"; scr.appendChild(c);
      var mx = (tx - sx) * 0.35 + ox * 1.6 - 60, my = (ty - sy) * 0.45 + oy;
      var an = c.animate([
        { transform: "translate(0,0) scale(.3) rotate(0deg)", opacity: 0 },
        { transform: "translate(" + ox + "px," + oy + "px) scale(1.15) rotate(120deg)", opacity: 1, offset: .22, easing: "cubic-bezier(.3,0,.4,1)" },
        { transform: "translate(" + mx + "px," + my + "px) scale(1) rotate(300deg)", opacity: 1, offset: .62, easing: "cubic-bezier(.5,0,.8,.6)" },
        { transform: "translate(" + (tx - sx) + "px," + (ty - sy) + "px) scale(.55) rotate(540deg)", opacity: 1 }
      ], { duration: K.reduce ? 1 : 900 + Math.random() * 250, delay: K.reduce ? 0 : i * 45, fill: "both" });
      an.onfinish = function () { if (!c.isConnected) return; c.remove(); toEl.classList.remove("bump"); void toEl.offsetWidth; toEl.classList.add("bump"); };
    })(i);
    return K.sleep(K.reduce ? 300 : 1000 + n * 45 + 450);
  };
  K.clearCoins = function () { Array.prototype.forEach.call(document.querySelectorAll(".fly"), function (c) { c.remove(); }); };

  /* ---------- overlays ---------- */
  // A closed overlay is inert: no tab stops, not read out, can't be pressed. An open one takes focus when
  // the person is using the prototype (not when it opens on its own in a page they are scrolling).
  K.overlays = function (ids, opts) {
    var noFocus = (opts && opts.noFocus) || [];
    ids.forEach(function (id) {
      var el = $(id); if (!el) return;
      function sync() {
        var open = el.classList.contains("on");
        el.inert = !open;
        // The dialog is the element itself, or the card inside a scrim that wraps it.
        var dlg = el.getAttribute("role") === "dialog" ? el : el.querySelector('[role="dialog"]');
        if (dlg) { if (open) dlg.setAttribute("aria-modal", "true"); else dlg.removeAttribute("aria-modal"); }
        if (open && noFocus.indexOf(id) < 0 && document.hasFocus()) setTimeout(function () {
          if (!el.classList.contains("on") || el.contains(document.activeElement)) return;
          // The first button that is on screen: a mode can hide the first one in the markup, and display:none cannot take focus.
          var f = [].filter.call(el.querySelectorAll("button:not([disabled]):not([hidden])"), function (b) { return b.getClientRects().length; })[0];
          if (f) f.focus({ preventScroll: true });
        }, 80);
      }
      // Tapping the scrim is the same gesture as the overlay's own way out, so an overlay
      // naming one in data-dismiss gets it for free. Taps inside the card, or on any control,
      // belong to the card; decorative layers over the scrim (the bokeh canvas) do not.
      var away = el.getAttribute("data-dismiss");
      if (away) el.addEventListener("click", function (e) {
        if (e.target.closest(".pp, .full, .sheet, button, a, [role=\"button\"]")) return;
        var b = $(away); if (b && !b.hidden && !b.disabled) b.click();
      });
      new MutationObserver(sync).observe(el, { attributes: true, attributeFilter: ["class"] });
      sync();
    });
    // Escape is the keyboard's way out: for an open overlay that names a data-dismiss target it does what tapping the scrim does.
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      for (var i = ids.length - 1; i >= 0; i--) {
        var o = $(ids[i]), name = o && o.classList.contains("on") && o.getAttribute("data-dismiss"), b = name && $(name);
        if (b && !b.hidden && !b.disabled) { e.preventDefault(); b.click(); return; }
      }
    });
  };
  return K;
})();

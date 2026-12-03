/* Shared by the three prototypes and the web-app page (tools/src/webapp.html): autoplay, the tap marker, coin flights, counting, overlays and fitting the
   phone to the window. Source: tools/src/kit.js, copied into each prototype by tools/build.py. */
var KIT = (function () {
  var $ = function (id) { return document.getElementById(id); };
  var K = { runId: 0, playing: false };
  // Inside the website's frame, the prototype has no background of its own, so the page reads as one colour.
  if (window.self !== window.top) document.documentElement.style.setProperty("--page", "transparent");
  K.reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* ---------- phone mode ----------
     The website's phone version opens a prototype as <file>?play=auto or ?play=manual. That shows only the screen,
     as large as the window allows (see K.fit): no bezel, square corners. It also leaves out the iPhone's own status bar (time,
     signal, battery) and home bar: the phone in the hand has its own, and the website puts its Back button over that top-left
     corner. The scenario panel is not beside the phone any more: it is a menu that an "i" at the top right opens (see K.debug),
     with the same buttons: start from a scenario, make something happen, try a code, Play, Reset. Auto starts by itself once the
     page has loaded (see K.wire); Manual waits for taps. Touching the screen, or pressing a key, takes over from Auto either way. */
  var pm = /[?&]play=(auto|manual)(?:&|$)/.exec(location.search);
  K.phone = pm ? pm[1] : null;
  // Inside the app (see app/src/screens/player.js) it also gets ?app=1: a tick under the finger on a phone that can, and the menu is the app's
  // own (see K.bridge): the prototype gives the app its buttons and does what the app asks, and draws no "i" of its own.
  K.app = !!K.phone && /[?&]app=1(?:&|$)/.test(location.search);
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
      // a dot on the "i" when the prototype has a next step to suggest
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
    if (K.phone) { if (K.app && window.parent !== window) K.bridge(); else K.debug(); }
    if (K.app) document.addEventListener("pointerdown", function (e) {
      if (e.isTrusted && e.target.closest && e.target.closest("button, a, [data-a], .hot")) { try { if (navigator.vibrate) navigator.vibrate(8); } catch (x) {} }
    }, true);
    // Phone mode, Auto: let the first screen be seen for a moment, then start. Each prototype's setup runs after
    // this call and may stop playback, so it waits for the page to finish loading before pressing Play.
    if (K.phone === "auto") {
      var go = function () { setTimeout(function () { if (!K.playing && !K.touched) start(); }, 700); };
      if (document.readyState === "complete") go(); else window.addEventListener("load", go);
    }
  };

  /* ---------- the menu on a phone ----------
     The panel beside the phone is where a prototype's scenarios and "make it happen" buttons live. A phone has no room beside the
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
  /* The app's menu. Inside the app (?app=1, in a frame) the app draws the one debug dashboard, and what is in it depends on what is open: this
     is the prototype's part. It reads the panel (its title, its groups of buttons, "Suggested next") and posts that to the app whenever it
     changes; the app shows the buttons and, when one is pressed, posts back its number, and the button is clicked here. Messages are
     { kit: "model", model: { title, groups: [{ title, items: [{ label, pick, i }] }], next: { text, label } } } up, and
     { kit: "run", i } (i is -1 for the suggested next) or { kit: "hello" } (send the model again) down. Same origin only. */
  K.bridge = function () {
    var panel = document.querySelector(".panel"), els = [], last = "", timer = 0;
    if (!panel) return;
    function model() {
      els = [];
      var groups = [], head = panel.querySelector("h1");
      function items(root) {
        var out = [];
        Array.prototype.forEach.call(root.querySelectorAll("button"), function (b) {
          out.push({ label: (b.getAttribute("aria-label") || b.textContent).trim(), pick: b.classList.contains("pick") || b.getAttribute("aria-pressed") === "true", i: els.push(b) - 1 });
        });
        return out;
      }
      Array.prototype.forEach.call(panel.querySelectorAll(".group"), function (g) {
        var l = g.querySelector(".label"); if (l) groups.push({ title: l.textContent.trim(), items: items(g) });
      });
      var t = panel.querySelector(".transport"), r = $("reset");
      var play = []; if (t) play = items(t); if (r) play.push({ label: r.textContent.trim(), pick: false, i: els.push(r) - 1 });
      if (play.length) groups.push({ title: "Playback", items: play });
      return { title: head ? head.textContent.trim() : "", groups: groups, next: K._next ? { text: K._next.text, label: K._next.label || "" } : null };
    }
    function post(force) {
      var m = JSON.stringify(model());
      if (m === last && !force) return;
      last = m; window.parent.postMessage({ kit: "model", model: JSON.parse(m) }, location.origin);
    }
    K.post = function () { clearTimeout(timer); timer = setTimeout(post, 60); };
    window.addEventListener("message", function (e) {
      var d = e.data;
      if (e.origin !== location.origin || e.source !== window.parent || !d) return;
      if (d.kit === "hello") post(true);
      else if (d.kit === "run") { if (d.i === -1) { if (K._next && K._next.run) K._next.run(); } else if (els[d.i]) els[d.i].click(); }
    });
    new MutationObserver(K.post).observe(panel, { subtree: true, childList: true, attributes: true, attributeFilter: ["class", "aria-pressed", "hidden", "disabled"], characterData: true });
    post(true);
  };
  /* A prototype that draws its own Back (a round arrow in its top-left corner) says so to whatever frames it, so the host does not draw a
     second Back over it: { kit: "chrome", back: true } up while its own Back is showing, false when it is not. The app (screens/player.js)
     and the website's phone player fade theirs out while it is true. Only inside a frame, same origin. */
  K.chrome = function (o) {
    if (window.parent === window) return;
    try { window.parent.postMessage({ kit: "chrome", back: !!(o && o.back) }, location.origin); } catch (e) {}
  };
  // A prototype with a story says what to try next: the line goes at the top of the menu with the button for it, and a dot on
  // the "i" says there is something to try. text "" removes it. Only on a phone, where the menu is how those buttons are reached.
  K.suggest = function (text, label, run) {
    K._next = text ? { text: text, label: label, run: run } : null;
    if (K.app && K.post) { K.post(); return; }   // the app shows it (see K.bridge)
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

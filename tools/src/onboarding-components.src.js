/* Onboarding components for the Cashout design system: MissionRow, MissionCard, CoachMark, RewardCard, Popup and AdTag.
   Built by tools/build.py. Adds to window.Cashout. */
(function () {
  if (!window.React) return; // the React scripts did not load: define nothing, so a page's other scripts keep running
  var React = window.React, h = React.createElement;
  var A = { coin: "__COIN__", fox: "__FOX__", hand: "__HAND__", pile: "__PILE__", clock: "__CLOCK__", topcoins: "__TOPCOINS__" };
  var nf = new Intl.NumberFormat("en-US");
  var check = function (color) { return h("svg", { viewBox: "0 0 14 14", width: 14, height: 14, fill: "none", stroke: color || "#fff", strokeWidth: 2.6, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" }, h("path", { d: "M2.5 7.5 5.8 10.5 11.5 4" })); };

  // state: "go" | "progress" | "claim" | "claimed"
  function MissionRow(props) {
    var st = props.state || "go", total = props.total || 0, p = props.progress || 0;
    var label = st === "claimed" ? "Claimed" : st === "claim" ? "Claim" : "Go";
    return h("div", { className: "ob mr " + st },
      h("div", { className: "mr-coin" }, h("img", { src: A.coin, alt: "" }), nf.format(props.coins || 0)),
      h("div", { className: "mr-main" }, h("div", { className: "mr-title" }, props.title),
        h("div", { className: "mr-bar" }, h("i", { style: { width: (total ? p / total * 100 : 0) + "%" } }), h("span", null, p + "/" + total))),
      h("button", { type: "button", className: "mr-btn", disabled: st === "claimed" || st === "progress", onClick: props.onAction },
        st === "claimed" ? h("span", { style: { marginRight: 4, verticalAlign: -2, display: "inline-block" } }, check("#fff")) : null, label));
  }

  function MissionCard(props) {
    var s = React.useState(!!props.collapsed), collapsed = s[0], set = s[1], done = props.done || 0;
    React.useEffect(function () { set(!!props.collapsed); }, [props.collapsed]);
    return h("section", { className: "ob mc" + (collapsed ? " collapsed" : "") + (props.finished ? " finished" : ""), "aria-label": "Missions" },
      h("div", { className: "mc-head" },
        h("img", { className: "mc-fox", src: A.fox, alt: "" }),
        h("span", { className: "mc-timer" }, h("img", { src: A.clock, alt: "" }), props.timer || "3d 8h"),
        h("div", { className: "mc-title" }, props.finished ? "" : (props.title || "Fast track to max earnings!")),
        h("div", { className: "mc-dots" }, [0, 1, 2].map(function (i) { return h("span", { key: i, className: "mc-dot" + (i < done ? " done" : "") }, check()); })),
        h("div", { className: "mc-done" }, h("img", { src: A.coin, alt: "" }), "Missions complete"),
        h("button", { type: "button", className: "mc-toggle", "aria-label": "Show or hide missions", "aria-expanded": String(!collapsed), onClick: function () { set(!collapsed); } }, h("i"))),
      h("div", { className: "mc-rows" }, props.children));
  }

  function CoachMark(props) {
    return h("div", { className: "ob ob-coach" },
      h("div", { className: "ob-coach-target" }, props.target, h("img", { className: "ob-coach-hand", src: A.hand, alt: "" })),
      h("div", { className: "ob-coach-text" }, props.children));
  }

__GLOW__
  // The reward moment, as a Popup (hero size, violet card) with a glowing coin pile.
  // tone: "welcome" | "congrats" | "boost" (orange action, 2x offer)
  function RewardCard(props) {
    var tone = props.tone || "welcome", pile = React.useRef(null);
    React.useEffect(function () {
      var el = pile.current, seen = false; if (!el || !window.IntersectionObserver) return;
      var fx = makeGlow(el, function () { return seen; }, tone === "boost" ? [1.0, 0.62, 0.22] : tone === "congrats" ? [1.0, 0.78, 0.30] : [1.0, 0.82, 0.18]);
      var io = new IntersectionObserver(function (es) { seen = es[0].isIntersecting; if (seen) fx.start(); });
      io.observe(el);
      return function () { seen = false; io.disconnect(); fx.destroy(); };
    }, [tone]);
    var welcome = tone === "welcome", boost = tone === "boost";
    var amount = props.amount || (welcome ? "+1,000" : boost ? "2x coins · 15 min" : "1,500");
    return h(Popup, {
      size: "hero", card: "dark", bg: "linear-gradient(180deg, var(--violet-500) 10%, var(--indigo-800) 100%)",
      over: h("img", { className: "bx-coins", src: A.topcoins, alt: "" }),
      title: props.title || (welcome ? "Welcome reward!" : "Congrats!"),
      text: welcome ? null : (props.subtitle || (boost ? "Get a 2x coins boost" : "Missions complete!")),
      action: props.cta || (welcome ? "Awesome!" : boost ? "Boost now" : "Get double"), tone: boost ? "offer" : "claim", ad: !welcome,
      onAction: props.onAction, dismiss: props.dismiss || (welcome ? null : boost ? "Skip" : "Claim 1,500"), onDismiss: props.onDismiss,
      className: "ob ob-reward"
    },
      h("div", { className: "ob-pile", ref: pile }, h("img", { src: A.pile, alt: "" })),
      h("div", { className: boost ? "pp-title ob-boost-amount" : "pp-amount" }, amount),
      welcome ? h("p", { className: "pp-text" }, props.subtitle || "Start playing to earn even more!") : null);
  }

  // Popup: the one frame for centered pop-ups. Fixed frame, free header art and body content.
  // size: "compact" | "standard" | "hero" · card: "light" | "dark" · tone: "claim" | "offer"
  function Popup(props) {
    var style = {}; if (props.bg) style["--pp-bg"] = props.bg; if (props.headBg) style["--pp-head"] = props.headBg;
    var hasHead = props.head != null || props.eyebrow != null;
    return h("div", { className: "pp-demo" + (props.dismiss ? " has-dismiss" : "") + (props.className ? " " + props.className : "") },
      h("div", { className: "pp", "data-size": props.size || "standard", "data-card": props.card || props.theme || "light", style: style },
        props.over ? h("div", { className: "pp-over" }, props.over) : null,
        h("div", { className: "pp-card" },
          hasHead ? h("div", { className: "pp-head", "data-curve": props.curve ? "" : undefined }, props.head, props.eyebrow ? h("div", { className: "pp-eyebrow" }, props.eyebrow) : null) : null,
          h("div", { className: "pp-body" },
            /* h2, not h4: the pop-up's title is the top heading of what it presents. As an h4 it
               followed the specimen's own h2 on the Components page and skipped two levels. */
            props.title ? h("h2", { className: "pp-title" }, props.title) : null,
            props.text ? h("p", { className: "pp-text" }, props.text) : null,
            props.children,
            props.amount ? h("div", { className: "pp-amount" }, props.amount) : null,
            props.action ? h("button", { type: "button", className: "pp-btn", "data-tone": props.tone || "claim", onClick: props.onAction }, props.action, props.ad ? h(AdTag, { key: "ad" }) : null) : null))),
      props.dismiss ? h("button", { type: "button", className: "pp-dismiss", onClick: props.onDismiss }, props.dismiss) : null);
  }
  Popup.art = A;
  function AdTag() { return h("span", { className: "pp-adtag", role: "img", "aria-label": "Watch ad", title: "Watch ad" }); }
  window.Cashout = Object.assign(window.Cashout || {}, { MissionRow: MissionRow, MissionCard: MissionCard, CoachMark: CoachMark, RewardCard: RewardCard, Popup: Popup, AdTag: AdTag });
})();

/* The Leaderboard, from the Figma design (file "test", page "Home · Components and screen", frame "leaderbords" 31658:115671): the
   fox with the trophy under the "Weekly Tournament" title, the band with your medals and the time left, your multiplier, and the ranked
   list scrolling under them: the top 25 at most, you among them at your rank. While your own row is out of sight (scrolled away, or you
   are not in the top 25) your card sticks to the bottom, over the tabs (ui/tab-bar.js), as the design pins it; scroll to your row and the
   card goes, your row being there. leaders.css says how it is sized (Figma pixels).

   The rows are one component with five looks (Figma: "Leaderboard row", Kind = gold, silver, bronze, plain, you). The names and scores
   are the design's sample. When the screen is in place it plays the design's entrance once: the band slides in, the first five rows rise
   and land with a squash, your medals and the timer come in from the right and your row pops up (the rows under the first five, which
   the design keeps out of sight under your row, show when it does). Not at all with reduced motion. */
import { html, useRef, useState, useEffect } from "../../vendor/htm-preact.js";
import { useEntered } from "../ui/kit.js";
import { TabBar } from "../ui/tab-bar.js";
import { HeadTitle, Band, ClockIcon } from "../ui/screen-head.js";
import { Countdown } from "../core/clock.js";

const A = (f) => "assets/leaders/" + f;

// the sample: the list is the top 25 at most, and you at 20 (with a rank over 25 you are only the card at the bottom)
const TOP = 25;
const YOU = { rank: 20, name: "YOU", score: "9,999" };
const ROWS = Array.from({ length: TOP }, (_, i) => (i + 1 === YOU.rank ? YOU : { rank: i + 1, name: "Isabelle M", score: "9,999" }));
const IN_LIST = YOU.rank <= TOP;

// the entrance of the first five rows, in seconds, from the Figma timeline: when each starts rising and for how long, when it lands
// (the squash), and the rise's curve (the fifth's is softer)
const RISE = [[.358, .587, .591], [.457, .647, .69], [.657, .61, .89], [.813, .652, 1.046], [1.006, .614, 1.239]];
const OVERSHOOT = "cubic-bezier(.47, 1.66, .47, 1)";

const kindOf = (r) => (r === YOU ? "you" : r.rank === 1 ? "gold" : r.rank === 2 ? "silver" : r.rank === 3 ? "bronze" : "plain");
const CROWN = { gold: [-23, -23, 180, 159], silver: [-15, -26, 164, 160], bronze: [-22, -31, 171, 164] };
const box = ([x, y, w, h]) => `--x:${x};--y:${y};--w:${w};--h:${h}`;

function Rank({ kind, rank }) {
  if (CROWN[kind]) return html`<span class="rank"><img class="f" style=${box(CROWN[kind])} src=${A(`crown-${rank}.webp`)} alt="" /></span>`;
  const art = kind === "you" ? ["rank-badge.svg", [12.3, -3.7, 104.4, 113.02]] : ["rank-star.svg", [-3.3, -22.3, 136.6, 134.6]];
  return html`<span class="rank"><img class="f" style=${box(art[1])} src=${A(art[0])} alt="" /><b>${rank}</b></span>`;
}

/** one row of the list: <Row r=${{ rank, name, score }} /> */
export function Row({ r, style, cls = "", at }) {
  const kind = kindOf(r);
  return html`<li class=${"ld-row " + kind + " " + cls} style=${style} ref=${at} aria-label=${`${r === YOU ? "You" : r.name}, rank ${r.rank}, ${r.score} medals`}>
    <span class="els" aria-hidden="true">
      <${Rank} kind=${kind} rank=${r.rank} />
      <span class="who"><span class="ava"><img src=${A("avatar.webp")} alt="" /></span><span class="name">${r.name}</span></span>
      <span class="score"><span class="medal"><img src=${A("medal.webp")} alt="" /></span><b>${r.score}</b></span>
    </span>
  </li>`;
}

export function Leaders({ nav }) {
  const root = useRef(null), list = useRef(null), mine = useRef(null);
  const ready = useEntered(root);
  // is your row in the list all in sight? Until it is, the card at the bottom stands in for it
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!mine.current || !list.current || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setSeen(e.intersectionRatio >= 0.98), { root: list.current, threshold: [0, 0.5, 0.98, 1] });
    io.observe(mine.current);
    return () => io.disconnect();
  }, []);
  const rise = (i) => RISE[i] && `--d:${RISE[i][0]}s;--t:${RISE[i][1]}s;--s:${RISE[i][2]}s;--e:${i === 4 ? "cubic-bezier(.345, 1.385, .466, 1)" : OVERSHOOT}`;
  return html`<section class=${"screen ld fig" + (ready ? " go" : "")} ref=${root}>
    <div class="ld-head">
      <img class="f" style="--x:0;--y:0;--w:1080;--h:434" src=${A("header.webp")} alt="" />
      <${HeadTitle} lines=${["Weekly", "Tournament"]} at=${[52, 222, 490]} lh=${.99} />
      <${Band}>
        <div class="ld-timer f in-right" style="--x:743;--y:15;--w:321;--h:87;--dx:424.483;--d:1.339s;--t:.161s" role="timer" aria-label="Time left in the tournament">
          <${ClockIcon} cls="f" style="--x:14.72;--y:12.91;--w:61.34;--h:61.34" />
          <span class="t tick" style="--x:101.72;--y:12.91;--w:200;--fs:49.073"><${Countdown} id="tournament" /></span>
        </div>
      <//>
      <div class="ld-medals f in-right" style="--x:59;--y:447;--w:321;--h:87;--dx:383;--d:.959s;--t:.222s" aria-label="Your medals: 9,999">
        <img class="f" style="--x:22;--y:8;--w:72;--h:72" src=${A("medal.webp")} alt="" />
        <span class="t r" style="--x:129;--y:10;--w:132;--fs:48">9,999</span>
      </div>
      <p class="t c ld-mult" style="--x:269;--y:562;--w:533;--fs:48">Your multiplier: <b>x1.2</b></p>
    </div>
    <div class="ld-body">
      <ol class="ld-list" ref=${list} aria-label="This week's ranking">
        ${ROWS.map((r, i) => html`<${Row} key=${r.rank} r=${r} at=${r === YOU ? mine : null} cls=${i < RISE.length ? "rise" : "after"} style=${i < RISE.length ? rise(i) : ""} />`)}
      </ol>
      <ol class=${"ld-you" + (seen ? " off" : "")} start=${YOU.rank} aria-hidden=${IN_LIST ? "true" : null}><${Row} r=${YOU} cls="pop" /></ol>
    </div>
    <${TabBar} nav=${nav} on="leaders" onTop=${() => list.current && list.current.scrollTo({ top: 0, behavior: "smooth" })} />
  </section>`;
}

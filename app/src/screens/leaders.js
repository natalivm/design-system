/* The Leaderboard, from the Figma design (file "test", page "Home · Components and screen", frame "leaderbords" 31658:115671): the
   fox with the trophy under the "Weekly Tournament" title, the band with your medals and the time left, your multiplier, and the ranked
   list scrolling under them: the top 25 at most, you among them at your rank. While your own row is out of sight (scrolled away, or you
   are not in the top 25) your card sticks to the bottom, over the tabs (ui/tab-bar.js), as the design pins it; scroll to your row and the
   card goes, your row being there. leaders.css says how it is sized (Figma pixels).

   The rows are one component with five looks (Figma: "Leaderboard row", Kind = gold, silver, bronze, plain, you). The names and scores
   are the design's sample. When the screen is in place the rows come up a little and fade in, one after another, and your card with them
   (events.css, .enter); the header, the band, your medals and the timer stay still. Not at all with reduced motion. */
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

// the entrance: a row's place in the line (60 ms apart); the rows under the sixth are out of sight, so they come with it
const order = (i) => `--i:${Math.min(i, 6)}`;

const kindOf = (r) => (r === YOU ? "you" : r.rank === 1 ? "gold" : r.rank === 2 ? "silver" : r.rank === 3 ? "bronze" : "plain");
// the top three wear a crown with their place on it (a picture each); the others their rank on a star, you on the blue badge
const CROWN = { gold: [1, [-23, -23, 180, 159]], silver: [2, [-15, -26, 164, 160]], bronze: [3, [-22, -31, 171, 164]] };
const box = ([x, y, w, h]) => `--x:${x};--y:${y};--w:${w};--h:${h}`;

function Rank({ kind, rank }) {
  if (CROWN[kind]) return html`<span class="rank"><img class="f" style=${box(CROWN[kind][1])} src=${A(`crown-${CROWN[kind][0]}.webp`)} alt="" /></span>`;
  const art = kind === "you" ? ["rank-badge.svg", [12.3, -3.7, 104.4, 113.02]] : ["rank-star.svg", [-3.3, -22.3, 136.6, 134.6]];
  return html`<span class="rank"><img class="f" style=${box(art[1])} src=${A(art[0])} alt="" /><b>${rank}</b></span>`;
}

/** one row of the list (Figma "Leaderboard/Row"): kind is gold, silver, bronze, plain or you (Figma Kind), with its rank, name and
    score (Figma Rank, Name, Score), and the medal before the score (Figma Medal: off on the Treasure Trove's winners, where the score is
    what they won); a list item, so it goes in an <ol> */
export function Row({ kind = "plain", rank = 4, name = "Isabelle M", score = "9,999", medal = true, style, cls = "", at }) {
  return html`<li class=${"ld-row " + kind + (medal ? "" : " nomedal") + " " + cls} style=${style} ref=${at} aria-label=${`${kind === "you" ? "You" : name}, rank ${rank}, ${medal ? score + " medals" : score}`}>
    <span class="els" aria-hidden="true">
      <${Rank} kind=${kind} rank=${rank} />
      <span class="who"><span class="ava"><img src=${A("avatar.webp")} alt="" /></span><span class="name">${name}</span></span>
      <span class="score">${medal && html`<span class="medal"><img src=${A("medal.webp")} alt="" /></span>`}<b>${score}</b></span>
    </span>
  </li>`;
}
const RowOf = ({ r, ...rest }) => html`<${Row} kind=${kindOf(r)} rank=${r.rank} name=${r.name} score=${r.score} ...${rest} />`;

/** the time left in the tournament (Figma "Leaderboard/Timer"): the clock and the time (words, or a countdown), on the band */
export const Timer = ({ time = "22:15:22", x = 0, y = 0 }) => html`<div class="ld-timer f" style=${`--x:${x};--y:${y};--w:321;--h:87`} role="timer" aria-label="Time left in the tournament">
  <${ClockIcon} cls="f" style="--x:14.72;--y:12.91;--w:61.34;--h:61.34" />
  <span class="t tick" style="--x:101.72;--y:12.91;--w:200;--fs:48">${time}</span>
</div>`;

/** your medals this week (Figma "Leaderboard/Medals"): the light pill on the band, at its left */
export const Medals = ({ medals = "9,999", x = 0, y = 0 }) => html`<div class="ld-medals f" style=${`--x:${x};--y:${y};--w:321;--h:87`} aria-label=${`Your medals: ${medals}`}>
  <img class="f" style="--x:22;--y:8;--w:72;--h:72" src=${A("medal.webp")} alt="" />
  <span class="t r" style="--x:129;--y:10;--w:132;--fs:48">${medals}</span>
</div>`;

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
  return html`<section class=${"screen ld fig" + (ready ? " go" : "")} ref=${root}>
    <div class="ld-head">
      <img class="f" style="--x:0;--y:0;--w:1080;--h:434" src=${A("header.webp")} alt="" />
      <${HeadTitle} lines=${["Weekly", "Tournament"]} at=${[52, 222, 402]} />
      <${Band}><${Timer} x=${743} y=${15} time=${html`<${Countdown} id="tournament" />`} /><//>
      <${Medals} x=${59} y=${447} medals="9,999" />
      <p class="t c ld-mult" style="--x:269;--y:562;--w:533;--fs:48">Your multiplier: <b>x1.2</b></p>
    </div>
    <div class="ld-body">
      <ol class="ld-list" ref=${list} aria-label="This week's ranking">
        ${ROWS.map((r, i) => html`<${RowOf} key=${r.rank} r=${r} at=${r === YOU ? mine : null} cls="enter" style=${order(i)} />`)}
      </ol>
      <ol class=${"ld-you" + (seen ? " off" : "")} start=${YOU.rank} aria-hidden=${IN_LIST ? "true" : null}><${RowOf} r=${YOU} cls="enter" style="--i:5" /></ol>
    </div>
    <${TabBar} nav=${nav} on="leaders" onTop=${() => list.current && list.current.scrollTo({ top: 0, behavior: "smooth" })} />
  </section>`;
}

/* Tasks ("Bonus Play") and the Money Safe, from the Figma design (file "test", page "Home · Components and screen", section
   "Events, Treasure Trove, Tasks and Money Safe components": Tasks/Task card, Tasks/Header (Task 1-5 turn the ticks on), Money Safe/Header with
   its Gem bar (Gems 5-10); three states of each (none, 2, all done) in the section of screens next to it, from the designer's frames "tasks" and "money
   safe"). Both open from their tiles on the Home; Back, in the top-left corner, is the Home.

   They are the same screen in two colours: a header picture with the title (HeadTitle, as on Events), the band under it (Band) with what
   the list adds up to, and five task cards that scroll under the band: the game's icon, the task, how far it is (a bar, when it counts
   levels), the reward and PLAY. Tasks pays coins and counts finished tasks in five dots, with +300k for all of them; the Money Safe pays
   gems towards opening the safe, 5 of 10. tasks.css says how it is sized (Figma pixels, 1080 wide). When the screen is in place the cards
   come up and fade in one after another, as on Events; the header and the band stay still, but for the Money Safe's safe (its own
   picture, cut out of the header's): it lands with a little squash, then wiggles every few seconds (tasks.css).

   The game itself is not built: PLAY finishes the task at once, so each press shows the next state (`progress` below). Figma keeps
   three states of each (none done, two done, all done); the app draws every step between: a finished task keeps its card, its bar full, and DONE in green where PLAY was;
   on Tasks a dot gets its tick for each, and when the five are done the band says so; on the Money Safe each task
   is one more gem, 6/10 up to 10/10, the bar growing to the end, and then the band says the safe is ready. The debug dashboard ("i")
   jumps to any of them (tasksFeature below). */
import { html, useRef } from "../../vendor/htm-preact.js";
import { press, useEntered, BackButton } from "../ui/kit.js";
import { toast } from "../ui/toast.js";
import { HeadTitle, Band } from "../ui/screen-head.js";
import { createStore, useStore } from "../core/store.js";
import { debug } from "../core/debug.js";

const A = (f) => "assets/tasks/" + f;
// the coin of the rewards (Figma "icon_coin": the gold coin with its "c"), and the gem (the picture over its black edge)
const Coin = ({ style }) => html`<img class="f" style=${style} src=${A("coin.svg")} alt="" />`;
const Gem = ({ style }) => html`<span class="f tk-gem" style=${style}><img src=${A("gem-edge.svg")} alt="" /><img src=${A("gem.webp")} alt="" /></span>`;

/* the five tasks of each screen as the design has them: the game's icon, the task, where, the bar (levels done, of 10) when it counts
   levels, the reward, and whether its words are the darker ones (the first two cards are written darker than the rest in the design) */
const task = (game, what, where, reward, more = {}) => ({ game, what, where, reward, ...more });
const SCREENS = {
  tasks: {
    cls: "tk-tasks", title: ["Bonus Play"], at: [72, 311, 490], picture: "header-tasks.webp", h: 529, first: 617, unit: "coins",
    list: [
      task("domino", "Win 5/10 levels", "Domino", "30k", { bar: 5, dark: true }),
      task("block", "Win 5/10 levels", "Block Blitz", "50k", { bar: 5, dark: true }),
      task("water", "Win 1 game", "Water Sort", "30k"),
      task("connect", "Use 1 bonus roll", "Domino", "30k"),
      task("domino", "Win 5/10 levels", "Domino", "30k", { bar: 5 }),
    ],
  },
  safe: {
    cls: "tk-safe", title: ["Money Safe"], at: [52, 315, 490], picture: "header-safe.webp", h: 551, first: 621, unit: "gem",
    list: [
      task("domino", "Win 5/10 levels", "Domino", "1", { bar: 5, dark: true }),
      task("block", "Win 5/10 levels", "Domino", "1", { bar: 5, dark: true }),
      task("water", "Win 1 game", "Water Sort", "1"),
      task("connect", "Use 1 bonus roll", "Domino", "1"),
      task("domino", "Win 5/10 levels", "Domino", "1", { bar: 5 }),
    ],
  },
};

/* ---------- how far the player is: the tasks finished on each screen, in the order they were played ----------
   Both start with no task done: Tasks ticks one of its five dots for each task; the Money Safe starts at 5 of 10 gems and adds one for
   each. Kept while the app is open. */
const DOTS = 5, GEMS = 10;
const state = { tasks: [], safe: [] };
const store = createStore();
export const progress = {
  dots: () => Math.min(DOTS, state.tasks.length),
  gems: () => Math.min(GEMS, 5 + state.safe.length),
  // a card is done when it was played
  done: (kind, i) => state[kind].includes(i),
  finish(kind, i) {
    if (progress.done(kind, i)) return;
    state[kind] = [...state[kind], i];
    const t = SCREENS[kind].list[i];
    if (kind === "tasks") toast(progress.dots() === DOTS ? "All tasks done: +300k coins" : `+${t.reward} coins`);
    else toast(progress.gems() === GEMS ? "The safe is ready to open" : "+1 gem");
    store.emit();
  },
  // the debug dashboard: the first n tasks of the list done
  jump(kind, n) { state[kind] = SCREENS[kind].list.slice(0, n).map((_, i) => i); store.emit(); },
  subscribe: store.subscribe,
  get version() { return store.version; },
};

// the debug dashboard: Tasks and the Money Safe jump to any of their states (PLAY finishes one task at a time; both start with none
// done). main.js calls it once.
export function tasksFeature() {
  const groups = () => {
    debug.set("tasks", { title: "Tasks", scope: ["/tasks"], items: [0, 1, 2, 3, 4, 5].map((n) => ({
      label: n === 0 ? "None done" : n === 5 ? "All 5 done" : `${n} of 5 done`, pick: progress.dots() === n, run: () => progress.jump("tasks", n) })) });
    debug.set("safe", { title: "Money Safe", scope: ["/safe"], items: [5, 6, 7, 8, 9, 10].map((n) => ({
      label: `${n}/10` + (n === 5 ? " (none done)" : n === 10 ? ": ready to open" : ""), pick: progress.gems() === n, run: () => progress.jump("safe", n - 5) })) });
  };
  groups();
  progress.subscribe(groups);
}

function Card({ t, i, kind }) {
  const done = progress.done(kind, i);
  const what = done && t.bar ? t.what.replace(`${t.bar}/10`, "10/10") : t.what;
  const label = `${what} in ${t.where}${t.bar && !done ? `, ${t.bar} of 10 done` : ""}. Reward: ${t.reward} ${SCREENS[kind].unit}.`;
  return html`<section class=${"tk-card enter" + (t.dark ? " dark" : "") + (done ? " done" : "")} style=${`--i:${i}`}>
    <img class="f tk-icon" style="--x:26;--y:42;--w:208;--h:208" src=${A(`game-${t.game}.webp`)} alt="" />
    <p class="t tk-task" style=${`--x:255;--y:${t.bar ? 49 : 78}`}>${what}</p>
    <p class="t tk-where" style=${`--x:264;--y:${t.bar ? 123 : 152};--fs:48`}>in ${t.where}</p>
    ${t.bar && html`<span class="f tk-track" style="--x:264;--y:212;--w:388;--h:33"><i style=${`width:${done ? 100 : (204 / 388) * 100}%`}></i></span>`}
    ${kind === "tasks"
      ? html`<span class="t tk-reward" style="--x:722;--y:52;--fs:72">${t.reward}</span><${Coin} style="--x:871.2;--y:42;--w:76.8;--h:105.1" />`
      : html`<span class="t tk-one" style="--x:746;--y:49;--fs:100">${t.reward}</span><${Gem} style="--x:813.4;--y:50.8;--w:87.7;--h:87.7" />`}
    ${done
      ? html`<p class="f tk-play done" style="--x:700;--y:162;--w:248;--h:102" aria-label=${label + " Done."}><span class="t c" style="--x:0;--y:21;--w:248;--fs:48">DONE</span></p>`
      : html`<button class="hm-btn f tk-play" style="--x:700;--y:162;--w:248;--h:102" aria-label=${label + " Play."} onClick=${press(() => progress.finish(kind, i))}>
      <span class="t c" style="--x:0;--y:21;--w:248;--fs:48">PLAY</span>
    </button>`}
  </section>`;
}

function TaskList({ kind, nav, children }) {
  const s = SCREENS[kind];
  const root = useRef(null);
  const ready = useEntered(root);
  useStore(progress);
  return html`<section class=${`screen fig tk ${s.cls}` + (ready ? " go" : "")} ref=${root}>
    <div class="tk-head">
      <img class="f" style=${`--x:0;--y:0;--w:1080;--h:${s.h}`} src=${A(s.picture)} alt="" />
      <${HeadTitle} lines=${s.title} at=${s.at} lh=${0.99} />
      ${children}
    </div>
    <div class="tk-list" style=${`--first:${s.first}`}>
      ${s.list.map((t, i) => html`<${Card} t=${t} i=${i} kind=${kind} />`)}
    </div>
    <${BackButton} nav=${nav} />
  </section>`;
}

export function Tasks({ nav }) {
  useStore(progress);
  return html`<${TaskList} kind="tasks" nav=${nav}>
    <div class="f tk-pill" style="--x:597;--y:303;--w:424;--h:105"></div>
    <span class="t r tk-pill-text" style="--x:0;--y:313;--w:864;--fs:60">+300k</span>
    <${Coin} style="--x:895;--y:295;--w:76.8;--h:105.1" />
    <${Band}>
      <p class="t" style="--x:79;--y:16;--w:533;--fs:52">${progress.dots() === DOTS ? "All tasks done" : "Finish all tasks"}</p>
    <//>
    <div class="tk-dots" role="img" aria-label=${`${progress.dots()} of 5 tasks done`}>
      ${[648.1, 726.7, 804.2, 881.6, 959.1].map((x, i) => i < progress.dots()
        ? html`<span class="f tk-dot done" key=${"d" + i} style=${`--x:${x};--y:459.8;--w:58.5;--h:58.6`}></span>
          <img class="f tk-tick" key=${"c" + i} style=${`--x:${x - 1.1};--y:459;--w:60.7;--h:60.7`} src=${A("check.webp")} alt="" />`
        : html`<span class="f tk-dot" key=${"d" + i} style=${`--x:${x};--y:459.8;--w:58.6;--h:58.6`}></span>`)}
    </div>
  <//>`;
}

export function Safe({ nav }) {
  useStore(progress);
  const gems = progress.gems();   // the bar: 209 wide at 5 of 10 (the design), 364 at 10, under the gem at 0
  return html`<${TaskList} kind="safe" nav=${nav}>
    <img class="f tk-safe-pic" style="--x:612;--y:129;--w:309;--h:344" src=${A("safe.webp")} alt="" />
    <${Band}>
      <p class="t" style="--x:75;--y:16;--w:439;--fs:52">${gems === GEMS ? "Safe is ready" : "Open a safe"}</p>
      <p class="t c tk-of" style="--x:442;--y:16;--w:200;--fs:52">${gems}/10</p>
    <//>
    <div class="tk-safe-bar" role="img" aria-label=${`${gems} of 10 gems to open the safe`}>
      <span class="f tk-safe-track" style="--x:661;--y:466;--w:371;--h:51"></span>
      <span class="f tk-safe-fill" style=${`--x:668;--y:466;--w:${54 + 31 * gems};--h:51`}></span>
      <${Gem} style="--x:628;--y:449;--w:84.7;--h:84.7" />
    </div>
  <//>`;
}

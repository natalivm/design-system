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

   The game itself is not built: PLAY finishes the task at once, so each press shows the next state (`progress`, core/progress.js). Figma keeps
   three states of each (none done, two done, all done); the app starts where the Home's design is (3 of 5, 9 of 10) and draws every step: a finished task keeps its card, its bar full, and DONE in green where PLAY was;
   on Tasks a dot gets its tick for each, and when the five are done the band says so; on the Money Safe each task
   is one more gem, 6/10 up to 10/10, the bar growing to the end, and then the band says the safe is ready. The debug dashboard ("i")
   jumps to any of them (tasksFeature below). */
import { html, useRef } from "../../vendor/htm-preact.js";
import { press, useEntered, BackButton } from "../ui/kit.js";
import { toast } from "../ui/toast.js";
import { HeadTitle, Band } from "../ui/screen-head.js";
import { useStore } from "../core/store.js";
import { progress, TASKS, GEMS } from "../core/progress.js";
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
    cls: "tk-tasks", first: 617, unit: "coins",
    list: [
      task("domino", "Win 5/10 levels", "Domino", "30k", { bar: 5, dark: true }),
      task("block", "Win 5/10 levels", "Block Blitz", "50k", { bar: 5, dark: true }),
      task("water", "Win 1 game", "Water Sort", "30k"),
      task("connect", "Use 1 bonus roll", "Domino", "30k"),
      task("domino", "Win 5/10 levels", "Domino", "30k", { bar: 5 }),
    ],
  },
  safe: {
    cls: "tk-safe", first: 621, unit: "gem",
    list: [
      task("domino", "Win 5/10 levels", "Domino", "1", { bar: 5, dark: true }),
      task("block", "Win 5/10 levels", "Domino", "1", { bar: 5, dark: true }),
      task("water", "Win 1 game", "Water Sort", "1"),
      task("connect", "Use 1 bonus roll", "Domino", "1"),
      task("domino", "Win 5/10 levels", "Domino", "1", { bar: 5 }),
    ],
  },
};

/* ---------- how far the player is: core/progress.js (the Home's tiles show it too) ----------
   PLAY finishes a task: Tasks ticks one of its five dots and a toast says the coins; the Money Safe gets one more gem. */
function play(kind, i) {
  if (!progress.finish(kind, i)) return;
  if (kind === "tasks") toast(progress.dots() === TASKS ? "All tasks done: +300k coins" : `+${SCREENS.tasks.list[i].reward} coins`);
  else toast(progress.gems() === GEMS ? "The safe is ready to open" : "+1 gem");
}

// the debug dashboard: Tasks and the Money Safe jump to any of their states (PLAY finishes one task at a time; both start where the
// Home's design is, 3/5 and 9/10). main.js calls it once.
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

const noop = () => {};

/** a task (Figma "Tasks/Task card"): the game's icon (game), the task and where (Figma Task, Where), the bar when it counts levels (Bar:
    fill is the Fill's width of the Track's 388; full when done), the reward (Reward = Coins or Gem, with Coins or Gems) and PLAY, or DONE
    in green once it is done (State). dark: the darker words of the first two cards. i is its place in the entrance */
export function TaskCard({ game = "domino", task = "Win 5/10 levels", where = "in Domino", reward = "Coins", coins = "30k", gems = "1",
  bar = true, fill = 204, done = false, dark = false, i = 0, label = "", onPlay = noop }) {
  return html`<section class=${"tk-card enter" + (dark ? " dark" : "") + (done ? " done" : "")} style=${`--i:${i}`}>
    <img class="f tk-icon" style="--x:26;--y:42;--w:208;--h:208" src=${A(`game-${game}.webp`)} alt="" />
    <p class="t tk-task" style=${`--x:255;--y:${bar ? 49 : 78}`}>${task}</p>
    <p class="t tk-where" style=${`--x:264;--y:${bar ? 123 : 152};--fs:48`}>${where}</p>
    ${bar && html`<span class="f tk-track" style="--x:264;--y:212;--w:388;--h:33"><i style=${`width:${done ? 100 : (fill / 388) * 100}%`}></i></span>`}
    ${reward === "Coins"
      ? html`<span class="t tk-reward" style="--x:722;--y:52;--fs:72">${coins}</span><${Coin} style="--x:871.2;--y:42;--w:76.8;--h:105.1" />`
      : html`<span class="t tk-one" style="--x:746;--y:49;--fs:100">${gems}</span><${Gem} style="--x:813.4;--y:50.8;--w:87.7;--h:87.7" />`}
    ${done
      ? html`<p class="f tk-play done" style="--x:700;--y:162;--w:248;--h:102" aria-label=${label ? label + " Done." : null}><span class="t c" style="--x:0;--y:21;--w:248;--fs:48">DONE</span></p>`
      : html`<button class="hm-btn f tk-play" style="--x:700;--y:162;--w:248;--h:102" aria-label=${label ? label + " Play." : null} onClick=${press(onPlay)}>
      <span class="t c" style="--x:0;--y:21;--w:248;--fs:48">PLAY</span>
    </button>`}
  </section>`;
}

// a task of the list, as far as the player is: done once PLAY was pressed (core/progress.js), its bar then full at 10/10
function Card({ t, i, kind }) {
  const done = progress.done(kind, i);
  const what = done && t.bar ? t.what.replace(`${t.bar}/10`, "10/10") : t.what;
  const label = `${what} in ${t.where}${t.bar && !done ? `, ${t.bar} of 10 done` : ""}. Reward: ${t.reward} ${SCREENS[kind].unit}.`;
  return html`<${TaskCard} game=${t.game} task=${what} where=${"in " + t.where} reward=${kind === "tasks" ? "Coins" : "Gem"} coins=${t.reward} gems=${t.reward}
    bar=${!!t.bar} done=${done} dark=${!!t.dark} i=${i} label=${label} onPlay=${() => play(kind, i)} />`;
}

/** the top of Tasks (Figma "Tasks/Header"): the picture with Bonus Play, +300k on a light pill, and the band with Label and the five dots,
    a tick on each task done (Figma Task 1 to Task 5: tasks, five on or off) */
export function TasksHeader({ label = "Finish all tasks", tasks = [true, false, false, false, false] }) {
  const n = tasks.filter(Boolean).length;
  return html`<div class="tk-head">
    <img class="f" style="--x:0;--y:0;--w:1080;--h:529" src=${A("header-tasks.webp")} alt="" />
    <${HeadTitle} lines=${["Bonus Play"]} at=${[72, 287, 490]} />
    <div class="f tk-pill" style="--x:597;--y:303;--w:424;--h:105"></div>
    <span class="t r tk-pill-text" style="--x:0;--y:313;--w:864;--fs:60">+300k</span>
    <${Coin} style="--x:895;--y:295;--w:76.8;--h:105.1" />
    <${Band}><p class="t" style="--x:79;--y:16;--w:533;--fs:48">${label}</p><//>
    <div class="tk-dots" role="img" aria-label=${`${n} of 5 tasks done`}>
      ${[648.1, 726.7, 804.2, 881.6, 959.1].map((x, i) => tasks[i]
        ? html`<span class="f tk-dot done" key=${"d" + i} style=${`--x:${x};--y:459.8;--w:58.5;--h:58.6`}></span>
          <img class="f tk-tick" key=${"c" + i} style=${`--x:${x - 1.1};--y:459;--w:60.7;--h:60.7`} src=${A("check.webp")} alt="" />`
        : html`<span class="f tk-dot" key=${"d" + i} style=${`--x:${x};--y:459.8;--w:58.6;--h:58.6`}></span>`)}
    </div>
  </div>`;
}

/** the gems towards opening the safe (Figma "Money Safe/Gem bar", Gems = 5 to 10, 600 x 95): the count, and the bar (Figma "Money
    Safe/Progress bar": the Track, and the Fill 54 + 31 x gems long, 209 at 5 and 364 at 10) under the gem */
export const GemBar = ({ gems = 5, x = 0, y = 0 }) => html`<div class="f" style=${`--x:${x};--y:${y};--w:600;--h:95`} role="img" aria-label=${`${gems} of 10 gems to open the safe`}>
  <p class="t c tk-of" style="--x:-13;--y:4;--w:200;--fs:52">${gems}/10</p>
  <span class="f tk-safe-track" style="--x:221;--y:21;--w:371;--h:51"></span>
  <span class="f tk-safe-fill" style=${`--x:228;--y:21;--w:${54 + 31 * gems};--h:51`}></span>
  <${Gem} style="--x:188;--y:4;--w:84.7;--h:84.7" />
</div>`;

/** the top of the Money Safe (Figma "Money Safe/Header"): the picture with Money Safe, the safe (its own picture: it lands, then wiggles),
    and the band with Label and the Gem bar */
export const SafeHeader = ({ label = "Open a safe", gems = 5 }) => html`<div class="tk-head">
  <img class="f" style="--x:0;--y:0;--w:1080;--h:551" src=${A("header-safe.webp")} alt="" />
  <${HeadTitle} lines=${["Money Safe"]} at=${[52, 291, 490]} />
  <img class="f tk-safe-pic" style="--x:612;--y:129;--w:309;--h:344" src=${A("safe.webp")} alt="" />
  <${Band}><p class="t" style="--x:75;--y:16;--w:439;--fs:48">${label}</p><//>
  <${GemBar} gems=${gems} x=${440} y=${445} />
</div>`;

function TaskList({ kind, nav, header }) {
  const s = SCREENS[kind];
  const root = useRef(null);
  const ready = useEntered(root);
  return html`<section class=${`screen fig tk ${s.cls}` + (ready ? " go" : "")} ref=${root}>
    ${header}
    <div class="tk-list" style=${`--first:${s.first}`}>
      ${s.list.map((t, i) => html`<${Card} t=${t} i=${i} kind=${kind} />`)}
    </div>
    <${BackButton} nav=${nav} />
  </section>`;
}

export function Tasks({ nav }) {
  useStore(progress);
  const n = progress.dots();
  return html`<${TaskList} kind="tasks" nav=${nav}
    header=${html`<${TasksHeader} label=${n === TASKS ? "All tasks done" : "Finish all tasks"} tasks=${[0, 1, 2, 3, 4].map((i) => i < n)} />`} />`;
}

export function Safe({ nav }) {
  useStore(progress);
  const gems = progress.gems();
  return html`<${TaskList} kind="safe" nav=${nav} header=${html`<${SafeHeader} label=${gems === GEMS ? "Safe is ready" : "Open a safe"} gems=${gems} />`} />`;
}

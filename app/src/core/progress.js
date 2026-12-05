/* How far the player is on Tasks and the Money Safe: which of each screen's five tasks are done, in the order they were played. The two
   screens draw it (screens/tasks.js) and so do the Home's tiles (Missions in screens/home-cards.js, from screens/home.js).

   It starts where the Home's design is: 3 of 5 tasks on Tasks, and 9 of 10 gems on the Money Safe, which starts at 5 gems and gets one
   for each of its tasks (so 4 of them done). Kept while the app is open; the debug dashboard jumps to any state (tasksFeature).

     progress.dots()            Tasks: tasks done, 0 to 5
     progress.gems()            the Money Safe: gems, 5 to 10
     progress.done("tasks", i)  is that card done
     progress.finish(kind, i)   PLAY: true when it was not done yet
     progress.jump(kind, n)     the first n cards done */
import { createStore } from "./store.js";

export const TASKS = 5, GEMS = 10;
const GEMS_AT_ZERO = GEMS - TASKS;                  // the Money Safe with none of its tasks done
const first = (n) => Array.from({ length: n }, (_, i) => i);
const state = { tasks: first(3), safe: first(4) };  // the Home's design: 3/5 and 9/10
const store = createStore();

export const progress = {
  dots: () => Math.min(TASKS, state.tasks.length),
  gems: () => Math.min(GEMS, GEMS_AT_ZERO + state.safe.length),
  done: (kind, i) => state[kind].includes(i),
  finish(kind, i) {
    if (progress.done(kind, i)) return false;
    state[kind] = [...state[kind], i];
    store.emit();
    return true;
  },
  jump(kind, n) { state[kind] = first(n); store.emit(); },
  subscribe: store.subscribe,
  get version() { return store.version; },
};

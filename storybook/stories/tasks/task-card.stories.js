import { html } from "../../../app/vendor/htm-preact.js";
import { TaskCard } from "../../../app/src/screens/tasks.js";
import { docs } from "../figma.js";

export default {
  title: "Tasks/Task card",
  parameters: {
    ...docs(
      "A task on Tasks or the Money Safe: the game's icon, the task and where, the bar when it counts levels (Tasks/Progress bar: the " +
        "Track at full length, the Fill as far as the levels won), the reward (coins on Tasks, a gem on the Money Safe) and PLAY. Once it " +
        "is done it keeps its card, its bar full, and DONE in green where PLAY was. The game is not built: in the app PLAY finishes the task.",
      ["Tasks/Task card", "Tasks/Progress bar"],
    ),
    screen: "tk fig go tk-tasks",
    stage: { w: 986, h: 306 },
  },
  argTypes: {
    reward: { name: "Reward", control: "inline-radio", options: ["Coins", "Gem"] },
    bar: { name: "Bar", control: "boolean" },
    state: { name: "State", control: "inline-radio", options: ["Play", "Done"] },
    task: { name: "Task", control: "text" },
    where: { name: "Where", control: "text" },
    coins: { name: "Coins", control: "text", if: { arg: "reward", eq: "Coins" } },
    gems: { name: "Gems", control: "text", if: { arg: "reward", eq: "Gem" } },
  },
  args: { reward: "Coins", bar: true, state: "Play", task: "Win 5/10 levels", where: "in Domino", coins: "30k", gems: "1" },
  render: ({ state, ...a }) => html`<${TaskCard} ...${a} done=${state === "Done"} />`,
};

export const Play = {};
export const Done = { args: { state: "Done", task: "Win 10/10 levels" } };
export const NoBar = { name: "No bar", args: { bar: false, task: "Win 1 game", where: "in Water Sort" } };
export const Gem = { args: { reward: "Gem" } };

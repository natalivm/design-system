import { html } from "../../../app/vendor/htm-preact.js";
import { TasksHeader } from "../../../app/src/screens/tasks.js";
import { docs } from "../figma.js";

export default {
  title: "Tasks/Header",
  parameters: {
    ...docs(
      "The top of Tasks (Bonus Play): the picture with the title, +300k for finishing them all, and the band with its line and the five " +
        "dots, a tick on each task done. When the five are done the band says so (All tasks done).",
      "Tasks/Header",
    ),
    screen: "tk fig tk-tasks",
    stage: { w: 1080, h: 551 },
  },
  argTypes: {
    label: { name: "Label", control: "text" },
    t1: { name: "Task 1", control: "boolean" },
    t2: { name: "Task 2", control: "boolean" },
    t3: { name: "Task 3", control: "boolean" },
    t4: { name: "Task 4", control: "boolean" },
    t5: { name: "Task 5", control: "boolean" },
  },
  args: { label: "Finish all tasks", t1: true, t2: false, t3: false, t4: false, t5: false },
  render: ({ label, t1, t2, t3, t4, t5 }) => html`<${TasksHeader} label=${label} tasks=${[t1, t2, t3, t4, t5]} />`,
};

export const NoneDone = { name: "None done", args: { t1: false } };
export const AFewDone = { name: "A few done", args: { t2: true, t3: true } };
export const AllDone = { name: "All done", args: { label: "All tasks done", t2: true, t3: true, t4: true, t5: true } };

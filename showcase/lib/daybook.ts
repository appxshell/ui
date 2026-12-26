// Daybook, the made-up day planner the showcase pages belong to: its tasks, projects and events, and what changes them.
// The day is fixed so that every run and every screenshot shows the same page.

import { batch, signal } from "nsh";
import type { IconName } from "xshell-ui";

import { type Copy, isChinese, t } from "./locale";

export const TODAY = "2026-06-10";
export const TOMORROW = "2026-06-11";

export type Priority = "high" | "normal" | "low";
export type Project = { readonly id: string; readonly name: Copy; readonly icon: IconName };
export type Task = {
  readonly id: number;
  readonly title: Copy;
  readonly project: string;
  readonly due: string;
  readonly priority: Priority;
  readonly note: Copy;
  readonly done: boolean;
};
export type DayEvent = {
  readonly id: string;
  readonly day: string;
  readonly time: string;
  readonly title: Copy;
  readonly detail: Copy;
};

/** What the sidebar chooses: a span of days, or one project. */
export type Scope = "today" | "upcoming" | "all" | { readonly project: string };
export type Order = "due" | "priority";

const PROJECTS: readonly Project[] = [
  { id: "work", name: ["工作", "Work"], icon: "monitor" },
  { id: "home", name: ["家里", "Home"], icon: "sun" },
  { id: "reading", name: ["读书", "Reading"], icon: "sparkles" },
];

const task = (id: number, title: Copy, project: string, due: string, rest: Partial<Task> = {}): Task => ({
  id,
  title,
  project,
  due,
  priority: "normal",
  note: ["", ""],
  done: false,
  ...rest,
});

const TASKS: readonly Task[] = [
  task(1, ["写完季度总结", "Finish the quarterly review"], "work", TODAY, {
    priority: "high",
    note: ["先写结论，再补数据。控制在两页内。", "Lead with the conclusion, then the numbers. Two pages at most."],
  }),
  task(2, ["回复设计评审意见", "Reply to the design review"], "work", TODAY),
  task(3, ["预约牙医", "Book the dentist"], "home", TODAY, { priority: "high" }),
  task(4, ["给绿植浇水", "Water the plants"], "home", TODAY, { priority: "low" }),
  task(5, ["读完第三章", "Finish chapter three"], "reading", TODAY),
  task(6, ["准备周五的分享", "Prepare Friday's talk"], "work", "2026-06-12", { priority: "high" }),
  task(7, ["挑一盏台灯", "Pick a desk lamp"], "home", "2026-06-13", { priority: "low" }),
  task(8, ["整理收件箱", "Clear the inbox"], "work", TODAY, { done: true }),
  task(9, ["晨跑三公里", "Run three kilometers"], "home", TODAY, { done: true }),
  task(10, ["还图书馆的书", "Return the library books"], "reading", TODAY, { done: true }),
];

export const EVENTS: readonly DayEvent[] = [
  {
    id: "standup",
    day: TODAY,
    time: "10:00",
    title: ["团队晨会", "Team stand-up"],
    detail: ["15 分钟 · 线上", "15 min · online"],
  },
  {
    id: "review",
    day: TODAY,
    time: "14:30",
    title: ["设计评审", "Design review"],
    detail: ["1 小时 · 三楼会议室", "1 h · room 3"],
  },
  {
    id: "dinner",
    day: TODAY,
    time: "19:00",
    title: ["和朋友吃饭", "Dinner with friends"],
    detail: ["2 小时", "2 h"],
  },
  {
    id: "plan",
    day: TOMORROW,
    time: "09:30",
    title: ["排下周计划", "Plan next week"],
    detail: ["30 分钟", "30 min"],
  },
  {
    id: "gym",
    day: TOMORROW,
    time: "18:30",
    title: ["游泳", "Swim"],
    detail: ["1 小时", "1 h"],
  },
];

const WEIGHT: Record<Priority, number> = { high: 0, normal: 1, low: 2 };

/** The day as people say it: today, tomorrow, or the date. */
export function dayLabel(day: string): string {
  if (day === TODAY) return t("今天", "Today");
  if (day === TOMORROW) return t("明天", "Tomorrow");
  const month = Number(day.slice(5, 7));
  const date = Number(day.slice(8, 10));
  if (!month || !date) return t("未安排", "No date");
  return isChinese() ? `${month}月${date}日` : `${date}/${month}`;
}

/** One planner's state. Each page makes its own, so trying the embedded one leaves the other alone. */
export function createDaybook() {
  const tasks = signal(TASKS);
  const projects = signal(PROJECTS);
  const scope = signal<Scope>("today");
  const order = signal<Order>("due");
  const query = signal("");
  const selected = signal<number | null>(1);
  let nextId = TASKS.length + 1;

  const inScope = (item: Task, where: Scope) => {
    if (where === "all") return true;
    if (where === "today") return item.due <= TODAY;
    if (where === "upcoming") return item.due > TODAY;
    return item.project === where.project;
  };
  const matches = (item: Task) => {
    const wanted = query().trim().toLowerCase();
    return wanted === "" || item.title.some((title) => title.toLowerCase().includes(wanted));
  };

  return {
    tasks,
    projects,
    scope,
    order,
    query,
    selected,
    /** The tasks the list shows, in the chosen order. */
    shown: (done: boolean): readonly Task[] =>
      tasks()
        .filter((item) => item.done === done && inScope(item, scope()) && matches(item))
        .toSorted((a, b) =>
          order() === "due"
            ? a.due.localeCompare(b.due) || a.id - b.id
            : WEIGHT[a.priority] - WEIGHT[b.priority] || a.id - b.id,
        ),
    open: (where: Scope) => tasks().filter((item) => !item.done && inScope(item, where)).length,
    find: (id: number | null) => tasks().find((item) => item.id === id),
    update: (id: number, change: Partial<Task>) => {
      const before = tasks();
      const at = before.findIndex((item) => item.id === id);
      const item = before[at];
      if (item) tasks.set(before.with(at, { ...item, ...change }));
    },
    /** Adds a task where the list is looking, so it shows up at once. */
    add: (title: string) =>
      batch(() => {
        const where = scope();
        const id = nextId++;
        const project = typeof where === "object" ? where.project : "work";
        tasks.set([...tasks(), task(id, [title, title], project, where === "upcoming" ? TOMORROW : TODAY)]);
        query.set("");
        selected.set(id);
      }),
    /** Removes a task and returns what puts it back. */
    remove: (id: number) => {
      const before = tasks();
      const removed = before.find((item) => item.id === id);
      batch(() => {
        tasks.set(before.filter((item) => item.id !== id));
        if (selected() === id) selected.set(null);
      });
      return () => {
        if (removed && !tasks().some((item) => item.id === id)) tasks.set([...tasks(), removed]);
      };
    },
    clearDone: () => tasks.set(tasks().filter((item) => !item.done)),
    addProject: (name: string) => {
      const id = `project-${projects().length + 1}`;
      batch(() => {
        projects.set([...projects(), { id, name: [name, name], icon: "calendar" }]);
        scope.set({ project: id });
      });
    },
  };
}

export type Daybook = ReturnType<typeof createDaybook>;

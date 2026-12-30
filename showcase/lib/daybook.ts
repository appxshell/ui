// Daybook, the made-up day planner the showcase pages belong to: its tasks, projects and events, and what changes them.
// The day is fixed so that every run and every screenshot shows the same page.

import { batch, signal } from "nsh";
import { t, type TranslationKey } from "nsh/i18n";
import { type IconName, shortDate } from "xshell-ui";

export const TODAY = "2026-06-10";
export const TOMORROW = "2026-06-11";

/** Words of the page itself, which follow the language, or what someone typed, which does not. */
export type Words = TranslationKey | { readonly typed: string };

/** The words in the active language; call it inside JSX so it follows the language. */
export const say = (words: Words) => (typeof words === "string" ? t(words) : words.typed);

export type Priority = "high" | "normal" | "low";
export type Project = { readonly id: string; readonly name: Words; readonly icon: IconName };
export type Task = {
  readonly id: number;
  readonly title: Words;
  readonly project: string;
  readonly due: string;
  readonly priority: Priority;
  readonly note: Words;
  readonly done: boolean;
};
export type DayEvent = {
  readonly id: string;
  readonly day: string;
  readonly time: string;
  readonly title: Words;
  readonly detail: Words;
};

/** What the sidebar chooses: a span of days, or one project. */
export type Scope = "today" | "upcoming" | "all" | { readonly project: string };
export type Order = "due" | "priority";

const PROJECTS: readonly Project[] = [
  { id: "work", name: "work", icon: "monitor" },
  { id: "home", name: "home", icon: "sun" },
  { id: "reading", name: "reading", icon: "sparkles" },
];

const task = (id: number, title: Words, project: string, due: string, rest: Partial<Task> = {}): Task => ({
  id,
  title,
  project,
  due,
  priority: "normal",
  note: { typed: "" },
  done: false,
  ...rest,
});

const TASKS: readonly Task[] = [
  task(1, "taskReview", "work", TODAY, {
    priority: "high",
    note: "taskReviewNote",
  }),
  task(2, "taskReply", "work", TODAY),
  task(3, "taskDentist", "home", TODAY, { priority: "high" }),
  task(4, "taskPlants", "home", TODAY, { priority: "low" }),
  task(5, "taskChapter", "reading", TODAY),
  task(6, "taskTalk", "work", "2026-06-12", { priority: "high" }),
  task(7, "taskLamp", "home", "2026-06-13", { priority: "low" }),
  task(8, "taskInbox", "work", TODAY, { done: true }),
  task(9, "taskRun", "home", TODAY, { done: true }),
  task(10, "taskBooks", "reading", TODAY, { done: true }),
];

export const EVENTS: readonly DayEvent[] = [
  {
    id: "standup",
    day: TODAY,
    time: "10:00",
    title: "teamStandUp",
    detail: "standUpDetail",
  },
  {
    id: "review",
    day: TODAY,
    time: "14:30",
    title: "designReview",
    detail: "reviewDetail",
  },
  {
    id: "dinner",
    day: TODAY,
    time: "19:00",
    title: "dinnerWithFriends",
    detail: "dinnerDetail",
  },
  {
    id: "plan",
    day: TOMORROW,
    time: "09:30",
    title: "planNextWeek",
    detail: "planDetail",
  },
  {
    id: "gym",
    day: TOMORROW,
    time: "18:30",
    title: "swim",
    detail: "swimDetail",
  },
];

const WEIGHT: Record<Priority, number> = { high: 0, normal: 1, low: 2 };

/** The day as people say it: today, tomorrow, or the date. */
export function dayLabel(day: string): string {
  if (day === TODAY) return t("today");
  if (day === TOMORROW) return t("tomorrow");
  return day === "" ? t("noDate") : shortDate(day);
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
    return wanted === "" || say(item.title).toLowerCase().includes(wanted);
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
        tasks.set([...tasks(), task(id, { typed: title }, project, where === "upcoming" ? TOMORROW : TODAY)]);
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
        projects.set([...projects(), { id, name: { typed: name }, icon: "calendar" }]);
        scope.set({ project: id });
      });
    },
  };
}

export type Daybook = ReturnType<typeof createDaybook>;

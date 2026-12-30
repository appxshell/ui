// Recipe: a list whose rows the user puts in order. Copy it and put the app's own rows in.
// A drag needs a pointer or a finger, so the same moves are in the menu of each row and in its actions for a screen
// reader, and each says where the row went. The order lives in the app's data; the list only asks for a move.

import { announce, signal } from "nsh";
import { t } from "nsh/i18n";
import { Icon, IconButton, ListGroup, ListRow, type ListRowDropMark, Menu, MenuItem } from "xshell-ui";

export type Task = { id: string; title: string };

/** What a drag of a task carries, so that no other drag of the app can land here. */
type DraggedTask = { kind: "task"; id: string };
const isTask = (value: unknown): value is DraggedTask =>
  typeof value === "object" && value !== null && (value as DraggedTask).kind === "task";

/** `items` with the one at `from` at the place `to`. */
export function moved<T>(items: readonly T[], from: number, to: number): T[] {
  const rest = items.filter((_, i) => i !== from);
  return [...rest.slice(0, to), ...items.slice(from, from + 1), ...rest.slice(to)];
}

export type ReorderListProps = {
  tasks: readonly Task[];
  onReorder: (tasks: Task[]) => void;
  accessibilityLabel: string;
};

export function ReorderList(props: ReorderListProps) {
  const mark = signal<{ id: string; side: ListRowDropMark } | null>(null);
  const indexOf = (id: string) => props.tasks.findIndex((task) => task.id === id);

  const move = (id: string, to: number) => {
    const from = indexOf(id);
    const task = props.tasks[from];
    if (!task || to === from || to < 0 || to >= props.tasks.length) return;
    props.onReorder(moved(props.tasks, from, to));
    announce(t("taskMoved", { task: task.title, place: to + 1, count: props.tasks.length }));
  };

  /** The place `dragged` would take, let go over the row `over` in its upper or lower half. */
  const landing = (dragged: string, over: string, side: ListRowDropMark) => {
    const from = indexOf(dragged);
    const gap = indexOf(over) + (side === "after" ? 1 : 0);
    return gap > from ? gap - 1 : gap;
  };
  const sideAt = (e: { y: number; height: number }): ListRowDropMark => (e.y > e.height / 2 ? "after" : "before");

  return (
    <ListGroup accessibilityLabel={props.accessibilityLabel}>
      <Each of={props.tasks} key={(task) => task.id}>
        {(task, index) => {
          const id = () => task().id;
          const up = () => move(id(), index() - 1);
          const down = () => move(id(), index() + 1);
          const first = () => index() === 0;
          const last = () => index() === props.tasks.length - 1;
          const clear = () => {
            if (mark()?.id === id()) mark.set(null);
          };
          return (
            <ListRow
              testID={"task-" + id()}
              title={task().title}
              dropMark={mark()?.id === id() ? mark()?.side : undefined}
              dragValue={{ kind: "task", id: id() } satisfies DraggedTask}
              canDrop={isTask}
              onDragOver={(e) => {
                if (!isTask(e.value)) return;
                const side = sideAt(e);
                // No line where letting go would change nothing
                if (landing(e.value.id, id(), side) === indexOf(e.value.id)) clear();
                else mark.set({ id: id(), side });
              }}
              onDragLeave={clear}
              onDrop={(e) => {
                clear();
                if (isTask(e.value)) move(e.value.id, landing(e.value.id, id(), sideAt(e)));
              }}
              accessibilityActions={[
                ...(first() ? [] : [{ name: "up", label: t("moveUp") }]),
                ...(last() ? [] : [{ name: "down", label: t("moveDown") }]),
              ]}
              onAccessibilityAction={(e) => (e.actionName === "up" ? up() : down())}
              trailing={
                <Menu
                  align="end"
                  trigger={
                    <IconButton
                      testID={"more-" + id()}
                      accessibilityLabel={t("moveTask", { task: task().title })}
                      icon={<Icon name="chevron-down" size={14} />}
                    />
                  }
                >
                  <MenuItem label={t("moveUp")} disabled={first()} onSelect={up} />
                  <MenuItem label={t("moveDown")} disabled={last()} onSelect={down} />
                </Menu>
              }
            />
          );
        }}
      </Each>
    </ListGroup>
  );
}

// The task list and one task's details: rows, checks, segments and menus on one side, a form that saves as you type on the other.

import { signal, View } from "nsh";
import { t } from "nsh/i18n";
import {
  Badge,
  Button,
  Card,
  Checkbox,
  ContextMenu,
  DateTimeInput,
  Field,
  FieldError,
  FieldLabel,
  Icon,
  Input,
  ListGroup,
  ListRow,
  Menu,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  RadioGroup,
  SegmentedControl,
  Select,
  Submenu,
  Text,
  Textarea,
  toast,
} from "xshell-ui";

import { type Daybook, dayLabel, type Priority, say, type Task, TODAY, TOMORROW } from "../lib/daybook";

export function removeTask(book: Daybook, item: Task) {
  const undo = book.remove(item.id);
  toast.info(t("taskDeleted"), say(item.title), { label: t("undo"), onPress: undo });
}

function TaskMenu(props: { book: Daybook; task: Task }) {
  const important = () => props.task.priority === "high";
  return (
    <>
      <MenuItem
        label={t("important")}
        role="menuitemcheckbox"
        checked={important()}
        onSelect={() => props.book.update(props.task.id, { priority: important() ? "normal" : "high" })}
      />
      <MenuItem
        label={t("moveToTomorrow")}
        icon={<Icon name="calendar" size={14} />}
        onSelect={() => props.book.update(props.task.id, { due: TOMORROW })}
      />
      <Submenu label={t("moveToProject")}>
        <Each of={props.book.projects()} key={(project) => project.id}>
          {(project) => (
            <MenuItem
              label={say(project().name)}
              role="menuitemradio"
              checked={props.task.project === project().id}
              closeOnSelect
              onSelect={() => props.book.update(props.task.id, { project: project().id })}
            />
          )}
        </Each>
      </Submenu>
      <MenuSeparator />
      <MenuItem label={t("delete")} destructive onSelect={() => removeTask(props.book, props.task)} />
    </>
  );
}

function TaskRow(props: { book: Daybook; task: Task; narrow: boolean; onOpen: (id: number) => void }) {
  const project = () => props.book.projects().find((item) => item.id === props.task.project);
  return (
    <ContextMenu
      trigger={
        <ListRow
          testID={`task-${props.task.id}`}
          leading={
            <Checkbox
              testID={`task-check-${props.task.id}`}
              accessibilityLabel={say(props.task.title)}
              checked={props.task.done}
              onChange={({ checked }) => props.book.update(props.task.id, { done: checked })}
            />
          }
          title={say(props.task.title)}
          subtitle={dayLabel(props.task.due)}
          selected={props.book.selected() === props.task.id}
          onPress={() => props.onOpen(props.task.id)}
          trailing={
            <>
              <If when={props.task.priority === "high"}>
                <Badge tone="warning" label={t("important")} />
              </If>
              <If when={props.narrow ? undefined : project()}>{(found) => <Badge label={say(found().name)} />}</If>
            </>
          }
        />
      }
    >
      <TaskMenu book={props.book} task={props.task} />
    </ContextMenu>
  );
}

function TaskRows(props: { book: Daybook; done: boolean; narrow: boolean; onOpen: (id: number) => void }) {
  const shown = () => props.book.shown(props.done);
  return (
    <If
      when={shown().length > 0}
      else={
        <Text role="label" tone="muted" class="px-4 py-8 text-center">
          {props.book.query().trim() === "" ? t("nothingHere") : t("noMatch")}
        </Text>
      }
    >
      <ListGroup accessibilityLabel={props.done ? t("done") : t("toDo")}>
        <Each of={shown()} key={(item) => item.id}>
          {(item) => <TaskRow book={props.book} task={item()} narrow={props.narrow} onOpen={props.onOpen} />}
        </Each>
      </ListGroup>
    </If>
  );
}

export function TaskList(props: {
  book: Daybook;
  narrow: boolean;
  onOpen: (id: number) => void;
  onClear: () => void;
  inputRef: (focus: () => void) => void;
}) {
  const shown = signal<"open" | "done">("open");
  const draft = signal("");
  const add = () => {
    const title = draft().trim();
    if (title === "") return;
    props.book.add(title);
    draft.set("");
    shown.set("open");
  };
  return (
    <Card testID="task-list">
      <View class="gap-3 p-4 pb-2">
        <View class="flex-row items-center gap-2">
          <SegmentedControl
            testID="task-state"
            native={false}
            accessibilityLabel={t("taskState")}
            items={[
              { value: "open", label: t("toDo") },
              { value: "done", label: t("done") },
            ]}
            value={shown()}
            onChange={({ value }) => shown.set(value)}
          />
          <View class="flex-1" />
          <Menu
            align="end"
            trigger={
              <Button
                testID="task-more"
                variant="ghost"
                label={t("arrange")}
                icon={<Icon name="chevron-down" size={12} />}
              />
            }
          >
            <MenuLabel label={t("sortBy")} />
            <MenuItem
              testID="sort-due"
              label={t("date")}
              role="menuitemradio"
              checked={props.book.order() === "due"}
              onSelect={() => props.book.order.set("due")}
            />
            <MenuItem
              testID="sort-priority"
              label={t("priority")}
              role="menuitemradio"
              checked={props.book.order() === "priority"}
              onSelect={() => props.book.order.set("priority")}
            />
            <MenuSeparator />
            <MenuItem
              testID="clear-done"
              label={t("clearCompleted")}
              destructive
              disabled={!props.book.tasks().some((item) => item.done)}
              onSelect={props.onClear}
            />
          </Menu>
        </View>
        <View class="flex-row items-center gap-2">
          <Input
            testID="task-draft"
            class="min-w-0 flex-1"
            accessibilityLabel={t("newTask")}
            placeholder={t("newTaskHint")}
            leading={<Icon name="plus" size={14} tone="muted" />}
            inputRef={(input) => props.inputRef(() => input.focus())}
            value={draft()}
            onChange={({ value }) => draft.set(value)}
            onSubmit={add}
          />
          <Button
            testID="task-add"
            variant="secondary"
            label={t("add")}
            disabled={draft().trim() === ""}
            onPress={add}
          />
        </View>
      </View>
      <TaskRows done={shown() === "done"} book={props.book} narrow={props.narrow} onOpen={props.onOpen} />
    </Card>
  );
}

/** One task as a form. Every change is saved at once, so there is no button to press. */
export function TaskDetail(props: { book: Daybook; task: Task; onRemove: (task: Task) => void }) {
  const update = (change: Partial<Task>) => props.book.update(props.task.id, change);
  const title = () => say(props.task.title);
  return (
    <View testID="task-detail" class="gap-4">
      <Field required>
        <FieldLabel>{t("title")}</FieldLabel>
        <Input testID="detail-title" value={title()} onChange={({ value }) => update({ title: { typed: value } })} />
        <FieldError>{title().trim() === "" ? t("titleMissing") : undefined}</FieldError>
      </Field>
      <View class="flex-row gap-3">
        <Field class="min-w-0 flex-1">
          <FieldLabel>{t("project")}</FieldLabel>
          <Select
            testID="detail-project"
            items={props.book.projects().map((project) => ({ value: project.id, label: say(project.name) }))}
            value={props.task.project}
            onChange={({ value }) => value && update({ project: value })}
          />
        </Field>
        <Field class="min-w-0 flex-1">
          <FieldLabel>{t("date")}</FieldLabel>
          <DateTimeInput
            testID="detail-due"
            mode="date"
            native={false}
            min={TODAY}
            value={props.task.due}
            onChange={({ value }) => update({ due: value })}
          />
        </Field>
      </View>
      <Field>
        <FieldLabel>{t("priority")}</FieldLabel>
        <RadioGroup<Priority>
          testID="detail-priority"
          orientation="horizontal"
          items={[
            { value: "high", label: t("high") },
            { value: "normal", label: t("normal") },
            { value: "low", label: t("low") },
          ]}
          value={props.task.priority}
          onChange={({ value }) => update({ priority: value })}
        />
      </Field>
      <Field>
        <FieldLabel>{t("notes")}</FieldLabel>
        <Textarea
          testID="detail-note"
          placeholder={t("addSomeDetail")}
          value={say(props.task.note)}
          onChange={({ value }) => update({ note: { typed: value } })}
        />
      </Field>
      <View class="flex-row items-center gap-2">
        <Field orientation="horizontal" class="min-w-0 flex-1">
          <Checkbox
            testID="detail-done"
            checked={props.task.done}
            onChange={({ checked }) => update({ done: checked })}
          />
          <FieldLabel>{t("done")}</FieldLabel>
        </Field>
        <Button testID="detail-delete" variant="ghost" label={t("delete")} onPress={() => props.onRemove(props.task)} />
      </View>
    </View>
  );
}

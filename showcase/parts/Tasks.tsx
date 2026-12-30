// The task list and one task's details: rows, checks, segments and menus on one side, a form that saves as you type on the other.

import { signal, View } from "nsh";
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
  toast,
  Toggle,
} from "xshell-ui";

import { type Daybook, dayLabel, type Priority, type Task, TODAY, TOMORROW } from "../lib/daybook";
import { say, t } from "../lib/locale";

export function removeTask(book: Daybook, item: Task) {
  const undo = book.remove(item.id);
  toast.info(t("待办已删除", "Task deleted"), say(item.title), { label: t("撤销", "Undo"), onPress: undo });
}

function TaskMenu(props: { book: Daybook; task: Task }) {
  const important = () => props.task.priority === "high";
  return (
    <>
      <MenuItem
        label={t("重要", "Important")}
        role="menuitemcheckbox"
        checked={important()}
        onSelect={() => props.book.update(props.task.id, { priority: important() ? "normal" : "high" })}
      />
      <MenuItem
        label={t("改到明天", "Move to tomorrow")}
        icon={<Icon name="calendar" size={14} />}
        onSelect={() => props.book.update(props.task.id, { due: TOMORROW })}
      />
      <Submenu label={t("移到项目", "Move to project")}>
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
      <MenuItem label={t("删除", "Delete")} destructive onSelect={() => removeTask(props.book, props.task)} />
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
                <Badge tone="warning" label={t("重要", "Important")} />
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
          {props.book.query().trim() === ""
            ? t("这里没有待办。", "Nothing here.")
            : t("没有找到，换个词试试。", "No match. Try another word.")}
        </Text>
      }
    >
      <ListGroup accessibilityLabel={props.done ? t("已完成", "Done") : t("未完成", "To do")}>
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
            accessibilityLabel={t("待办状态", "Task state")}
            items={[
              { value: "open", label: t("未完成", "To do") },
              { value: "done", label: t("已完成", "Done") },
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
                label={t("整理", "Arrange")}
                icon={<Icon name="chevron-down" size={12} />}
              />
            }
          >
            <MenuLabel label={t("排序", "Sort by")} />
            <MenuItem
              testID="sort-due"
              label={t("日期", "Date")}
              role="menuitemradio"
              checked={props.book.order() === "due"}
              onSelect={() => props.book.order.set("due")}
            />
            <MenuItem
              testID="sort-priority"
              label={t("重要程度", "Priority")}
              role="menuitemradio"
              checked={props.book.order() === "priority"}
              onSelect={() => props.book.order.set("priority")}
            />
            <MenuSeparator />
            <MenuItem
              testID="clear-done"
              label={t("清空已完成…", "Clear completed…")}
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
            accessibilityLabel={t("新待办", "New task")}
            placeholder={t("加一件要做的事", "Add something to do")}
            leading={<Icon name="plus" size={14} tone="muted" />}
            inputRef={(input) => props.inputRef(() => input.focus())}
            value={draft()}
            onChange={({ value }) => draft.set(value)}
            onSubmit={add}
          />
          <Button
            testID="task-add"
            variant="secondary"
            label={t("添加", "Add")}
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
        <FieldLabel>{t("标题", "Title")}</FieldLabel>
        <Input testID="detail-title" value={title()} onChange={({ value }) => update({ title: [value, value] })} />
        <FieldError>
          {title().trim() === "" ? t("写一个标题，方便以后找到。", "Give it a title so you can find it.") : undefined}
        </FieldError>
      </Field>
      <View class="flex-row gap-3">
        <Field class="min-w-0 flex-1">
          <FieldLabel>{t("项目", "Project")}</FieldLabel>
          <Select
            testID="detail-project"
            items={props.book.projects().map((project) => ({ value: project.id, label: say(project.name) }))}
            value={props.task.project}
            onChange={({ value }) => value && update({ project: value })}
          />
        </Field>
        <Field class="min-w-0 flex-1">
          <FieldLabel>{t("日期", "Date")}</FieldLabel>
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
        <FieldLabel>{t("重要程度", "Priority")}</FieldLabel>
        <RadioGroup<Priority>
          testID="detail-priority"
          orientation="horizontal"
          items={[
            { value: "high", label: t("重要", "High") },
            { value: "normal", label: t("普通", "Normal") },
            { value: "low", label: t("不急", "Low") },
          ]}
          value={props.task.priority}
          onChange={({ value }) => update({ priority: value })}
        />
      </Field>
      <Field>
        <FieldLabel>{t("备注", "Notes")}</FieldLabel>
        <Input
          testID="detail-note"
          multiline
          grow={5}
          placeholder={t("补充一点细节", "Add some detail")}
          value={say(props.task.note)}
          onChange={({ value }) => update({ note: [value, value] })}
        />
      </Field>
      <View class="flex-row items-center gap-2">
        <Toggle
          testID="detail-done"
          label={props.task.done ? t("已完成", "Done") : t("标为完成", "Mark as done")}
          icon={<Icon name="check" size={14} />}
          pressed={props.task.done}
          onChange={({ pressed }) => update({ done: pressed })}
        />
        <View class="flex-1" />
        <Button
          testID="detail-delete"
          variant="ghost"
          label={t("删除", "Delete")}
          onPress={() => props.onRemove(props.task)}
        />
      </View>
    </View>
  );
}

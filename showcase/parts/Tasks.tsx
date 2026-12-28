// The task list and one task's details: rows, checks, tabs and menus on one side, a form that saves as you type on the other.

import { signal, View } from "nsh";
import {
  Badge,
  Button,
  Card,
  Checkbox,
  ContextMenu,
  DateTimeField,
  Field,
  Icon,
  ListRow,
  Menu,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  RadioGroup,
  Select,
  Submenu,
  Tabs,
  TabsList,
  TabsPanel,
  TabsTab,
  Text,
  TextField,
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
        <View class="flex-row items-center pl-4">
          <Checkbox
            testID={`task-check-${props.task.id}`}
            accessibilityLabel={say(props.task.title)}
            checked={props.task.done}
            onChange={({ checked }) => props.book.update(props.task.id, { done: checked })}
          />
          <ListRow
            testID={`task-${props.task.id}`}
            class="min-w-0 flex-1"
            title={say(props.task.title)}
            subtitle={dayLabel(props.task.due)}
            selected={props.book.selected() === props.task.id}
            onPress={() => props.onOpen(props.task.id)}
            trailing={
              <View class="flex-row items-center gap-1.5">
                <If when={props.task.priority === "high"}>
                  <Badge tone="warning" label={t("重要", "Important")} />
                </If>
                <If when={props.narrow ? undefined : project()}>{(found) => <Badge label={say(found().name)} />}</If>
              </View>
            }
          />
        </View>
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
      <Each of={shown()} key={(item) => item.id}>
        {(item) => <TaskRow book={props.book} task={item()} narrow={props.narrow} onOpen={props.onOpen} />}
      </Each>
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
  const tab = signal<"open" | "done">("open");
  const draft = signal("");
  const add = () => {
    const title = draft().trim();
    if (title === "") return;
    props.book.add(title);
    draft.set("");
    tab.set("open");
  };
  return (
    <Card testID="task-list">
      <Tabs value={tab()} onChange={({ value }) => tab.set(value)} style={{ gap: 0 }}>
        <View class="gap-3 p-4 pb-3">
          <View class="flex-row items-center gap-2">
            <TabsList accessibilityLabel={t("待办状态", "Task state")}>
              <TabsTab testID="task-tabs-open" value="open" label={t("未完成", "To do")} />
              <TabsTab testID="task-tabs-done" value="done" label={t("已完成", "Done")} />
            </TabsList>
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
            <TextField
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
        <TabsPanel value="open" class="pb-2">
          <TaskRows done={false} book={props.book} narrow={props.narrow} onOpen={props.onOpen} />
        </TabsPanel>
        <TabsPanel value="done" class="pb-2">
          <TaskRows done book={props.book} narrow={props.narrow} onOpen={props.onOpen} />
        </TabsPanel>
      </Tabs>
    </Card>
  );
}

/** One task as a form. Every change is saved at once, so there is no button to press. */
export function TaskDetail(props: { book: Daybook; task: Task; onRemove: (task: Task) => void }) {
  const update = (change: Partial<Task>) => props.book.update(props.task.id, change);
  const title = () => say(props.task.title);
  return (
    <View testID="task-detail" class="gap-4">
      <Field
        label={t("标题", "Title")}
        required
        error={
          title().trim() === "" ? t("写一个标题，方便以后找到。", "Give it a title so you can find it.") : undefined
        }
      >
        <TextField testID="detail-title" value={title()} onChange={({ value }) => update({ title: [value, value] })} />
      </Field>
      <View class="flex-row gap-3">
        <Field label={t("项目", "Project")} class="min-w-0 flex-1">
          <Select
            testID="detail-project"
            accessibilityLabel={t("项目", "Project")}
            items={props.book.projects().map((project) => ({ value: project.id, label: say(project.name) }))}
            value={props.task.project}
            onChange={({ value }) => value && update({ project: value })}
          />
        </Field>
        <Field label={t("日期", "Date")} class="min-w-0 flex-1">
          <DateTimeField
            testID="detail-due"
            mode="date"
            accessibilityLabel={t("日期", "Date")}
            native={false}
            min={TODAY}
            value={props.task.due}
            onChange={({ value }) => update({ due: value })}
          />
        </Field>
      </View>
      <Field label={t("重要程度", "Priority")}>
        <RadioGroup<Priority>
          testID="detail-priority"
          accessibilityLabel={t("重要程度", "Priority")}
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
      <Field label={t("备注", "Notes")}>
        <TextField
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

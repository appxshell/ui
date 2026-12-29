// Showcase page 1: Daybook's home, the app at working intensity. It uses every xshell-ui component for a job it would have
// in a real product, so their looks are judged together. It sizes itself by its own box, so the home page can embed it.

import { cleanup, effect, keymap, platform, Scroll, signal, View } from "nsh";
import {
  Button,
  Card,
  createScrollEdges,
  Dialog,
  Field,
  FieldError,
  FieldLabel,
  Icon,
  IconButton,
  Input,
  Link,
  ListGroup,
  ListRow,
  Popover,
  Progress,
  ScrollEdge,
  Sheet,
  Text,
  toast,
  TooltipTrigger,
} from "xshell-ui";

import { createDaybook, type Task } from "../lib/daybook";
import { say, t } from "../lib/locale";
import type { AccentPicture } from "../lib/picture";
import { NoteCard, ProgressCard, RemindersCard, ScheduleCard } from "../parts/DayCards";
import { createFocus, FocusPanel } from "../parts/FocusPanel";
import { BAR, BarRow, Dock, SIDEBAR, type WindowFrame } from "../parts/Frame";
import { Sidebar, SidebarToggle, TOGGLE_SIDEBAR } from "../parts/Sidebar";
import { removeTask, TaskDetail, TaskList } from "../parts/Tasks";

const ROOM_FOR_SIDEBAR = 800;
const ROOM_FOR_TWO_COLUMNS = 820;
const ROOM_FOR_THREE_COLUMNS = 1400;
const NEW_TASK = "mod+j";
const SYNC_TIME = 1600;
const LIBRARY = "https://github.com/appxshell/ui";

/**
 * With a `frame` the page is the window: it draws the title bar and the sidebar. Without one it is embedded, and its
 * sidebar takes the color of whatever it stands on.
 */
export function Home(props: { picture: AccentPicture; frame?: WindowFrame }) {
  const book = createDaybook();
  const width = signal(0);
  const wide = () => width() >= ROOM_FOR_SIDEBAR;
  const sidebarOpen = signal(true);
  const docked = () => wide() && sidebarOpen();
  const column = () => (docked() ? width() - SIDEBAR : width());
  const twoColumns = () => column() >= ROOM_FOR_TWO_COLUMNS;
  const threeColumns = () => column() >= ROOM_FOR_THREE_COLUMNS;
  const narrow = () => column() < 560;
  /** A phone's own page searches in a bar that floats over its foot, within reach of a thumb. */
  const floating = () => props.frame !== undefined && !platform.desktop && narrow();
  const searching = () => floating() && book.query().trim() !== "";

  const edges = createScrollEdges();
  const navigating = signal(false);
  const detailOpen = signal(false);
  const clearing = signal(false);
  const naming = signal(false);
  const projectName = signal("");
  const nameMissing = signal(false);
  const syncOpen = signal(false);
  const syncing = signal(false);
  const shortcut = signal("mod+shift+f");
  let focusDraft = () => {};
  let sync: ReturnType<typeof setTimeout> | undefined;
  cleanup(() => clearTimeout(sync));

  const focus = createFocus((kind) =>
    toast.success(
      kind === "focus" ? t("专注结束，歇一会儿", "Focus done, take a break") : t("休息结束", "Break is over"),
    ),
  );
  const toggleSidebar = () => (wide() ? sidebarOpen.set(!sidebarOpen()) : navigating.set(!navigating()));
  cleanup(keymap.bind(NEW_TASK, () => focusDraft()));
  cleanup(keymap.bind(TOGGLE_SIDEBAR, toggleSidebar));
  effect(() => {
    if (shortcut() !== "") cleanup(keymap.bind(shortcut(), focus.toggle));
  });

  const task = () => book.find(book.selected());
  const subject = () => {
    const current = task();
    return current ? say(current.title) : t("选一件事，开始专注", "Pick a task and focus");
  };
  const title = () => {
    const scope = book.scope();
    if (scope === "today") return t("6月10日，周三", "Wednesday, 10 June");
    if (scope === "upcoming") return t("接下来", "Upcoming");
    if (scope === "all") return t("全部", "All");
    return say(book.projects().find((project) => project.id === scope.project)?.name ?? ["", ""]);
  };

  const open = (id: number) => {
    book.selected.set(id);
    if (!twoColumns()) detailOpen.set(true);
  };
  const remove = (item: Task) => {
    detailOpen.set(false);
    removeTask(book, item);
  };
  const startSync = () => {
    clearTimeout(sync);
    syncing.set(true);
    sync = setTimeout(() => syncing.set(false), SYNC_TIME);
  };
  const startNaming = () => {
    projectName.set("");
    nameMissing.set(false);
    navigating.set(false);
    naming.set(true);
  };
  const createProject = () => {
    const name = projectName().trim();
    nameMissing.set(name === "");
    if (name === "") return;
    book.addProject(name);
    naming.set(false);
  };

  const Navigation = (place: { onHide?: () => void }) => (
    <Sidebar
      frame={props.frame}
      search={!floating()}
      onHide={place.onHide}
      book={book}
      syncing={syncing()}
      onChoose={() => navigating.set(false)}
      onNewProject={startNaming}
      onSync={() => {
        navigating.set(false);
        syncOpen.set(true);
        startSync();
      }}
    />
  );
  const Tasks = () => (
    <TaskList
      book={book}
      narrow={narrow()}
      onOpen={open}
      onClear={() => clearing.set(true)}
      inputRef={(run) => {
        focusDraft = run;
      }}
    />
  );
  const Timer = () => (
    <FocusPanel testID="focus" focus={focus} picture={props.picture} subject={subject()} form="card" />
  );
  const Reminders = () => <RemindersCard shortcut={shortcut()} onShortcut={(keys) => shortcut.set(keys)} />;

  return (
    <View
      testID="home"
      class="relative min-h-0 min-w-0 flex-1 flex-row overflow-hidden"
      onLayout={({ bounds }) => width.set(bounds.size.width)}
    >
      <If when={wide()}>
        <Dock open={sidebarOpen()}>
          <Navigation onHide={toggleSidebar} />
        </Dock>
      </If>

      <View testID="home-content" class="bg-background relative min-w-0 flex-1">
        <Scroll
          testID="home-scroll"
          class="flex-1"
          keyboardShouldPersistTaps="handled"
          scrollEventThrottle={16}
          ref={edges.ref}
          onScroll={edges.onScroll}
        >
          <View
            class="w-full gap-4 self-center"
            style={{
              maxWidth: 1960,
              paddingTop: BAR + 4,
              paddingBottom: floating() ? 120 : 40,
              paddingHorizontal: narrow() ? 12 : 24,
            }}
          >
            <If
              when={twoColumns()}
              else={
                <>
                  <If when={!searching()}>
                    <Timer />
                  </If>
                  <Tasks />
                  <If when={!searching()}>
                    <ProgressCard book={book} />
                    <ScheduleCard loading={syncing()} />
                    <Reminders />
                    <NoteCard />
                  </If>
                </>
              }
            >
              <View class="flex-row items-start gap-4">
                <View class="min-w-0 gap-4" style={{ flex: 5 }}>
                  <Timer />
                  <Tasks />
                  <If when={!threeColumns()}>
                    <NoteCard />
                    <ProgressCard book={book} />
                  </If>
                </View>
                <View class="min-w-0 gap-4" style={{ flex: 3 }}>
                  <Card>
                    <View class="p-4">
                      <If
                        when={task()}
                        else={
                          <Text role="label" tone="muted" class="py-8 text-center">
                            {t("选一条待办看详情。", "Pick a task to see its details.")}
                          </Text>
                        }
                      >
                        {(current) => <TaskDetail book={book} task={current()} onRemove={remove} />}
                      </If>
                    </View>
                  </Card>
                  <ScheduleCard loading={syncing()} />
                  <If when={!threeColumns()}>
                    <Reminders />
                  </If>
                </View>
                <If when={threeColumns()}>
                  <View class="min-w-0 gap-4" style={{ flex: 3 }}>
                    <ProgressCard book={book} />
                    <NoteCard />
                    <Reminders />
                  </View>
                </If>
              </View>
            </If>
            <View class="flex-row flex-wrap items-center justify-center gap-x-2 gap-y-1 pt-2">
              <Text role="detail" tone="muted">
                {t("Daybook 是示例应用，界面全部来自", "Daybook is a sample app, built entirely with")}
              </Text>
              <Link testID="library-link" label="ui.xshell" href={LIBRARY} external />
            </View>
          </View>
        </Scroll>
        <ScrollEdge scroll={edges} testID="home-top" class="absolute inset-x-0 top-0">
          <BarRow framed={props.frame !== undefined} class="flex-row items-center">
            <View class="min-w-0 flex-1 flex-row items-center gap-2" style={{ paddingHorizontal: narrow() ? 12 : 24 }}>
              <If when={!docked()}>
                <SidebarToggle open={false} testID="home-navigation" onPress={toggleSidebar} />
              </If>
              <Text testID="home-title" role="headline" headingLevel={1} class="min-w-0 flex-1" numberOfLines={1}>
                {title()}
              </Text>
              <Popover
                align="end"
                minWidth={280}
                title={t("接下来", "Coming up")}
                description={t("设计评审在 14:30 开始", "Design review starts at 14:30")}
                trigger={
                  <IconButton
                    testID="home-notices"
                    variant="ghost"
                    icon={<Icon name="info" />}
                    accessibilityLabel={t("提醒", "Reminders")}
                  />
                }
              >
                <Button
                  testID="notice-later"
                  variant="secondary"
                  label={t("提前 10 分钟叫我", "Remind me 10 minutes before")}
                  onPress={() => toast.info(t("14:20 提醒你", "Reminder set for 14:20"))}
                />
              </Popover>
              <If when={!floating()}>
                <TooltipTrigger
                  label={t("新待办", "New task")}
                  shortcut={platform.desktop ? keymap.label(NEW_TASK) : undefined}
                >
                  <Button
                    testID="home-new"
                    variant="primary"
                    label={t("新待办", "New task")}
                    icon={<Icon name="plus" size={14} />}
                    onPress={() => focusDraft()}
                  />
                </TooltipTrigger>
              </If>
            </View>
          </BarRow>
        </ScrollEdge>
        <ScrollEdge
          scroll={edges}
          edge="bottom"
          testID="home-bottom"
          class="absolute inset-x-0 bottom-0 justify-end"
          style={{ minHeight: floating() ? 120 : 40, marginBottom: "env(keyboard-inset-height)" }}
        >
          <If when={floating()}>
            <View
              testID="home-foot"
              class="flex-row items-center gap-2 px-3 pt-2"
              style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
            >
              <Input
                testID="home-search"
                glass
                clearable
                class="min-w-0 flex-1"
                accessibilityLabel={t("搜索待办", "Search tasks")}
                placeholder={t("搜索", "Search")}
                returnKeyType="search"
                leading={<Icon name="search" size={16} tone="muted" />}
                value={book.query()}
                onChange={({ value }) => book.query.set(value)}
              />
              <IconButton
                testID="home-new"
                glass
                variant="primary"
                accessibilityLabel={t("新待办", "New task")}
                icon={<Icon name="plus" size={18} />}
                onPress={() => focusDraft()}
              />
            </View>
          </If>
        </ScrollEdge>
      </View>

      <Sheet
        open={!wide() && navigating()}
        onOpenChange={(event) => navigating.set(event.open)}
        side="left"
        width={280}
        accessibilityLabel={t("侧栏", "Sidebar")}
      >
        <Navigation />
      </Sheet>
      <Sheet
        open={!twoColumns() && detailOpen() && task() !== undefined}
        onOpenChange={(event) => detailOpen.set(event.open)}
        side={narrow() ? "bottom" : "right"}
        title={t("待办详情", "Task details")}
      >
        <If when={task()}>{(current) => <TaskDetail book={book} task={current()} onRemove={remove} />}</If>
      </Sheet>
      <Sheet
        testID="sync-sheet"
        open={syncOpen()}
        onOpenChange={(event) => syncOpen.set(event.open)}
        side={narrow() ? "bottom" : "right"}
        title={t("同步", "Sync")}
        description={t("待办和记录在你的设备之间保持一致。", "Tasks and notes stay the same on your devices.")}
        footer={
          <Button
            testID="sync-again"
            variant="secondary"
            busy={syncing()}
            label={t("再同步一次", "Sync again")}
            onPress={startSync}
          />
        }
      >
        <View class="gap-4">
          <Progress
            label={syncing() ? t("正在同步", "Syncing") : t("全部同步完成", "Everything is synced")}
            indeterminate={syncing()}
            value={100}
            tone={syncing() ? "accent" : "success"}
          />
          <Card>
            <ListGroup accessibilityLabel={t("设备", "Devices")}>
              <ListRow
                leading={<Icon name="monitor" size={16} tone="muted" />}
                title={t("这台电脑", "This computer")}
                subtitle={t("正在使用", "In use")}
              />
              <ListRow
                leading={<Icon name="smartphone" size={16} tone="muted" />}
                title={t("手机", "Phone")}
                subtitle={t("今天 08:12 同步过", "Synced today at 08:12")}
              />
            </ListGroup>
          </Card>
        </View>
      </Sheet>
      <Dialog
        testID="project-dialog"
        open={naming()}
        onOpenChange={(event) => naming.set(event.open)}
        title={t("新建项目", "New project")}
        description={t("把相关的待办放在一起。", "Keep related tasks together.")}
        footer={
          <>
            <Button label={t("取消", "Cancel")} onPress={() => naming.set(false)} />
            <Button testID="project-create" variant="primary" label={t("新建", "Create")} onPress={createProject} />
          </>
        }
      >
        <Field required>
          <FieldLabel>{t("名称", "Name")}</FieldLabel>
          <Input
            testID="project-name"
            autoFocus
            value={projectName()}
            onChange={({ value }) => {
              projectName.set(value);
              nameMissing.set(false);
            }}
            onSubmit={createProject}
          />
          <FieldError>{nameMissing() ? t("先写一个名称。", "Enter a name first.") : undefined}</FieldError>
        </Field>
      </Dialog>
      <Dialog
        testID="clear-dialog"
        role="alertdialog"
        open={clearing()}
        onOpenChange={(event) => clearing.set(event.open)}
        title={t("清空已完成的待办？", "Clear completed tasks?")}
        description={t("清空后不能恢复。", "You can't get them back.")}
        footer={
          <>
            <Button label={t("取消", "Cancel")} onPress={() => clearing.set(false)} />
            <Button
              testID="clear-confirm"
              variant="destructive"
              label={t("清空", "Clear")}
              onPress={() => {
                book.clearDone();
                clearing.set(false);
              }}
            />
          </>
        }
      />
    </View>
  );
}

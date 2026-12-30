// Showcase page 1: Daybook's home, the app at working intensity. It uses every xshell-ui component for a job it would have
// in a real product, so their looks are judged together. It sizes itself by its own box, so the home page can embed it.

import { cleanup, effect, keyboardFrame, keymap, locale, platform, Scroll, signal, View } from "nsh";
import { t } from "nsh/i18n";
import {
  AlertDialog,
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
  shortTime,
  Text,
  toast,
  TooltipTrigger,
} from "xshell-ui";

import { createDaybook, say, type Task, TODAY } from "../lib/daybook";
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

/** The day as a heading, with its weekday, in the order the language has. */
const longDate = (day: string) =>
  new Intl.DateTimeFormat(locale(), { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" }).format(
    new Date(day),
  );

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

  /**
   * The bar at the foot rises with the keyboard. It would cover a field of the page that takes the text, so it makes
   * way.
   */
  const footFocused = signal(false);
  const footed = () => floating() && (keyboardFrame().height === 0 || footFocused());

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

  const focus = createFocus((kind) => toast.success(kind === "focus" ? t("focusDone") : t("breakOver")));
  const toggleSidebar = () => (wide() ? sidebarOpen.set(!sidebarOpen()) : navigating.set(!navigating()));
  cleanup(keymap.bind(NEW_TASK, () => focusDraft()));
  cleanup(keymap.bind(TOGGLE_SIDEBAR, toggleSidebar));
  effect(() => {
    if (shortcut() !== "") cleanup(keymap.bind(shortcut(), focus.toggle));
  });

  const task = () => book.find(book.selected());
  const subject = () => {
    const current = task();
    return current ? say(current.title) : t("pickAndFocus");
  };
  const title = () => {
    const scope = book.scope();
    if (scope === "today") return longDate(TODAY);
    if (scope === "upcoming") return t("upcoming");
    if (scope === "all") return t("all");
    return say(book.projects().find((project) => project.id === scope.project)?.name ?? { typed: "" });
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
                            {t("pickForDetails")}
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
                {t("builtWith")}
              </Text>
              <Link testID="library-link" label="ui.xshell" href={LIBRARY} external />
            </View>
          </View>
        </Scroll>
        <ScrollEdge scroll={edges} testID="home-top" class="absolute inset-x-0 top-0">
          <BarRow
            framed={props.frame !== undefined}
            class={"flex-row items-center gap-2 " + (narrow() ? "px-3" : "px-6")}
          >
            <If when={!docked()}>
              <SidebarToggle open={false} testID="home-navigation" onPress={toggleSidebar} />
            </If>
            <Text testID="home-title" role="headline" headingLevel={1} class="min-w-0 flex-1" numberOfLines={1}>
              {title()}
            </Text>
            <Popover
              align="end"
              minWidth={280}
              title={t("comingUp")}
              description={t("reviewStartsAt", { time: shortTime("14:30") })}
              trigger={
                <IconButton
                  testID="home-notices"
                  variant="ghost"
                  icon={<Icon name="info" />}
                  accessibilityLabel={t("reminders")}
                />
              }
            >
              <Button
                testID="notice-later"
                variant="secondary"
                label={t("remindBefore")}
                onPress={() => toast.info(t("reminderSetFor", { time: shortTime("14:20") }))}
              />
            </Popover>
            <If when={!floating()}>
              <TooltipTrigger label={t("newTask")} shortcut={platform.desktop ? NEW_TASK : undefined}>
                <Button
                  testID="home-new"
                  variant="primary"
                  label={t("newTask")}
                  icon={<Icon name="plus" size={14} />}
                  onPress={() => focusDraft()}
                />
              </TooltipTrigger>
            </If>
          </BarRow>
        </ScrollEdge>
        <ScrollEdge
          scroll={edges}
          edge="bottom"
          testID="home-bottom"
          class="absolute inset-x-0 bottom-0 justify-end"
          style={{ minHeight: footed() ? 120 : 40, marginBottom: "env(keyboard-inset-height)" }}
        >
          <If when={footed()}>
            <View
              testID="home-foot"
              onFocusIn={() => footFocused.set(true)}
              onFocusOut={() => footFocused.set(false)}
              class="flex-row items-center gap-2 px-3 pt-2"
              style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
            >
              <Input
                testID="home-search"
                glass
                clearable
                class="min-w-0 flex-1"
                accessibilityLabel={t("searchTasks")}
                placeholder={t("search")}
                returnKeyType="search"
                leading={<Icon name="search" size={16} tone="muted" />}
                value={book.query()}
                onChange={({ value }) => book.query.set(value)}
              />
              <IconButton
                testID="home-new"
                glass
                variant="primary"
                accessibilityLabel={t("newTask")}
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
        accessibilityLabel={t("sidebar")}
      >
        <Navigation />
      </Sheet>
      <Sheet
        open={!twoColumns() && detailOpen() && task() !== undefined}
        onOpenChange={(event) => detailOpen.set(event.open)}
        side={narrow() ? "bottom" : "right"}
        title={t("taskDetails")}
      >
        <If when={task()}>{(current) => <TaskDetail book={book} task={current()} onRemove={remove} />}</If>
      </Sheet>
      <Sheet
        testID="sync-sheet"
        open={syncOpen()}
        onOpenChange={(event) => syncOpen.set(event.open)}
        side={narrow() ? "bottom" : "right"}
        title={t("sync")}
        description={t("syncDetail")}
        footer={
          <Button testID="sync-again" variant="secondary" busy={syncing()} label={t("syncAgain")} onPress={startSync} />
        }
      >
        <View class="gap-4">
          <Progress
            label={syncing() ? t("syncing") : t("everythingIsSynced")}
            indeterminate={syncing()}
            value={100}
            tone={syncing() ? "accent" : "success"}
          />
          <Card>
            <ListGroup accessibilityLabel={t("devices")}>
              <ListRow
                leading={<Icon name="monitor" size={16} tone="muted" />}
                title={t("thisComputer")}
                subtitle={t("inUse")}
              />
              <ListRow
                leading={<Icon name="smartphone" size={16} tone="muted" />}
                title={t("phone")}
                subtitle={t("syncedTodayAt", { time: shortTime("08:12") })}
              />
            </ListGroup>
          </Card>
        </View>
      </Sheet>
      <Dialog
        testID="project-dialog"
        open={naming()}
        onOpenChange={(event) => naming.set(event.open)}
        title={t("newProject")}
        description={t("projectDetail")}
        footer={
          <>
            <Button label={t("cancel")} onPress={() => naming.set(false)} />
            <Button testID="project-create" variant="primary" label={t("create")} onPress={createProject} />
          </>
        }
      >
        <Field required>
          <FieldLabel>{t("name")}</FieldLabel>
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
          <FieldError>{nameMissing() ? t("nameMissing") : undefined}</FieldError>
        </Field>
      </Dialog>
      <AlertDialog
        testID="clear"
        open={clearing()}
        onOpenChange={(event) => clearing.set(event.open)}
        title={t("clearQuestion")}
        description={t("clearDetail")}
        confirmLabel={t("clear")}
        destructive
        onConfirm={book.clearDone}
      />
    </View>
  );
}

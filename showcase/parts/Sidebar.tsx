// Daybook's sidebar: search, three spans of days, the projects and the sync state. Every row does something.

import { keymap, platform, Scroll, View } from "nsh";
import {
  Icon,
  IconButton,
  type IconName,
  ListGroup,
  ListRow,
  Separator,
  Spinner,
  Text,
  TextField,
  TooltipTrigger,
} from "xshell-ui";

import type { Daybook, Scope } from "../lib/daybook";
import { say, t } from "../lib/locale";
import { BarRow, type WindowFrame } from "./Frame";

export const TOGGLE_SIDEBAR = "mod+b";

/** Hides the sidebar from its own title bar row, and shows it from the content's. */
export function SidebarToggle(props: { open: boolean; testID: string; onPress: () => void }) {
  const label = () => (props.open ? t("收起侧栏", "Hide the sidebar") : t("打开侧栏", "Show the sidebar"));
  return (
    <TooltipTrigger label={label()} shortcut={platform.desktop ? keymap.label(TOGGLE_SIDEBAR) : undefined}>
      <IconButton
        testID={props.testID}
        variant="ghost"
        icon={<Icon name={props.open ? "chevron-left" : "chevron-right"} />}
        accessibilityLabel={label()}
        onPress={props.onPress}
      />
    </TooltipTrigger>
  );
}

export function Sidebar(props: {
  /** Set when the page is the window: the way to the website and the settings show too. */
  frame?: WindowFrame;
  /** Whether the search is here; a phone has it at the foot of the page. */
  search: boolean;
  /** Set when the sidebar is docked, so its first row is the window's title bar. */
  onHide?: () => void;
  book: Daybook;
  syncing: boolean;
  onChoose: () => void;
  onNewProject: () => void;
  onSync: () => void;
}) {
  const chosen = (scope: Scope) => {
    const now = props.book.scope();
    if (typeof now === "object") return typeof scope === "object" && now.project === scope.project;
    return now === scope;
  };
  const Row = (row: { scope: Scope; id: string; title: string; icon: IconName }) => (
    <ListRow
      testID={`scope-${row.id}`}
      leading={<Icon name={row.icon} size={16} tone="muted" />}
      title={row.title}
      selected={chosen(row.scope)}
      trailing={
        <Text role="detail" tone="muted" tabular>
          {props.book.open(row.scope)}
        </Text>
      }
      onPress={() => {
        props.book.scope.set(row.scope);
        props.onChoose();
      }}
    />
  );
  return (
    <View testID="sidebar" class="min-h-0 flex-1 gap-2">
      <BarRow framed={props.frame !== undefined && props.onHide !== undefined} class="flex-row items-center">
        <View class="flex-1 flex-row items-center gap-2 pr-2 pl-4">
          <Icon name="calendar" size={18} tone="accent" />
          <Text role="title" class="flex-1" numberOfLines={1}>
            Daybook
          </Text>
          <If when={props.onHide}>{(hide) => <SidebarToggle open testID="sidebar-hide" onPress={() => hide()()} />}</If>
        </View>
      </BarRow>
      <If when={props.search}>
        <View class="px-3">
          <TextField
            testID="search"
            clearable
            accessibilityLabel={t("搜索待办", "Search tasks")}
            placeholder={t("搜索", "Search")}
            leading={<Icon name="search" size={14} tone="muted" />}
            value={props.book.query()}
            onChange={({ value }) => props.book.query.set(value)}
          />
        </View>
      </If>
      <Scroll class="min-h-0 flex-1">
        <ListGroup accessibilityLabel={t("日期", "Dates")}>
          <Row scope="today" id="today" title={t("今天", "Today")} icon="clock" />
          <Row scope="upcoming" id="upcoming" title={t("接下来", "Upcoming")} icon="calendar" />
          <Row scope="all" id="all" title={t("全部", "All")} icon="check" />
        </ListGroup>
        <View class="flex-row items-center justify-between pt-2 pr-3 pl-4">
          <Text role="caption" tone="muted">
            {t("项目", "Projects")}
          </Text>
          <TooltipTrigger label={t("新建项目", "New project")}>
            <IconButton
              testID="project-new"
              variant="ghost"
              icon={<Icon name="plus" size={14} />}
              accessibilityLabel={t("新建项目", "New project")}
              onPress={props.onNewProject}
            />
          </TooltipTrigger>
        </View>
        <ListGroup accessibilityLabel={t("项目", "Projects")}>
          <Each of={props.book.projects()} key={(project) => project.id}>
            {(project) => (
              <Row
                scope={{ project: project().id }}
                id={project().id}
                title={say(project().name)}
                icon={project().icon}
              />
            )}
          </Each>
        </ListGroup>
      </Scroll>
      <Separator />
      <ListGroup>
        <ListRow
          testID="sync"
          leading={
            <If when={props.syncing} else={<Icon name="check" size={16} tone="success" />}>
              <Spinner size={16} accessibilityLabel={t("正在同步", "Syncing")} />
            </If>
          }
          title={props.syncing ? t("正在同步", "Syncing") : t("已同步", "Synced")}
          subtitle={t("两台设备", "Two devices")}
          onPress={props.onSync}
        />
        <If when={props.frame}>
          {(frame) => (
            <View class="flex-row items-center gap-1">
              <ListRow
                testID="open-website"
                class="min-w-0 flex-1"
                leading={<Icon name="external-link" size={16} tone="muted" />}
                title={t("Daybook 官网", "Daybook website")}
                onPress={() => frame().onLeave()}
              />
              {frame().settings("sidebar")}
            </View>
          )}
        </If>
      </ListGroup>
    </View>
  );
}

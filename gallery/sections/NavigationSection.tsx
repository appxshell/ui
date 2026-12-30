// Navigation: SegmentedControl, ListGroup and ListRow.

import { signal, View } from "nsh";
import { t, type TranslationKey } from "nsh/i18n";
import {
  Badge,
  Card,
  Checkbox,
  Icon,
  type IconName,
  ListGroup,
  ListRow,
  Panel,
  SegmentedControl,
  Separator,
  Switch,
} from "xshell-ui";

import { Scene } from "./Scene";
import { COLUMN, Columns, Part, Section } from "./Section";

const FOLDERS: readonly { name: TranslationKey; icon: IconName; unread?: number }[] = [
  { name: "inbox", icon: "prompt", unread: 3 },
  { name: "sent", icon: "sparkles" },
  { name: "archive", icon: "shield" },
];

const TASKS = [
  { title: "draftTheNotes", due: "today" },
  { title: "bookTheRoom", due: "tomorrow" },
] as const;

function Segments() {
  const mode = signal("auto");
  const device = signal("desktop");
  const look = signal("light");
  return (
    <View class="flex-row flex-wrap items-center gap-4">
      <SegmentedControl
        accessibilityLabel={t("mode")}
        items={[
          { value: "auto", label: t("auto") },
          { value: "fast", label: t("fast") },
          { value: "safe", label: t("safe") },
        ]}
        value={mode()}
        onChange={({ value }) => mode.set(value)}
      />
      <SegmentedControl
        accessibilityLabel={t("device")}
        items={[
          {
            value: "desktop",
            label: t("desktop"),
            symbol: "desktopcomputer",
            icon: () => <Icon name="monitor" size={14} />,
          },
          { value: "mobile", label: t("mobile"), symbol: "iphone", icon: () => <Icon name="smartphone" size={14} /> },
        ]}
        value={device()}
        onChange={({ value }) => device.set(value)}
      />
      <SegmentedControl
        accessibilityLabel={t("appearance")}
        items={[
          {
            value: "light",
            accessibilityLabel: t("light"),
            symbol: "sun.max",
            icon: () => <Icon name="sun" size={14} />,
          },
          { value: "dark", accessibilityLabel: t("dark"), symbol: "moon", icon: () => <Icon name="moon" size={14} /> },
        ]}
        value={look()}
        onChange={({ value }) => look.set(value)}
      />
    </View>
  );
}

function Folders() {
  const folder = signal<string>("inbox");
  return (
    <Scene ground="meadow" class="items-center">
      <Panel class="w-full max-w-72">
        <ListGroup accessibilityLabel={t("folders")}>
          <Each of={FOLDERS} key={(item) => item.name}>
            {(item) => (
              <ListRow
                title={t(item().name)}
                leading={<Icon name={item().icon} size={14} tone={folder() === item().name ? "accent" : "muted"} />}
                trailing={
                  <If when={item().unread}>
                    <Badge tone="accent" label={String(item().unread)} />
                  </If>
                }
                selected={folder() === item().name}
                onPress={() => folder.set(item().name)}
              />
            )}
          </Each>
          <ListRow
            title={t("shared")}
            leading={<Icon name="shield" size={14} tone="muted" />}
            disabled
            onPress={() => {}}
          />
        </ListGroup>
      </Panel>
    </Scene>
  );
}

function Tasks() {
  const current = signal<string>("draftTheNotes");
  const done = signal<string[]>(["bookTheRoom"]);
  const sync = signal(true);
  return (
    <Card>
      <ListGroup accessibilityLabel={t("tasks")}>
        <Each of={TASKS} key={(item) => item.title}>
          {(item) => (
            <ListRow
              title={t(item().title)}
              subtitle={t(item().due)}
              leading={
                <Checkbox
                  accessibilityLabel={t(item().title)}
                  checked={done().includes(item().title)}
                  onChange={({ checked }) =>
                    done.update((all) =>
                      checked ? [...all, item().title] : all.filter((title) => title !== item().title),
                    )
                  }
                />
              }
              trailing={<Icon name="chevron-right" size={14} tone="muted" />}
              selected={current() === item().title}
              onPress={() => current.set(item().title)}
            />
          )}
        </Each>
      </ListGroup>
      <Separator />
      <ListGroup accessibilityLabel={t("settings")}>
        <ListRow
          title={t("syncTasks")}
          subtitle={t("onEveryDevice")}
          trailing={
            <Switch
              accessibilityLabel={t("syncTasks")}
              checked={sync()}
              onChange={({ checked }) => sync.set(checked)}
            />
          }
        />
      </ListGroup>
    </Card>
  );
}

export function NavigationSection() {
  return (
    <Section title={t("sectionNavigation")}>
      <Part title="SegmentedControl" detail={t("segmentedDetail")}>
        <Segments />
      </Part>
      <Columns>
        <Part class={COLUMN} title={t("rowInPanel")} detail={t("rowInPanelDetail")}>
          <Folders />
        </Part>
        <Part class={COLUMN} title={t("rowInCard")} detail={t("rowInCardDetail")}>
          <Tasks />
        </Part>
      </Columns>
    </Section>
  );
}

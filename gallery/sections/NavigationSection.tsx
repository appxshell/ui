// Navigation: SegmentedControl, ListGroup and ListRow.

import { signal, View } from "nsh";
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

const FOLDERS: readonly { name: string; icon: IconName; unread?: number }[] = [
  { name: "Inbox", icon: "prompt", unread: 3 },
  { name: "Sent", icon: "sparkles" },
  { name: "Archive", icon: "shield" },
];

const TASKS = [
  { title: "Draft the notes", due: "Today" },
  { title: "Book the room", due: "Tomorrow" },
] as const;

function Segments() {
  const mode = signal("auto");
  const device = signal("desktop");
  const look = signal("light");
  return (
    <View class="flex-row flex-wrap items-center gap-4">
      <SegmentedControl
        accessibilityLabel="Mode"
        items={[
          { value: "auto", label: "Auto" },
          { value: "fast", label: "Fast" },
          { value: "safe", label: "Safe" },
        ]}
        value={mode()}
        onChange={({ value }) => mode.set(value)}
      />
      <SegmentedControl
        accessibilityLabel="Device"
        items={[
          {
            value: "desktop",
            label: "Desktop",
            symbol: "desktopcomputer",
            icon: () => <Icon name="monitor" size={14} />,
          },
          { value: "mobile", label: "Mobile", symbol: "iphone", icon: () => <Icon name="smartphone" size={14} /> },
        ]}
        value={device()}
        onChange={({ value }) => device.set(value)}
      />
      <SegmentedControl
        accessibilityLabel="Appearance"
        items={[
          {
            value: "light",
            accessibilityLabel: "Light",
            symbol: "sun.max",
            icon: () => <Icon name="sun" size={14} />,
          },
          { value: "dark", accessibilityLabel: "Dark", symbol: "moon", icon: () => <Icon name="moon" size={14} /> },
        ]}
        value={look()}
        onChange={({ value }) => look.set(value)}
      />
    </View>
  );
}

function Folders() {
  const folder = signal("Inbox");
  return (
    <Scene ground="meadow" class="items-center">
      <Panel class="w-full max-w-72">
        <ListGroup accessibilityLabel="Folders">
          <Each of={FOLDERS} key={(item) => item.name}>
            {(item) => (
              <ListRow
                title={item().name}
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
          <ListRow title="Shared" leading={<Icon name="shield" size={14} tone="muted" />} disabled onPress={() => {}} />
        </ListGroup>
      </Panel>
    </Scene>
  );
}

function Tasks() {
  const current = signal("Draft the notes");
  const done = signal<string[]>(["Book the room"]);
  const sync = signal(true);
  return (
    <Card>
      <ListGroup accessibilityLabel="Tasks">
        <Each of={TASKS} key={(item) => item.title}>
          {(item) => (
            <ListRow
              title={item().title}
              subtitle={item().due}
              leading={
                <Checkbox
                  accessibilityLabel={item().title}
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
      <ListGroup accessibilityLabel="Settings">
        <ListRow
          title="Sync tasks"
          subtitle="On every device"
          trailing={
            <Switch accessibilityLabel="Sync tasks" checked={sync()} onChange={({ checked }) => sync.set(checked)} />
          }
        />
      </ListGroup>
    </Card>
  );
}

export function NavigationSection() {
  return (
    <Section title="Navigation: SegmentedControl · ListGroup · ListRow">
      <Part title="SegmentedControl" detail="Picks one of a few options, in every theme on a plate.">
        <Segments />
      </Part>
      <Columns>
        <Part class={COLUMN} title="ListRow in a Panel" detail="As in a sidebar. The theme marks the current row.">
          <Folders />
        </Part>
        <Part
          class={COLUMN}
          title="ListRow in a Card"
          detail="A row can hold a checkbox or a switch of its own. One without a press is plain text."
        >
          <Tasks />
        </Part>
      </Columns>
    </Section>
  );
}

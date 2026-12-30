// Glass: the components that take `glass`, without it, with it and clear, on a picture or on gray.

import { signal, View } from "nsh";
import {
  Badge,
  Button,
  Card,
  Checkbox,
  DateTimeInput,
  Field,
  FieldLabel,
  type Glass,
  Icon,
  IconButton,
  Input,
  Menu,
  MenuItem,
  Popover,
  Progress,
  RadioGroup,
  SegmentedControl,
  Select,
  ShortcutInput,
  Slider,
  Switch,
  Text,
  Toggle,
  ToggleGroup,
} from "xshell-ui";

import { type Ground, Scene } from "./Scene";
import { Row, Section } from "./Section";

type Group = "buttons" | "choices" | "fields" | "status";
type Look = "none" | "glass" | "clear";

const GLASS: Record<Look, Glass> = { none: false, glass: true, clear: "clear" };
const PERIODS = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
];
const REGIONS = [
  { value: "tokyo", label: "Tokyo" },
  { value: "paris", label: "Paris" },
];

function Buttons(props: { glass: Glass }) {
  return (
    <Row testID="glass-buttons">
      <Button testID="glass-primary" glass={props.glass} variant="primary" label="Save" />
      <Button glass={props.glass} label="Share" />
      <Button glass={props.glass} variant="ghost" label="Skip" />
      <Button glass={props.glass} variant="destructive" label="Delete" />
      <Button glass={props.glass} disabled label="Disabled" />
      <IconButton glass={props.glass} accessibilityLabel="Add" icon={<Icon name="plus" />} />
      <IconButton glass={props.glass} variant="primary" accessibilityLabel="Search" icon={<Icon name="search" />} />
      <Menu glass={props.glass} trigger={<Button glass={props.glass} label="Menu" />}>
        <MenuItem label="Rename" shortcut="mod+r" />
        <MenuItem label="Delete" destructive />
      </Menu>
      <Popover glass={props.glass} title="Share" trigger={<Button glass={props.glass} label="Popover" />}>
        <Text role="body">Anyone with the link</Text>
      </Popover>
    </Row>
  );
}

function Choices(props: { glass: Glass }) {
  const period = signal("day");
  const panels = signal<string[]>(["prompt"]);
  const pinned = signal(true);
  const muted = signal(false);
  const synced = signal(true);
  const online = signal(true);
  const volume = signal(40);
  const region = signal("tokyo");
  return (
    <View testID="glass-choices" class="gap-3">
      <Row>
        <SegmentedControl
          glass={props.glass}
          accessibilityLabel="Period"
          items={PERIODS}
          value={period()}
          onChange={({ value }) => period.set(value)}
        />
        <ToggleGroup
          glass={props.glass}
          multiple
          accessibilityLabel="Panels"
          value={panels()}
          onChange={({ value }) => panels.set(value)}
          items={[
            { value: "prompt", accessibilityLabel: "Terminal", icon: () => <Icon name="prompt" size={14} /> },
            { value: "clock", accessibilityLabel: "History", icon: () => <Icon name="clock" size={14} /> },
          ]}
        />
        <Toggle glass={props.glass} label="Pinned" pressed={pinned()} onChange={({ pressed }) => pinned.set(pressed)} />
        <Toggle glass={props.glass} label="Muted" pressed={muted()} onChange={({ pressed }) => muted.set(pressed)} />
      </Row>
      <Row>
        <Field orientation="horizontal">
          <Checkbox glass={props.glass} checked={synced()} onChange={({ checked }) => synced.set(checked)} />
          <FieldLabel>Sync</FieldLabel>
        </Field>
        <RadioGroup
          glass={props.glass}
          orientation="horizontal"
          accessibilityLabel="Relay"
          items={REGIONS}
          value={region()}
          onChange={({ value }) => region.set(value)}
        />
        {/* The system's own switch does not take `glass`. */}
        <Switch
          glass={props.glass}
          native={props.glass ? false : undefined}
          accessibilityLabel="Online"
          checked={online()}
          onChange={({ checked }) => online.set(checked)}
        />
        <View class="w-32">
          <Slider
            glass={props.glass}
            accessibilityLabel="Volume"
            value={volume()}
            onChange={({ value }) => volume.set(value)}
          />
        </View>
      </Row>
    </View>
  );
}

function Fields(props: { glass: Glass }) {
  return (
    <Row testID="glass-fields">
      <View class="w-40">
        <Input
          glass={props.glass}
          accessibilityLabel="Search"
          placeholder="Search"
          leading={<Icon name="search" size={14} />}
        />
      </View>
      <View class="w-32">
        <Input glass={props.glass} invalid accessibilityLabel="Port" defaultValue="80a" />
      </View>
      <View class="w-32">
        <Select glass={props.glass} accessibilityLabel="Region" defaultValue="tokyo" items={REGIONS} />
      </View>
      <View class="w-40">
        <DateTimeInput glass={props.glass} mode="date" accessibilityLabel="Date" />
      </View>
      <View class="w-40">
        <ShortcutInput glass={props.glass} accessibilityLabel="Shortcut" placeholder="Press shortcut…" />
      </View>
    </Row>
  );
}

function Status(props: { glass: Glass }) {
  return (
    <Row testID="glass-status">
      <Badge glass={props.glass} label="Draft" />
      <Badge glass={props.glass} tone="success" label="Online" />
      <Badge glass={props.glass} tone="destructive" label="Failed" />
      <View class="w-32">
        <Progress glass={props.glass} accessibilityLabel="Upload" value={60} />
      </View>
      <Card glass={props.glass} class="p-(--space-container)">
        <Text role="label">Card</Text>
      </Card>
    </Row>
  );
}

/** One group on one ground at a time: Android slows down with every more blur in a window. */
export function GlassSection() {
  const group = signal<Group>("buttons");
  const look = signal<Look>("glass");
  const ground = signal<Ground>("dusk");
  const glass = () => GLASS[look()];
  return (
    <Section title="Glass: the same controls without it and with it">
      <View class="flex-row flex-wrap gap-3">
        <SegmentedControl<Group>
          testID="glass-group"
          accessibilityLabel="Components"
          items={[
            { value: "buttons", label: "Buttons" },
            { value: "choices", label: "Choices" },
            { value: "fields", label: "Fields" },
            { value: "status", label: "Status" },
          ]}
          value={group()}
          onChange={({ value }) => group.set(value)}
        />
        <SegmentedControl<Look>
          testID="glass-look"
          accessibilityLabel="Look"
          items={[
            { value: "none", label: "No glass" },
            { value: "glass", label: "Glass" },
            { value: "clear", label: "Clear" },
          ]}
          value={look()}
          onChange={({ value }) => look.set(value)}
        />
        <SegmentedControl<Ground>
          testID="glass-ground"
          accessibilityLabel="Ground"
          items={[
            { value: "dusk", label: "Dark" },
            { value: "sunset", label: "Warm" },
            { value: "meadow", label: "Light" },
            { value: "gray", label: "Gray" },
          ]}
          value={ground()}
          onChange={({ value }) => ground.set(value)}
        />
      </View>
      <Scene ground={ground()} class="min-h-32 justify-center">
        <If when={group() === "buttons"}>
          <Buttons glass={glass()} />
        </If>
        <If when={group() === "choices"}>
          <Choices glass={glass()} />
        </If>
        <If when={group() === "fields"}>
          <Fields glass={glass()} />
        </If>
        <If when={group() === "status"}>
          <Status glass={glass()} />
        </If>
      </Scene>
    </Section>
  );
}

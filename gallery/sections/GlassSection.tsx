// Glass: the components that take `glass`, without it, with it and clear, on a picture or on gray.

import { signal, View } from "nsh";
import { t } from "nsh/i18n";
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
const periods = () => [
  { value: "day", label: t("day") },
  { value: "week", label: t("week") },
];
const regions = () => [
  { value: "tokyo", label: t("tokyo") },
  { value: "paris", label: t("paris") },
];

function Buttons(props: { glass: Glass }) {
  return (
    <Row testID="glass-buttons">
      <Button testID="glass-primary" glass={props.glass} variant="primary" label={t("save")} />
      <Button glass={props.glass} label={t("share")} />
      <Button glass={props.glass} variant="ghost" label={t("skip")} />
      <Button glass={props.glass} variant="destructive" label={t("delete")} />
      <Button glass={props.glass} disabled label={t("disabled")} />
      <IconButton glass={props.glass} accessibilityLabel={t("add")} icon={<Icon name="plus" />} />
      <IconButton
        glass={props.glass}
        variant="primary"
        accessibilityLabel={t("search")}
        icon={<Icon name="search" />}
      />
      <Menu glass={props.glass} trigger={<Button glass={props.glass} label="Menu" />}>
        <MenuItem label={t("rename")} shortcut="mod+r" />
        <MenuItem label={t("delete")} destructive />
      </Menu>
      <Popover glass={props.glass} title={t("share")} trigger={<Button glass={props.glass} label="Popover" />}>
        <Text role="body">{t("anyoneWithTheLink")}</Text>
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
          accessibilityLabel={t("period")}
          items={periods()}
          value={period()}
          onChange={({ value }) => period.set(value)}
        />
        <ToggleGroup
          glass={props.glass}
          multiple
          accessibilityLabel={t("panels")}
          value={panels()}
          onChange={({ value }) => panels.set(value)}
          items={[
            { value: "prompt", accessibilityLabel: t("terminal"), icon: () => <Icon name="prompt" size={14} /> },
            { value: "clock", accessibilityLabel: t("history"), icon: () => <Icon name="clock" size={14} /> },
          ]}
        />
        <Toggle
          glass={props.glass}
          label={t("pinned")}
          pressed={pinned()}
          onChange={({ pressed }) => pinned.set(pressed)}
        />
        <Toggle
          glass={props.glass}
          label={t("mutedSound")}
          pressed={muted()}
          onChange={({ pressed }) => muted.set(pressed)}
        />
      </Row>
      <Row>
        <Field orientation="horizontal">
          <Checkbox glass={props.glass} checked={synced()} onChange={({ checked }) => synced.set(checked)} />
          <FieldLabel>{t("sync")}</FieldLabel>
        </Field>
        <RadioGroup
          glass={props.glass}
          orientation="horizontal"
          accessibilityLabel={t("relay")}
          items={regions()}
          value={region()}
          onChange={({ value }) => region.set(value)}
        />
        {/* The system's own switch does not take `glass`. */}
        <Switch
          glass={props.glass}
          native={props.glass ? false : undefined}
          accessibilityLabel={t("online")}
          checked={online()}
          onChange={({ checked }) => online.set(checked)}
        />
        <View class="w-32">
          <Slider
            glass={props.glass}
            accessibilityLabel={t("volume")}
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
          accessibilityLabel={t("search")}
          placeholder={t("search")}
          leading={<Icon name="search" size={14} />}
        />
      </View>
      <View class="w-32">
        <Input glass={props.glass} invalid accessibilityLabel={t("port")} defaultValue="80a" />
      </View>
      <View class="w-32">
        <Select glass={props.glass} accessibilityLabel={t("region")} defaultValue="tokyo" items={regions()} />
      </View>
      <View class="w-40">
        <DateTimeInput glass={props.glass} mode="date" accessibilityLabel={t("date")} />
      </View>
      <View class="w-40">
        <ShortcutInput glass={props.glass} accessibilityLabel={t("shortcut")} placeholder={t("pressShortcut")} />
      </View>
    </Row>
  );
}

function Status(props: { glass: Glass }) {
  return (
    <Row testID="glass-status">
      <Badge glass={props.glass} label={t("draft")} />
      <Badge glass={props.glass} tone="success" label={t("online")} />
      <Badge glass={props.glass} tone="destructive" label={t("failed")} />
      <View class="w-32">
        <Progress glass={props.glass} accessibilityLabel={t("upload")} value={60} />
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
    <Section title={t("sectionGlass")}>
      <View class="flex-row flex-wrap gap-3">
        <SegmentedControl<Group>
          testID="glass-group"
          accessibilityLabel={t("components")}
          items={[
            { value: "buttons", label: t("buttons") },
            { value: "choices", label: t("choices") },
            { value: "fields", label: t("fields") },
            { value: "status", label: t("status") },
          ]}
          value={group()}
          onChange={({ value }) => group.set(value)}
        />
        <SegmentedControl<Look>
          testID="glass-look"
          accessibilityLabel={t("look")}
          items={[
            { value: "none", label: t("noGlass") },
            { value: "glass", label: t("glass") },
            { value: "clear", label: t("clearGlass") },
          ]}
          value={look()}
          onChange={({ value }) => look.set(value)}
        />
        <SegmentedControl<Ground>
          testID="glass-ground"
          accessibilityLabel={t("ground")}
          items={[
            { value: "dusk", label: t("dark") },
            { value: "sunset", label: t("warm") },
            { value: "meadow", label: t("light") },
            { value: "gray", label: t("gray") },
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

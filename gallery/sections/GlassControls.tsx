// The other components that take `glass`, over a picture: fields, choices, marks, tracks and overlays.

import { signal, View } from "nsh";
import {
  Badge,
  Button,
  Checkbox,
  DateTimeField,
  Icon,
  IconButton,
  Menu,
  MenuItem,
  Popover,
  Progress,
  RadioGroup,
  SegmentedControl,
  Select,
  Slider,
  Switch,
  Tabs,
  TabsList,
  TabsTab,
  Text,
  TextField,
  Toggle,
  ToggleGroup,
} from "xshell-ui";

const PERIODS = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
];
const REGIONS = [
  { value: "tokyo", label: "Tokyo" },
  { value: "paris", label: "Paris" },
];

function Fields() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <View class="w-56 flex-row items-center gap-2">
        <TextField
          glass
          class="min-w-0 flex-1"
          accessibilityLabel="Search"
          placeholder="Search"
          leading={<Icon name="search" size={14} />}
        />
        <IconButton glass accessibilityLabel="New" icon={<Icon name="plus" />} />
      </View>
      <View class="w-36">
        <TextField glass invalid accessibilityLabel="Port" defaultValue="80a" />
      </View>
      <View class="w-32">
        <Select glass accessibilityLabel="Region" defaultValue="tokyo" items={REGIONS} />
      </View>
      <View class="w-40">
        <DateTimeField glass mode="date" accessibilityLabel="Date" />
      </View>
    </View>
  );
}

function Choices() {
  const period = signal("day");
  const tab = signal("day");
  const panels = signal<string[]>(["prompt"]);
  const pinned = signal(true);
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <SegmentedControl
        glass
        accessibilityLabel="Period"
        items={PERIODS}
        value={period()}
        onChange={({ value }) => period.set(value)}
      />
      <Tabs value={tab()} onChange={({ value }) => tab.set(value)}>
        <TabsList glass accessibilityLabel="Views">
          <TabsTab value="day" label="Day" />
          <TabsTab value="week" label="Week" />
        </TabsList>
      </Tabs>
      <ToggleGroup
        glass
        multiple
        accessibilityLabel="Panels"
        value={panels()}
        onChange={({ value }) => panels.set(value)}
        items={[
          { value: "prompt", accessibilityLabel: "Terminal", icon: <Icon name="prompt" size={14} /> },
          { value: "clock", accessibilityLabel: "History", icon: <Icon name="clock" size={14} /> },
        ]}
      />
      <Toggle glass label="Pinned" pressed={pinned()} onChange={({ pressed }) => pinned.set(pressed)} />
      <Badge glass label="Draft" />
      <Badge glass tone="success" label="Online" />
    </View>
  );
}

function Marks() {
  const synced = signal(true);
  const online = signal(true);
  const volume = signal(40);
  const region = signal("tokyo");
  return (
    <View class="flex-row flex-wrap items-center gap-4">
      <Checkbox glass label="Sync" checked={synced()} onChange={({ checked }) => synced.set(checked)} />
      <RadioGroup
        glass
        orientation="horizontal"
        accessibilityLabel="Relay"
        items={REGIONS}
        value={region()}
        onChange={({ value }) => region.set(value)}
      />
      <Switch
        glass
        native={false}
        accessibilityLabel="Online"
        checked={online()}
        onChange={({ checked }) => online.set(checked)}
      />
      <View class="w-32">
        <Slider glass accessibilityLabel="Volume" value={volume()} onChange={({ value }) => volume.set(value)} />
      </View>
      <View class="w-32">
        <Progress glass accessibilityLabel="Upload" value={60} />
      </View>
    </View>
  );
}

function Overlays() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Menu glass trigger={<Button glass label="Menu" />}>
        <MenuItem label="Rename" shortcut="⌘R" />
        <MenuItem label="Delete" destructive />
      </Menu>
      <Popover glass title="Share" trigger={<Button glass label="Popover" />}>
        <Text role="body">Anyone with the link</Text>
      </Popover>
    </View>
  );
}

export function GlassFields() {
  return (
    <View testID="glass-fields" class="gap-3">
      <Fields />
      <Choices />
    </View>
  );
}

export function GlassMarks() {
  return (
    <View testID="glass-marks" class="gap-3">
      <Marks />
      <Overlays />
    </View>
  );
}

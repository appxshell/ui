// The controls as the active theme draws them: over a dark and over a light picture, then a toolbar's worth of them in a bar
// and on gray.

import { signal, View } from "nsh";
import {
  Badge,
  Button,
  DateTimeField,
  Icon,
  Menu,
  MenuItem,
  Panel,
  Popover,
  SegmentedControl,
  Select,
  Text,
  TextField,
  Toggle,
  ToggleGroup,
} from "xshell-ui";

import { Plate } from "./Plate";
import { Scene } from "./Scene";

const PICTURES = ["dusk", "meadow"] as const;
const PERIODS = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
];
const REGIONS = [
  { value: "tokyo", label: "Tokyo" },
  { value: "paris", label: "Paris" },
];

function Row(props: { id: string }) {
  const period = signal("week");
  const panels = signal<string[]>(["prompt"]);
  const pinned = signal(true);
  const muted = signal(false);
  const id = (name: string) => [props.id, name].join("-");
  return (
    <View class="relative gap-2">
      <View class="flex-row flex-wrap items-center gap-2">
        <SegmentedControl
          class="self-center"
          testID={id("segmented")}
          accessibilityLabel="Period"
          items={PERIODS}
          value={period()}
          onChange={({ value }) => period.set(value)}
        />
        <ToggleGroup
          multiple
          class="self-center"
          accessibilityLabel="Panels"
          value={panels()}
          onChange={({ value }) => panels.set(value)}
          items={[
            { value: "prompt", accessibilityLabel: "Terminal", icon: <Icon name="prompt" size={14} /> },
            { value: "clock", accessibilityLabel: "History", icon: <Icon name="clock" size={14} /> },
          ]}
        />
        <Toggle testID={id("pin")} label="Pinned" pressed={pinned()} onChange={({ pressed }) => pinned.set(pressed)} />
        <Toggle label="Muted" pressed={muted()} onChange={({ pressed }) => muted.set(pressed)} />
      </View>
      <View class="flex-row flex-wrap items-center gap-2">
        <View class="w-36">
          <TextField testID={id("name")} accessibilityLabel="Name" placeholder="Name" />
        </View>
        <View class="w-36">
          <TextField accessibilityLabel="Host" defaultValue="tokyo-01" />
        </View>
        <View class="w-32">
          <Select accessibilityLabel="Region" placeholder="Region" items={REGIONS} />
        </View>
        <Button label="Share" />
        <Badge class="self-center" label="Draft" />
        <Badge class="self-center" tone="success" label="Online" />
        <Badge class="self-center" tone="destructive" label="Failed" />
      </View>
    </View>
  );
}

/** A toolbar's worth of controls: what a selection moves in, what is pressed, and the buttons beside them. */
function ToolbarControls() {
  const view = signal<"day" | "week" | "month">("week");
  const styles = signal<string[]>(["prompt"]);
  return (
    <View class="flex-row flex-wrap items-center justify-center gap-3">
      <SegmentedControl
        class="self-center"
        accessibilityLabel="View"
        items={[
          { value: "day", label: "Day" },
          { value: "week", label: "Week" },
          { value: "month", label: "Month" },
        ]}
        value={view()}
        onChange={({ value }) => view.set(value)}
      />
      <ToggleGroup
        multiple
        class="self-center"
        accessibilityLabel="Panels"
        value={styles()}
        onChange={({ value }) => styles.set(value)}
        items={[
          { value: "prompt", accessibilityLabel: "Terminal", icon: <Icon name="prompt" size={14} /> },
          { value: "clock", accessibilityLabel: "History", icon: <Icon name="clock" size={14} /> },
        ]}
      />
      <Badge label="3 new" class="self-center" />
      <Button label="Share" />
      <Button label="Done" variant="primary" />
    </View>
  );
}

/** What opens a popup. */
function PopupRow() {
  const region = signal<string | null>("tokyo");
  const id = (name: string) => "popup-" + name;
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <View class="w-40">
        <Select
          testID={id("select")}
          accessibilityLabel="Region"
          searchable
          items={REGIONS}
          value={region()}
          onChange={({ value }) => region.set(value)}
        />
      </View>
      <View class="w-40">
        <DateTimeField testID={id("date")} mode="date" accessibilityLabel="Date" />
      </View>
      <Menu trigger={<Button testID={id("menu")} label="Menu" />}>
        <MenuItem label="Rename" shortcut="⌘R" />
        <MenuItem label="Duplicate" checked />
        <MenuItem label="Delete" destructive />
      </Menu>
      <Popover
        trigger={<Button testID={id("popover")} label="Popover" />}
        title="Share"
        description="Anyone with the link"
      >
        <Button label="Copy link" />
      </Popover>
    </View>
  );
}

export function ControlsOnPictures() {
  return (
    <View testID="controls-on-pictures" class="gap-3">
      <Text role="caption" tone="muted">
        POPUPS: OPEN EACH TO SEE ITS PANEL
      </Text>
      <Scene picture="dusk">
        <PopupRow />
      </Scene>
      <Each of={PICTURES} key={(picture) => picture}>
        {(picture) => (
          <Scene picture={picture()}>
            <Row id={picture()} />
          </Scene>
        )}
      </Each>
      <Text role="caption" tone="muted">
        IN A BAR OVER A PICTURE, AND ON GRAY
      </Text>
      <Scene picture="dusk" class="items-center gap-3">
        <Panel testID="picture-bar" class="px-3 py-2">
          <ToolbarControls />
        </Panel>
      </Scene>
      <Plate class="items-center p-4">
        <ToolbarControls />
      </Plate>
    </View>
  );
}

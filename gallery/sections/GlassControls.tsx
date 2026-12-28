// The controls that take a `cover`, as the active theme draws them: over a dark and over a light picture, then a
// toolbar's worth of them in a bar and on gray, and what `cover` and `blur` do to controls and panels on a picture.

import { signal, View } from "nsh";
import {
  Badge,
  Bar,
  Button,
  Card,
  DateTimeField,
  Icon,
  type MaterialPreset,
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

import { Scene } from "./Scene";

const FIELDS: readonly { key: string; cover?: number }[] = [{ key: "Theme" }, { key: "cover 0.8", cover: 0.8 }];
const COVERS = [undefined, 0, 0.3, 0.7, 1] as const;
const PANELS: readonly { key: string; material?: MaterialPreset; cover?: number; blur?: number }[] = [
  { key: "Theme" },
  { key: "frost", material: "frost" },
  { key: "frost, cover 0.3", material: "frost", cover: 0.3 },
  { key: "frost, cover 0.9", material: "frost", cover: 0.9 },
  { key: "glass-clear, blur 12, cover 0.6", material: "glass-clear", blur: 12, cover: 0.6 },
];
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

/** What is typed into or opened, as the theme draws it, and with more of the picture covered. */
function FieldRow(props: { field: (typeof FIELDS)[number] }) {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <View class="bg-card w-24 items-center rounded-(--radius-control) px-1.5 py-0.5">
        <Text role="caption" mono>
          {props.field.key}
        </Text>
      </View>
      <View class="w-36">
        <TextField accessibilityLabel="Name" placeholder="Name" cover={props.field.cover} />
      </View>
      <View class="w-36">
        <TextField accessibilityLabel="Host" defaultValue="tokyo-01" cover={props.field.cover} />
      </View>
      <View class="w-32">
        <Select accessibilityLabel="Region" defaultValue="tokyo" items={REGIONS} cover={props.field.cover} />
      </View>
      <View class="w-40">
        <DateTimeField accessibilityLabel="Day" mode="date" cover={props.field.cover} />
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

/** The same controls with more and more of the picture covered. */
function CoverRow(props: { cover: number | undefined }) {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <View class="bg-card w-24 items-center rounded-(--radius-control) px-1.5 py-0.5">
        <Text role="caption" mono>
          {props.cover === undefined ? "no cover" : "cover " + props.cover}
        </Text>
      </View>
      <Button label="Share" cover={props.cover} />
      <Button label="Save" variant="primary" cover={props.cover} />
      <SegmentedControl
        class="self-center"
        accessibilityLabel="Period"
        items={PERIODS}
        value="week"
        cover={props.cover}
      />
      <View class="w-32">
        <TextField accessibilityLabel="Host" defaultValue="tokyo-01" cover={props.cover} />
      </View>
      <Badge class="self-center" label="Draft" cover={props.cover} />
      <Badge class="self-center" tone="success" label="Online" cover={props.cover} />
    </View>
  );
}

/** What opens a popup: the popup follows the material settings around its trigger. */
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

export function GlassControls() {
  return (
    <View testID="glass-controls" class="gap-3">
      <Text role="caption" tone="muted">
        FIELDS ON A PICTURE
      </Text>
      <View testID="field-rows" class="gap-3">
        <Each of={PICTURES} key={(picture) => picture}>
          {(picture) => (
            <Scene picture={picture()}>
              <View class="gap-3">
                <Each of={FIELDS} key={(field) => field.key}>
                  {(field) => <FieldRow field={field()} />}
                </Each>
              </View>
            </Scene>
          )}
        </Each>
      </View>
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
        COVER: HOW MUCH OF THE PICTURE IS COVERED
      </Text>
      <Scene picture="dusk">
        <View testID="cover-rows" class="gap-3">
          <Each of={COVERS} key={(cover) => String(cover)}>
            {(cover) => <CoverRow cover={cover()} />}
          </Each>
        </View>
      </Scene>
      <Text role="caption" tone="muted">
        PANEL: A PANE OF MATERIAL ON A PICTURE
      </Text>
      <Scene picture="meadow">
        <View testID="panels" class="flex-row flex-wrap gap-3">
          <Each of={PANELS} key={(panel) => panel.key}>
            {(panel) => (
              <Panel class="w-52 gap-2 p-3" material={panel().material} cover={panel().cover} blur={panel().blur}>
                <Text role="label">{panel().key}</Text>
                <Text role="caption" tone="muted">
                  Text and controls stay easy to read.
                </Text>
                <Button label="Open" />
              </Panel>
            )}
          </Each>
        </View>
      </Scene>
      <Text role="caption" tone="muted">
        IN A GLASS BAR OVER A PICTURE, THE SAME WITH COVER 0.6, AND ON GRAY
      </Text>
      <Scene picture="dusk" class="items-center gap-3">
        <Bar testID="picture-bar" placement="floating" class="px-3 py-2">
          <ToolbarControls />
        </Bar>
        <Bar testID="covered-bar" placement="floating" cover={0.6} class="px-3 py-2">
          <ToolbarControls />
        </Bar>
      </Scene>
      <Card variant="inset" class="items-center p-4">
        <ToolbarControls />
      </Card>
    </View>
  );
}

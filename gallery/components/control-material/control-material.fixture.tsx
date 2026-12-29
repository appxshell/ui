// The controls that take a `cover`: as they come, covered, in a scope and inside a translucent bar. Storage names the
// mode: "glass", "full" (100% intensity), "own" (a theme whose controls draw no material), "contrast" and "own-contrast"
// (both under high contrast) or "solid-popup" (a theme whose popups have no material).

import { mount, signal, Storage, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  applyPreferences,
  applyTheme,
  Badge,
  Button,
  DateTimeField,
  MaterialScope,
  Menu,
  MenuItem,
  Panel,
  Popover,
  SegmentedControl,
  Select,
  ShortcutInput,
  TextField,
  Toggle,
  ToggleGroup,
} from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

const ITEMS = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta" },
];

function ControlSet(props: { id: string; cover?: number }) {
  const segment = signal("a");
  const panels = signal<string[]>(["a"]);
  const pinned = signal(false);
  const name = signal("");
  const region = signal<string | null>(null);
  const id = (part: string) => props.id + "-" + part;
  return (
    <View class="gap-2">
      <View class="flex-row items-center gap-2">
        <SegmentedControl
          testID={id("segmented")}
          cover={props.cover}
          items={ITEMS}
          value={segment()}
          onChange={({ value }) => segment.set(value)}
        />
        <ToggleGroup
          testID={id("group")}
          cover={props.cover}
          items={ITEMS}
          value={panels()}
          onChange={({ value }) => panels.set(value)}
        />
        <Toggle
          testID={id("toggle")}
          label="Pin"
          cover={props.cover}
          pressed={pinned()}
          onChange={({ pressed }) => pinned.set(pressed)}
        />
        <Toggle testID={id("pressed")} label="On" cover={props.cover} pressed />
      </View>
      <View class="w-60 gap-2">
        <TextField
          testID={id("field")}
          accessibilityLabel="Name"
          cover={props.cover}
          value={name()}
          onChange={({ value }) => name.set(value)}
        />
        <Select
          testID={id("select")}
          accessibilityLabel="Region"
          cover={props.cover}
          items={ITEMS}
          value={region()}
          onChange={({ value }) => region.set(value)}
        />
        <DateTimeField testID={id("time")} accessibilityLabel="Time" cover={props.cover} />
        <DateTimeField testID={id("date")} mode="date" accessibilityLabel="Date" cover={props.cover} />
        <ShortcutInput testID={id("shortcut")} accessibilityLabel="Shortcut" cover={props.cover} />
        <Badge testID={id("badge")} label="Draft" cover={props.cover} />
        <Badge testID={id("solid-badge")} label="New" variant="solid" cover={props.cover} />
      </View>
      <Text testID={id("state")}>
        {[props.id, segment(), panels().join("+"), String(pinned()), name(), region() ?? "none"].join(" ")}
      </Text>
    </View>
  );
}

function Surfaces(props: { id: string }) {
  return (
    <View class="gap-2">
      <Popover testID={"popup-" + props.id} trigger={<Button testID={"open-" + props.id} label={"Open " + props.id} />}>
        <Text>{"Popup " + props.id}</Text>
        <Badge testID={"popup-badge-" + props.id} label="Draft" />
      </Popover>
      <Menu trigger={<Button testID={"menu-" + props.id} label={"Menu " + props.id} />}>
        <MenuItem label="Rename" />
      </Menu>
      <Panel testID={"panel-" + props.id}>
        <Text>{"Panel " + props.id}</Text>
      </Panel>
    </View>
  );
}

function Fixture() {
  const ready = signal(false);
  void Storage.getItem("mode").then((mode) => {
    applyPreferences({
      theme: "shellui",
      contrast: mode?.endsWith("contrast") ? "high" : "normal",
      // CSS paints a fill the tests can read; native glass leaves the color to the system.
      material: {
        backend: "css",
        ...(mode === "full" ? { intensity: 1 } : {}),
      },
    });
    if (mode?.startsWith("own")) {
      applyTheme(
        { ...shellUi, ui: { ...shellUi.ui, controls: { ...shellUi.ui.controls, material: "none" } } },
        { contrastHigh: mode === "own-contrast" },
      );
    }
    if (mode === "solid-popup") {
      applyTheme({
        ...shellUi,
        ui: {
          ...shellUi.ui,
          layers: {
            ...shellUi.ui.layers,
            float: { ...shellUi.ui.layers?.float, material: "none", popupMaterial: "none" },
          },
        },
      });
    }
    ready.set(true);
  });
  return (
    <If when={ready()}>
      <View class="bg-background flex-1 items-start gap-3 p-4">
        <ControlSet id="page" />
        <ControlSet id="covered" cover={0.4} />
        <MaterialScope intensity={1}>
          <ControlSet id="scoped" />
          <Surfaces id="in" />
        </MaterialScope>
        <Surfaces id="out" />
        <Panel class="p-2">
          <ControlSet id="nested" cover={0.9} />
        </Panel>
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

// Every control that takes keyboard focus, each in a frame that says which one has it.

import { type JSX, mount, signal, Storage, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  applyPreferences,
  Button,
  Checkbox,
  Icon,
  IconButton,
  Input,
  Link,
  ListRow,
  RadioGroup,
  SegmentedControl,
  Select,
  Slider,
  Switch,
  Toggle,
  ToggleGroup,
  Tree,
} from "xshell-ui";

const ITEMS = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta" },
];
const ready = signal(false);
const at = signal("none");

function Stop(props: { name: string; children?: JSX.Element }) {
  return (
    <View testID={"stop-" + props.name} class="p-2" onFocusIn={() => at.set(props.name)}>
      {props.children}
    </View>
  );
}

function Fixture() {
  void Promise.all([Storage.getItem("theme"), Storage.getItem("contrast")]).then(([theme, contrast]) => {
    applyPreferences({ theme: theme ?? "shellui", contrast: contrast === "high" ? "high" : "normal" });
    ready.set(true);
  });
  return (
    <If when={ready()}>
      <View class="bg-background flex-1 flex-row flex-wrap content-start items-start p-4">
        <Each of={["primary", "secondary", "ghost", "destructive"] as const} key={(variant) => variant}>
          {(variant) => (
            <Stop name={"button-" + variant()}>
              <Button testID={"button-" + variant()} variant={variant()} label={variant()} />
            </Stop>
          )}
        </Each>
        <Stop name="button-glass">
          <Button testID="button-glass" glass label="Glass" />
        </Stop>
        <Stop name="icon-button">
          <IconButton testID="icon-button" variant="secondary" accessibilityLabel="Done" icon={<Icon name="check" />} />
        </Stop>
        <Stop name="toggle">
          <Toggle testID="toggle" label="Off" />
        </Stop>
        <Stop name="toggle-on">
          <Toggle testID="toggle-on" pressed label="On" />
        </Stop>
        <Stop name="toggle-ghost">
          <Toggle testID="toggle-ghost" variant="ghost" label="Ghost" />
        </Stop>
        <Stop name="toggle-group">
          <ToggleGroup testID="toggle-group" items={ITEMS} value={["a"]} accessibilityLabel="Toggles" />
        </Stop>
        <Stop name="segmented">
          <SegmentedControl testID="segmented" items={ITEMS} value="a" accessibilityLabel="Segments" />
        </Stop>
        <Stop name="link">
          <Link testID="link" label="Link" onPress={() => {}} />
        </Stop>
        <Stop name="checkbox">
          <Checkbox testID="checkbox" accessibilityLabel="Checkbox" />
        </Stop>
        <Stop name="checkbox-on">
          <Checkbox testID="checkbox-on" checked accessibilityLabel="Checked" />
        </Stop>
        <Stop name="switch">
          <Switch testID="switch" checked accessibilityLabel="Switch" />
        </Stop>
        <Stop name="radio">
          <RadioGroup testID="radio" items={ITEMS} value="a" accessibilityLabel="Radios" />
        </Stop>
        <Stop name="slider">
          <View class="w-40">
            <Slider testID="slider" accessibilityLabel="Slider" defaultValue={40} />
          </View>
        </Stop>
        <Stop name="input">
          <View class="w-40">
            <Input testID="input" accessibilityLabel="Input" />
          </View>
        </Stop>
        <Stop name="select">
          <View class="w-40">
            <Select testID="select" items={ITEMS} value="a" accessibilityLabel="Select" />
          </View>
        </Stop>
        <Stop name="list-row">
          <View class="w-40">
            <ListRow testID="list-row" title="Row" onPress={() => {}} />
          </View>
        </Stop>
        <Stop name="tree">
          <Tree
            testID="tree"
            accessibilityLabel="Tree"
            style={{ height: 60, width: 120 }}
            items={[{ id: "x", label: "Leaf" }]}
          />
        </Stop>
        <Stop name="end">
          <Button testID="end" label="End" />
        </Stop>
        <Text testID="at">{at()}</Text>
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

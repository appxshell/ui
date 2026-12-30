// Every component that takes `glass`, with the value in storage, and one overlay at a time.

import { type JSX, mount, signal, Storage, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  applyPreferences,
  Badge,
  Button,
  Card,
  Checkbox,
  DateTimeInput,
  Dialog,
  Field,
  FieldError,
  FieldLabel,
  type Glass,
  Icon,
  IconButton,
  Input,
  Menu,
  MenuItem,
  Progress,
  Radio,
  RadioGroup,
  SegmentedControl,
  Select,
  ShortcutInput,
  Slider,
  Switch,
  Toast,
  Toggle,
  ToggleGroup,
  Tooltip,
} from "xshell-ui";

const ITEMS = [
  { value: "one", label: "One" },
  { value: "two", label: "Two" },
];

function Overlay(props: { name: string | null; glass: Glass }): JSX.Element {
  if (props.name === "menu")
    return (
      <Menu testID="overlay" defaultOpen glass={props.glass} trigger={<Button label="Open" />}>
        <MenuItem label="Rename" />
      </Menu>
    );
  if (props.name === "dialog") return <Dialog testID="overlay" open glass={props.glass} title="Pair device" />;
  return null;
}

function Fixture() {
  const glass = signal<Glass | null>(null);
  const overlay = signal<string | null>(null);
  const on = () => glass() ?? false;
  void Promise.all(["glass", "theme", "contrast", "overlay"].map((key) => Storage.getItem(key))).then(
    ([value, theme, contrast, name]) => {
      applyPreferences({
        theme: theme === "apple" || theme === "winui" || theme === "material" ? theme : "shellui",
        contrast: contrast === "high" ? "high" : "normal",
      });
      overlay.set(name ?? null);
      glass.set(value === "clear" ? "clear" : value === "true");
    },
  );
  return (
    <If when={glass() !== null}>
      <View class="bg-background flex-1 items-start gap-2 p-4">
        <Text testID="ready">ready</Text>
        <Button testID="button" glass={on()} label="Share" />
        <IconButton testID="icon-button" glass={on()} accessibilityLabel="Add" icon={<Icon name="plus" />} />
        <Toggle testID="toggle" glass={on()} variant="outline" label="Pin" />
        <Toggle testID="toggle-on" glass={on()} variant="outline" pressed label="Pin" />
        <ToggleGroup testID="toggle-group" glass={on()} items={ITEMS} value={["one"]} />
        <SegmentedControl testID="segmented" glass={on()} items={ITEMS} value="one" />
        <Input testID="input" glass={on()} accessibilityLabel="Name" />
        <Field>
          <FieldLabel>Port</FieldLabel>
          <Input testID="input-invalid" glass={on()} />
          <FieldError>Not a number</FieldError>
        </Field>
        <ShortcutInput testID="shortcut" glass={on()} accessibilityLabel="Shortcut" />
        <Select testID="select" glass={on()} accessibilityLabel="Region" items={ITEMS} />
        <DateTimeInput testID="date" glass={on()} mode="date" accessibilityLabel="Date" />
        <Badge testID="badge" glass={on()} label="Draft" />
        <Badge testID="badge-success" glass={on()} tone="success" label="Online" />
        <Checkbox testID="checkbox-card" glass={on()} variant="card" label="Sync" />
        <RadioGroup value="one">
          <Radio testID="radio-card" glass={on()} variant="card" value="two" label="Relay" />
        </RadioGroup>
        <Switch testID="switch" glass={on()} native={false} checked accessibilityLabel="Wi-Fi" />
        <Slider testID="slider" glass={on()} value={40} accessibilityLabel="Volume" />
        <Progress testID="progress" glass={on()} value={40} accessibilityLabel="Upload" />
        <Card testID="card" glass={on()}>
          <Text>Card</Text>
        </Card>
        <Toast testID="toast" glass={on()} title="Saved" />
        <Tooltip label="Help" testID="tooltip" glass={on()} defaultOpen>
          <Text>Hint</Text>
        </Tooltip>
        <Overlay name={overlay()} glass={on()} />
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

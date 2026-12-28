import { mount, signal, Storage, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  applyPreferences,
  Button,
  DateTimeField,
  type DensityPreference,
  Icon,
  IconButton,
  ListRow,
  Menu,
  MenuItem,
  SegmentedControl,
  Select,
  ShortcutInput,
  TextField,
  Toggle,
  ToggleGroup,
} from "xshell-ui";
const VARIANTS = ["primary", "secondary", "ghost", "destructive"] as const;
const ITEMS = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta" },
];

function Fixture() {
  const ready = signal(false);
  const picked = signal("a");
  void Promise.all([Storage.getItem("theme"), Storage.getItem("density"), Storage.getItem("contrast")]).then(
    ([theme, density, contrast]) => {
      applyPreferences({
        theme: theme ?? "shellui",
        density: density as DensityPreference,
        contrast: contrast === "high" ? "high" : "normal",
      });
      ready.set(true);
    },
  );
  return (
    <If when={ready()}>
      <View class="bg-background flex-1 items-start gap-3 p-4">
        <View class="w-60">
          <ListRow testID="list-row" title="Inbox" />
          <Menu trigger={<Button testID="menu-trigger" label="More" />}>
            <MenuItem testID="menu-row" label="Rename" />
          </Menu>
        </View>
        <View class="flex-row flex-wrap items-start gap-2">
          <Each of={VARIANTS} key={(v) => v}>
            {(v) => <Button testID={"button-" + v()} variant={v()} label="Save" />}
          </Each>
          <Button testID="button-icon" label="Sync" icon={<Icon name="check" />} />
          <IconButton testID="icon-button" accessibilityLabel="Confirm" icon={<Icon name="check" />} />
        </View>
        <View class="flex-row flex-wrap items-start gap-2">
          <Toggle testID="toggle" label="Pin" />
          <Toggle testID="toggle-pressed" pressed label="Pin" />
          <Toggle testID="toggle-ghost" variant="ghost" label="Pin" />
          <ToggleGroup testID="group" value={["a"]} items={ITEMS} />
          <ToggleGroup testID="group-soft" variant="soft" value={["a"]} items={ITEMS} />
          <SegmentedControl testID="segmented" items={ITEMS} value={picked()} onChange={(e) => picked.set(e.value)} />
        </View>
        <View class="w-60 gap-2">
          <TextField testID="text-field" accessibilityLabel="Name" />
          <Select
            testID="select"
            accessibilityLabel="Region"
            items={ITEMS}
            value="a"
            searchable
            searchPlaceholder="Find"
          />
          <DateTimeField testID="date" mode="date" accessibilityLabel="Day" value="2026-01-02" />
          <DateTimeField testID="time" mode="time" accessibilityLabel="Time" value="09:30" />
          <ShortcutInput testID="shortcut" accessibilityLabel="Shortcut" value="ctrl+k" />
        </View>
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

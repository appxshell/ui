// What opens at the bottom of a phone, and the chips of a field as narrow as a phone is.

import { mount, signal, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  applyTheme,
  Button,
  Combobox,
  ContextMenu,
  DateTimeInput,
  Menu,
  MenuItem,
  MenuSeparator,
  Select,
  Sheet,
} from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

const REGIONS = [
  { value: "sg", label: "Singapore · ap-southeast-1" },
  { value: "fr", label: "Frankfurt · eu-central-1" },
  { value: "long", label: "A region whose name is longer than any phone is wide · ap-northeast-1" },
];
const MANY = Array.from({ length: 40 }, (_, i) => ({ value: `v${i}`, label: `Option ${i + 1}` }));

function Fixture() {
  applyTheme(shellUi);
  const open = signal(false);
  return (
    <View class="bg-background flex-1 gap-3 p-4">
      <Text>ready</Text>
      <Select testID="select" accessibilityLabel="Region" items={REGIONS} />
      <Select testID="many" accessibilityLabel="Many" items={MANY} searchable />
      <DateTimeInput testID="date" accessibilityLabel="Date" mode="dateTime" defaultValue="2026-12-24T14:30" />
      <Combobox testID="regions" accessibilityLabel="Regions" multiple items={REGIONS} defaultValue={["sg", "fr"]} />
      <Combobox testID="long" accessibilityLabel="Long" multiple cleanable items={REGIONS} defaultValue={["long"]} />
      <Menu trigger={<Button testID="menu" label="Actions" />}>
        <MenuItem label="Rename" />
        <MenuSeparator />
        <MenuItem testID="menu-last" label="Delete" destructive />
      </Menu>
      <Menu trigger={<Button testID="long-menu" label="More" />}>
        <MenuItem testID="menu-long" label="Move this tab and everything it is running to another window" />
      </Menu>
      <ContextMenu trigger={<Text testID="context">Hold here</Text>}>
        <MenuItem testID="context-last" label="Copy" />
      </ContextMenu>
      <Button testID="sheet" label="Rename host" onPress={() => open.set(true)} />
      <Sheet open={open()} onOpenChange={(event) => open.set(event.open)} title="Rename host">
        <Text testID="sheet-last">The last line</Text>
      </Sheet>
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

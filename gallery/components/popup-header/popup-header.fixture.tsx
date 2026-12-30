// Each component with a header over more rows than fit, and a menu whose header is an element.

import { mount, signal, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Button, Combobox, ContextMenu, Menu, MenuItem, Select } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

const ROWS = Array.from({ length: 40 }, (_, i) => ({ value: `v${i}`, label: `Row ${i + 1}` }));

function Fixture() {
  applyTheme(shellUi);
  const title = signal<string | undefined>("Move to");
  const rows = () =>
    ROWS.map((row) => (
      <MenuItem
        label={row.label}
        closeOnSelect={false}
        onSelect={() => title.set(row.value === "v0" ? "Copy to" : undefined)}
      />
    ));
  return (
    <View class="bg-background flex-1 gap-3 p-4">
      <Text>ready</Text>
      <Menu header={title()} trigger={<Button testID="menu" label="Menu" />}>
        {rows()}
      </Menu>
      <ContextMenu header={title()} trigger={<Text testID="context">Hold here</Text>}>
        {rows()}
      </ContextMenu>
      <Select testID="select" accessibilityLabel="Select" searchable header={title()} items={ROWS} />
      <Combobox testID="combobox" accessibilityLabel="Combobox" header={title()} items={ROWS} />
      <Menu header={<View testID="own" style={{ height: 30 }} />} trigger={<Button testID="element" label="Element" />}>
        <MenuItem label="Only row" />
      </Menu>
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

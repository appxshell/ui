// Menu acceptance fixture.

import { mount, signal, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Button, Menu, MenuItem, MenuLabel, MenuSeparator } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  applyTheme(shellUi);
  const chosen = signal("none");
  const pinned = signal(true);
  return (
    <View class="bg-background flex-1 items-start gap-4 p-6">
      <Menu testID="menu" trigger={<Button testID="menu-trigger" label="Actions" />}>
        <MenuLabel label="Session" />
        <MenuItem testID="item-rename" label="Rename" shortcut="⌘R" onSelect={() => chosen.set("rename")} />
        <MenuItem testID="item-pin" label="Pin tab" checked={pinned()} onSelect={() => pinned.update((v) => !v)} />
        <MenuItem testID="item-disabled" label="Archive" disabled onSelect={() => chosen.set("archive")} />
        <MenuSeparator />
        <MenuItem testID="item-delete" label="Delete" destructive onSelect={() => chosen.set("delete")} />
      </Menu>
      <Text testID="chosen">{"chosen " + chosen()}</Text>
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

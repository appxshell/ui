// Menu acceptance fixture.

import { mount, signal, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Button, ContextMenu, Input, Menu, MenuItem, MenuLabel, MenuSeparator, Submenu } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  applyTheme(shellUi);
  const chosen = signal("none");
  const pinned = signal(true);
  const order = signal("date");
  const sessions = signal(["tokyo"]);
  const renaming = signal(false);
  // The only child of its menu, so each menu has to follow the list it reads.
  const sessionItems = (id: string) =>
    sessions().map((name) => (
      <MenuItem
        testID={`${id}-${name}`}
        label={`${id} ${name}`}
        closeOnSelect={false}
        onSelect={() => sessions.update((all) => [...all, `osaka-${all.length}`])}
      />
    ));
  return (
    <View class="bg-background flex-1 items-start gap-4 p-6">
      <Menu trigger={<Button testID="rename-trigger" label="Tab" />}>
        <MenuItem testID="item-rename-tab" label="Rename tab" onSelect={() => renaming.set(true)} />
      </Menu>
      <Menu testID="menu" trigger={<Button testID="menu-trigger" label="Actions" />}>
        <MenuLabel label="Session" />
        <MenuItem testID="item-rename" label="Rename" shortcut="mod+r" onSelect={() => chosen.set("rename")} />
        <MenuItem testID="item-pin" label="Pin tab" checked={pinned()} onSelect={() => pinned.update((v) => !v)} />
        <MenuItem
          testID="item-by-name"
          label="By name"
          role="menuitemradio"
          checked={order() === "name"}
          onSelect={() => order.set("name")}
        />
        <MenuItem testID="item-disabled" label="Archive" disabled onSelect={() => chosen.set("archive")} />
        <MenuSeparator />
        <MenuItem testID="item-delete" label="Delete" destructive onSelect={() => chosen.set("delete")} />
      </Menu>
      <Menu trigger={<Button testID="live-trigger" label="Sessions" />}>{sessionItems("menu")}</Menu>
      <ContextMenu trigger={<Text testID="live-context">Sessions area</Text>}>{sessionItems("context")}</ContextMenu>
      <Menu trigger={<Button testID="live-sub-trigger" label="More" />}>
        <Submenu testID="live-sub" label="Recent" open>
          {sessionItems("sub")}
        </Submenu>
      </Menu>
      <If when={renaming()}>
        <Input testID="rename-field" accessibilityLabel="Tab name" autoFocus />
      </If>
      <Text>{`pinned ${pinned()}, by ${order()}`}</Text>
      <Text testID="chosen">{"chosen " + chosen()}</Text>
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

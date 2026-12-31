import { mount, signal, Storage, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Button, Menu, MenuItem } from "xshell-ui";
import apple from "xshell-ui/themes/apple";
import material from "xshell-ui/themes/material";
import shellUi from "xshell-ui/themes/shellui";
import winui from "xshell-ui/themes/winui";

const THEMES: Record<string, typeof shellUi> = { apple, material, shellui: shellUi, winui };

function Fixture() {
  const ready = signal(false);
  const notify = signal(false);
  void Storage.getItem("theme").then((name) => {
    applyTheme(THEMES[name ?? ""] ?? shellUi);
    ready.set(true);
  });
  return (
    <View class="bg-background flex-1 items-start p-4">
      <If when={ready()}>
        <Menu minWidth={240} trigger={<Button testID="open" label="Options" />}>
          <MenuItem testID="notify" label="Notify" checked={notify()} onSelect={() => notify.update((on) => !on)} />
          <MenuItem testID="rename" label="Rename" />
        </Menu>
      </If>
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

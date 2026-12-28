// Under the theme (else Shell UI) in storage. CSS paints a glass whose fill the tests can read.

import { mount, signal, Storage, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyPreferences, applyTheme, SegmentedControl } from "xshell-ui";
import apple from "xshell-ui/themes/apple";
import material from "xshell-ui/themes/material";
import shellUi from "xshell-ui/themes/shellui";
import winui from "xshell-ui/themes/winui";

const THEMES = { shellui: shellUi, apple, material, winui };

function Fixture() {
  const ready = signal(false);
  const mode = signal<"light" | "dark">("light");
  void Storage.getItem("theme").then((theme) => {
    applyPreferences({ material: { backend: "css" } });
    applyTheme(THEMES[theme as keyof typeof THEMES] ?? shellUi);
    ready.set(true);
  });
  return (
    <If when={ready()}>
      <View class="bg-background flex-1 gap-3 p-4">
        <SegmentedControl
          testID="mode"
          items={[
            { value: "light", label: "Light" },
            { value: "dark", label: "Dark" },
          ]}
          value={mode()}
          onChange={({ value: v }) => mode.set(v)}
        />
        <Text testID="value">{"mode " + mode()}</Text>
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

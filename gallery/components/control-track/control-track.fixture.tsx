// The controls that seat a plate in a track, with the first or the last item chosen ("pick" in storage).

import { mount, signal, Storage, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, SegmentedControl, ToggleGroup } from "xshell-ui";
import apple from "xshell-ui/themes/apple";
import material from "xshell-ui/themes/material";
import shellUi from "xshell-ui/themes/shellui";
import winui from "xshell-ui/themes/winui";

const THEMES = { shellui: shellUi, apple, material, winui };
const ITEMS = [
  { value: "first", label: "First" },
  { value: "last", label: "Last" },
];

function Fixture() {
  const ready = signal(false);
  const pick = signal("first");
  void Promise.all(["theme", "sizing", "pick"].map((key) => Storage.getItem(key))).then(([theme, sizing, picked]) => {
    applyTheme(THEMES[theme as keyof typeof THEMES] ?? shellUi, { touch: sizing === "touch" });
    if (picked) pick.set(picked);
    ready.set(true);
  });
  return (
    <If when={ready()}>
      <View class="bg-background flex-1 items-start gap-3 p-4">
        <SegmentedControl testID="segmented" items={ITEMS} value={pick()} />
        <ToggleGroup testID="group" items={ITEMS} value={[pick()]} />
        <View class="gap-3 p-2">
          <SegmentedControl testID="glass-segmented" glass items={ITEMS} value="first" />
          <ToggleGroup testID="glass-group" glass items={ITEMS} value={["first"]} />
        </View>
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

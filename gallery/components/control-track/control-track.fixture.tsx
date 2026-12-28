// The three controls that slide a plate in a track, with the first or the last item chosen ("pick" in storage).

import { mount, signal, Storage, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyPreferences, applyTheme, Bar, SegmentedControl, Tabs, TabsList, TabsTab, ToggleGroup } from "xshell-ui";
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
    applyPreferences({ material: { backend: "css" } });
    applyTheme(THEMES[theme as keyof typeof THEMES] ?? shellUi, { touch: sizing === "touch" });
    if (picked) pick.set(picked);
    ready.set(true);
  });
  return (
    <If when={ready()}>
      <View class="bg-background flex-1 items-start gap-3 p-4">
        <SegmentedControl testID="segmented" items={ITEMS} value={pick()} />
        <ToggleGroup testID="group" items={ITEMS} value={[pick()]} />
        <Tabs value={pick()}>
          <TabsList testID="tabs">
            <Each of={ITEMS} key={(item) => item.value}>
              {(item) => <TabsTab testID={"tabs-" + item().value} value={item().value} label={item().label} />}
            </Each>
          </TabsList>
        </Tabs>
        <Bar placement="floating" class="gap-3 p-2">
          <SegmentedControl testID="bar-segmented" items={ITEMS} value="first" />
          <Tabs value="first">
            <TabsList testID="bar-tabs">
              <Each of={ITEMS} key={(item) => item.value}>
                {(item) => <TabsTab value={item().value} label={item().label} />}
              </Each>
            </TabsList>
          </Tabs>
        </Bar>
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

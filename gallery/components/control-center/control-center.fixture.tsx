// The small controls that hold a smaller part in their middle, off and on.

import { mount, signal, Storage, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Badge, Checkbox, Progress, Radio, SegmentedControl, Slider, Switch } from "xshell-ui";
import apple from "xshell-ui/themes/apple";
import material from "xshell-ui/themes/material";
import shellUi from "xshell-ui/themes/shellui";
import winui from "xshell-ui/themes/winui";

const THEMES = { shellui: shellUi, apple, material, winui };

function Fixture() {
  const ready = signal(false);
  void Promise.all(["theme", "sizing"].map((key) => Storage.getItem(key))).then(([theme, sizing]) => {
    applyTheme(THEMES[theme as keyof typeof THEMES] ?? shellUi, { touch: sizing === "touch" });
    ready.set(true);
  });
  return (
    <If when={ready()}>
      <View class="bg-background flex-1 gap-3 p-4">
        <View class="flex-row items-center gap-3">
          <Radio value="off" testID="radio-off" checked={false} label="Off" />
          <Radio value="on" testID="radio" checked label="On" />
          <Checkbox testID="checkbox-off" checked={false} accessibilityLabel="Off" />
          <Checkbox testID="checkbox" checked accessibilityLabel="On" />
          <Switch testID="switch-off" checked={false} accessibilityLabel="Off" />
          <Switch testID="switch" checked accessibilityLabel="On" />
          <Badge variant="solid" tone="accent" label="New" />
        </View>
        <Slider testID="slider" value={40} accessibilityLabel="Volume" />
        <Progress value={40} accessibilityLabel="Upload" />
        <SegmentedControl
          items={[
            { value: "a", label: "Day" },
            { value: "b", label: "Week" },
          ]}
          value="a"
        />
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

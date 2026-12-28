// Bars in each placement, and the progressive edge blur, under the theme in storage.

import { mount, signal, Storage, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Bar, ProgressiveBlur } from "xshell-ui";
import apple from "xshell-ui/themes/apple";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  const ready = signal(false);
  const count = signal(1);
  void Promise.all([Storage.getItem("theme"), Storage.getItem("contrastHigh")]).then(([name, high]) => {
    applyTheme(name === "apple" ? apple : shellUi, { contrastHigh: high === "true" });
    ready.set(true);
  });
  return (
    <If when={ready()}>
      <View testID="base" class="bg-layer-base-bg flex-1 gap-3 p-(--space-container)">
        <Bar testID="top" class="p-(--space-control-x)">
          <Text>Top bar</Text>
          <Bar testID="nested" class="p-(--space-control-x)">
            <Text>Nested bar</Text>
          </Bar>
        </Bar>
        <Bar testID="left" placement="left" class="p-(--space-control-x)">
          <Text>Sidebar</Text>
        </Bar>
        <Bar testID="floating" placement="floating" class="p-(--space-control-x)">
          <Text>Floating bar</Text>
        </Bar>
        <Bar testID="covered" cover={0.3} class="p-(--space-control-x)">
          <Text>Covered bar</Text>
        </Bar>
        <Bar testID="live" class="p-(--space-control-x)">
          {count() > 1 ? <Text>{`${count()} selected`}</Text> : <Text>1 selected</Text>}
        </Bar>
        <View testID="select-more" onPress={() => count.update((n) => n + 1)}>
          <Text>Select more</Text>
        </View>
        <ProgressiveBlur testID="progressive-blur" edge="bottom" radius={20} class="p-(--space-control-x)">
          <Text>Progressive edge</Text>
        </ProgressiveBlur>
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

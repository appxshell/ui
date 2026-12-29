// The progressive edge blur, with content over it.

import { mount, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyPreferences, ProgressiveBlur } from "xshell-ui";

function Fixture() {
  applyPreferences({ theme: "shellui" });
  return (
    <View class="bg-background flex-1 gap-3 p-4">
      <ProgressiveBlur testID="progressive-blur" edge="bottom" radius={20} class="p-(--space-control-x)">
        <Text>Progressive edge</Text>
      </ProgressiveBlur>
      <ProgressiveBlur testID="bare" class="h-10" />
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

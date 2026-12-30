// A long scroll view under the theme and contrast in storage.

import { mount, Scroll, Storage, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyPreferences } from "xshell-ui";

function Fixture() {
  void Promise.all([Storage.getItem("theme"), Storage.getItem("contrast")]).then(([theme, contrast]) =>
    applyPreferences({ theme: theme ?? "shellui", contrast: contrast === "high" ? "high" : "normal" }),
  );
  return (
    <Scroll testID="scroll" class="bg-background flex-1">
      <View testID="content" class="h-1000" />
    </Scroll>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

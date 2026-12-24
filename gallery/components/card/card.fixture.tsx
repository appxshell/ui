// Cards on the base background under the theme in storage.

import { mount, signal, Storage, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Card } from "xshell-ui";
import apple from "xshell-ui/themes/apple";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  const ready = signal(false);
  void Promise.all([Storage.getItem("theme"), Storage.getItem("contrastHigh")]).then(([name, high]) => {
    applyTheme(name === "apple" ? apple : shellUi, { contrastHigh: high === "true" });
    ready.set(true);
  });
  return (
    <If when={ready()}>
      <View testID="base" class="bg-layer-base-bg flex-1 gap-3 p-(--space-container)">
        <Card testID="content" class="p-(--space-container)">
          <Text>Content card</Text>
        </Card>
        <Card testID="inset" variant="inset" class="p-(--space-control-x)">
          <Text>Inset well</Text>
        </Card>
        <Card testID="plain" bordered={false} radius="none">
          <Text>Plain card</Text>
        </Card>
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

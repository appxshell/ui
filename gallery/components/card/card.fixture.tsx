// Cards on the base background under the theme in storage.

import { mount, signal, Storage, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Card, Panel } from "xshell-ui";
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
      <View testID="base" class="bg-background flex-1 gap-3 p-(--space-container)">
        <Card testID="content" class="p-(--space-container)">
          <Text>Content card</Text>
        </Card>
        <Card testID="plain" bordered={false} radius="none">
          <Text>Plain card</Text>
        </Card>
        <Panel class="p-(--space-control-x)">
          <Card testID="nested">
            <Text>Nested card</Text>
          </Card>
        </Panel>
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

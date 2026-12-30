// Cards on the base background under the theme in storage.

import { mount, signal, Storage, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Card, Dialog, Panel, Popover, Sheet } from "xshell-ui";
import apple from "xshell-ui/themes/apple";
import material from "xshell-ui/themes/material";
import shellUi from "xshell-ui/themes/shellui";
import winui from "xshell-ui/themes/winui";

const THEMES: Record<string, typeof shellUi> = { apple, material, winui };

function Fixture() {
  const ready = signal(false);
  const over = signal("");
  void Promise.all(["theme", "contrastHigh", "over"].map((key) => Storage.getItem(key))).then(([name, high, layer]) => {
    applyTheme(THEMES[name ?? ""] ?? shellUi, { contrastHigh: high === "true" });
    over.set(layer ?? "");
    ready.set(true);
  });
  const inside = () => (
    <Card testID="over">
      <Text>Card over the page</Text>
    </Card>
  );
  return (
    <If when={ready()}>
      <View testID="base" class="bg-background flex-1 gap-3 p-(--space-container)">
        <Card testID="content" class="p-(--space-container)">
          <Text>Content card</Text>
        </Card>
        <Card testID="plain" bordered={false} radius="none">
          <Text>Plain card</Text>
        </Card>
        <Card testID="soft" variant="soft">
          <Text>Soft card</Text>
        </Card>
        <Card>
          <Card testID="in-card">
            <Text>Card in a card</Text>
          </Card>
        </Card>
        <Panel>
          <Card testID="in-panel">
            <Text>Card in a floating panel</Text>
          </Card>
        </Panel>
        <Panel edge="left">
          <Card testID="in-sidebar">
            <Text>Card in a sidebar</Text>
          </Card>
        </Panel>
        <Dialog open={over() === "dialog"} title="Dialog">
          {inside()}
        </Dialog>
        <Sheet open={over() === "sheet"} title="Sheet">
          {inside()}
        </Sheet>
        <Popover open={over() === "popover"} trigger={<Text>Open</Text>}>
          {inside()}
        </Popover>
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

import { mount, signal, Storage, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Tabs, TabsList, TabsPanel, TabsTab } from "xshell-ui";
import apple from "xshell-ui/themes/apple";
import material from "xshell-ui/themes/material";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  const ready = signal(false);
  const tab = signal("overview");
  void Storage.getItem("theme").then((name) => {
    applyTheme(name === "apple" ? apple : name === "material" ? material : shellUi);
    ready.set(true);
  });
  return (
    <If when={ready()}>
      <View class="bg-background flex-1 gap-3 p-4">
        <Tabs value={tab()} onChange={({ value: v }) => tab.set(v)}>
          <TabsList testID="tabs" accessibilityLabel="Sections">
            <TabsTab testID="tab-overview" value="overview" label="Overview" />
            <TabsTab testID="tab-controls" value="controls" label="Controls" />
            <TabsTab testID="tab-tokens" value="tokens" label="Tokens" disabled />
          </TabsList>
          <TabsPanel testID="panel-overview" value="overview">
            <Text>Overview content</Text>
          </TabsPanel>
          <TabsPanel testID="panel-controls" value="controls">
            <Text>Controls content</Text>
          </TabsPanel>
          <TabsPanel testID="panel-tokens" value="tokens">
            <Text>Tokens content</Text>
          </TabsPanel>
        </Tabs>
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

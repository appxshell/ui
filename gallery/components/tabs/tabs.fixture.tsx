import { mount, signal, Storage, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Tabs } from "xshell-ui";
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
        <Tabs
          testID="tabs"
          accessibilityLabel="Sections"
          items={[
            { value: "overview", label: "Overview" },
            { value: "controls", label: "Controls" },
            { value: "tokens", label: "Tokens" },
          ]}
          value={tab()}
          onChange={({ value: v }) => tab.set(v)}
        />
        <Text testID="current">{"tab " + tab()}</Text>
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

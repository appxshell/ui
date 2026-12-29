// Panels of a named material, covered, tinted, blurred, nested and in a scope, with preferences from storage.

import { mount, signal, Storage, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyPreferences, Button, MaterialScope, Panel, type PreferencesPatch } from "xshell-ui";

function Fixture() {
  const ready = signal(false);
  const count = signal(1);
  void Storage.getItem("preferences").then((saved) => {
    applyPreferences(JSON.parse(saved ?? "{}") as PreferencesPatch);
    ready.set(true);
  });
  return (
    <If when={ready()}>
      <View testID="base" class="bg-background flex-1 gap-3 p-(--space-container)">
        <Panel testID="default" class="p-(--space-control-x)">
          <Text>Default</Text>
          <Panel testID="nested" material="glass" cover={0.2}>
            <Text>Nested</Text>
          </Panel>
          {count() > 1 ? <Text>{`${count()} selected`}</Text> : <Text>1 selected</Text>}
          <Button testID="more" label="More" onPress={() => count.update((n) => n + 1)} />
        </Panel>
        <Panel testID="frost" material="frost">
          <Text>Frost</Text>
        </Panel>
        <Panel testID="frost-low" material="frost" cover={0.2}>
          <Text>Frost, low cover</Text>
        </Panel>
        <Panel testID="frost-high" material="frost" cover={0.9}>
          <Text>Frost, high cover</Text>
        </Panel>
        <Panel testID="glass" material="glass">
          <Text>Glass</Text>
        </Panel>
        <Panel testID="glass-blur" material="glass" blur={12}>
          <Text>Glass, own blur</Text>
        </Panel>
        <MaterialScope intensity={1}>
          <Panel testID="scoped" material="glass">
            <Text>Glass in a thick scope</Text>
          </Panel>
        </MaterialScope>
        <Panel testID="own-intensity" material="glass" intensity={1}>
          <Text>Glass, own intensity</Text>
        </Panel>
        <MaterialScope intensity={0}>
          <Panel testID="own-over-scope" material="glass" intensity={1}>
            <Text>Thick glass in a thin scope</Text>
          </Panel>
        </MaterialScope>
        <Panel testID="tint" material="frost" tint="oklch(0.628 0.2577 29.23 / 0.1)" cover={0.5}>
          <Text>Frost, red</Text>
        </Panel>
        <Panel testID="tint-only" material="frost" tint="oklch(0.628 0.2577 29.23)">
          <Text>Frost, red, own cover</Text>
        </Panel>
        <Panel testID="tint-token" material="frost" tint="var(--primary)" cover={1}>
          <Text>Frost, primary</Text>
        </Panel>
        <View testID="primary" class="bg-primary h-2" />
        <Panel testID="tint-invalid" material="frost" tint="no color">
          <Text>Frost, no color</Text>
        </Panel>
        <Panel testID="clear" material="glass-clear">
          <Text>Clear glass</Text>
        </Panel>
        <Panel testID="linen" material="linen">
          <Text>Linen</Text>
        </Panel>
        <Panel testID="linen-blur" material="linen" blur={12}>
          <Text>Linen, own blur</Text>
        </Panel>
        <Panel testID="top" edge="top">
          <Text>Top bar</Text>
        </Panel>
        <Panel testID="left" edge="left">
          <Text>Sidebar</Text>
        </Panel>
        <Panel testID="over-window" edge="left" overWindow>
          <Text>Sidebar on the window</Text>
        </Panel>
        <Panel testID="over-window-named" overWindow material="mist">
          <Text>Named, on the window</Text>
        </Panel>
        <Panel testID="mist" material="mist">
          <Text>Mist</Text>
        </Panel>
        <Panel testID="square" radius="none">
          <Text>Square</Text>
        </Panel>
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

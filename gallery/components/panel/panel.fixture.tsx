// Panels free, docked to each edge and as glass, with preferences from storage.

import { mount, signal, Storage, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyPreferences, Button, Panel, type PreferencesPatch } from "xshell-ui";

const EDGES = ["top", "bottom", "left", "right"] as const;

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
          {count() > 1 ? <Text>{`${count()} selected`}</Text> : <Text>1 selected</Text>}
          <Button testID="more" label="More" onPress={() => count.update((n) => n + 1)} />
        </Panel>
        <Panel testID="square" radius="none">
          <Text>Square</Text>
        </Panel>
        <Each of={EDGES} key={(edge) => edge}>
          {(edge) => (
            <Panel testID={edge()} edge={edge()}>
              <Text>{edge()}</Text>
            </Panel>
          )}
        </Each>
        <Panel testID="glass" glass>
          <Text>Glass</Text>
        </Panel>
        <Panel testID="glass-top" edge="top" glass>
          <Text>Glass bar</Text>
        </Panel>
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

// The grouped list with enough hosts to recycle its rows.

import { mount, signal, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyPreferences, Button } from "xshell-ui";

import { GroupedList, type Host } from "./GroupedList";

const HOSTS: readonly Host[] = Array.from({ length: 200 }, (_, i) => ({
  id: String(i),
  name: "Host " + String(i),
  address: "10.0.0." + String(i),
  group: i < 3 ? "Work" : "Lab",
}));

function Fixture() {
  applyPreferences({ theme: "shellui" });
  const hosts = signal(HOSTS);
  const selected = signal("0");
  return (
    <View class="bg-background flex-1">
      <Button testID="clear" label="Remove all" onPress={() => hosts.set([])} />
      <GroupedList
        testID="list"
        hosts={hosts()}
        selected={selected()}
        onSelect={(id) => selected.set(id)}
        onRemove={(id) => hosts.set(hosts().filter((host) => host.id !== id))}
      />
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

// The controls that answer the pointer, side by side, under the theme and the appearance in storage.

import { mount, signal, Storage, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyPreferences, Badge, Button, Dialog, Input, ListRow, Select, Toggle } from "xshell-ui";

const ITEMS = [{ value: "a", label: "Alpha" }];

function Fixture() {
  const ready = signal(false);
  const open = signal(false);
  void Promise.all([Storage.getItem("theme"), Storage.getItem("appearance")]).then(([theme, appearance]) => {
    applyPreferences({ theme: theme ?? "shellui", appearance: appearance === "dark" ? "dark" : "light" });
    ready.set(true);
  });
  return (
    <If when={ready()}>
      <View class="bg-background w-80 flex-1 items-start gap-3 p-4">
        <Button testID="button" label="Save" />
        <Button testID="button-ghost" variant="ghost" label="Save" />
        <Toggle testID="toggle" label="Pin" />
        <Toggle testID="toggle-pressed" pressed label="Pin" />
        <Input testID="field" accessibilityLabel="Name" />
        <Select testID="select" accessibilityLabel="Region" items={ITEMS} value="a" />
        <ListRow testID="row" title="Inbox" onPress={() => {}} />
        <ListRow testID="row-selected" title="Sent" selected onPress={() => {}} />
        <Badge testID="badge-soft" label="Draft" />
        <Badge testID="badge-solid" variant="solid" label="Draft" />
        <Button testID="open" label="Open" onPress={() => open.set(true)} />
        <Dialog testID="dialog" title="Pair new device" open={open()} onOpenChange={(event) => open.set(event.open)} />
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

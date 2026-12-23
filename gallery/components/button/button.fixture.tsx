// Buttons under the theme the test names in storage ("apple", else Shell UI).

import { mount, signal, Storage, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Button, Icon } from "xshell-ui";
import apple from "xshell-ui/themes/apple";
import shellUi from "xshell-ui/themes/shellui";
import winui from "xshell-ui/themes/winui";

function Fixture() {
  const ready = signal(false);
  const count = signal(0);
  void Storage.getItem("theme").then((name) => {
    applyTheme(name === "apple" ? apple : name === "winui" ? winui : shellUi);
    ready.set(true);
  });
  const add = (n: number) => () => count.update((c) => c + n);
  return (
    <If when={ready()}>
      <View class="bg-background flex-1 items-start gap-2 p-4">
        <Button testID="primary" variant="primary" label="Save" onPress={add(1)} />
        <Button testID="secondary" label="Cancel" onPress={add(10)} />
        <Button testID="outline" variant="outline" label="Outline" />
        <Button testID="plain" variant="ghost" label="Skip" />
        <Button testID="ghost-save" variant="ghost" label="Save" />
        <Button testID="with-icon" variant="primary" label="Save" icon={<Icon name="plus" />} />
        <Button testID="destructive" variant="destructive" label="Delete" />
        <Button testID="glass-secondary" material="glass" label="Glass" onPress={add(10000)} />
        <Button testID="glass-clear" material="glass-clear" label="Clear" />
        <Button testID="glass-primary" variant="primary" material label="Glass Save" />
        <Button testID="disabled" label="Disabled" disabled onPress={add(100)} />
        <Button testID="busy" label="Saving" busy onPress={add(1000)} />
        <Text testID="count">{"count " + count()}</Text>
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

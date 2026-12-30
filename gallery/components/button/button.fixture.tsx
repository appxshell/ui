// Buttons under the theme ("apple", "winui", else Shell UI) in storage.

import { mount, signal, Storage, Text, View, type ViewRef } from "nsh";
import { Window } from "nsh/desktop";
import { applyPreferences, applyTheme, Button, Icon, IconButton } from "xshell-ui";
import apple from "xshell-ui/themes/apple";
import shellUi from "xshell-ui/themes/shellui";
import winui from "xshell-ui/themes/winui";

function Fixture() {
  const ready = signal(false);
  const count = signal(0);
  const refNode = signal<ViewRef | null>(null);
  const iconRef = signal<ViewRef | null>(null);
  const iconClicks = signal(0);
  const baseEvents = signal(0);
  const blockedEvents = signal(0);
  void Storage.getItem("theme").then((name) => {
    applyTheme(name === "apple" ? apple : name === "winui" ? winui : shellUi);
    ready.set(true);
  });
  const add = (n: number) => () => count.update((c) => c + n);
  return (
    <If when={ready()}>
      <View class="bg-background flex-1 items-start gap-2 p-4">
        <Button testID="primary" variant="primary" label="Save" onPress={add(1)} ref={refNode} />
        <Button
          testID="secondary"
          label="Cancel"
          onPress={add(10)}
          onPressDown={() => baseEvents.update((n) => n + 1)}
        />
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Button testID="focus-ref" label="Focus" onPress={() => refNode()?.focus()} />
          <IconButton
            testID="icon-ref"
            accessibilityLabel="Ref icon"
            icon={<Icon name="settings" />}
            ref={iconRef}
            onPress={() => iconClicks.update((n) => n + 1)}
          />
        </View>
        <Button testID="plain" variant="ghost" label="Skip" />
        <Button testID="ghost-save" variant="ghost" label="Save" />
        <Button
          testID="with-icon"
          variant="primary"
          label="Save"
          icon={<Icon name="plus" />}
          onPress={() => iconRef()?.focus()}
        />
        <Button testID="destructive" variant="destructive" label="Delete" />
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Button testID="glass" glass label="Share" />
          <Button testID="glass-primary" glass variant="primary" label="Done" />
          <Button testID="glass-clear" glass="clear" label="Clear" />
          <Button testID="contrast" label="Contrast" onPress={() => applyPreferences({ contrast: "high" })} />
        </View>
        <Button
          testID="disabled"
          label="Disabled"
          disabled
          onPress={add(100)}
          onPressDown={() => blockedEvents.update((n) => n + 1)}
        />
        <Button
          testID="busy"
          label="Saving"
          busy
          onPress={add(1000)}
          onPressDown={() => blockedEvents.update((n) => n + 1)}
        />
        <Button testID="pending" label="Sync" onPress={() => new Promise((done) => setTimeout(done, 300))} />
        <Button testID="after-pending" label="Next" onPress={add(10_000)} />
        <Text testID="count">{"count " + count()}</Text>
        <Text testID="ref-state">
          {`refs ${refNode() ? "set" : "none"} ${iconRef() ? "set" : "none"} icon ${iconClicks()} base ${baseEvents()} blocked ${blockedEvents()}`}
        </Text>
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

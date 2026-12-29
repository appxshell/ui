// Shortcut recorders under the theme (else Shell UI) in storage.

import { mount, signal, Storage, Text, View, type ViewRef } from "nsh";
import { Window } from "nsh/desktop";
import { applyPreferences, applyTheme, Button, Field, FieldError, FieldLabel, Input, ShortcutInput } from "xshell-ui";
import apple from "xshell-ui/themes/apple";
import material from "xshell-ui/themes/material";
import shellUi from "xshell-ui/themes/shellui";
import winui from "xshell-ui/themes/winui";

const THEMES = { shellui: shellUi, apple, material, winui };

function Fixture() {
  const ready = signal(false);
  const binding = signal("ctrl+shift+k");
  const other = signal("ctrl+k");
  const fieldOn = signal(false);
  const refNode = signal<ViewRef | null>(null);
  void Storage.getItem("theme").then((name) => {
    applyTheme(THEMES[name as keyof typeof THEMES] ?? shellUi);
    ready.set(true);
  });
  return (
    <If when={ready()}>
      <View class="bg-background flex-1 gap-3 p-4">
        <ShortcutInput
          testID="main"
          accessibilityLabel="Quick connect"
          value={binding()}
          onChange={({ value: v }) => binding.set(v)}
          ref={refNode}
        />
        <ShortcutInput testID="empty" accessibilityLabel="Toggle split" placeholder="Record key…" />
        <ShortcutInput testID="default-empty" accessibilityLabel="Default empty" />
        <Button testID="locale-zh" label="中文" onPress={() => applyPreferences({ locale: "zh-CN" })} />
        <Field testID="conflict">
          <FieldLabel>Conflict</FieldLabel>
          <ShortcutInput testID="invalid" accessibilityLabel="Conflicting command" defaultValue="ctrl+w" />
          <FieldError>Already bound to Close Tab</FieldError>
        </Field>
        <ShortcutInput testID="disabled" accessibilityLabel="Locked binding" defaultValue="ctrl+q" disabled />
        <Field testID="field">
          <FieldLabel testID="field-label">Field shortcut</FieldLabel>
          <ShortcutInput testID="field-named" value={other()} onChange={({ value: v }) => other.set(v)} />
        </Field>
        <Field testID="disabled-field" disabled>
          <FieldLabel testID="disabled-field-label">Field disabled shortcut</FieldLabel>
          <ShortcutInput testID="field-disabled" defaultValue="ctrl+q" />
        </Field>
        <Field testID="toggle-field">
          <FieldLabel>Switch field shortcut</FieldLabel>
          <ShortcutInput
            testID="field-toggle"
            value={fieldOn() ? "" : "ctrl+k"}
            onChange={({ value: v }) => fieldOn.set(v !== "")}
          />
        </Field>
        <View testID="narrow" class="w-6">
          <ShortcutInput
            testID="narrow-input"
            accessibilityLabel="Narrow binding"
            defaultValue="ctrl+shift+alt+meta+k"
          />
        </View>
        <Input testID="reference" accessibilityLabel="Reference field" />
        <Button testID="focus-ref" label="Focus ref" onPress={() => refNode()?.focus()} />
        <Text testID="value">{`binding ${binding() || "empty"}`}</Text>
        <Text testID="extra">{`other ${other()} toggle ${fieldOn() ? "on" : "off"}`}</Text>
        <Text testID="ref-state">{refNode() ? "ref set" : "ref none"}</Text>
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

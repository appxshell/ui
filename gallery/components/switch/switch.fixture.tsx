import { mount, signal, Storage, Text, View, type ViewRef } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Button, Field, FieldError, FieldLabel, Switch } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";
import winui from "xshell-ui/themes/winui";

function Fixture() {
  const ready = signal(false);
  const on = signal(false);
  const fieldOn = signal(false);
  const multiCount = signal(0);
  const disabledCount = signal(0);
  const refNode = signal<ViewRef | null>(null);
  void Storage.getItem("theme").then((name) => {
    applyTheme(name === "winui" ? winui : shellUi);
    ready.set(true);
  });
  return (
    <If when={ready()}>
      <View class="bg-background flex-1 gap-3 p-4">
        <Field orientation="horizontal">
          <Switch testID="main" checked={on()} onChange={({ checked: v }) => on.set(v)} ref={refNode} />
          <FieldLabel>Auto relay</FieldLabel>
        </Field>
        <Field testID="invalid-field">
          <FieldLabel>Required consent</FieldLabel>
          <Switch testID="invalid" checked={false} />
          <FieldError>Consent required</FieldError>
        </Field>
        <Switch testID="disabled" accessibilityLabel="Locked" checked disabled />
        <Field testID="field">
          <FieldLabel testID="field-label">Field controlled switch</FieldLabel>
          <Switch testID="field-named" checked={fieldOn()} onChange={({ checked: v }) => fieldOn.set(v)} />
        </Field>
        <Field testID="accessible">
          <FieldLabel>Accessible switch</FieldLabel>
          <Switch testID="own-accessible" accessibilityLabel="Explicit name" checked={false} />
        </Field>
        <Field testID="disabled-field" disabled>
          <FieldLabel testID="disabled-field-label">Disabled switch field</FieldLabel>
          <Switch testID="field-disabled" checked={false} onChange={() => disabledCount.set(disabledCount() + 1)} />
        </Field>
        <Field testID="multi">
          <FieldLabel testID="multi-label">Multi switch field</FieldLabel>
          <Switch testID="multi-a" checked={false} onChange={() => multiCount.set(multiCount() + 1)} />
          <Switch testID="multi-b" checked={false} onChange={() => multiCount.set(multiCount() + 1)} />
        </Field>
        <Button testID="focus-ref" label="Focus ref" onPress={() => refNode()?.focus()} />
        <Text testID="state">{on() ? "state on" : "state off"}</Text>
        <Text testID="field-state">{`field ${fieldOn() ? "on" : "off"} multi ${multiCount()} disabled ${disabledCount()}`}</Text>
        <Text testID="ref-state">{refNode() ? "ref set" : "ref none"}</Text>
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

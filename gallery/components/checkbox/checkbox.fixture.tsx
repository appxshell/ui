import { mount, signal, Storage, Text, View, type ViewRef } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Button, Checkbox, CheckboxGroup, Field, FieldError, FieldLabel } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  const ready = signal(false);
  const checked = signal(false);
  const fieldChecked = signal(false);
  const groupValue = signal<string[]>([]);
  const disabledCount = signal(0);
  const refNode = signal<ViewRef | null>(null);
  void Storage.getItem("theme").then(() => {
    applyTheme(shellUi);
    ready.set(true);
  });
  return (
    <If when={ready()}>
      <View class="bg-background flex-1 gap-3 p-4">
        <Field orientation="horizontal">
          <Checkbox testID="main" checked={checked()} onChange={({ checked: v }) => checked.set(v)} ref={refNode} />
          <FieldLabel>Remember node</FieldLabel>
        </Field>
        <Checkbox testID="mixed" accessibilityLabel="Select all" indeterminate />
        <Field testID="invalid-field">
          <FieldLabel>Accept terms</FieldLabel>
          <Checkbox testID="invalid" />
          <FieldError>Must accept</FieldError>
        </Field>
        <Checkbox testID="disabled" accessibilityLabel="Disabled" disabled />
        <Field testID="field">
          <FieldLabel testID="field-label">Field controlled checkbox</FieldLabel>
          <Checkbox testID="field-named" checked={fieldChecked()} onChange={({ checked: v }) => fieldChecked.set(v)} />
        </Field>
        <Field testID="own-field">
          <FieldLabel>Own labelled card</FieldLabel>
          <Checkbox testID="own-label" variant="card" label="Own box" checked={false} />
        </Field>
        <Field testID="accessible">
          <FieldLabel>Accessible checkbox</FieldLabel>
          <Checkbox testID="own-accessible" accessibilityLabel="Explicit box" checked={false} />
        </Field>
        <Field testID="group-field">
          <FieldLabel testID="group-field-label">Checkbox group field</FieldLabel>
          <CheckboxGroup
            testID="group-named"
            value={groupValue()}
            onChange={({ value: v }) => groupValue.set(v)}
            items={[
              { value: "ssh", label: "SSH" },
              { value: "sftp", label: "SFTP" },
            ]}
          />
        </Field>
        <Field testID="disabled-field" disabled>
          <FieldLabel testID="disabled-field-label">Disabled checkbox field</FieldLabel>
          <Checkbox testID="field-disabled" checked={false} onChange={() => disabledCount.set(disabledCount() + 1)} />
        </Field>
        <Button testID="focus-ref" label="Focus ref" onPress={() => refNode()?.focus()} />
        <Text testID="state">{checked() ? "checked yes" : "checked no"}</Text>
        <Text testID="field-state">{`field ${fieldChecked() ? "yes" : "no"} group ${groupValue().length} disabled ${disabledCount()}`}</Text>
        <Text testID="ref-state">{refNode() ? "ref set" : "ref none"}</Text>
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

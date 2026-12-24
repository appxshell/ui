import { mount, signal, Storage, Text, View, type ViewRef } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Button, Checkbox, CheckboxGroup, Field } from "xshell-ui";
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
        <Checkbox
          testID="main"
          label="Remember node"
          checked={checked()}
          onChange={({ checked: v }) => checked.set(v)}
          ref={refNode}
        />
        <Checkbox testID="mixed" label="Select all" indeterminate />
        <Field testID="invalid-field" label="Terms" error="Must accept">
          <Checkbox testID="invalid" label="Accept terms" />
        </Field>
        <Checkbox testID="disabled" label="Disabled" disabled />
        <Field testID="field" label="Field controlled checkbox">
          <Checkbox testID="field-named" checked={fieldChecked()} onChange={({ checked: v }) => fieldChecked.set(v)} />
        </Field>
        <Field testID="own-field" label="Own labelled checkbox">
          <Checkbox testID="own-label" label="Own box" checked={false} />
        </Field>
        <Field testID="accessible" label="Accessible checkbox">
          <Checkbox testID="own-accessible" accessibilityLabel="Explicit box" checked={false} />
        </Field>
        <Field testID="group-field" label="Checkbox group field">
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
        <Field testID="disabled-field" label="Disabled checkbox field" disabled>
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

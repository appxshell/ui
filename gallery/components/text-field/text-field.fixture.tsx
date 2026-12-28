// Text fields under the theme ("apple", else Shell UI) in storage. CSS paints a glass whose fill the tests can read.

import { mount, signal, Storage, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyPreferences, applyTheme, Field, TextField } from "xshell-ui";
import apple from "xshell-ui/themes/apple";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  const ready = signal(false);
  const name = signal("");
  const submitted = signal("");
  void Storage.getItem("theme").then((theme) => {
    applyPreferences({ material: { backend: "css" } });
    applyTheme(theme === "apple" ? apple : shellUi);
    ready.set(true);
  });
  return (
    <If when={ready()}>
      <View class="bg-background flex-1 gap-2 p-4">
        <TextField
          testID="name"
          accessibilityLabel="Name"
          placeholder="Your name"
          value={name()}
          onChange={({ value: v }) => name.set(v)}
          onSubmit={({ value: v }) => submitted.set(v)}
        />
        <TextField testID="plain" accessibilityLabel="Plain" />
        <TextField testID="several" accessibilityLabel="Several lines" multiline />
        <TextField testID="disabled" accessibilityLabel="Disabled" disabled defaultValue="Off" />
        <TextField testID="readonly" accessibilityLabel="Read only" readOnly defaultValue="Kept" />
        <TextField testID="invalid" accessibilityLabel="Invalid" invalid defaultValue="Wrong" />
        <TextField testID="slots" accessibilityLabel="Amount" leading={<Text>$</Text>} trailing={<Text>USD</Text>} />
        <Field testID="named-field" label="Display name">
          <TextField testID="field-named" />
        </Field>
        <Field testID="disabled-field" label="Locked name" disabled>
          <TextField testID="field-disabled" defaultValue="Locked" />
        </Field>
        <Field testID="focus-field" label="Focus target">
          <TextField testID="field-focus" />
        </Field>
        <Field testID="required-field" label="Required name" required>
          <TextField testID="required" />
        </Field>
        <Text testID="echo">{"name " + name()}</Text>
        <Text testID="submitted">{"submitted " + submitted()}</Text>
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

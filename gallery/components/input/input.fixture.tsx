// Text fields under the theme ("apple", else Shell UI) in storage.

import { mount, signal, Storage, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Field, FieldLabel, Input, Textarea } from "xshell-ui";
import apple from "xshell-ui/themes/apple";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  const ready = signal(false);
  const name = signal("");
  const submitted = signal("");
  const focusLog = signal("");
  void Storage.getItem("theme").then((theme) => {
    applyTheme(theme === "apple" ? apple : shellUi);
    ready.set(true);
  });
  return (
    <If when={ready()}>
      <View class="bg-background flex-1 gap-2 p-4">
        <Input
          testID="name"
          accessibilityLabel="Name"
          placeholder="Your name"
          value={name()}
          onChange={({ value: v }) => name.set(v)}
          onSubmit={({ value: v }) => submitted.set(v)}
        />
        <Input testID="search" accessibilityLabel="Search hosts" defaultValue="tokyo" clearable />
        <Input
          testID="plain"
          accessibilityLabel="Plain"
          onFocus={() => focusLog.set(focusLog() + " +plain")}
          onBlur={() => focusLog.set(focusLog() + " -plain")}
        />
        <Textarea
          testID="several"
          accessibilityLabel="Several lines"
          onFocus={() => focusLog.set(focusLog() + " +several")}
          onBlur={() => focusLog.set(focusLog() + " -several")}
        />
        <Input testID="disabled" accessibilityLabel="Disabled" disabled defaultValue="Off" />
        <Input testID="readonly" accessibilityLabel="Read only" readOnly defaultValue="Kept" />
        <Input testID="invalid" accessibilityLabel="Invalid" invalid defaultValue="Wrong" />
        <Input testID="slots" accessibilityLabel="Amount" leading={<Text>$</Text>} trailing={<Text>USD</Text>} />
        <Field testID="named-field">
          <FieldLabel>Display name</FieldLabel>
          <Input testID="field-named" />
        </Field>
        <Field testID="disabled-field" disabled>
          <FieldLabel testID="disabled-field-label">Locked name</FieldLabel>
          <Input testID="field-disabled" defaultValue="Locked" />
        </Field>
        <Field testID="focus-field">
          <FieldLabel testID="focus-field-label">Focus target</FieldLabel>
          <Input testID="field-focus" />
        </Field>
        <Field testID="required-field" required>
          <FieldLabel>Required name</FieldLabel>
          <Input testID="required" />
        </Field>
        <Text testID="echo">{"name " + name()}</Text>
        <Text testID="focus-log">{"focus" + focusLog()}</Text>
        <Text testID="submitted">{"submitted " + submitted()}</Text>
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

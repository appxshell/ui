// Text fields under the theme ("apple" or "material", else Shell UI) in storage.

import { type InputRef, mount, signal, Storage, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Button, Field, FieldLabel, Input, Textarea } from "xshell-ui";
import apple from "xshell-ui/themes/apple";
import material from "xshell-ui/themes/material";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  const ready = signal(false);
  const name = signal("");
  const submitted = signal("");
  const focusLog = signal("");
  const range = signal({ start: 0, end: 0 });
  const caret = signal(0);
  let rangeInput: InputRef | undefined;
  void Storage.getItem("theme").then((theme) => {
    applyTheme(theme === "apple" ? apple : theme === "material" ? material : shellUi);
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
        <Input
          testID="range"
          accessibilityLabel="Message"
          inputRef={(el) => (rangeInput = el)}
          onSelectionChange={(event) => range.set(event)}
          onCaretMove={({ pageBounds }) => caret.set(Math.round(pageBounds.origin.x))}
        />
        <Button testID="pick-start" label="Select the start" onPress={() => rangeInput?.setSelection(0, 2)} />
        <Text testID="range-echo">{`range ${range().start}-${range().end}`}</Text>
        <Text testID="caret-echo">{`${caret()}`}</Text>
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

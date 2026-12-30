// Fields of several lines beside one of a single line, and what the first one reports.

import { mount, signal, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Button, Field, FieldLabel, Input, Textarea } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

applyTheme(shellUi);

function Fixture() {
  const note = signal("");
  const submitted = signal(0);
  return (
    <View class="bg-background flex-1 gap-2 p-4">
      <Input testID="line" accessibilityLabel="Line" />
      <Field>
        <FieldLabel>Note</FieldLabel>
        <Textarea
          testID="note"
          value={note()}
          onChange={({ value }) => note.set(value)}
          onSubmit={() => submitted.set(submitted() + 1)}
        />
      </Field>
      <Textarea testID="tall" accessibilityLabel="Tall" minRows={3} />
      <Textarea testID="taller" accessibilityLabel="Taller" minRows={8} />
      <Button testID="clear" label="Clear" onPress={() => note.set("")} />
      <Text>{"submitted " + String(submitted())}</Text>
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

// Password fields: in a Field, disabled, and read-only.

import { mount, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Field, FieldLabel, PasswordInput } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  applyTheme(shellUi);
  return (
    <View class="bg-background flex-1 gap-3 p-4">
      <Field>
        <FieldLabel>Password</FieldLabel>
        <PasswordInput testID="password" defaultValue="hunter2" />
      </Field>
      <Field disabled>
        <FieldLabel>Locked password</FieldLabel>
        <PasswordInput testID="locked" />
      </Field>
      <PasswordInput testID="readonly" accessibilityLabel="Key" readOnly defaultValue="ed25519" />
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

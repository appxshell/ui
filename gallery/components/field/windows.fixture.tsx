// The same responsive Field in a wide first window and a narrow second one.

import { mount, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Field, FieldLabel, Input } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

applyTheme(shellUi);

const Form = (props: { name: string }) => (
  <View class="bg-background flex-1 p-4">
    <Field orientation="responsive">
      <FieldLabel testID={`${props.name}-label`}>Host</FieldLabel>
      <Input testID={`${props.name}-input`} class="w-40" />
    </Field>
  </View>
);

mount(() => (
  <>
    <Window id="main">
      <Form name="wide" />
    </Window>
    <Window id="narrow" defaultSize={{ width: 400, height: 500 }}>
      <Form name="narrow" />
    </Window>
  </>
));

// The form page, and what it saved.

import { mount, signal, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyPreferences, Text } from "xshell-ui";

import { FormPage } from "./FormPage";

function Fixture() {
  applyPreferences({ theme: "shellui" });
  const saved = signal("");
  return (
    <View class="flex-1">
      <Text testID="saved">{"saved " + saved()}</Text>
      <FormPage onSave={(draft) => saved.set(JSON.stringify(draft))} />
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

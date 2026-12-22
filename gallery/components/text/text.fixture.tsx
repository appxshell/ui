// Text across roles, tones and headings under the theme in storage.

import { mount, signal, Storage, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Text } from "xshell-ui";
import apple from "xshell-ui/themes/apple";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  const ready = signal(false);
  void Storage.getItem("theme").then((name) => {
    applyTheme(name === "apple" ? apple : shellUi);
    ready.set(true);
  });
  return (
    <If when={ready()}>
      <View class="bg-background flex-1 gap-2 p-4">
        <Text testID="display" role="display" headingLevel={1}>
          Display heading
        </Text>
        <Text testID="title" role="title" headingLevel={2}>
          Section title
        </Text>
        <Text testID="body">Body copy</Text>
        <Text testID="muted" tone="muted">
          Secondary note
        </Text>
        <Text testID="caption" role="caption" mono tabular>
          14 ms
        </Text>
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

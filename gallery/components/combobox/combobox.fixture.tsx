import { mount, signal, Text, untracked, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Combobox, Field, FieldLabel } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  untracked(() => applyTheme(shellUi));
  const region = signal<string | null>(null);
  const tags = signal<readonly string[]>(["tokyo"]);
  const items = [
    { value: "tokyo", label: "Tokyo", keywords: ["japan"] },
    { value: "singapore", label: "Singapore" },
    { value: "frankfurt", label: "Frankfurt", keywords: ["germany"] },
  ];
  return (
    <View class="bg-background flex-1 gap-3 p-4">
      <Combobox
        testID="one"
        accessibilityLabel="Region"
        items={items}
        value={region()}
        onChange={({ value }) => region.set(value)}
        cleanable
      />
      <Field>
        <FieldLabel>Regions</FieldLabel>
        <Combobox testID="several" multiple items={items} value={tags()} onChange={({ value }) => tags.set(value)} />
      </Field>
      <Combobox testID="off" accessibilityLabel="Off" items={items} disabled />
      <Text testID="region">{`region ${region() ?? "none"}`}</Text>
      <Text testID="tags">{`tags ${tags().join(",")}`}</Text>
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

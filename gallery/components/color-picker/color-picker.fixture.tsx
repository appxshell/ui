import { mount, signal, Text, untracked, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, ColorPicker, Field, FieldLabel } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  untracked(() => applyTheme(shellUi));
  const color = signal("#ff0000");
  const saved = signal("none");
  return (
    <View class="bg-background flex-1 gap-3 p-4" style={{ width: 300 }}>
      <Field>
        <FieldLabel>Accent</FieldLabel>
        <ColorPicker
          testID="picker"
          value={color()}
          onChange={(event) => color.set(event.formatted)}
          onChangeEnd={(event) => saved.set(event.formatted)}
          swatches={[
            { color: "#00ff00", name: "Green" },
            { color: "#0000ff", name: "Blue" },
          ]}
        />
      </Field>
      <Text testID="color">{`color ${color()}`}</Text>
      <Text testID="saved">{`saved ${saved()}`}</Text>
      <ColorPicker testID="clear" accessibilityLabel="Tint" defaultValue="#ff000080" alpha disabled />
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

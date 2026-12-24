import { mount, signal, Text, untracked, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyPreferences, applyTheme, Button, Field, ShortcutInput } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  untracked(() => applyTheme(shellUi));
  const binding = signal("ctrl+shift+k");
  return (
    <View class="bg-background flex-1 gap-3 p-4">
      <ShortcutInput
        testID="main"
        accessibilityLabel="Quick connect"
        value={binding()}
        onChange={({ value: v }) => binding.set(v)}
      />
      <ShortcutInput testID="empty" variant="soft" accessibilityLabel="Toggle split" placeholder="Record key…" />
      <ShortcutInput testID="default-empty" accessibilityLabel="Default empty" />
      <Button testID="locale-zh" label="中文" onPress={() => applyPreferences({ locale: "zh-CN" })} />
      <Field label="Conflict" error="Already bound to Close Tab">
        <ShortcutInput testID="invalid" accessibilityLabel="Conflicting command" defaultValue="ctrl+w" />
      </Field>
      <ShortcutInput testID="disabled" accessibilityLabel="Locked binding" defaultValue="ctrl+q" disabled />
      <Text testID="value">{`binding ${binding() || "empty"}`}</Text>
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

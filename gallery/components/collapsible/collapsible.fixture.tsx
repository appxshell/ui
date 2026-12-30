import { mount, signal, Text, untracked, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Button, Collapsible, Input } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  untracked(() => applyTheme(shellUi));
  const open = signal(false);
  const asked = signal(0);
  return (
    <View class="bg-background flex-1 gap-3 p-4">
      <Collapsible testID="own" title="Advanced" subtitle="Ports and proxies">
        <Input testID="port" accessibilityLabel="Port" />
      </Collapsible>
      <Collapsible testID="first" title="Shown at first" defaultOpen>
        <Text>First content</Text>
      </Collapsible>
      <Collapsible testID="kept" title="Kept by the app" open={open()} onOpenChange={() => asked.set(asked() + 1)}>
        <Text>Kept content</Text>
      </Collapsible>
      <Button testID="open" label="Open" onPress={() => open.set(true)} />
      <Collapsible testID="off" title="Off" disabled>
        <Text>Off content</Text>
      </Collapsible>
      <Text testID="asked">{`asked ${asked()}`}</Text>
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

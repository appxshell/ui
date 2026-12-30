// Tooltip acceptance fixture.

import { mount, signal, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Button, TooltipTrigger } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  applyTheme(shellUi);
  const shown = signal(false);
  const latency = signal(12);
  return (
    <View class="bg-background flex-1 items-start gap-4 p-6">
      <TooltipTrigger testID="tip" label="Copy SSH command" shortcut="mod+c" open={shown()}>
        <Button testID="toggle-tip" label="Hover me" onPress={() => shown.update((v) => !v)} />
      </TooltipTrigger>
      <TooltipTrigger testID="tip-disabled" label="Hidden hint" open disabled>
        <Button label="Disabled tip" />
      </TooltipTrigger>
      <TooltipTrigger
        open={shown()}
        placement="right"
        content={[latency()].map((ms) => (
          <Text>{`${ms} ms`}</Text>
        ))}
      >
        <Button testID="measure" label="Relay" onPress={() => latency.set(34)} />
      </TooltipTrigger>
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

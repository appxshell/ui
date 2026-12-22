// Tooltip acceptance fixture.

import { mount, signal, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Button, TooltipTrigger } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  applyTheme(shellUi);
  const shown = signal(false);
  return (
    <View class="bg-background flex-1 items-start gap-4 p-6">
      <TooltipTrigger testID="tip" label="Copy SSH command" shortcut="⌘C" open={shown()}>
        <Button testID="toggle-tip" label="Hover me" onPress={() => shown.update((v) => !v)} />
      </TooltipTrigger>
      <TooltipTrigger testID="tip-disabled" label="Hidden hint" open disabled>
        <Button label="Disabled tip" />
      </TooltipTrigger>
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

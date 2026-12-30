// Popover acceptance fixture.

import { type InputRef, mount, signal, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Button, Input, Popover, Text } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  applyTheme(shellUi);
  const open = signal(false);
  const side = signal("none");
  let search: InputRef | undefined;
  return (
    <View class="bg-background flex-1 items-start gap-4 p-6">
      <Popover
        testID="pop"
        open={open()}
        onOpenChange={(e) => open.set(e.open)}
        title="Relay status"
        description="End-to-end encrypted tunnel"
        trigger={<Button testID="pop-trigger" label="Inspect relay" />}
      >
        <Text>Region: Tokyo</Text>
      </Popover>
      <Popover trigger={<Button testID="find-trigger" label="Find" />} onOpen={() => search?.focus()}>
        <Input testID="find-field" accessibilityLabel="Find" inputRef={(el) => (search = el)} />
      </Popover>
      <View class="mt-auto">
        <Text>{`side ${side()}`}</Text>
        <Popover
          trigger={<Button testID="low-trigger" label="At the bottom" />}
          onPosition={(event) => side.set(event.placement)}
        >
          <Text testID="low-body">No room below</Text>
        </Popover>
      </View>
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

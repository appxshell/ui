import { mount, signal, Text, untracked, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Button, ResizablePanel, ResizablePanelGroup } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  untracked(() => applyTheme(shellUi));
  const sizes = signal("none");
  const shown = signal(true);
  return (
    <View class="bg-background flex-1 gap-3 p-4">
      <View style={{ height: 200, width: 600 }}>
        <ResizablePanelGroup
          testID="group"
          onResize={(event) => sizes.set(event.sizes.map((size) => Math.round(size)).join(","))}
        >
          <ResizablePanel testID="side" size={200} minSize={120} maxSize={300} fixed visible={shown()}>
            <Text>Side</Text>
          </ResizablePanel>
          <ResizablePanel testID="main">
            <Text>Main</Text>
          </ResizablePanel>
        </ResizablePanelGroup>
      </View>
      <Button testID="hide" label="Hide" onPress={() => shown.set(!shown())} />
      <Text testID="sizes">{`sizes ${sizes()}`}</Text>
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

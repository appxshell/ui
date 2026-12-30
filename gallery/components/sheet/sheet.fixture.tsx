// Sheet acceptance fixture: verifies drawer open/close and hidden title-bar traffic-light clearance.

import { mount, signal, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Button, Sheet, type SheetSide } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  applyTheme(shellUi);
  const open = signal(false);
  const editing = signal(false);
  const leaving = signal(0);
  const side = signal<SheetSide>("right");
  return (
    <View class="bg-background flex-1 items-start gap-4 p-6 pt-14">
      <View class="flex-row gap-2">
        <Button
          testID="open-sheet"
          label="Open right"
          onPress={() => {
            side.set("right");
            open.set(true);
          }}
        />
        <Button
          testID="open-left-sheet"
          label="Open left"
          onPress={() => {
            side.set("left");
            open.set(true);
          }}
        />
        <Button
          testID="open-top-sheet"
          label="Open top"
          onPress={() => {
            side.set("top");
            open.set(true);
          }}
        />
        <Button testID="open-edit" label="Edit" onPress={() => editing.set(true)} />
      </View>
      <Text>{`leaving ${leaving()}`}</Text>
      <Sheet
        testID="edit"
        open={editing()}
        onOpenChange={({ open: v }) => editing.set(v)}
        onCancel={() => leaving.update((n) => n + 1)}
        closeOnEscape={false}
        closeOnBackdropPress={false}
        closeOnSwipe={false}
        title="Edit host"
      />
      <Sheet testID="uncontrolled-sheet" side="bottom" defaultOpen title="Quick preview">
        <Text>Uncontrolled sheet content</Text>
      </Sheet>
      <Sheet
        testID="sheet"
        side={side()}
        open={open()}
        onOpenChange={({ open: v }) => open.set(v)}
        title="Connection inspector"
        description="Live WireGuard & SSH transport details"
        footer={<Button testID="sheet-done" variant="primary" label="Done" onPress={() => open.set(false)} />}
      >
        <View testID="sheet-body">
          <Text>Cipher: ChaCha20-Poly1305</Text>
        </View>
      </Sheet>
    </View>
  );
}

mount(() => (
  <Window id="main" titleBar={{ style: "hidden", height: 38 }}>
    {Fixture}
  </Window>
));

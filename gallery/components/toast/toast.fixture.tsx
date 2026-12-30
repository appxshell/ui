// Toast acceptance fixture.

import { mount, signal, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Button, toast, ToastViewport } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  applyTheme(shellUi);
  const undone = signal(false);
  const atLeft = signal(false);
  return (
    <View class="bg-background flex-1 items-start gap-4 p-6">
      <Button
        testID="push-success"
        label="Notify saved"
        onPress={() =>
          toast.success("Session saved", "Synced across 3 devices", {
            label: "Undo",
            onPress: () => undone.set(true),
          })
        }
      />
      <Button
        testID="push-error"
        variant="destructive"
        label="Notify error"
        onPress={() => toast.error("Handshake failed", "Peer key rejected")}
      />
      <Button
        testID="push-timed"
        label="Notify timed"
        onPress={() => toast.show({ title: "Timed toast", duration: 1000 })}
      />
      <Button testID="move-left" label="Move left" onPress={() => atLeft.set(true)} />
      <Button testID="clear-all" label="Clear all" onPress={() => toast.dismissAll()} />
      <Text testID="undone">{undone() ? "undone" : "ready"}</Text>
      <ToastViewport testID="toasts" placement={atLeft() ? "bottomLeft" : "bottomRight"} />
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

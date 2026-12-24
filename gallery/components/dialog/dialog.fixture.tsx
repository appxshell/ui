// Dialog acceptance fixture.

import { mount, signal, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyPreferences, applyTheme, Button, Dialog } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  applyTheme(shellUi);
  const open = signal(false);
  const alertOpen = signal(false);
  const confirmed = signal(false);
  return (
    <View class="bg-background flex-1 items-start gap-4 p-6">
      <Button testID="open-dialog" label="Open dialog" onPress={() => open.set(true)} />
      <Button testID="open-alert" label="Delete key" variant="destructive" onPress={() => alertOpen.set(true)} />
      <Text testID="status">{confirmed() ? "confirmed" : "idle"}</Text>

      <Dialog
        testID="dlg"
        open={open()}
        onOpenChange={({ open: v }) => open.set(v)}
        title="Pair new device"
        description="Verify the fingerprint before trusting this peer."
        footer={
          <>
            <Button label="Cancel" onPress={() => open.set(false)} />
            <Button
              testID="dlg-confirm"
              variant="primary"
              label="Trust peer"
              onPress={() => {
                confirmed.set(true);
                open.set(false);
              }}
            />
          </>
        }
      >
        <Button testID="dlg-locale-zh" label="中文" onPress={() => applyPreferences({ locale: "zh-CN" })} />
        <Button testID="dlg-locale-tw" label="繁體" onPress={() => applyPreferences({ locale: "zh-TW" })} />
        <Text>Fingerprint: ed25519:7f3a…9c10</Text>
      </Dialog>

      <Dialog
        testID="alert-dlg"
        role="alertdialog"
        style={{ maxWidth: 360 }}
        open={alertOpen()}
        onOpenChange={({ open: v }) => alertOpen.set(v)}
        title="Revoke host key?"
        description="This action cannot be undone."
        footer={
          <>
            <Button label="Keep" onPress={() => alertOpen.set(false)} />
            <Button variant="destructive" label="Revoke" onPress={() => alertOpen.set(false)} />
          </>
        }
      />
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

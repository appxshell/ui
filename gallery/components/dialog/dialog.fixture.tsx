// Dialog acceptance fixture.

import { mount, signal, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { AlertDialog, applyPreferences, applyTheme, Button, Dialog, Field, FieldLabel, Input } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  applyTheme(shellUi);
  const open = signal(false);
  const longOpen = signal(false);
  const draftOpen = signal(false);
  const discarding = signal(false);
  const confirmed = signal(false);
  return (
    <View class="bg-background flex-1 items-start gap-4 p-6">
      <Button testID="open-dialog" label="Open dialog" onPress={() => open.set(true)} />
      <Button testID="open-long" label="Read terms" onPress={() => longOpen.set(true)} />
      <Button testID="open-draft" label="New note" onPress={() => draftOpen.set(true)} />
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
        testID="long"
        open={longOpen()}
        onOpenChange={({ open: v }) => longOpen.set(v)}
        title="Terms"
        footer={<Button testID="long-accept" variant="primary" label="Accept" onPress={() => longOpen.set(false)} />}
      >
        {Array.from({ length: 60 }, (_, i) => (
          <Text>{`Clause ${i + 1}`}</Text>
        ))}
      </Dialog>

      <Dialog
        testID="draft"
        open={draftOpen()}
        onOpenChange={({ open: v }) => draftOpen.set(v)}
        onCancel={() => discarding.set(true)}
        closeOnEscape={false}
        closeOnBackdropPress={false}
        closeButton={false}
        title="New note"
      >
        <Field>
          <FieldLabel>Note</FieldLabel>
          <Input testID="draft-text" />
        </Field>
        <AlertDialog
          testID="discard"
          open={discarding()}
          onOpenChange={({ open: v }) => discarding.set(v)}
          title="Discard this note?"
          confirmLabel="Discard"
          destructive
          onConfirm={() => draftOpen.set(false)}
        />
      </Dialog>
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

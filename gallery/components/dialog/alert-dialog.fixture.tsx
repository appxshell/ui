// AlertDialog acceptance fixture.

import { mount, signal, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { AlertDialog, applyPreferences, applyTheme, Button, Field, FieldLabel, Input } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  applyTheme(shellUi);
  const revoking = signal(false);
  const answer = signal("none");
  const deleting = signal(false);
  const tries = signal(0);
  const wiping = signal(false);
  const typed = signal("");
  // The first try fails, the next succeeds.
  const remove = async () => {
    tries.set(tries() + 1);
    const failing = tries() === 1;
    await new Promise((done) => setTimeout(done, 300));
    if (failing) throw new Error("The server did not answer.");
  };
  return (
    <View class="bg-background flex-1 items-start gap-4 p-6">
      <Button testID="ask-revoke" label="Revoke" onPress={() => revoking.set(true)} />
      <Button testID="ask-delete" label="Delete" onPress={() => deleting.set(true)} />
      <Button testID="ask-wipe" label="Wipe" onPress={() => wiping.set(true)} />
      <Button testID="locale-zh" label="中文" onPress={() => applyPreferences({ locale: "zh-CN" })} />
      <Text testID="answer">{`answer ${answer()}`}</Text>

      <AlertDialog
        testID="revoke"
        open={revoking()}
        onOpenChange={({ open, reason }) => {
          revoking.set(open);
          answer.set(reason);
        }}
        title="Revoke this host key?"
        description="Hosts that trust it will ask again."
        confirmLabel="Revoke"
        destructive
      />
      <AlertDialog
        testID="delete"
        open={deleting()}
        onOpenChange={({ open }) => deleting.set(open)}
        title="Delete this project?"
        description="Its files are deleted for everyone on the team."
        confirmLabel="Delete"
        destructive
        onConfirm={remove}
      />
      <AlertDialog
        testID="wipe"
        open={wiping()}
        onOpenChange={({ open }) => wiping.set(open)}
        title="Wipe all keys?"
        description="There is no way to get them back."
        confirmLabel="Wipe keys"
        confirmDisabled={typed() !== "wipe"}
        destructive
      >
        <Field>
          <FieldLabel>Type wipe to continue</FieldLabel>
          <Input testID="wipe-word" value={typed()} onChange={({ value }) => typed.set(value)} />
        </Field>
      </AlertDialog>
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

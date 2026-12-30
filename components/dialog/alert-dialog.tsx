// AlertDialog: a question the user answers before an action continues, with its two buttons and the wait for the action.

import { cleanup, effect, type JSX, signal, type StyleProp, Text, untracked, type ViewStyle } from "nsh";
import { t } from "nsh/i18n";

import { Button } from "../button";
import { announceAlert, bindPress, type Glass, look } from "../core";
import { dialogLook } from "./look";
import { DialogPanel } from "./panel";

const MAX_WIDTH = 360;

export type AlertDialogProps = {
  /** Controlled open state. */
  open: boolean;
  /** Runs when it closes: `confirm` once `onConfirm` has succeeded, `cancel` for the cancel button and Escape. */
  onOpenChange?: (event: { open: boolean; reason: "confirm" | "cancel" }) => void;
  /** The question, naming what it is about: "Delete this project?". */
  title: string;
  /** What happens if the user agrees. */
  description?: string;
  /** What the user must do before agreeing, such as typing a name. */
  children?: JSX.Element;
  /** The agreeing button, named after the action: "Delete", not "OK". */
  confirmLabel: string;
  /** The other button (default "Cancel", in the app's language). */
  cancelLabel?: string;
  /** The action destroys something: draws the agreeing button as destructive. */
  destructive?: boolean;
  /** The user can't agree yet. */
  confirmDisabled?: boolean;
  /**
   * The action. A returned Promise keeps the dialog open until it settles. If it rejects, the dialog stays open and
   * shows the error's `message`, so throw one the user can read.
   */
  onConfirm?: () => unknown;
  /** Draws the dialog as glass. */
  glass?: Glass;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function AlertDialog(props: AlertDialogProps) {
  const running = signal(false);
  const failure = signal("");
  // Counts the questions asked, so an action that ends late does not close the next one.
  let asked = 0;
  const reset = () => {
    asked += 1;
    running.set(false);
    failure.set("");
  };
  effect(() => {
    if (props.open) untracked(reset);
    else asked += 1;
  });
  cleanup(() => void (asked += 1));

  const close = (reason: "confirm" | "cancel") => props.onOpenChange?.({ open: false, reason });
  const confirm = async () => {
    const question = asked;
    failure.set("");
    running.set(true);
    try {
      await props.onConfirm?.();
      if (question === asked) close("confirm");
    } catch (error) {
      if (question === asked) failure.set(error instanceof Error ? error.message : String(error));
    } finally {
      if (question === asked) running.set(false);
    }
  };
  announceAlert(failure);
  const partID = (name: string) => (props.testID === undefined ? undefined : `${props.testID}-${name}`);

  return (
    <DialogPanel
      role="alertdialog"
      open={props.open}
      onOpenChange={() => close("cancel")}
      closeOnEscape={!running()}
      closeOnBackdropPress={false}
      title={props.title}
      description={props.description}
      footer={
        <>
          <If when={failure()}>
            <Text role="alert" class={look(dialogLook, "error", {})} testID={partID("error")}>
              {failure()}
            </Text>
          </If>
          <Button
            label={props.cancelLabel ?? t("xshell-ui.cancel")}
            disabled={running()}
            testID={partID("cancel")}
            {...bindPress(() => close("cancel"))}
          />
          <Button
            variant={props.destructive ? "destructive" : "primary"}
            label={props.confirmLabel}
            disabled={props.confirmDisabled}
            busy={running()}
            testID={partID("confirm")}
            {...bindPress(() => void confirm())}
          />
        </>
      }
      maxWidth={MAX_WIDTH}
      glass={props.glass}
      class={props.class}
      style={props.style}
      testID={props.testID}
    >
      {props.children}
    </DialogPanel>
  );
}

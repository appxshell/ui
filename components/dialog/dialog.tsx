// Dialog: a focused task over the page, which the user may leave at any time.

import type { JSX, StyleProp, ViewStyle } from "nsh";
import type { DialogProps as BaseDialogProps } from "nsh/base";

import type { Glass } from "../core";
import { DialogPanel } from "./panel";

const MAX_WIDTH = 460;

export type DialogProps = {
  /** Controlled open state. */
  open: boolean;
  /** Runs when the user closes it: Escape, a press outside or the close button. */
  onOpenChange?: BaseDialogProps["onOpenChange"];
  /** Runs when the user tries to leave by Escape or a press outside, also when `closeOn*` refuses it. */
  onCancel?: () => void;
  /** Names the task. Also the dialog's name for screen readers. */
  title: string;
  /** What the task needs or does, read after the title. */
  description?: string;
  /** The task. It scrolls when it is too long, and the title and footer stay. */
  children?: JSX.Element;
  /** The buttons that finish the task, the main one last. */
  footer?: JSX.Element;
  /** Shows a close button beside the title (default `true`). */
  closeButton?: boolean;
  closeOnEscape?: boolean;
  closeOnBackdropPress?: boolean;
  /** Draws the dialog as glass. */
  glass?: Glass;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function Dialog(props: DialogProps) {
  const close = () => props.onOpenChange?.({ open: false, reason: "cancel" });
  return (
    <DialogPanel
      role="dialog"
      open={props.open}
      onOpenChange={props.onOpenChange}
      onCancel={props.onCancel}
      onClosePress={(props.closeButton ?? true) ? close : undefined}
      closeOnEscape={props.closeOnEscape ?? true}
      closeOnBackdropPress={props.closeOnBackdropPress ?? true}
      title={props.title}
      description={props.description}
      footer={props.footer}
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

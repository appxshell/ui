// Dialog: nsh/base Dialog wrapping a centered modal surface with scrim, focus trap,
// optional close button, alertdialog confirmation semantics, and platform-calibrated spring entrance.

import {
  cleanup,
  computed,
  createAnimatedValue,
  effect,
  type JSX,
  keyboardFrame,
  safeAreaInsets,
  type StyleProp,
  Text,
  untracked,
  View,
  type ViewStyle,
  windowSize,
} from "nsh";
import { Dialog as BaseDialog, type DialogProps as BaseDialogProps } from "nsh/base";

import { IconButton } from "../button";
import {
  animateSpring,
  besideHeading,
  bindPress,
  cx,
  fontWeightFor,
  iconSize,
  InsideTranslucent,
  look,
  modalChromeProps,
  OverlayMaterial,
  titleBarInset,
  uiString,
} from "../core";
import { Icon } from "../icon";
import { dialogLook, type DialogPart } from "./look";

const DEFAULT_MAX_WIDTH = 460;

export type DialogProps = {
  /** Controlled open state. */
  open: boolean;
  /** Runs when the user requests closing via Escape, backdrop press or the close button. */
  onOpenChange?: BaseDialogProps["onOpenChange"];
  /** Accessible dialog title shown at the top of the modal. */
  title: string;
  /** Optional supporting explanation read after the title. */
  description?: string;
  /** Modal body content. */
  children?: JSX.Element;
  /** Action buttons placed at the trailing edge of the footer. */
  footer?: JSX.Element;
  /** `"dialog"` (default) or `"alertdialog"` for urgent / destructive confirmations. */
  role?: "dialog" | "alertdialog";
  /** Shows a top-right dismiss button (default `true` for dialog, `false` for alertdialog). */
  closeButton?: boolean;
  closeOnEscape?: boolean;
  closeOnBackdropPress?: boolean;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function Dialog(props: DialogProps) {
  const insideTranslucent = InsideTranslucent();
  const chrome = computed(() => modalChromeProps(insideTranslucent()));
  const part = (name: DialogPart) => look(dialogLook, name, { translucent: chrome().translucent });
  const role = () => props.role ?? "dialog";
  const closeButtonVisible = () => props.closeButton ?? role() !== "alertdialog";
  const closeOnBackdrop = () => props.closeOnBackdropPress ?? role() !== "alertdialog";

  const enter = createAnimatedValue(untracked(() => (props.open ? 1 : 0)));
  let lastOpen = untracked(() => props.open);

  effect(() => {
    const next = props.open;
    if (next && !lastOpen) {
      lastOpen = true;
      enter.set(0);
      void animateSpring(enter, 1, "smooth");
    } else if (!next && lastOpen) {
      lastOpen = false;
    }
  });
  cleanup(() => void enter.stop());

  const panelScale = computed(() =>
    enter.interpolate({ inputRange: [0, 1], outputRange: [chrome().enterFrom.scale, 1] }),
  );
  const panelY = computed(() => enter.interpolate({ inputRange: [0, 1], outputRange: [chrome().enterFrom.y, 0] }));

  const insets = safeAreaInsets();
  const maxPanelHeight = () =>
    Math.max(
      0,
      windowSize().height -
        insets().top -
        titleBarInset("top") -
        Math.max(insets().bottom, keyboardFrame().height) -
        48,
    );

  return (
    <BaseDialog
      open={props.open}
      role={role()}
      animation="fade"
      accessibilityLabel={props.title}
      accessibilityDescription={props.description}
      closeOnEscape={props.closeOnEscape ?? true}
      closeOnBackdropPress={closeOnBackdrop()}
      onOpenChange={props.onOpenChange}
      testID={props.testID}
      backdropClass={part("backdrop")}
      backdropStyle={chrome().scrimStyle}
      class={part("center")}
    >
      <View
        testID={props.testID === undefined ? undefined : props.testID + "-panel"}
        class={cx(part("panel"), props.class)}
        style={[
          {
            maxWidth: DEFAULT_MAX_WIDTH,
            maxHeight: maxPanelHeight(),
            ...chrome().panelStyle,
            opacity: enter,
            transform: [{ scale: panelScale() }, { translateY: panelY() }],
          },
          props.style ?? null,
        ]}
        {...chrome().hostProps}
      >
        <OverlayMaterial translucent={chrome().translucent}>
          <View class={part("header")}>
            <View class={part("headerText")}>
              <Text
                role="header"
                accessibilityLevel={2}
                class={part("title")}
                style={{ fontWeight: fontWeightFor("title") }}
              >
                {props.title}
              </Text>
              <If when={props.description}>
                <Text class={part("description")}>{props.description}</Text>
              </If>
            </View>
            <If when={closeButtonVisible()}>
              <IconButton
                variant="ghost"
                class={part("close")}
                style={besideHeading("text-title")}
                accessibilityLabel={uiString("close")}
                icon={<Icon name="x" size={iconSize("sm")} tone="muted" />}
                testID={props.testID === undefined ? undefined : props.testID + "-close"}
                {...bindPress(() => props.onOpenChange?.({ open: false, reason: "cancel" }))}
              />
            </If>
          </View>

          <If when={props.children}>{(body) => <View class={part("body")}>{body()}</View>}</If>

          <If when={props.footer}>{(footer) => <View class={part("footer")}>{footer()}</View>}</If>
        </OverlayMaterial>
      </View>
    </BaseDialog>
  );
}

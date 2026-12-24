// Popover: nsh/base Popover wrapping an anchored float layer with platform-calibrated glass, shadow,
// entrance/exit choreography, and optional title/description header.

import { computed, type JSX, type StyleProp, Text, View, type ViewRef, type ViewStyle } from "nsh";
import { Popover as BasePopover, type PopoverProps as BasePopoverProps } from "nsh/base";

import { cx, fontWeightFor, InsideTranslucent, look, popupChromeProps } from "../core";
import { popoverLook, type PopoverPart } from "./look";

export type PopoverProps = {
  /** Element that opens and anchors the popover when pressed. */
  trigger: JSX.Element;
  /** Content rendered inside the popover panel. */
  children?: JSX.Element;
  /** Optional heading displayed at the top of the popover. */
  title?: string;
  /** Optional explanatory copy below the title. */
  description?: string;
  /** Controlled open state. */
  open?: boolean | null;
  defaultOpen?: boolean;
  onOpenChange?: BasePopoverProps["onOpenChange"];
  onOpen?: () => void;
  onClose?: () => void;
  onCancel?: () => void;
  /** Runs when NSH places or flips the popup, reporting final `placement`, `bounds`, and `available` room. */
  onPosition?: BasePopoverProps["onPosition"];
  placement?: BasePopoverProps["placement"];
  align?: BasePopoverProps["align"];
  offset?: number;
  margin?: number;
  anchor?: ViewRef | null;
  closeOnEscape?: boolean;
  closeOnPressOutside?: boolean;
  /** Optional minimum width in points (default 220). */
  minWidth?: number;
  /** Optional maximum width in points (default 340). */
  maxWidth?: number;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function Popover(props: PopoverProps) {
  const insideTranslucent = InsideTranslucent();
  const chrome = computed(() => popupChromeProps("popover", insideTranslucent()));
  const part = (name: PopoverPart) => look(popoverLook, name, { translucent: chrome().translucent });

  return (
    <BasePopover
      open={props.open}
      defaultOpen={props.defaultOpen}
      onOpenChange={props.onOpenChange}
      onOpen={props.onOpen}
      onClose={props.onClose}
      onCancel={props.onCancel}
      onPosition={props.onPosition}
      placement={props.placement ?? "bottom"}
      align={props.align ?? "center"}
      offset={props.offset ?? 6}
      margin={props.margin ?? 8}
      anchor={props.anchor}
      closeOnEscape={props.closeOnEscape}
      closeOnPressOutside={props.closeOnPressOutside}
      trigger={props.trigger}
      testID={props.testID}
      popupClass={cx(part("popup"), props.class)}
      popupStyle={[
        {
          minWidth: props.minWidth ?? 220,
          maxWidth: props.maxWidth ?? 340,
          ...chrome().popupStyle,
        },
        props.style ?? null,
      ]}
      popupStartingStyle={chrome().popupStartingStyle}
      popupEndingStyle={chrome().popupEndingStyle}
      popupMacos={chrome().popupMacos}
      popupWindows={chrome().popupWindows}
    >
      <InsideTranslucent.Provider value={() => chrome().translucent}>
        <If when={Boolean(props.title) || Boolean(props.description)}>
          <View class={part("header")}>
            <If when={props.title}>
              <Text
                role="header"
                accessibilityLevel={2}
                class={part("title")}
                style={{ fontWeight: fontWeightFor("title") }}
              >
                {props.title}
              </Text>
            </If>
            <If when={props.description}>
              <Text class={part("description")}>{props.description}</Text>
            </If>
          </View>
        </If>
        <If when={props.children}>{(body) => <View class={part("body")}>{body()}</View>}</If>
      </InsideTranslucent.Provider>
    </BasePopover>
  );
}

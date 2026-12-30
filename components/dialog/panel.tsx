// What Dialog and AlertDialog share: nsh/base Dialog with a scrim and a centered panel, whose header and footer stay
// in view while a long body scrolls.

import {
  cleanup,
  computed,
  createAnimatedValue,
  effect,
  type JSX,
  keyboardFrame,
  safeAreaInsets,
  Scroll,
  type StyleProp,
  Text,
  untracked,
  View,
  type ViewStyle,
} from "nsh";
import { Dialog as BaseDialog, type DialogProps as BaseDialogProps } from "nsh/base";
import { t } from "nsh/i18n";

import { IconButton } from "../button";
import {
  animateSpring,
  besideHeading,
  bindPress,
  createWindowSize,
  cx,
  fontWeightFor,
  type Glass,
  iconSize,
  look,
  modalChromeProps,
  RaisedContext,
  titleBarInset,
  ToolbarContext,
} from "../core";
import { Icon } from "../icon";
import { dialogLook, type DialogPart } from "./look";

export type DialogPanelProps = {
  role: "dialog" | "alertdialog";
  open: boolean;
  title: string;
  description?: string;
  children?: JSX.Element;
  footer?: JSX.Element;
  /** The close button is in the header, and calls this. */
  onClosePress?: () => void;
  closeOnEscape: boolean;
  closeOnBackdropPress: boolean;
  onOpenChange?: BaseDialogProps["onOpenChange"];
  onCancel?: () => void;
  maxWidth: number;
  glass?: Glass;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function DialogPanel(props: DialogPanelProps) {
  const chrome = computed(() => modalChromeProps(props.glass));
  const part = (name: DialogPart) => look(dialogLook, name, {});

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
  const windowSize = createWindowSize();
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
    <ToolbarContext.Provider value={null}>
      <BaseDialog
        open={props.open}
        role={props.role}
        animation="fade"
        accessibilityLabel={props.title}
        accessibilityDescription={props.description}
        closeOnEscape={props.closeOnEscape}
        closeOnBackdropPress={props.closeOnBackdropPress}
        onOpenChange={props.onOpenChange}
        onCancel={props.onCancel}
        testID={props.testID}
        backdropTestID={props.testID === undefined ? undefined : props.testID + "-backdrop"}
        backdropClass={part("backdrop")}
        backdropStyle={chrome().scrimStyle}
        class={part("center")}
        style={{ pointerEvents: "box-none" }}
      >
        <View
          testID={props.testID === undefined ? undefined : props.testID + "-panel"}
          class={cx(part("panel"), props.class)}
          style={[
            {
              maxWidth: props.maxWidth,
              maxHeight: maxPanelHeight(),
              ...chrome().panelStyle,
              opacity: enter,
              transform: [{ scale: panelScale() }, { translateY: panelY() }],
            },
            props.style ?? null,
          ]}
        >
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
            <If when={props.onClosePress}>
              <IconButton
                variant="ghost"
                style={besideHeading("text-title")}
                accessibilityLabel={t("xshell-ui.close")}
                icon={<Icon name="x" size={iconSize("sm")} tone="muted" />}
                testID={props.testID === undefined ? undefined : props.testID + "-close"}
                {...bindPress(() => props.onClosePress?.())}
              />
            </If>
          </View>

          <If when={props.children}>
            {(body) => (
              <Scroll class={part("scroll")} keyboardDismissMode="none" keyboardShouldPersistTaps="handled">
                <View class={part("body")}>
                  <RaisedContext.Provider value={() => true}>{body()}</RaisedContext.Provider>
                </View>
              </Scroll>
            )}
          </If>

          <If when={props.footer}>{(footer) => <View class={part("footer")}>{footer()}</View>}</If>
        </View>
      </BaseDialog>
    </ToolbarContext.Provider>
  );
}

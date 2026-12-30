// Sheet: nsh/base Sheet wrapping an edge-docked drawer (bottom swipeable drawer with grabber on touch,
// side or bottom panel on desktop) with safe-area insets and accessible close control.

import {
  computed,
  type JSX,
  keyboardFrame,
  safeAreaInsets,
  signal,
  type StyleProp,
  Text,
  untracked,
  View,
  type ViewStyle,
} from "nsh";
import { type OpenChangeReason, Sheet as BaseSheet, type SheetProps as BaseSheetProps } from "nsh/base";
import { t } from "nsh/i18n";

import { IconButton } from "../button";
import {
  besideHeading,
  bindPress,
  containerPadding,
  createWindowSize,
  cx,
  fontWeightFor,
  type Glass,
  grabberMetrics,
  iconSize,
  look,
  RaisedContext,
  sheetChromeProps,
  titleBarInset,
  ToolbarContext,
} from "../core";
import { Icon } from "../icon";
import { sheetLook, type SheetPart } from "./look";

export type SheetSide = "bottom" | "top" | "left" | "right";

export type SheetProps = {
  /** Controlled open state. */
  open?: boolean | null;
  defaultOpen?: boolean;
  /** Runs when the sheet opens or closes. */
  onOpenChange?: BaseSheetProps["onOpenChange"];
  /** Runs when the user tries to leave by Escape, a press outside or a swipe, also when `closeOn*` refuses it. */
  onCancel?: () => void;
  /** Screen edge the drawer docks to (default `"bottom"`). */
  side?: SheetSide;
  /** Accessible title shown at the top of the sheet. */
  title?: string;
  /** Optional subtitle below the title. */
  description?: string;
  children?: JSX.Element;
  footer?: JSX.Element;
  /** Shows a drag grabber handle at the top when `side="bottom"` (default `true`). */
  grabber?: boolean;
  /** Shows an explicit close button (default `true`, ensuring keyboard/screen-reader dismissal). */
  closeButton?: boolean;
  detents?: BaseSheetProps["detents"];
  detent?: BaseSheetProps["detent"];
  defaultDetent?: BaseSheetProps["defaultDetent"];
  onDetentChange?: BaseSheetProps["onDetentChange"];
  closeOnEscape?: boolean;
  closeOnBackdropPress?: boolean;
  closeOnSwipe?: boolean;
  /** Width in points for `"left"` / `"right"` side sheets (default 360). */
  width?: number;
  accessibilityLabel?: string;
  /** Draws the sheet as glass. */
  glass?: Glass;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function Sheet(props: SheetProps) {
  const innerOpen = signal(untracked(() => props.defaultOpen ?? false));
  const isControlled = () => props.open !== undefined && props.open !== null;
  const openState = () => (isControlled() ? Boolean(props.open) : innerOpen());
  const setOpen = (next: boolean, reason: OpenChangeReason = "cancel") => {
    if (!isControlled()) innerOpen.set(next);
    props.onOpenChange?.({ open: next, reason });
  };
  const side = (): SheetSide => props.side ?? "bottom";
  const isVerticalEdge = () => side() === "bottom" || side() === "top";
  const chrome = computed(() => sheetChromeProps(side(), props.glass));
  const part = (name: SheetPart) => look(sheetLook, name, {});
  const insets = safeAreaInsets();
  const windowSize = createWindowSize();

  const sizeStyle = (): ViewStyle => {
    const s = side();
    const area = insets();
    const win = windowSize();
    const kb = keyboardFrame();
    const barInset = titleBarInset(s);
    const pad = containerPadding();
    if (s === "bottom") {
      return {
        width: "100%",
        maxHeight: Math.max(0, win.height - (area.top + Math.max(0, kb.height - area.bottom) + barInset) - 24),
        paddingLeft: area.left + pad,
        paddingRight: area.right + pad,
        // Also while the keyboard is up: NSH lifts the panel by the keyboard less the safe area.
        paddingBottom: area.bottom + pad,
      };
    }
    if (s === "top") {
      return {
        width: "100%",
        maxHeight: Math.max(0, win.height - area.bottom - 24),
        paddingTop: area.top + pad + barInset,
        paddingLeft: area.left + pad,
        paddingRight: area.right + pad,
      };
    }
    return {
      ...(barInset > 0 ? { top: barInset } : {}),
      width: Math.min(props.width ?? 360, Math.max(240, win.width - 48)),
      maxWidth: "90%",
      paddingTop: area.top + pad,
      paddingBottom: area.bottom + pad,
      ...(s === "right"
        ? { paddingLeft: pad, paddingRight: area.right + pad }
        : { paddingLeft: area.left + pad, paddingRight: pad }),
    };
  };

  return (
    <ToolbarContext.Provider value={null}>
      <BaseSheet
        open={openState()}
        side={side()}
        detents={props.detents}
        detent={props.detent}
        defaultDetent={props.defaultDetent}
        onDetentChange={props.onDetentChange}
        closeOnEscape={props.closeOnEscape ?? true}
        closeOnBackdropPress={props.closeOnBackdropPress ?? true}
        closeOnSwipe={props.closeOnSwipe ?? side() === "bottom"}
        grabber={props.grabber ?? side() === "bottom"}
        grabberClass={part("grabber")}
        grabberContent={<View class={part("grabberBar")} style={grabberMetrics()} />}
        accessibilityLabel={props.accessibilityLabel ?? props.title ?? t("xshell-ui.sheet")}
        onOpenChange={(event) => setOpen(event.open, event.reason)}
        onCancel={props.onCancel}
        testID={props.testID}
        backdropClass={part("backdrop")}
        backdropStyle={chrome().scrimStyle}
        popupClass={cx(part("panel"), props.class)}
        popupStyle={[
          {
            ...chrome().panelStyle,
            ...sizeStyle(),
          },
          props.style ?? null,
        ]}
        footer={props.footer}
        footerClass={part("footer")}
      >
        <If when={Boolean(props.title) || Boolean(props.description) || (props.closeButton ?? true)}>
          <View class={part("header")}>
            <View class={part("headerText")}>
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
            <If when={props.closeButton ?? true}>
              <IconButton
                variant="ghost"
                style={besideHeading("text-title")}
                accessibilityLabel={t("xshell-ui.close")}
                icon={<Icon name="x" size={iconSize("sm")} tone="muted" />}
                testID={props.testID === undefined ? undefined : props.testID + "-close"}
                {...bindPress(() => setOpen(false, "cancel"))}
              />
            </If>
          </View>
        </If>
        <If when={props.children}>
          {(body) => (
            <View class={part("body")} style={isVerticalEdge() ? undefined : { flex: 1 }}>
              <RaisedContext.Provider value={() => true}>{body()}</RaisedContext.Provider>
            </View>
          )}
        </If>
      </BaseSheet>
    </ToolbarContext.Provider>
  );
}

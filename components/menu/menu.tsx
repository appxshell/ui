// Menu, ContextMenu, Submenu, MenuItem, MenuLabel & MenuSeparator:
// wraps nsh/base command menus with platform-calibrated popup/sheet chrome, keyboard navigation,
// check/radio/destructive items, shortcuts, and theme-aware selection marks.

import { computed, type JSX, type StyleProp, Text, View, type ViewStyle } from "nsh";
import {
  ContextMenu as BaseContextMenu,
  type ContextMenuProps as BaseContextMenuProps,
  Menu as BaseMenu,
  MenuItem as BaseMenuItem,
  type MenuItemProps as BaseMenuItemProps,
  type MenuProps as BaseMenuProps,
  MenuSeparator as BaseMenuSeparator,
  Submenu as BaseSubmenu,
  type SubmenuProps as BaseSubmenuProps,
} from "nsh/base";

import {
  createPopupChrome,
  currentControls,
  cx,
  fontWeightFor,
  ForegroundTokenContext,
  type Glass,
  grabberMetrics,
  haptic,
  iconSize,
  look,
  menuPresentation,
  popupHeadingWeight,
  rowGlyphToken,
  selectPopupMetrics,
  shortcutLabel,
} from "../core";
import { Icon } from "../icon";
import { menuLook, type MenuPart } from "./look";

/** What `header` shows: a string as the title of the menu, an element as it is. */
function HeaderContent(props: { content: JSX.Element }) {
  const part = (name: MenuPart) => look(menuLook, name, {});
  return typeof props.content === "string" ? (
    <Text
      role="header"
      accessibilityLevel={2}
      class={part("title")}
      style={{ ...selectPopupMetrics().rowInset, fontWeight: fontWeightFor("title") }}
    >
      {props.content}
    </Text>
  ) : (
    props.content
  );
}

export type MenuProps = {
  /** Element that opens the menu when pressed. */
  trigger: JSX.Element;
  /**
   * Above the items, and stays there while they scroll: a string is its title. It holds no controls, since the keys
   * stay with the items.
   */
  header?: JSX.Element;
  /** Menu items (`MenuItem`, `MenuLabel`, `MenuSeparator`, `Submenu`). */
  children?: JSX.Element;
  open?: boolean | null;
  defaultOpen?: boolean;
  presentation?: BaseMenuProps["presentation"];
  placement?: BaseMenuProps["placement"];
  align?: BaseMenuProps["align"];
  offset?: number;
  margin?: number;
  closeOnPressOutside?: boolean;
  onOpenChange?: BaseMenuProps["onOpenChange"];
  onOpen?: () => void;
  onClose?: () => void;
  onCancel?: () => void;
  /** Runs when NSH places or flips the popup, reporting final `placement`, `bounds`, and `available` room. */
  onPosition?: BaseMenuProps["onPosition"];
  minWidth?: number;
  /** Draws the menu as glass. */
  glass?: Glass;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function Menu(props: MenuProps) {
  const presentation = () => menuPresentation(props.presentation);
  const { chrome, onPosition } = createPopupChrome(() => ({
    glass: props.glass,
    rows: presentation(),
    placement: props.placement,
    align: props.align,
    onPosition: props.onPosition,
  }));
  const part = (name: MenuPart) => look(menuLook, name, {});
  const header = computed(() => props.header);

  return (
    <BaseMenu
      open={props.open}
      defaultOpen={props.defaultOpen}
      presentation={presentation()}
      placement={props.placement ?? "bottom"}
      align={props.align ?? "start"}
      offset={props.offset ?? 4}
      margin={props.margin ?? 8}
      closeOnPressOutside={props.closeOnPressOutside}
      onOpenChange={props.onOpenChange}
      onOpen={props.onOpen}
      onClose={props.onClose}
      onCancel={props.onCancel}
      onPosition={onPosition}
      trigger={props.trigger}
      header={header() ? <HeaderContent content={header()} /> : undefined}
      testID={props.testID}
      popupClass={cx(part("popup"), chrome().popupClass, props.class)}
      popupStyle={[{ ...chrome().popupStyle, minWidth: props.minWidth ?? 180 }, props.style ?? null]}
      popupStartingStyle={chrome().popupStartingStyle}
      popupEndingStyle={chrome().popupEndingStyle}
      backdropClass={part("backdrop")}
      backdropStyle={chrome().scrimStyle}
      grabber
      grabberClass={part("grabber")}
      grabberContent={<View class={part("grabberBar")} style={grabberMetrics()} />}
    >
      <View class={part("list")}>{props.children}</View>
    </BaseMenu>
  );
}

export type ContextMenuProps = {
  /** Area that opens the context menu on secondary click or long press. */
  trigger: JSX.Element;
  /**
   * Above the items, and stays there while they scroll: a string is its title. It holds no controls, since the keys
   * stay with the items.
   */
  header?: JSX.Element;
  /** Menu items (`MenuItem`, `MenuLabel`, `MenuSeparator`, `Submenu`). */
  children?: JSX.Element;
  open?: boolean | null;
  disabled?: boolean;
  presentation?: BaseContextMenuProps["presentation"];
  offset?: number;
  margin?: number;
  closeOnPressOutside?: boolean;
  onOpenChange?: BaseContextMenuProps["onOpenChange"];
  onOpen?: () => void;
  onClose?: () => void;
  onCancel?: () => void;
  /** Runs when NSH places or flips the popup, reporting final `placement`, `bounds`, and `available` room. */
  onPosition?: BaseContextMenuProps["onPosition"];
  minWidth?: number;
  /** Draws the menu as glass. */
  glass?: Glass;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function ContextMenu(props: ContextMenuProps) {
  const presentation = () => menuPresentation(props.presentation);
  const { chrome, onPosition } = createPopupChrome(() => ({
    glass: props.glass,
    rows: presentation(),
    onPosition: props.onPosition,
  }));
  const part = (name: MenuPart) => look(menuLook, name, {});
  const header = computed(() => props.header);

  return (
    <BaseContextMenu
      open={props.open}
      disabled={props.disabled}
      presentation={presentation()}
      offset={props.offset ?? 4}
      margin={props.margin ?? 8}
      closeOnPressOutside={props.closeOnPressOutside}
      onOpenChange={props.onOpenChange}
      onOpen={props.onOpen}
      onClose={props.onClose}
      onCancel={props.onCancel}
      onPosition={onPosition}
      trigger={props.trigger}
      header={header() ? <HeaderContent content={header()} /> : undefined}
      testID={props.testID}
      popupClass={cx(part("popup"), chrome().popupClass, props.class)}
      popupStyle={[{ ...chrome().popupStyle, minWidth: props.minWidth ?? 180 }, props.style ?? null]}
      popupStartingStyle={chrome().popupStartingStyle}
      popupEndingStyle={chrome().popupEndingStyle}
      backdropClass={part("backdrop")}
      backdropStyle={chrome().scrimStyle}
      grabber
      grabberClass={part("grabber")}
      grabberContent={<View class={part("grabberBar")} style={grabberMetrics()} />}
    >
      <View class={part("list")}>{props.children}</View>
    </BaseContextMenu>
  );
}

export type MenuItemProps = {
  /** Visible command label. */
  label: string;
  /** Optional leading icon. */
  icon?: JSX.Element;
  /** The keys that do the same, as `nsh/keymap` names them: `"mod+k"`. Only shown; the app binds them. */
  shortcut?: string;
  /** Runs when the item is chosen. */
  onSelect?: () => void;
  /** Checked state for checkable / radio menu items. */
  checked?: boolean;
  /** Set `"menuitemradio"` for mutually exclusive options. */
  role?: BaseMenuItemProps["role"];
  destructive?: boolean;
  disabled?: boolean;
  /** Choosing it closes the menu (default `true`, and `false` for an item with `checked`, so several can be set). */
  closeOnSelect?: boolean;
  accessibilityLabel?: string;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

/** A glyph of a row in a color of its own, and in the row's text color while a primary highlight lies under it. */
function Glyph(props: { token: string; children?: JSX.Element }) {
  const part = (name: MenuPart) => look(menuLook, name, {});
  const token = () => props.token;
  return (
    <>
      <View class={part("itemGlyph")}>
        <ForegroundTokenContext.Provider value={token}>{props.children}</ForegroundTokenContext.Provider>
      </View>
      <If when={currentControls().menuHighlight === "primary"}>
        <View class={part("itemGlyphLit")}>
          <ForegroundTokenContext.Provider value={() => "primary-foreground"}>
            {props.children}
          </ForegroundTokenContext.Provider>
        </View>
      </If>
    </>
  );
}

export function MenuItem(props: MenuItemProps) {
  const part = (name: MenuPart) => look(menuLook, name, {});
  const usePill = () => Boolean(part("itemPill"));

  return (
    <BaseMenuItem
      checked={props.checked}
      role={props.role}
      destructive={props.destructive}
      disabled={props.disabled}
      closeOnSelect={props.closeOnSelect ?? props.checked === undefined}
      accessibilityLabel={props.accessibilityLabel ?? props.label}
      onSelect={() => {
        haptic("selection");
        props.onSelect?.();
      }}
      testID={props.testID}
      class={cx(part("item"), props.class)}
      style={[selectPopupMetrics().row, selectPopupMetrics().rowInset, props.style ?? null]}
    >
      <If when={usePill() && props.checked}>
        <View class={part("itemPill")} />
      </If>
      <If when={props.icon}>
        <Glyph token={props.destructive ? "destructive-ink" : rowGlyphToken(currentControls())}>{props.icon}</Glyph>
      </If>
      <Text class={part("itemLabel")} style={selectPopupMetrics().rowLabel}>
        {props.label}
      </Text>
      <If when={props.shortcut}>
        <Text class={part("itemShortcut")} style={{ writingDirection: "ltr" }}>
          {shortcutLabel(props.shortcut!)}
        </Text>
      </If>
      <If when={!usePill() && props.checked}>
        <Glyph token={props.destructive ? "destructive-ink" : "primary-ink"}>
          <Icon name="check" size={iconSize("sm")} />
        </Glyph>
      </If>
    </BaseMenuItem>
  );
}

export type MenuLabelProps = {
  label: string;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function MenuLabel(props: MenuLabelProps) {
  const part = (name: MenuPart) => look(menuLook, name, {});
  return (
    <Text
      testID={props.testID}
      class={cx(part("label"), props.class)}
      style={[selectPopupMetrics().rowInset, { fontWeight: popupHeadingWeight() }, props.style ?? null]}
    >
      {props.label}
    </Text>
  );
}

export type MenuSeparatorProps = {
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function MenuSeparator(props: MenuSeparatorProps = {}) {
  const part = (name: MenuPart) => look(menuLook, name, {});
  return <BaseMenuSeparator testID={props.testID} class={cx(part("separator"), props.class)} style={props.style} />;
}

export type SubmenuProps = {
  /** Trigger row label inside the parent menu. */
  label: string;
  /** Optional leading icon on the trigger row. */
  icon?: JSX.Element;
  /** Nested menu items. */
  children?: JSX.Element;
  open?: boolean | null;
  disabled?: boolean;
  offset?: number;
  onOpenChange?: BaseSubmenuProps["onOpenChange"];
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function Submenu(props: SubmenuProps) {
  const part = (name: MenuPart) => look(menuLook, name, {});

  return (
    <BaseSubmenu
      open={props.open}
      disabled={props.disabled}
      offset={props.offset ?? 4}
      onOpenChange={props.onOpenChange}
      testID={props.testID}
      trigger={
        <BaseMenuItem
          disabled={props.disabled}
          accessibilityLabel={props.label}
          class={cx(part("item"), props.class)}
          style={[selectPopupMetrics().row, selectPopupMetrics().rowInset, props.style ?? null]}
        >
          <If when={props.icon}>
            <Glyph token={rowGlyphToken(currentControls())}>{props.icon}</Glyph>
          </If>
          <Text class={part("itemLabel")} style={selectPopupMetrics().rowLabel}>
            {props.label}
          </Text>
          <Glyph token={rowGlyphToken(currentControls())}>
            <Icon name="chevron-right" size={iconSize("sm")} />
          </Glyph>
        </BaseMenuItem>
      }
      back={
        <View class={part("submenuBack")} style={selectPopupMetrics().rowInset}>
          <Icon name="chevron-left" size={iconSize("sm")} tone="muted" />
          <Text class={part("itemLabel")} style={{ fontWeight: fontWeightFor("label") }}>
            {props.label}
          </Text>
        </View>
      }
    >
      <View class={part("list")}>{props.children}</View>
    </BaseSubmenu>
  );
}

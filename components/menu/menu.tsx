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
  cx,
  fontWeightFor,
  grabberMetrics,
  haptic,
  iconSize,
  InsideTranslucent,
  look,
  popupChromeProps,
  selectPopupMetrics,
} from "../core";
import { Icon } from "../icon";
import { menuLook, type MenuPart } from "./look";

export type MenuProps = {
  /** Element that opens the menu when pressed. */
  trigger: JSX.Element;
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
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function Menu(props: MenuProps) {
  const insideTranslucent = InsideTranslucent();
  const chrome = computed(() => popupChromeProps("menu", insideTranslucent()));
  const part = (name: MenuPart) => look(menuLook, name, { translucent: chrome().translucent });

  return (
    <BaseMenu
      open={props.open}
      defaultOpen={props.defaultOpen}
      presentation={props.presentation ?? "auto"}
      placement={props.placement ?? "bottom"}
      align={props.align ?? "start"}
      offset={props.offset ?? 4}
      margin={props.margin ?? 8}
      closeOnPressOutside={props.closeOnPressOutside}
      onOpenChange={props.onOpenChange}
      onOpen={props.onOpen}
      onClose={props.onClose}
      onCancel={props.onCancel}
      onPosition={props.onPosition}
      trigger={props.trigger}
      testID={props.testID}
      popupClass={cx(part("popup"), props.class)}
      popupStyle={[{ minWidth: props.minWidth ?? 180, ...chrome().popupStyle }, props.style ?? null]}
      popupStartingStyle={chrome().popupStartingStyle}
      popupEndingStyle={chrome().popupEndingStyle}
      popupMacos={chrome().popupMacos}
      popupWindows={chrome().popupWindows}
      backdropClass={part("backdrop")}
      backdropStyle={chrome().scrimStyle}
      grabber
      grabberClass={part("grabber")}
      grabberContent={<View class={part("grabberBar")} style={grabberMetrics()} />}
    >
      <InsideTranslucent.Provider value={() => chrome().translucent}>{props.children}</InsideTranslucent.Provider>
    </BaseMenu>
  );
}

export type ContextMenuProps = {
  /** Area that opens the context menu on secondary click or long press. */
  trigger: JSX.Element;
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
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function ContextMenu(props: ContextMenuProps) {
  const insideTranslucent = InsideTranslucent();
  const chrome = computed(() => popupChromeProps("menu", insideTranslucent()));
  const part = (name: MenuPart) => look(menuLook, name, { translucent: chrome().translucent });

  return (
    <BaseContextMenu
      open={props.open}
      disabled={props.disabled}
      presentation={props.presentation ?? "auto"}
      offset={props.offset ?? 4}
      margin={props.margin ?? 8}
      closeOnPressOutside={props.closeOnPressOutside}
      onOpenChange={props.onOpenChange}
      onOpen={props.onOpen}
      onClose={props.onClose}
      onCancel={props.onCancel}
      onPosition={props.onPosition}
      trigger={props.trigger}
      testID={props.testID}
      popupClass={cx(part("popup"), props.class)}
      popupStyle={[{ minWidth: props.minWidth ?? 180, ...chrome().popupStyle }, props.style ?? null]}
      popupStartingStyle={chrome().popupStartingStyle}
      popupEndingStyle={chrome().popupEndingStyle}
      popupMacos={chrome().popupMacos}
      popupWindows={chrome().popupWindows}
      backdropClass={part("backdrop")}
      backdropStyle={chrome().scrimStyle}
      grabber
      grabberClass={part("grabber")}
      grabberContent={<View class={part("grabberBar")} style={grabberMetrics()} />}
    >
      <InsideTranslucent.Provider value={() => chrome().translucent}>{props.children}</InsideTranslucent.Provider>
    </BaseContextMenu>
  );
}

export type MenuItemProps = {
  /** Visible command label. */
  label: string;
  /** Optional leading icon. */
  icon?: JSX.Element;
  /** Optional trailing keyboard shortcut text (e.g. `"⌘K"`). */
  shortcut?: string;
  /** Runs when the item is chosen. */
  onSelect?: () => void;
  /** Checked state for checkable / radio menu items. */
  checked?: boolean;
  /** Set `"menuitemradio"` for mutually exclusive options. */
  role?: BaseMenuItemProps["role"];
  destructive?: boolean;
  disabled?: boolean;
  closeOnSelect?: boolean;
  accessibilityLabel?: string;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function MenuItem(props: MenuItemProps) {
  const part = (name: MenuPart) => look(menuLook, name, {});
  const usePill = () => Boolean(part("itemPill"));

  return (
    <BaseMenuItem
      checked={props.checked}
      role={props.role}
      destructive={props.destructive}
      disabled={props.disabled}
      closeOnSelect={props.closeOnSelect}
      accessibilityLabel={props.accessibilityLabel ?? props.label}
      onSelect={() => {
        haptic("selection");
        props.onSelect?.();
      }}
      testID={props.testID}
      class={cx(part("item"), props.class)}
      style={[{ minHeight: selectPopupMetrics().rowMinHeight }, props.style ?? null]}
    >
      <If when={usePill() && props.checked}>
        <View class={part("itemPill")} />
      </If>
      <If when={props.icon}>{(el) => <View class={part("itemIcon")}>{el()}</View>}</If>
      <Text class={part("itemLabel")} style={{ numberOfLines: 1 }}>
        {props.label}
      </Text>
      <If when={props.shortcut}>
        <Text class={part("itemShortcut")}>{props.shortcut}</Text>
      </If>
      <If when={!usePill() && props.checked}>
        <View class={part("itemCheck")}>
          <Icon name="check" size={iconSize("sm")} tone={props.destructive ? "destructive" : "accent"} />
        </View>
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
      style={[{ fontWeight: fontWeightFor("label") }, props.style ?? null]}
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
          style={[{ minHeight: selectPopupMetrics().rowMinHeight }, props.style ?? null]}
        >
          <If when={props.icon}>{(el) => <View class={part("itemIcon")}>{el()}</View>}</If>
          <Text class={part("itemLabel")} style={{ numberOfLines: 1 }}>
            {props.label}
          </Text>
          <Icon name="chevron-right" size={iconSize("sm")} tone="muted" />
        </BaseMenuItem>
      }
      back={
        <View class={part("submenuBack")}>
          <Icon name="chevron-left" size={iconSize("sm")} tone="muted" />
          <Text class={part("itemLabel")} style={{ fontWeight: fontWeightFor("label") }}>
            {props.label}
          </Text>
        </View>
      }
    >
      {props.children}
    </BaseSubmenu>
  );
}

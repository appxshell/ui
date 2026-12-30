// Toolbar: nsh/base Toolbar, a set of controls that is one stop of the Tab key, whose arrow keys move among them.

import { context, type JSX, type StyleProp, type ViewStyle } from "nsh";
import {
  Toolbar as BaseToolbar,
  ToolbarGroup as BaseToolbarGroup,
  ToolbarSeparator as BaseToolbarSeparator,
} from "nsh/base";

import { cx, look } from "../core";
import { toolbarLook, type ToolbarOrientation, type ToolbarPart } from "./look";

const OrientationContext = context<() => ToolbarOrientation>(() => "horizontal");

export type ToolbarProps = {
  /** What the controls are for: "Formatting". */
  accessibilityLabel: string;
  /** The direction its items run in (default `"horizontal"`). */
  orientation?: ToolbarOrientation;
  /** Disables every item. */
  disabled?: boolean;
  /** Buttons, toggles, links, and the triggers of menus and popovers. */
  children?: JSX.Element;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function Toolbar(props: ToolbarProps) {
  const orientation = () => props.orientation ?? "horizontal";
  return (
    <BaseToolbar
      axis={orientation()}
      disabled={props.disabled}
      accessibilityLabel={props.accessibilityLabel}
      testID={props.testID}
      class={cx(look(toolbarLook, "container", { orientation: orientation() }), props.class)}
      style={props.style}
    >
      <OrientationContext.Provider value={orientation}>{props.children}</OrientationContext.Provider>
    </BaseToolbar>
  );
}

export type ToolbarGroupProps = {
  /** What its items have in common: "History". */
  accessibilityLabel?: string;
  /** Disables every item of the group. */
  disabled?: boolean;
  children?: JSX.Element;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

const partIn = (orientation: () => ToolbarOrientation, name: ToolbarPart) =>
  look(toolbarLook, name, { orientation: orientation() });

export function ToolbarGroup(props: ToolbarGroupProps) {
  const orientation = OrientationContext();
  return (
    <BaseToolbarGroup
      disabled={props.disabled}
      accessibilityLabel={props.accessibilityLabel}
      testID={props.testID}
      class={cx(partIn(orientation, "group"), props.class)}
      style={props.style}
    >
      {props.children}
    </BaseToolbarGroup>
  );
}

export type ToolbarSeparatorProps = { class?: string; style?: StyleProp<ViewStyle>; testID?: string };

export function ToolbarSeparator(props: ToolbarSeparatorProps) {
  const orientation = OrientationContext();
  return (
    <BaseToolbarSeparator
      testID={props.testID}
      class={cx(partIn(orientation, "separator"), props.class)}
      style={props.style}
    />
  );
}

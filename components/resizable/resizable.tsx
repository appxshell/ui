// ResizablePanelGroup and ResizablePanel: nsh/base's panels side by side, with handles between them to drag.

import type { JSX, StyleProp, ViewStyle } from "nsh";
import { ResizablePanel as BaseResizablePanel, ResizablePanelGroup as BaseResizablePanelGroup } from "nsh/base";
import { t } from "nsh/i18n";

import { cx, look, surfaceMotion } from "../core";
import { resizableLook, type ResizablePart } from "./look";

export type ResizablePanelGroupProps = {
  /** The direction the panels follow each other in (default `"horizontal"`). */
  orientation?: "horizontal" | "vertical";
  /**
   * Draws the line between panels at rest (default `true`). Off where their colors already tell them apart, as a
   * sidebar and its content: the line then shows only under the pointer.
   */
  divider?: boolean;
  /** The sizes can't be changed. */
  disabled?: boolean;
  /** The user moved a handle: the size of every visible panel, in order. Save them to bring the layout back. */
  onResize?: (event: { sizes: number[] }) => void;
  /** What a handle does (default "Resize panels", in the app's language). */
  handleAccessibilityLabel?: string;
  /** `ResizablePanel`s. */
  children?: JSX.Element;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

const partOf = (props: ResizablePanelGroupProps, name: ResizablePart) =>
  look(resizableLook, name, {
    vertical: props.orientation === "vertical",
    divider: props.divider ?? true,
    disabled: Boolean(props.disabled),
  });

export function ResizablePanelGroup(props: ResizablePanelGroupProps) {
  return (
    <BaseResizablePanelGroup
      axis={props.orientation ?? "horizontal"}
      disabled={props.disabled}
      onResize={props.onResize}
      handleAccessibilityLabel={props.handleAccessibilityLabel ?? t("xshell-ui.resize")}
      handleClass={partOf(props, "handle")}
      handleStyle={surfaceMotion()}
      testID={props.testID}
      class={cx(partOf(props, "group"), props.class)}
      style={props.style}
    >
      {props.children}
    </BaseResizablePanelGroup>
  );
}

export type ResizablePanelProps = {
  /** Points along the group's direction. Without it the panel shares what the others leave. */
  size?: number;
  /** The least it takes (default 100). */
  minSize?: number;
  /** The most it takes. */
  maxSize?: number;
  /** Keeps its size when the window grows, as a sidebar does. Leave at least one panel that does not. */
  fixed?: boolean;
  /** Whether it shows (default `true`). The others take its place while it does not. */
  visible?: boolean;
  onResize?: (event: { size: number }) => void;
  children?: JSX.Element;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function ResizablePanel(props: ResizablePanelProps) {
  return (
    <BaseResizablePanel
      size={props.size}
      minSize={props.minSize}
      maxSize={props.maxSize}
      fixed={props.fixed}
      visible={props.visible}
      onResize={props.onResize}
      testID={props.testID}
      class={cx(look(resizableLook, "panel", {}), props.class)}
      style={props.style}
    >
      {props.children}
    </BaseResizablePanel>
  );
}

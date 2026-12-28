// Card: an opaque group of content on the content layer, or a recessed well inside one. It never takes a material.

import { type JSX, type StyleProp, View, type ViewStyle } from "nsh";

import { cx, type DragDropProps, type FileDropProps, look, resolveSurface } from "../core";
import { cardLook, type CardRadius, type CardVariant } from "./look";

export type CardProps = DragDropProps &
  FileDropProps & {
    /** `"default"` groups content; `"inset"` draws a recessed muted well, such as a code block or preview area. */
    variant?: CardVariant;
    /** Corner radius preset (default `"container"`). */
    radius?: CardRadius;
    /** Draw the edge line (default `true`). */
    bordered?: boolean;
    class?: string;
    style?: StyleProp<ViewStyle>;
    children?: JSX.Element;
    accessibilityLabel?: string;
    testID?: string;
  };

export function Card(props: CardProps) {
  const containerClass = () =>
    look(cardLook, "container", {
      variant: props.variant ?? "default",
      radius: props.radius ?? "container",
      bordered: props.bordered ?? true,
    });
  const layerStyle = () =>
    resolveSurface({ layer: "content", material: "none", nested: false, elevation: props.variant !== "inset" }).style;
  return (
    <View
      accessibilityLabel={props.accessibilityLabel}
      testID={props.testID}
      class={cx(containerClass(), props.class)}
      style={[layerStyle(), props.style ?? null]}
      dragValue={props.dragValue}
      dragPreview={props.dragPreview}
      canDrop={props.canDrop}
      onDragEnter={props.onDragEnter}
      onDragOver={props.onDragOver}
      onDragLeave={props.onDragLeave}
      onDrop={props.onDrop}
      onFileDragEnter={props.onFileDragEnter}
      onFileDragLeave={props.onFileDragLeave}
      onFileDrop={props.onFileDrop}
    >
      {props.children}
    </View>
  );
}

// Card: a group of content on the content layer, solid so that it is paper to read on, with the light and shadow of its theme.

import { type JSX, type StyleProp, View, type ViewStyle } from "nsh";

import {
  cx,
  type DragDropProps,
  type FileDropProps,
  type Glass,
  glassSurface,
  layerSurface,
  look,
  type SurfaceRadius,
} from "../core";
import { cardLook } from "./look";

export type CardProps = DragDropProps &
  FileDropProps & {
    /** Corner radius preset (default `"container"`). */
    radius?: SurfaceRadius;
    /** Draw the edge line (default `true`). */
    bordered?: boolean;
    /** Draws the card as glass, which only suits one that lies over other content. */
    glass?: Glass;
    class?: string;
    style?: StyleProp<ViewStyle>;
    children?: JSX.Element;
    accessibilityLabel?: string;
    testID?: string;
  };

export function Card(props: CardProps) {
  const radius = () => props.radius ?? "container";
  const containerClass = () =>
    look(cardLook, "container", {
      radius: radius(),
      bordered: props.bordered ?? true,
    });
  return (
    <View
      accessibilityLabel={props.accessibilityLabel}
      testID={props.testID}
      class={cx(containerClass(), props.class)}
      style={[
        layerSurface("content"),
        glassSurface(props.glass, { shadow: "content", keepsEdge: props.bordered === false })?.style ?? null,
        props.style ?? null,
      ]}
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

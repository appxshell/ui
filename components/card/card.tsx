// Card: a group of content on the content layer. Where the theme names a material for the
// layer, ui draws it in CSS on the card's own view: cards are many and scroll, and a shader or a system view in each
// would cost the most. It keeps the density of its recipe, because a card is paper to read on, and the controls on it
// keep their own material.

import { type JSX, type StyleProp, View, type ViewStyle } from "nsh";

import {
  cx,
  type DragDropProps,
  type FileDropProps,
  InsideTranslucent,
  look,
  resolveSurface,
  surfaceCornerRadius,
} from "../core";
import { cardLook, type CardRadius } from "./look";

export type CardProps = DragDropProps &
  FileDropProps & {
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
  const nested = InsideTranslucent();
  const radius = () => props.radius ?? "container";
  const containerClass = () =>
    look(cardLook, "container", {
      radius: radius(),
      bordered: props.bordered ?? true,
    });
  const layerStyle = () =>
    resolveSurface({
      layer: "content",
      scope: { backend: "css" },
      intensity: "regular",
      singleView: true,
      styleOnly: true,
      rim: false,
      // A card in a material lies flat in it.
      elevation: !nested(),
      cornerRadius: surfaceCornerRadius(radius()),
      nested: nested(),
    }).style;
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

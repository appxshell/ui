// Card: a group of content. On the page it is solid paper with the light and shadow of its theme; on a surface that is
// already above the page, or as `soft`, it is flat.

import { type JSX, type StyleProp, View, type ViewStyle } from "nsh";

import {
  cardSurface,
  cornerCurve,
  cx,
  type DragDropProps,
  type FileDropProps,
  type Glass,
  glassSurface,
  isContrastHigh,
  look,
  RaisedContext,
  type SurfaceRadius,
} from "../core";
import { cardLook, type CardVariant } from "./look";

export type CardProps = DragDropProps &
  FileDropProps & {
    /**
     * `"soft"` is flat: a faint tint without edge or shadow, for a group that should stand back. A card in an overlay,
     * a floating `Panel` or another card always is.
     */
    variant?: CardVariant;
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
  const raised = RaisedContext();
  const soft = () => raised() || props.variant === "soft";
  const radius = () => props.radius ?? "container";
  const containerClass = () =>
    look(cardLook, "container", {
      radius: radius(),
      bordered: props.bordered ?? true,
      soft: soft(),
      contrastHigh: isContrastHigh(),
    });
  return (
    <View
      accessibilityLabel={props.accessibilityLabel}
      testID={props.testID}
      class={cx(containerClass(), props.class)}
      style={[
        soft() ? { borderCurve: cornerCurve() } : cardSurface(),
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
      <RaisedContext.Provider value={() => true}>{props.children}</RaisedContext.Provider>
    </View>
  );
}

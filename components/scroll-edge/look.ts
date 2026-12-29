// ScrollEdge's look: the shade fills the box behind the controls and is cut off at it. The controls are not, so their focus
// rings and shadows show whole.

export type ScrollEdgePart = "container" | "shade";
export type ScrollEdgeLookOptions = Record<string, never>;

export function scrollEdgeLook(part: ScrollEdgePart, _o: ScrollEdgeLookOptions): string {
  return part === "container" ? "relative" : "overflow-hidden";
}

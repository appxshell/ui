// Resizable's look: a hairline between two panels, in the main color while it can be, or is being, dragged.

import type { ResolvedControls } from "../../theme";
import { cx } from "../core";

export type ResizablePart = "group" | "panel" | "handle";
export type ResizableLookOptions = { divider?: boolean; disabled?: boolean };

export function resizableLook(part: ResizablePart, o: ResizableLookOptions, _c: ResolvedControls): string {
  switch (part) {
    case "group":
      return "flex-1";
    case "panel":
      return "overflow-hidden";
    case "handle":
      return cx(
        o.divider ? "bg-line" : "bg-transparent",
        !o.disabled &&
          "group-hover:bg-primary/60 group-active:bg-primary group-focus-visible:bg-primary group-focus-visible:ring-primary group-focus-visible:ring-(length:--stroke-hairline)",
      );
  }
}

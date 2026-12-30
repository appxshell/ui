// Resizable's look: a hairline between two panels, stronger while it can be, or is being, dragged.

import type { ResolvedControls } from "../../theme";
import { cx } from "../core";

export type ResizablePart = "group" | "panel" | "handle";
export type ResizableLookOptions = { vertical?: boolean; divider?: boolean; disabled?: boolean };

export function resizableLook(part: ResizablePart, o: ResizableLookOptions, _c: ResolvedControls): string {
  switch (part) {
    case "group":
      return "flex-1";
    case "panel":
      return "overflow-hidden";
    case "handle":
      return cx(
        o.vertical ? "h-(--stroke-hairline)" : "w-(--stroke-hairline)",
        o.divider ? "bg-line" : "bg-transparent",
        !o.disabled &&
          "group-hover:bg-foreground/20 group-active:bg-foreground/40 group-focus-visible:bg-muted-foreground group-focus-visible:outline-muted-foreground group-focus-visible:outline-(length:--stroke-hairline)",
      );
  }
}

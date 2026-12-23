// Sheet's look: edge-docked modal drawer panel, top grabber handle, header, scrollable body and footer.

import type { ResolvedControls } from "../../theme";
import { cx } from "../core";

export type SheetPart =
  | "backdrop"
  | "panel"
  | "grabber"
  | "grabberBar"
  | "header"
  | "headerText"
  | "title"
  | "description"
  | "close"
  | "body"
  | "footer";

export type SheetLookOptions = {
  translucent: boolean;
};

export function sheetLook(part: SheetPart, o: SheetLookOptions, _c: ResolvedControls): string {
  switch (part) {
    case "backdrop":
      return "absolute inset-0";
    case "panel":
      return cx(
        "gap-(--space-container-gap) p-(--space-container)",
        o.translucent
          ? "border-glass-rim overflow-hidden border-(length:--stroke-hairline)"
          : "bg-layer-modal-bg border-layer-modal-border border-(length:--stroke-control)",
      );
    case "grabber":
      return "items-center justify-center pb-1";
    case "grabberBar":
      return "rounded-full bg-border";
    case "header":
      return "flex-row items-start justify-between gap-(--space-control-gap)";
    case "headerText":
      return "flex-1 gap-0.5";
    case "title":
      return "text-(length:--text-title) leading-(--text-title--line-height) text-foreground";
    case "description":
      return "text-pretty text-(length:--text-detail) leading-(--text-detail--line-height) text-muted-foreground";
    case "close":
      return "rounded-full";
    case "body":
      return "flex-1 gap-(--space-control-gap)";
    case "footer":
      return "flex-row flex-wrap items-center justify-end gap-(--space-control-gap) pt-2 border-t-(length:--stroke-hairline) border-line";
  }
}

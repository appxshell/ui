// Dialog's look: centered modal container, scrim backdrop, header, body and action footer from tokens.

import type { ResolvedControls } from "../../theme";
import { cornerClass, cx } from "../core";

export type DialogPart =
  "backdrop" | "center" | "panel" | "header" | "headerText" | "title" | "description" | "close" | "body" | "footer";

export type DialogLookOptions = {
  translucent: boolean;
};

export function dialogLook(part: DialogPart, o: DialogLookOptions, c: ResolvedControls): string {
  switch (part) {
    case "backdrop":
      return "absolute inset-0";
    case "center":
      return "flex-1 items-center justify-center p-(--space-container)";
    case "panel":
      return cx(
        "w-full gap-(--space-container-gap) p-(--space-container)",
        o.translucent
          ? "border-glass-rim overflow-hidden border-(length:--stroke-hairline)"
          : "bg-layer-modal-bg border-layer-modal-border border-(length:--stroke-control)",
        "rounded-(--radius-modal)",
        cornerClass(c),
      );
    case "header":
      return "flex-row items-start justify-between gap-(--space-control-gap)";
    case "headerText":
      return "flex-1 gap-(--space-part-gap)";
    case "title":
      return "text-(length:--text-title) leading-(--text-title--line-height) text-foreground";
    case "description":
      return "text-pretty text-(length:--text-body) leading-(--text-body--line-height) text-muted-foreground";
    case "close":
      return "rounded-full";
    case "body":
      return "gap-(--space-control-gap)";
    case "footer":
      return "flex-row flex-wrap items-center justify-end gap-(--space-control-gap) pt-(--space-control-gap)";
  }
}

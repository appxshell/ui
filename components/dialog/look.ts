// Dialog's look: centered modal container, scrim backdrop, header, body and action footer from tokens.

import type { ResolvedControls } from "../../theme";
import { cx, MODAL_PARTS, MODAL_SURFACE, surfaceCornerClass } from "../core";

export type DialogPart =
  "backdrop" | "center" | "panel" | "header" | "headerText" | "title" | "description" | "close" | "body" | "footer";

export function dialogLook(part: DialogPart, _o: Record<string, never>, c: ResolvedControls): string {
  switch (part) {
    case "backdrop":
      return "absolute inset-0";
    case "center":
      return "flex-1 items-center justify-center p-(--space-container)";
    case "panel":
      return cx(
        "w-full gap-(--space-container-gap) p-(--space-container)",
        MODAL_SURFACE,
        surfaceCornerClass(c, "modal"),
      );
    case "header":
      return MODAL_PARTS.header;
    case "headerText":
      return MODAL_PARTS.headerText;
    case "title":
      return MODAL_PARTS.title;
    case "description":
      return MODAL_PARTS.description;
    case "close":
      return "rounded-full";
    case "body":
      return "gap-(--space-control-gap)";
    case "footer":
      return MODAL_PARTS.footer;
  }
}

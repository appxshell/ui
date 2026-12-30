// The look of Dialog and AlertDialog: centered modal container, scrim backdrop, header, body and action footer from tokens.

import type { ResolvedControls } from "../../theme";
import { cx, MODAL_PARTS, MODAL_SURFACE, surfaceCornerClass, TYPE } from "../core";

export type DialogPart =
  | "backdrop"
  | "center"
  | "panel"
  | "header"
  | "headerText"
  | "title"
  | "description"
  | "close"
  | "scroll"
  | "body"
  | "error"
  | "footer";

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
    // As wide as the panel, so its bar is at the edge and the focus rings of the fields in it are whole.
    case "scroll":
      return "shrink -mx-(--space-container)";
    case "body":
      return "gap-(--space-control-gap) px-(--space-container) py-(--space-part-gap)";
    // A line of its own above the buttons.
    case "error":
      return cx("text-destructive-ink basis-full text-pretty", TYPE.detail);
    case "footer":
      return MODAL_PARTS.footer;
  }
}

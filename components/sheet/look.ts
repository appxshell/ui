// Sheet's look: edge-docked modal drawer panel, top grabber handle, header, scrollable body and footer.

import type { ResolvedControls } from "../../theme";
import { cx, GRABBER_BAR, MODAL_PARTS, MODAL_SURFACE } from "../core";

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

export function sheetLook(part: SheetPart, _o: Record<string, never>, _c: ResolvedControls): string {
  switch (part) {
    case "backdrop":
      return "absolute inset-0";
    case "panel":
      return cx("gap-(--space-container-gap) p-(--space-container)", MODAL_SURFACE);
    case "grabber":
      return "items-center justify-center pb-(--space-part-gap)";
    case "grabberBar":
      return GRABBER_BAR;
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
      return "flex-1 gap-(--space-control-gap)";
    case "footer":
      return cx(MODAL_PARTS.footer, "border-line border-t-(length:--stroke-hairline)");
  }
}

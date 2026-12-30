// Toolbar's look: items at the distances of a popup's rows, and hairlines across it. The surface is the Panel around it.

import type { ResolvedControls } from "../../theme";
import { cx, STATE_DISABLED } from "../core";

export type ToolbarPart = "container" | "group" | "separator";
export type ToolbarOrientation = "horizontal" | "vertical";
export type ToolbarLookOptions = { orientation: ToolbarOrientation };

export function toolbarLook(part: ToolbarPart, o: ToolbarLookOptions, _c: ResolvedControls): string {
  const vertical = o.orientation === "vertical";
  const flow = vertical ? "flex-col items-stretch" : "flex-row items-center";
  switch (part) {
    case "container":
      return cx(flow, "gap-(--space-control-gap) p-(--space-popup)", STATE_DISABLED);
    case "group":
      return cx(flow, "gap-(--space-part-gap)", STATE_DISABLED);
    case "separator":
      return cx(
        "bg-line shrink-0",
        vertical
          ? "my-(--space-part-gap) h-(--stroke-hairline) self-stretch"
          : "my-(--space-part-gap) w-(--stroke-hairline) self-stretch",
      );
  }
}

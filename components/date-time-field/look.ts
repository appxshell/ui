// DateTimeField's look: segmented time/date well obeying `controls.fieldEdge`.

import type { ResolvedControls } from "../../theme";
import { cx, fieldEdgeClasses, STATE_DISABLED } from "../core";

export type DateTimeFieldPart = "container" | "segment" | "leading";
export type DateTimeFieldLookOptions = {
  invalid: boolean;
};

export function dateTimeFieldLook(part: DateTimeFieldPart, o: DateTimeFieldLookOptions, c: ResolvedControls): string {
  switch (part) {
    case "container":
      return cx(
        "min-h-(--control-md) flex-row items-center gap-(--space-control-gap) self-start px-(--space-control-x) py-1",
        fieldEdgeClasses(c, { invalid: o.invalid }),
        STATE_DISABLED,
      );
    case "segment":
      return cx(
        "rounded-(--radius-control) px-1 py-0.5 font-mono tabular-nums",
        "text-foreground text-(length:--text-body) leading-(--text-body--line-height)",
        "focus:bg-primary focus:text-primary-foreground",
      );
    case "leading":
      return "items-center justify-center text-muted-foreground";
  }
}

// Switch's look: track, thumb and label obeying explicit theme controls data.

import type { ResolvedControls } from "../../theme";
import { choiceRowClass, cx, ROW_TEXT } from "../core";

export type SwitchPart = "container" | "track" | "thumb" | "label";
export type SwitchLookOptions = {
  invalid?: boolean;
};

export function switchLook(part: SwitchPart, o: SwitchLookOptions, c: ResolvedControls): string {
  const style = c.switch.style;
  switch (part) {
    case "container":
      return choiceRowClass(c, o.invalid);
    case "track":
      return cx(
        "relative rounded-full",
        o.invalid
          ? "bg-groove border-destructive border-(length:--stroke-control)"
          : style === "outlined"
            ? "bg-background border-input border-(length:--stroke-control)"
            : style === "tonal"
              ? "bg-groove border-input"
              : style === "borderless"
                ? "bg-groove"
                : "bg-groove border-border border-(length:--stroke-hairline)",
        style === "tonal"
          ? "checked:bg-primary checked:border-transparent"
          : o.invalid
            ? "checked:bg-primary checked:border-destructive"
            : "checked:bg-primary checked:border-primary",
      );
    case "thumb":
      if (style === "outlined") {
        return "rounded-full bg-muted-foreground group-checked:bg-primary-foreground";
      }
      if (style === "borderless") {
        return "rounded-full bg-primary-foreground";
      }
      if (style === "tonal") {
        return "rounded-full bg-muted-foreground group-checked:bg-primary-foreground";
      }
      return "rounded-full bg-card group-checked:bg-primary-foreground shadow-sm";
    case "label":
      return ROW_TEXT.label;
  }
}

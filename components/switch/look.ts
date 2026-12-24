// Switch's look: track, thumb and label obeying explicit theme controls data.

import type { ResolvedControls } from "../../theme";
import { cx, focusClasses, STATE_DISABLED } from "../core";

export type SwitchPart = "container" | "track" | "thumb" | "label";
export type SwitchLookOptions = {
  invalid?: boolean;
};

export function switchLook(part: SwitchPart, o: SwitchLookOptions, c: ResolvedControls): string {
  const style = c.switch?.style ?? "default";
  switch (part) {
    case "container":
      return cx(
        "group flex-row items-center gap-(--space-control-gap)",
        focusClasses(c, "self", o.invalid),
        STATE_DISABLED,
      );
    case "track":
      return cx(
        "relative rounded-full",
        o.invalid
          ? "bg-muted border-destructive border-(length:--stroke-control)"
          : style === "outlined"
            ? "bg-background border-input border-(length:--stroke-control)"
            : style === "tonal"
              ? "bg-muted border-input"
              : style === "borderless"
                ? "bg-muted"
                : "bg-muted border-border border-(length:--stroke-hairline)",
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
      return "select-none text-(length:--text-body) leading-(--text-body--line-height) text-foreground";
  }
}

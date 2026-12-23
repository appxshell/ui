// Tabs's look: horizontal or vertical strip switching between theme default (`controls.tabIndicator`),
// `line`, `pill`, and `fill` indicators, with optional fill spread.

import type { ResolvedControls } from "../../theme";
import { cornerClass, cx, focusClasses, STATE_DISABLED } from "../core";

export type TabsPart = "list" | "tab" | "indicator" | "label";
export type TabsVariant = "default" | "line" | "pill" | "fill";
export type TabsOrientation = "horizontal" | "vertical";
export type TabsLookOptions = {
  variant: TabsVariant;
  orientation: TabsOrientation;
  fill: boolean;
};

export function tabsLook(part: TabsPart, o: TabsLookOptions, c: ResolvedControls): string {
  const kind = o.variant === "default" ? c.tabIndicator : o.variant;
  const vertical = o.orientation === "vertical";
  switch (part) {
    case "list":
      if (kind === "pill") {
        return cx(
          vertical
            ? "flex-col items-stretch self-start"
            : o.fill
              ? "w-full flex-row items-center"
              : "flex-row items-center self-start",
          "bg-muted border-border gap-1 rounded-(--radius-control) border-(length:--stroke-hairline) p-0.5",
          cornerClass(c),
        );
      }
      if (kind === "fill") {
        return cx(
          vertical
            ? "flex-col items-stretch self-start"
            : o.fill
              ? "w-full flex-row items-center"
              : "flex-row items-center self-start",
          "gap-1 p-0.5",
        );
      }
      return vertical
        ? "self-start flex-col items-stretch gap-1 border-s-(length:--stroke-hairline) border-line ps-1"
        : cx(o.fill ? "w-full" : "", "border-line flex-row items-center gap-1 border-b-(length:--stroke-hairline)");
    case "indicator":
      if (kind === "pill") {
        return cx(
          vertical ? "inset-x-0.5" : "inset-y-0.5",
          "bg-card border-border rounded-(--radius-control) border-(length:--stroke-hairline)",
          cornerClass(c),
        );
      }
      if (kind === "fill") {
        return cx(vertical ? "inset-x-0" : "inset-y-0", "bg-selection rounded-full");
      }
      return vertical
        ? "start-0 w-(--stroke-control) bg-primary-ink rounded-full"
        : "bottom-0 h-(--stroke-control) bg-primary-ink rounded-full";
    case "tab":
      return cx(
        "group flex-row items-center gap-(--space-control-gap) px-(--space-control-x)",
        vertical ? "justify-start" : "justify-center",
        !vertical && o.fill && "flex-1",
        kind === "pill" ? "min-h-(--control-sm) py-0.5" : "min-h-(--control-md) py-1",
        kind === "pill" && cx("rounded-(--radius-control)", cornerClass(c)),
        kind === "fill" && "rounded-full px-(--space-container)",
        kind === "line" && cx("hover:bg-accent/50 rounded-(--radius-control)", cornerClass(c)),
        focusClasses(c, "self"),
        STATE_DISABLED,
      );
    case "label":
      return cx(
        "text-muted-foreground text-(length:--text-label) leading-(--text-label--line-height) select-none",
        kind === "fill" || kind === "line" ? "group-selected:text-primary-ink" : "group-selected:text-foreground",
      );
  }
}

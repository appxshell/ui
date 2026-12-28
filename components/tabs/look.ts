// Tabs's look: horizontal or vertical strip beside its panel, whose indicator (`line`, `pill` or `fill`) the theme picks in
// `controls.tabIndicator`, with optional fill spread. The corners and insets of `pill` come from core/metrics.ts.

import type { ResolvedControls } from "../../theme";
import { cornerClass, cx, focusClasses, POINTER_FILL, STATE_DISABLED } from "../core";

export type TabsPart = "root" | "list" | "tab" | "indicator" | "label" | "panel";
export type TabsOrientation = "horizontal" | "vertical";
export type TabsLookOptions = {
  orientation: TabsOrientation;
  fill: boolean;
  /** True when a material draws the track of `pill`. */
  glass: boolean;
  /** True when a material lies behind the labels: the track's own, or a bar or overlay around it. */
  overMaterial: boolean;
};

export function tabsLook(part: TabsPart, o: TabsLookOptions, c: ResolvedControls): string {
  const kind = c.tabIndicator;
  const vertical = o.orientation === "vertical";
  switch (part) {
    case "root":
      return vertical ? "flex-row gap-(--space-container-gap)" : "gap-(--space-container-gap)";
    case "panel":
      return vertical ? "flex-1" : "";
    case "list":
      if (kind === "pill") {
        return cx(
          vertical
            ? "flex-col items-stretch self-start"
            : o.fill
              ? "min-h-(--control-md) w-full flex-row items-stretch"
              : "min-h-(--control-md) flex-row items-stretch self-start",
          o.glass ? "overflow-hidden bg-transparent" : "bg-muted border-border border-(length:--stroke-hairline)",
          "gap-(--space-row-gap)",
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
          "gap-(--space-part-gap) p-(--space-row-gap)",
        );
      }
      return vertical
        ? "self-start flex-col items-stretch gap-(--space-part-gap) border-s-(length:--stroke-hairline) border-line/60 ps-(--space-part-gap)"
        : cx(
            o.fill ? "w-full" : "",
            "border-line/60 flex-row items-center gap-(--space-part-gap) border-b-(length:--stroke-hairline)",
          );
    case "indicator":
      if (kind === "pill") {
        return cx("bg-card border-border border-(length:--stroke-hairline)", cornerClass(c));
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
        kind !== "pill"
          ? "min-h-(--control-md) py-(--space-part-gap)"
          : vertical && "min-h-(--control-sm) py-(--space-row-gap)",
        kind === "pill" && cornerClass(c),
        kind === "fill" && "rounded-full px-(--space-container)",
        kind === "line" && cx("rounded-(--radius)", cornerClass(c)),
        POINTER_FILL,
        "selected:hover:bg-transparent selected:active:bg-transparent",
        focusClasses(c),
        STATE_DISABLED,
      );
    case "label":
      return cx(
        o.overMaterial ? "text-foreground" : "text-muted-foreground",
        "text-(length:--text-label) leading-(--text-label--line-height) select-none",
        kind === "fill" || kind === "line" ? "group-selected:text-primary-ink" : "group-selected:text-foreground",
      );
  }
}

// Tabs's look: horizontal or vertical strip beside its panel, whose indicator (`line`, `pill` or `fill`) the theme picks in
// `controls.tabIndicator`, with optional fill spread. The corners and insets of `pill` come from core/metrics.ts.

import type { ResolvedControls } from "../../theme";
import { cornerClass, cx, focusClasses, POINTER_FILL, STATE_DISABLED, TRACK_SURFACE, TYPE } from "../core";

export type TabsPart = "root" | "list" | "tab" | "indicator" | "label" | "panel";
export type TabsOrientation = "horizontal" | "vertical";
export type TabsLookOptions = {
  orientation: TabsOrientation;
  fill: boolean;
  /** The list is glass, over which muted words are hard to read. */
  glass?: boolean;
};

/** The indicator of the theme, or a plate where the list is glass and the theme draws a line. */
export const tabIndicator = (glass: boolean, c: ResolvedControls): ResolvedControls["tabIndicator"] =>
  glass && c.tabIndicator === "line" ? "pill" : c.tabIndicator;

export function tabsLook(part: TabsPart, o: TabsLookOptions, c: ResolvedControls): string {
  // A line needs an edge to lie on, which a pane of glass has not.
  const kind = tabIndicator(o.glass === true, c);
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
          TRACK_SURFACE,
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
        o.glass ? "text-foreground" : "text-muted-foreground",
        "select-none",
        TYPE.label,
        kind === "fill" || kind === "line" ? "group-selected:text-primary-ink" : "group-selected:text-foreground",
      );
  }
}

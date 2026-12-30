// Carousel's look: the slides, and under them the buttons around a dot for each slide.

import type { ResolvedControls } from "../../theme";
import { cx, focusClasses, iconButtonClass, surfaceCornerClass } from "../core";

export type CarouselPart = "container" | "content" | "slide" | "controls" | "step" | "dots" | "dotItem" | "dot";

export function carouselLook(part: CarouselPart, _o: Record<string, never>, c: ResolvedControls): string {
  switch (part) {
    case "container":
      return cx("w-full gap-(--space-control-gap) rounded-(--radius)", focusClasses(c));
    case "content":
      return cx("w-full flex-row gap-(--space-control-gap) overflow-hidden", surfaceCornerClass(c, "container"));
    // Its own corners too, so they stay round while two slides share the view during a swipe.
    case "slide":
      return cx("w-full shrink-0 overflow-hidden", surfaceCornerClass(c, "container"));
    case "controls":
      return "flex-row items-center justify-center gap-(--space-control-gap)";
    case "step":
      return iconButtonClass(c);
    case "dots":
      return "flex-row flex-wrap items-center justify-center";
    case "dotItem":
      return cx("group items-center justify-center rounded-full p-(--space-part-gap)", focusClasses(c));
    case "dot":
      return "rounded-full bg-muted-foreground/40 group-hover:bg-muted-foreground group-selected:bg-primary";
  }
}

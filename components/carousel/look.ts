// Carousel's look: the slides, and under them the buttons around a dot for each slide.

import type { ResolvedControls } from "../../theme";
import { cornerClass, cx, focusClasses, POINTER_FILL, STATE_DISABLED } from "../core";

export type CarouselPart = "container" | "content" | "slide" | "controls" | "step" | "dots" | "dotItem" | "dot";

export function carouselLook(part: CarouselPart, _o: Record<string, never>, c: ResolvedControls): string {
  switch (part) {
    case "container":
      return cx("w-full gap-(--space-control-gap) rounded-(--radius)", focusClasses(c));
    case "content":
      return "w-full flex-row";
    case "slide":
      return "w-full shrink-0";
    case "controls":
      return "flex-row items-center justify-center gap-(--space-control-gap)";
    case "step":
      return cx(
        "size-(--control-md) items-center justify-center rounded-(--button-radius)",
        cornerClass(c),
        POINTER_FILL,
        focusClasses(c),
        STATE_DISABLED,
      );
    case "dots":
      return "flex-row flex-wrap items-center justify-center";
    case "dotItem":
      return cx("group items-center justify-center rounded-full p-(--space-part-gap)", focusClasses(c));
    case "dot":
      return "rounded-full bg-muted-foreground/40 group-hover:bg-muted-foreground group-selected:bg-primary";
  }
}

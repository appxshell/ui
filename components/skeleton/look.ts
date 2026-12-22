// Skeleton's look: muted loading placeholder blocks following theme radii.

import type { ResolvedControls } from "../../theme";
import { cornerClass, cx } from "../core";

export type SkeletonPart = "group" | "block";
export type SkeletonShape = "line" | "rect" | "circle";
export type SkeletonLookOptions = { shape: SkeletonShape };

export function skeletonLook(part: SkeletonPart, o: SkeletonLookOptions, c: ResolvedControls): string {
  switch (part) {
    case "group":
      return "w-full gap-(--space-control-gap)";
    case "block":
      return cx(
        "bg-muted",
        o.shape === "circle"
          ? "rounded-full"
          : o.shape === "rect"
            ? cx("rounded-(--radius-container)", cornerClass(c))
            : cx("rounded-(--radius-control)", cornerClass(c)),
      );
  }
}

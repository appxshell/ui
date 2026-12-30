// Spinner's look: the box the indicator is drawn in; the drawing itself is in spinner.tsx.

import type { SemanticTone } from "../core";

export type SpinnerPart = "container";
export type SpinnerTone = Extract<SemanticTone, "neutral" | "muted" | "accent">;

export function spinnerLook(part: SpinnerPart): string {
  switch (part) {
    case "container":
      return "items-center justify-center";
  }
}

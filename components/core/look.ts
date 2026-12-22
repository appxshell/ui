// The one place a component's appearance is chosen (seam "Look"). A look is a pure function from a
// part, the component's options and the active theme's resolved controls to classes.

import type { ResolvedControls } from "../../theme";
import { currentControls } from "./theme";

export type Look<Part extends string, Options> = (part: Part, options: Options, controls: ResolvedControls) => string;

/** A part's classes for the active theme. Read it inside JSX so it follows theme changes. */
export function look<Part extends string, Options>(fn: Look<Part, Options>, part: Part, options: Options): string {
  return fn(part, options, currentControls());
}

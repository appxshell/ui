// The one place a component's appearance is chosen (seam "Look"). A look is a pure function from a
// part, the component's options and the current style switches to classes. Every style shares the
// component's look; the terminal style's own looks arrive with terminal support.

import type { Switches } from "../../styles";
import { currentSwitches } from "./theme";

export type Look<Part extends string, Options> = (part: Part, options: Options, switches: Switches) => string;

/** A part's classes for the current style. Read it inside JSX so it follows a style switch. */
export function look<Part extends string, Options>(fn: Look<Part, Options>, part: Part, options: Options): string {
  return fn(part, options, currentSwitches());
}

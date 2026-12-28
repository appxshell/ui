// What really draws the theme's bars or its overlays here, which may not be the renderer that was asked for. xshell-ui
// does not export that, so this is the one showcase file the gate lets import components/core.

import type { MaterialPath } from "xshell-ui";

import { resolveSurface } from "../../components/core";

export const drawnBy = (part: "bar" | "overlay"): MaterialPath =>
  part === "bar"
    ? resolveSurface({ layer: "chrome", nested: false }).path
    : resolveSurface({ layer: "float", nested: false, host: "popup" }).path;

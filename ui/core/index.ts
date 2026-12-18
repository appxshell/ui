// ui's core helpers: reading the theme and switches, joining classes, choosing the look, motion and
// metrics. The caps check keeps this folder's file list fixed; a new file needs a reviewer's approval.

export { cx } from "./classes";
export { look, type Look } from "./look";
export { hitSlopFor } from "./metrics";
export { type Curve, type Duration, motion } from "./motion";
export { type ApplyOptions, applyTheme, currentSwitches, currentTheme } from "./theme";

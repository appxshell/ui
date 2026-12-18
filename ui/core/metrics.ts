// Sizes looks cannot write as classes: the hit target a small control extends to, from tokens.

import { token } from "nsh";

/** How far presses count past a control of `size` height so its hit target reaches `hit-min`. */
export function hitSlopFor(size: "sm" | "md" | "lg"): number {
  const height = Number(token(`control-${size}`));
  const min = Number(token("hit-min"));
  return Math.max(0, Math.ceil((min - height) / 2));
}

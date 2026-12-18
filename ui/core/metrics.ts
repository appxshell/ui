// Sizes looks cannot write as classes: the hit target a small control extends to, from tokens.

import { token } from "nsh";

/** A token by name. ui's token names are typed against the app's theme, which need not list them. */
const read = (name: string) => Number(token(name as Parameters<typeof token>[0]));

/** How far presses count past a control of `size` height so its hit target reaches `hit-min`. */
export function hitSlopFor(size: "sm" | "md" | "lg"): number {
  const height = read(`control-${size}`);
  const min = read("hit-min");
  return Math.max(0, Math.ceil((min - height) / 2));
}

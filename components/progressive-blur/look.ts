// ProgressiveBlur's look: a clipped box for the blur bands, and the content over them.

export type ProgressiveBlurPart = "container" | "content";
export type ProgressiveBlurLookOptions = Record<string, never>;

export function progressiveBlurLook(part: ProgressiveBlurPart, _o: ProgressiveBlurLookOptions): string {
  return part === "container" ? "relative overflow-hidden" : "relative";
}

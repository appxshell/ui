// Text's look: the 7-step type scale, semantic tones and monospace family from tokens.

import type { ResolvedControls } from "../../theme";
import { cx, TYPE } from "../core";

export type TextPart = "text";
export type TextRole = keyof typeof TYPE;
export type TextTone = "neutral" | "muted" | "accent" | "destructive" | "info" | "success" | "warning";
export type TextLookOptions = { role: TextRole; tone: TextTone; mono: boolean };

const TRACKED: ReadonlySet<TextRole> = new Set(["title", "headline", "display"]);

const TONE_CLASS: Record<TextTone, string> = {
  neutral: "text-foreground",
  muted: "text-muted-foreground",
  accent: "text-primary-ink",
  destructive: "text-destructive-ink",
  info: "text-info",
  success: "text-success",
  warning: "text-warning",
};

export function textLook(part: TextPart, o: TextLookOptions, _c: ResolvedControls): string {
  switch (part) {
    case "text":
      return cx(
        TYPE[o.role],
        TRACKED.has(o.role) && "tracking-(--tracking-title)",
        TONE_CLASS[o.tone],
        o.mono ? "font-mono" : "font-sans",
      );
  }
}

// Text's look: the 7-step type scale, semantic tones and monospace family from tokens.

import type { ResolvedControls } from "../../theme";
import { cx } from "../core";

export type TextPart = "text";
export type TextRole = "caption" | "detail" | "body" | "label" | "title" | "headline" | "display";
export type TextTone = "neutral" | "muted" | "accent" | "destructive" | "info" | "success" | "warning";
export type TextLookOptions = { role: TextRole; tone: TextTone; mono: boolean };

const ROLE_CLASS: Record<TextRole, string> = {
  caption: "text-(length:--text-caption) leading-(--text-caption--line-height)",
  detail: "text-(length:--text-detail) leading-(--text-detail--line-height)",
  body: "text-(length:--text-body) leading-(--text-body--line-height)",
  label: "text-(length:--text-label) leading-(--text-label--line-height)",
  title: "text-(length:--text-title) leading-(--text-title--line-height) tracking-(--tracking-title)",
  headline: "text-(length:--text-headline) leading-(--text-headline--line-height) tracking-(--tracking-title)",
  display: "text-(length:--text-display) leading-(--text-display--line-height) tracking-(--tracking-title)",
};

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
      return cx(ROLE_CLASS[o.role], TONE_CLASS[o.tone], o.mono ? "font-mono" : "font-sans");
  }
}

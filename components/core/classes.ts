// Class strings and shared pure state helpers for looks: joined from parts, never from template literals
// (NSH drops a class name built in a template that contains spaces, a pitfall shadcn-nsh's lookClasses
// worked around). Every helper reads only the `ResolvedControls` passed in, keeping looks strictly pure.

import type { ResolvedControls } from "../../theme";

/** The classes joined with single spaces; false, null, undefined and empty parts are skipped. */
export function cx(...parts: (string | false | null | undefined)[]): string {
  let out = "";
  for (const part of parts) {
    if (!part) continue;
    out = out ? out + " " + part : part;
  }
  return out;
}

/** Shared abnormal state classes (P1-6). */
export const STATE_DISABLED = "disabled:opacity-50";
export const STATE_BUSY = "aria-busy:opacity-70";

/** Corner curve class driven explicitly by `controls.cornerCurve`. */
export function cornerClass(c: ResolvedControls): string {
  return c.cornerCurve === "circular" ? "" : "corner-squircle";
}

/** Label dim class on press driven explicitly by `controls.dimLabelOnPress`. */
export function activeLabelClass(c: ResolvedControls): string {
  return c.dimLabelOnPress ? "group-active:opacity-70" : "";
}

/** Corners of an entry field; one of several lines has a radius of its own, since a capsule needs a single line. */
export function fieldCornerClass(multiline = false): string {
  return multiline ? "rounded-(--textarea-radius)" : "rounded-(--input-radius)";
}

/** Shared entry field border & surface geometry obeying `controls.fieldEdge`. */
export function fieldEdgeClasses(
  c: ResolvedControls,
  opts: { invalid?: boolean; hover?: boolean; multiline?: boolean } = {},
): string {
  const curve = cornerClass(c);
  const corners = fieldCornerClass(opts.multiline);
  if (c.fieldEdge === "bevel-underline") {
    return cx(
      "bg-card border-border border-(length:--stroke-hairline)",
      corners,
      opts.hover && "hover:bg-accent",
      "border-b-(length:--stroke-control)",
      opts.invalid ? "border-b-destructive" : "border-b-input",
    );
  }
  if (c.fieldEdge === "filled-underline") {
    return cx(
      "bg-muted rounded-t-(--input-radius) border-b-(length:--stroke-control)",
      opts.hover && "hover:bg-accent",
      opts.invalid ? "border-b-destructive" : "border-b-input",
    );
  }
  return cx(
    "bg-card border-(length:--stroke-control)",
    corners,
    curve,
    opts.hover && "hover:bg-accent",
    opts.invalid ? "border-destructive" : "border-input",
  );
}

/** The token `fieldEdgeClasses` fills a field with. */
export function fieldFill(c: ResolvedControls): "card" | "muted" {
  return c.fieldEdge === "filled-underline" ? "muted" : "card";
}

/** The surface of an entry field on glass, whose line comes with the material (`resolveControlMaterial`). */
export function fieldGlassClasses(c: ResolvedControls, multiline = false): string {
  return cx("overflow-hidden bg-transparent", fieldCornerClass(multiline), cornerClass(c));
}

/**
 * Shared keyboard focus indicator obeying `controls.focusStyle`:
 *
 * - `"halo"`: tight translucent halo directly around the control (no offset gap)
 * - `"double"`: fields lift to active card fill + accent bottom line; self-focused controls render their composite double
 *   high-contrast frame via `focusRingStyle()` in core/faces.ts
 * - `"underline"`: fields show bottom underline on focus-within; self-focused controls show offset ring
 * - `"ring"`: offset focus ring around the control
 */
export function focusClasses(c: ResolvedControls, mode: "self" | "within" = "self", invalid = false): string {
  const style = c.focusStyle;

  if (mode === "within") {
    if (style === "double") {
      return cx(
        "focus-within:bg-card focus-within:border-b-(length:--focus-ring-width)",
        invalid ? "focus-within:border-b-destructive" : "focus-within:border-b-primary-ink",
      );
    }
    if (style === "halo") {
      return cx(
        "focus-within:ring-(length:--focus-ring-width)",
        invalid ? "focus-within:ring-destructive/50" : "focus-within:ring-primary-ink/50",
      );
    }
    return style === "underline"
      ? cx(
          "focus-within:border-b-(length:--focus-ring-width)",
          invalid ? "focus-within:border-b-destructive" : "focus-within:border-b-primary-ink",
        )
      : cx(
          "focus-within:ring-(length:--focus-ring-width)",
          invalid ? "focus-within:ring-destructive" : "focus-within:ring-primary-ink",
        );
  }

  if (style === "halo") {
    return cx(
      "focus-visible:ring-(length:--focus-ring-width)",
      invalid ? "focus-visible:ring-destructive/50" : "focus-visible:ring-ring/50",
    );
  }
  if (style === "double") {
    return "focus-visible:outline-none";
  }
  return cx(
    "ring-offset-background focus-visible:ring-(length:--focus-ring-width) focus-visible:ring-offset-2",
    invalid ? "focus-visible:ring-destructive" : "focus-visible:ring-ring",
  );
}

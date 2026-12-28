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
export const STATE_DRAGGING = "data-dragging:opacity-40";

/** The two fills of a quiet control under the pointer: `accent`, and deeper while it is pressed. */
export const POINTER_FILL = "hover:bg-accent active:bg-accent-active";

/** Heading of a group of rows in a menu or a list of options; the inset at the sides is that of the rows. */
export const POPUP_HEADING =
  "pt-(--space-control-gap) pb-(--space-part-gap) text-(length:--text-caption) leading-(--text-caption--line-height) text-muted-foreground";

/** The bar a finger drags a bottom sheet by. Translucent, so that it shows on a solid sheet and on a material. */
export const GRABBER_BAR = "rounded-full bg-muted-foreground/40";

/** Secondary text in a field (a placeholder, a separator): muted text is made for the page, not for a picture. */
export function fieldHintClass(glass: boolean): string {
  return glass ? "text-foreground/75" : "text-muted-foreground";
}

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

/**
 * Whether a field one types in answers the pointer: a glass one does, and WinUI's. Apple's and Material's keep still;
 * only their triggers, which open a list or a calendar, change.
 */
export function fieldHovers(c: ResolvedControls): boolean {
  return c.material !== "none" || c.fieldEdge === "bevel-underline";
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
      opts.hover && POINTER_FILL,
      "border-b-(length:--stroke-control)",
      opts.invalid ? "border-b-destructive" : "border-b-input",
    );
  }
  if (c.fieldEdge === "filled-underline") {
    return cx(
      "bg-muted rounded-t-(--input-radius) border-b-(length:--stroke-control)",
      opts.hover && POINTER_FILL,
      opts.invalid ? "border-b-destructive" : "border-b-input",
    );
  }
  return cx(
    "bg-card border-(length:--stroke-control)",
    corners,
    curve,
    opts.hover && POINTER_FILL,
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
 * Shared keyboard focus indicator of a control that takes focus itself, obeying `controls.focusStyle`. A field shows it
 * with `fieldFocusWithinStyle()` and `fieldTriggerFocusStyle()` in core/faces.ts instead.
 *
 * - `"halo"`: tight translucent halo directly around the control (no offset gap)
 * - `"double"`: composite double high-contrast frame via `focusRingStyle()` in core/faces.ts
 * - `"ring"`, `"underline"`: offset focus ring around the control
 */
export function focusClasses(c: ResolvedControls, invalid = false): string {
  if (c.focusStyle === "halo") {
    return cx(
      "focus-visible:ring-(length:--focus-ring-width)",
      invalid ? "focus-visible:ring-destructive/50" : "focus-visible:ring-ring/50",
    );
  }
  if (c.focusStyle === "double") return "focus-visible:outline-none";
  return cx(
    "ring-offset-background focus-visible:ring-(length:--focus-ring-width) focus-visible:ring-offset-2",
    invalid ? "focus-visible:ring-destructive" : "focus-visible:ring-ring",
  );
}

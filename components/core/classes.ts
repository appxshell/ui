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

/** The size and line height of each step of the type scale. */
export const TYPE = {
  caption: "text-(length:--text-caption) leading-(--text-caption--line-height)",
  detail: "text-(length:--text-detail) leading-(--text-detail--line-height)",
  body: "text-(length:--text-body) leading-(--text-body--line-height)",
  label: "text-(length:--text-label) leading-(--text-label--line-height)",
  title: "text-(length:--text-title) leading-(--text-title--line-height)",
  headline: "text-(length:--text-headline) leading-(--text-headline--line-height)",
  display: "text-(length:--text-display) leading-(--text-display--line-height)",
} as const;

/** The fill and the line of a track that a plate moves in. */
export const TRACK_SURFACE = "bg-muted border-border border-(length:--stroke-hairline)";

/** The heading and the actions of a dialog and of a sheet. */
export const MODAL_PARTS = {
  header: "flex-row items-start justify-between gap-(--space-control-gap)",
  headerText: "flex-1 gap-(--space-part-gap)",
  title: cx(TYPE.title, "text-foreground"),
  description: cx("text-muted-foreground text-pretty", TYPE.body),
  footer: "flex-row flex-wrap items-center justify-end gap-(--space-control-gap) pt-(--space-control-gap)",
} as const;

/** The two texts of a popover and of a toast. */
export const FLOAT_TEXT = {
  title: cx(TYPE.label, "text-popover-foreground"),
  description: cx("text-muted-foreground text-pretty", TYPE.detail),
} as const;

/** What a checkbox, radio or list row is called, and the line under it. */
export const ROW_TEXT = {
  label: cx("text-foreground select-none", TYPE.body),
  description: cx("text-muted-foreground select-none", TYPE.detail),
} as const;

/** The row in an entry field of one line, and the value of one that opens a list or a calendar. */
export const FIELD_LAYOUT = "flex-row items-center gap-(--space-control-gap) px-(--space-field-x) py-px";
export const FIELD_VALUE = cx("text-foreground flex-1 select-none", TYPE.body);
export const FIELD_PLACEHOLDER = cx("text-muted-foreground flex-1 select-none", TYPE.body);

/** Shared abnormal state classes (P1-6). */
export const STATE_DISABLED = "disabled:opacity-50";
export const STATE_BUSY = "aria-busy:opacity-70";
export const STATE_DRAGGING = "data-dragging:opacity-40";

/** The two fills of a quiet control under the pointer: `accent`, and deeper while it is pressed. */
export const POINTER_FILL = "hover:bg-accent active:bg-accent-active";

/** The corners, focus, press and disabled state every button shares. The system's own glass grows without `scales`. */
export function buttonShellClass(
  c: ResolvedControls,
  o: { scales: boolean; busy?: boolean } = { scales: true },
): string {
  return cx(
    "group relative rounded-(--button-radius)",
    cornerClass(c),
    focusClasses(c),
    o.scales && "motion-safe:active:scale-(--press-scale)",
    o.busy ? STATE_BUSY : STATE_DISABLED,
  );
}

/** A button inside another component that shows only an icon: it looks as a ghost IconButton does. */
export function iconButtonClass(c: ResolvedControls): string {
  return cx(buttonShellClass(c), "size-(--control-md) items-center justify-center", POINTER_FILL);
}

/** A small round button in an entry field, sized by `fieldButtonMetrics`: clear, show, remove. */
export function fieldButtonClass(c: ResolvedControls): string {
  return cx("shrink-0 items-center justify-center rounded-full", POINTER_FILL, focusClasses(c));
}

/** The line between two groups of rows in a menu or a list of commands. */
export const POPUP_SEPARATOR = "my-(--space-part-gap) h-(--stroke-hairline) bg-line";

/**
 * The keys at the end of a row in a menu or a list of commands: text, since a key cap would stand out from the row.
 * Under a solid highlight they are as large and as bright as the command, as in a menu of the Mac.
 */
export function popupShortcutClass(c: ResolvedControls): string {
  return cx(
    "text-muted-foreground ms-(--space-container-gap) select-none",
    c.menuHighlight === "primary" ? cx(TYPE.body, "group-focus:text-primary-foreground") : TYPE.caption,
  );
}

/** The color of an icon in such a row: quieter than the text, but for a menu of the Mac, which draws both alike. */
export const rowGlyphToken = (c: ResolvedControls): string =>
  c.menuHighlight === "primary" ? "popover-foreground" : "muted-foreground";

/** Heading of a group of rows in a menu or a list of options; the inset at the sides is that of the rows. */
export const POPUP_HEADING = cx("text-muted-foreground pt-(--space-control-gap) pb-(--space-part-gap)", TYPE.caption);

/** Title of a whole menu or list of options, which stays above its rows; the inset at the sides is that of the rows. */
export const POPUP_TITLE = cx("pt-(--space-control-gap) pb-(--space-part-gap)", FLOAT_TEXT.title);

/** The bar at the edge of a chosen row, in a theme that marks it by one. It lies in the inset every row has. */
export const POPUP_PILL = "absolute start-0.5 top-1.5 bottom-1.5 w-(--focus-ring-width) rounded-full bg-primary";

/** The parts of a row in a list one chooses from, whose highlight, under the keys or the pointer, is `focus:`. */
export type OptionPart = "item" | "content" | "pill" | "label" | "check" | "checkRest" | "checkFocused" | "empty";

/**
 * The list of those rows. nsh/base puts no gap between them, so each row has it below itself, and the list gives back
 * that of the last one.
 */
export const OPTION_LIST = "-mb-(--space-row-gap)";

/** A row of a list one chooses from, obeying `menuHighlight` and `menuSelectedMark`. */
export function optionClass(part: OptionPart, c: ResolvedControls): string {
  const primary = c.menuHighlight === "primary";
  const pill = c.menuSelectedMark === "pill";
  switch (part) {
    case "item":
      return cx(
        "group mb-(--space-row-gap) rounded-(--radius)",
        cornerClass(c),
        primary
          ? "focus:bg-primary"
          : c.menuHighlight === "selection"
            ? "selected:bg-selection/75 focus:bg-selection"
            : cx(pill && "selected:bg-accent/55", "focus:bg-accent"),
        STATE_DISABLED,
      );
    case "content":
      return "relative flex-row items-center gap-(--space-control-gap)";
    case "pill":
      return pill ? cx("group-selected:flex hidden", POPUP_PILL) : "";
    case "label":
      return cx(
        "text-popover-foreground flex-1 select-none",
        TYPE.body,
        primary && "group-focus:text-primary-foreground",
      );
    case "check":
      return "hidden group-selected:flex items-center justify-center";
    case "checkRest":
      return primary ? "group-focus:hidden" : "";
    case "checkFocused":
      return primary ? "hidden group-focus:flex" : "hidden";
    case "empty":
      return cx("text-muted-foreground px-(--space-menu-x) py-(--space-container-gap) text-center", TYPE.detail);
  }
}

/**
 * The fill of a row under the pointer and of the current one, which the theme's `listSelectedMark` tints or marks by a
 * bar.
 */
export function currentRowClass(c: ResolvedControls): string {
  return cx(
    POINTER_FILL,
    c.listSelectedMark === "bar"
      ? "selected:bg-accent"
      : "selected:bg-selection selected:hover:bg-selection selected:active:bg-selection",
  );
}

/** The bar at the start of the current row, in a theme that marks it by one. */
export function currentRowBarClass(c: ResolvedControls): string {
  return c.listSelectedMark === "bar"
    ? "absolute inset-y-0 start-0 my-auto h-(--icon-md) w-(--focus-ring-width) rounded-full bg-transparent group-selected:bg-primary motion-safe:scale-y-0 motion-safe:group-selected:scale-y-100"
    : "";
}

/** The bar a finger drags a bottom sheet by. Translucent, so that it shows on a sheet of any color. */
export const GRABBER_BAR = "rounded-full bg-muted-foreground/40";

/** Corner curve class driven explicitly by `controls.cornerCurve`. */
export function cornerClass(c: ResolvedControls): string {
  return c.cornerCurve === "circular" ? "" : "corner-squircle";
}

/** How round a surface is: not at all, as a control, as a container, or as a dialog. */
export type SurfaceRadius = "none" | "control" | "container" | "modal";

const RADIUS: Record<SurfaceRadius, string> = {
  none: "",
  control: "rounded-(--radius)",
  container: "rounded-(--radius-container)",
  modal: "rounded-(--radius-modal)",
};

/** The corners of a card, panel or overlay. */
export function surfaceCornerClass(c: ResolvedControls, radius: SurfaceRadius): string {
  return cx(RADIUS[radius], radius !== "none" && cornerClass(c));
}

/** The point a popup grows from: where it touches its trigger, by the side it is on and how it lines up there. */
const POPUP_ORIGIN = {
  bottom: {
    start: "origin-top-left rtl:origin-top-right",
    center: "origin-top",
    end: "origin-top-right rtl:origin-top-left",
  },
  top: {
    start: "origin-bottom-left rtl:origin-bottom-right",
    center: "origin-bottom",
    end: "origin-bottom-right rtl:origin-bottom-left",
  },
  right: { start: "origin-top-left", center: "origin-left", end: "origin-bottom-left" },
  left: { start: "origin-top-right", center: "origin-right", end: "origin-bottom-right" },
} as const;

/** The side of its trigger a popup is on, which reading from right to left does not change. */
export type PopupSide = keyof typeof POPUP_ORIGIN;

/** How a popup lines up with its trigger along that side. */
export type PopupAlign = keyof (typeof POPUP_ORIGIN)[PopupSide];

export function popupOriginClass(side: PopupSide, align: PopupAlign): string {
  return POPUP_ORIGIN[side][align];
}

/** The content of a button or a toggle: an icon at the start takes less room beside it, and a ghost less on both sides. */
export function buttonContentClasses(o: { ghost: boolean; iconOnly?: boolean; hasIcon?: boolean }): string {
  return cx(
    "flex-row items-center justify-center gap-(--space-control-gap)",
    !o.iconOnly &&
      (o.ghost
        ? "px-(--space-control-x)"
        : o.hasIcon
          ? "ps-(--space-button-icon-x) pe-(--space-button-x)"
          : "px-(--space-button-x)"),
  );
}

/** The items of a group of checkboxes or radios. */
export function choiceItemsClass(orientation: "vertical" | "horizontal" | undefined): string {
  return cx(orientation === "horizontal" ? "flex-row flex-wrap items-center" : "flex-col", "gap-(--space-control-gap)");
}

/** A checkbox or radio with its label, and a switch. */
export function choiceRowClass(c: ResolvedControls, invalid = false): string {
  return cx(
    "group flex-row items-center gap-(--space-control-gap) rounded-(--radius)",
    focusClasses(c, invalid),
    STATE_DISABLED,
  );
}

/**
 * A checkbox or radio as a card, which shows by its edge and its fill that it is chosen, unless the theme gives a
 * chosen one a face of its own.
 */
export function choiceCardClass(c: ResolvedControls, o: { chosen: boolean; invalid?: boolean }): string {
  return cx(
    "group flex-row items-start gap-(--space-control-gap) p-(--space-container)",
    "border-(length:--stroke-control)",
    surfaceCornerClass(c, "container"),
    o.invalid ? "border-destructive" : o.chosen ? "border-primary bg-selection" : "border-border hover:bg-accent",
    focusClasses(c, o.invalid),
    STATE_DISABLED,
  );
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
 * Whether a field one types in answers the pointer: only WinUI's does. In the other themes only triggers, which open a
 * list or a calendar, change.
 */
export function fieldHovers(c: ResolvedControls): boolean {
  return c.fieldEdge === "bevel-underline";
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
      "bg-field border-border border-(length:--stroke-hairline)",
      corners,
      opts.hover && POINTER_FILL,
      "border-b-(length:--stroke-control)",
      opts.invalid ? "border-b-destructive" : "border-b-line-strong",
    );
  }
  return cx(
    "bg-field border-(length:--stroke-control)",
    corners,
    curve,
    opts.hover && POINTER_FILL,
    opts.invalid ? "border-destructive" : "border-line-strong",
  );
}

/**
 * Shared keyboard focus indicator of a control that takes focus itself, obeying `controls.focusStyle`. A field shows it
 * with `fieldFocusWithinStyle()` and `fieldTriggerFocusStyle()` in core/faces.ts instead.
 *
 * - `"halo"`: tight translucent halo directly around the control (no offset gap)
 * - `"double"`: composite double high-contrast frame via `focusRingStyle()` in core/faces.ts
 * - `"ring"`: offset focus ring around the control
 *
 * It is an outline and not a `ring-*` class, which is a shadow: the light and shadow a theme gives a raised or sunk
 * control are an inline `boxShadow`, and that would take the place of the ring.
 */
export function focusClasses(c: ResolvedControls, invalid = false): string {
  if (c.focusStyle === "halo") {
    return cx(
      "focus-visible:outline-(length:--focus-ring-width)",
      invalid ? "focus-visible:outline-destructive/50" : "focus-visible:outline-ring/50",
    );
  }
  if (c.focusStyle === "double") return "focus-visible:outline-none";
  return cx(
    "focus-visible:outline-(length:--focus-ring-width) focus-visible:outline-offset-2",
    invalid ? "focus-visible:outline-destructive" : "focus-visible:outline-ring",
  );
}

/**
 * The same for a part that `nsh/base` styles by classes alone, such as a day or a slider's thumb: the double frame is
 * an inline style, so there it is one plain ring.
 */
export function partFocusClasses(c: ResolvedControls): string {
  return c.focusStyle === "double"
    ? "focus-visible:outline-(length:--focus-ring-width) focus-visible:outline-foreground"
    : focusClasses(c);
}

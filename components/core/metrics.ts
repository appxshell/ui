// Sizes and typography metrics looks cannot write as classes: hit target expansion, numeric font
// weights (NSH parses `font-(number:--x)` as fontFamily), and Pointer (desktop) vs Touch (mobile)
// per-control geometry driven explicitly by the resolved theme's `controls` and `motion` data.

import { type Accessor, fontScale, pixelRatio, platform, type Size, token, type ViewStyle, windowSize } from "nsh";
import { currentWindow } from "nsh/desktop";

import {
  type ControlInteractionProps,
  controlStateStyles,
  cornerCurve,
  knobFinish,
  readColor,
  readNumber,
} from "./faces";
import { type Glass, glassSurface } from "./glass";
import { pressMotion } from "./motion";
import { currentControls, currentMotion, isCompactSizing, isContrastHigh, isTouchSizing } from "./theme";

/** The least hit target Android asks for, under a finger and in every theme. */
const ANDROID_HIT_MIN = 48;

/** The least hit target: the theme's `hit-min`, and on Android no less than that system asks for. */
function hitMin(): number {
  const min = readNumber("hit-min");
  return isTouchSizing() && platform.os === "android" ? Math.max(min, ANDROID_HIT_MIN) : min;
}

/**
 * A length on whole device pixels. One that lies centered in another (`within`) differs from it by an even number of
 * them: at 150% a dot of 10 in a ring of 20 is 15 pixels in 30, and the system would push it half a pixel to one side.
 */
function onPixels(length: number, within?: number): number {
  const ratio = pixelRatio();
  const exact = length * ratio;
  let pixels = Math.round(exact);
  if (within !== undefined && (Math.round(within * ratio) - pixels) % 2 !== 0) pixels += exact < pixels ? -1 : 1;
  return pixels / ratio;
}

/** How far presses count past a standard control so its hit target reaches `hitMin`. */
export function hitSlopFor(): number {
  return Math.max(0, Math.ceil((hitMin() - readNumber("control-md")) / 2));
}

/**
 * The size of the window the calling component is in; call it while rendering. NSH's `windowSize()` is that of the
 * app's first window on desktops, whichever one asks.
 */
export function createWindowSize(): Accessor<Size> {
  const win = currentWindow();
  return () => win.state()?.contentBounds.size ?? windowSize();
}

/** Numeric font weight for `label` or `title` roles from the active theme's tokens. */
export function fontWeightFor(role: "label" | "title"): number {
  return readNumber(`font-weight-${role}`);
}

/** Weight of the heading of a group of rows. Over a solid highlight the menu is that of the Mac, whose heading is bold. */
export function popupHeadingWeight(): number {
  return fontWeightFor(currentControls().menuHighlight === "primary" ? "title" : "label");
}

/** Corner radius of a button, as its `button-radius` class draws it. */
export function buttonRadius(): number {
  return readNumber("button-radius");
}

/** Corner radius of an entry field, as `fieldCornerClass` draws it. */
export function fieldRadius(multiline = false): number {
  return readNumber(multiline ? "textarea-radius" : "input-radius");
}

/**
 * A field of several lines around text this high: one line stands in the middle of a control, and more lines keep that
 * distance to the top and the bottom.
 */
export function textareaMetrics(text: number, minRows = 1, maxRows = 5) {
  const line = readNumber("text-body--line-height") * fontScale();
  const edge = readNumber("stroke-hairline");
  const paddingVertical = Math.max(readNumber("space-part-gap"), (readNumber("control-md") - line) / 2 - edge);
  const shown = Math.max(minRows * line, Math.min(text, maxRows * line));
  return { paddingVertical, height: shown + 2 * (paddingVertical + edge) };
}

type SwitchGeometry = {
  readonly track: { readonly width: number; readonly height: number; readonly borderWidth: number };
  readonly thumb: {
    readonly width: number;
    readonly height: number;
    readonly top: number;
    readonly left: number;
  };
  /** Horizontal travel in points from unchecked (0) to checked (`travel`). */
  readonly travel: number;
};

/**
 * Switch track, thumb and travel geometry read directly from the active theme's `controls.switch`, guaranteeing
 * mathematical pixel-level centering (`top === bottom === left(off) === right(on)`). An invalid switch always has an
 * edge, and so does one in high contrast.
 */
export function switchMetrics(checked: boolean, invalid = false): SwitchGeometry {
  const sw = currentControls().switch;
  const tier = isTouchSizing() ? "touch" : "pointer";
  const { style } = sw;
  const defaultBorder = style === "borderless" || style === "tonal" ? 0 : 1;
  const themeBorder = sw.edge ? (checked ? sw.edge.on : sw.edge.off) : defaultBorder;
  const border = onPixels(
    invalid || (isContrastHigh() && style === "default") ? Math.max(1, themeBorder) : themeBorder,
  );
  const [trackW, trackH, knobW, knobH] = sw.sizes[tier];
  const width = onPixels(trackW);
  const height = onPixels(trackH);
  // Both sides follow the height of the track, so that a round knob stays round.
  const thumbW = onPixels(knobW, trackH);
  const thumbH = onPixels(knobH, trackH);
  if (sw.edge && sw.edge.off !== sw.edge.on) {
    // Center thumb on each pill end-cap center (x = h/2 off, x = w - h/2 on) so off/on border shifts never jitter.
    const left = Math.max(0, height / 2 - border - thumbW / 2);
    const top = Math.max(0, height / 2 - border - thumbH / 2);
    const travel = Math.max(0, width - height);
    return {
      track: { width, height, borderWidth: border },
      thumb: { width: thumbW, height: thumbH, top, left },
      travel,
    };
  }
  const innerH = height - 2 * border;
  const innerW = width - 2 * border;
  const pad = Math.max(0, (innerH - thumbH) / 2);
  const travel = Math.max(0, innerW - 2 * pad - thumbW);
  return {
    track: { width, height, borderWidth: border },
    thumb: { width: thumbW, height: thumbH, top: pad, left: pad },
    travel,
  };
}

/** Checkbox box size, corner radius and vector check mark geometry from `controls.choice.checkboxBox`. */
export function checkboxMetrics() {
  const touch = isTouchSizing();
  const cfg = currentControls().choice.checkboxBox;
  const side = onPixels(touch ? cfg.touch : cfg.pointer);
  return {
    box: { width: side, height: side, borderRadius: touch ? cfg.radiusTouch : cfg.radiusPointer },
    mark: { size: onPixels(Math.max(10, side - 4), side), strokeWidth: 3.5 },
  };
}

/** Minimum row height for ListRow, single-line vs two-line. A compact row is one grid step lower. */
export function listRowMetrics(hasSubtitle: boolean) {
  if (isTouchSizing()) return { minHeight: hasSubtitle ? 56 : 48 };
  if (hasSubtitle) return { minHeight: 44 };
  return { minHeight: currentControls().listRowHeight - (isCompactSizing() ? 4 : 0) };
}

/** Room in front of the text of every option for the bar that marks the chosen one. */
const PILL_GUTTER = 5;

/**
 * Popup row height and text inset, shared by options, menu items and the search field, and clear button positioning. A
 * compact row is one control tall.
 */
export function selectPopupMetrics() {
  const touch = isTouchSizing();
  const compact = isCompactSizing();
  const controlH = readNumber("control-md");
  const { width: clearSide } = fieldButtonMetrics();
  const { menuRowHeight: rowCfg, menuSelectedMark } = currentControls();
  const end = readNumber("space-menu-x");
  const start = end + (menuSelectedMark === "pill" ? PILL_GUTTER : 0);
  const line = readNumber("stroke-hairline");
  const rowMinHeight = touch ? Math.max(rowCfg.touch, hitMin()) : compact ? controlH : rowCfg.pointer;
  return {
    /** Rows stand close together, so under a finger each is a whole hit target high. */
    rowMinHeight,
    /** A finger has no tooltip to read the rest of a long row in, so there a row wraps and keeps clear of its edges. */
    row: { minHeight: rowMinHeight, paddingVertical: touch ? readNumber("space-part-gap") : 0 },
    rowLabel: { numberOfLines: touch ? undefined : 1 },
    rowInset: { paddingStart: start, paddingEnd: end },
    /** The search field has a line around it, which is part of the same inset. */
    searchInset: { paddingStart: start - line, paddingEnd: end - line },
    clearButton: {
      position: "absolute" as const,
      top: Math.max(0, Math.round((controlH - clearSide) / 2)),
      end: touch ? 10 : 8,
      width: clearSide,
      height: clearSide,
    },
  };
}

/** Progress bar track thickness from `controls.progressHeight`. */
export function progressTrackHeight(): number {
  const cfg = currentControls().progressHeight;
  return isTouchSizing() ? cfg.touch : cfg.pointer;
}

type SpinnerKind = "spokes" | "arc" | "ring";

/** Activity indicator visual form driven explicitly by `controls.spinnerKind`. */
export function spinnerKind(): SpinnerKind {
  return currentControls().spinnerKind;
}

/** Spin cycle duration in ms driven explicitly by `motion.spinDuration`. */
export function spinnerDuration(): number {
  return currentMotion().spinDuration;
}

/** Indeterminate progress sweep pattern driven explicitly by `controls.progressSweep`. */
export function progressSweepMode(): "dual" | "pingpong" {
  return currentControls().progressSweep;
}

/** Indeterminate progress sweep cycle duration in ms driven explicitly by `motion.sweepDuration`. */
export function progressSweepDuration(): number {
  return currentMotion().sweepDuration;
}

/** Elastic horizontal stretch peak on SegmentedControl plate change driven by `motion.segmentStretch`. */
export function segmentedStretchScale(): number {
  return currentMotion().segmentStretch;
}

/** Icon pixel size from active theme tokens (`md` default, `sm` for compact inline adornments). */
export function iconSize(tier: "sm" | "md" = "md"): number {
  return readNumber(`icon-${tier}`);
}

export type SemanticTone = "neutral" | "muted" | "accent" | "inverse" | "destructive" | "success" | "warning" | "info";

const TONE_TOKEN: Record<SemanticTone, string> = {
  neutral: "foreground",
  muted: "muted-foreground",
  accent: "primary-ink",
  inverse: "primary-foreground",
  destructive: "destructive-ink",
  success: "success",
  warning: "warning",
  info: "info",
};

/** Resolves a semantic tone to the active theme's color string (for Canvas-drawn icons). */
export function toneColorFor(tone: SemanticTone): string {
  return readColor(TONE_TOKEN[tone]);
}

/** Radio ring and inner dot geometry from `controls.choice.radioOuter`. */
export function radioMetrics() {
  const touch = isTouchSizing();
  const cfg = currentControls().choice.radioOuter;
  const outer = onPixels(touch ? cfg.touch : cfg.pointer);
  const dot = onPixels(touch ? cfg.dotTouch : cfg.dotPointer, outer);
  return {
    ring: { width: outer, height: outer, borderRadius: outer / 2 },
    dot: { width: dot, height: dot, borderRadius: dot / 2 },
  };
}

/** The states of a button drawn with `iconButtonClass`, which are those of a ghost IconButton. */
export function iconButtonProps(): ControlInteractionProps & { hitSlop: number } {
  const { style, ...states } = controlStateStyles("button-ghost");
  return {
    ...states,
    style: { borderCurve: cornerCurve(buttonRadius()), ...style, ...pressMotion() },
    hitSlop: hitSlopFor(),
  };
}

/**
 * Size of a button drawn with `fieldButtonClass`. It takes no more of the row than its icon, so the text keeps its
 * room.
 */
export function fieldButtonMetrics() {
  const side = isTouchSizing() ? 28 : 20;
  return { width: side, height: side, marginHorizontal: (iconSize("sm") - side) / 2 };
}

/**
 * The chosen values in a field that takes several: as far from its start as from its top, so that their corners share a
 * center with the field's, and their text in line with that of the list below.
 */
export function chipMetrics(afterLeading: boolean) {
  const gap = readNumber("space-row-gap");
  const line = readNumber("stroke-hairline");
  // The field's own line and the pixel it keeps free inside it.
  const inset = gap + 2 * line;
  const outdent = readNumber("space-field-x") - gap - line;
  return {
    row: { paddingVertical: gap, marginStart: afterLeading ? 0 : -outdent },
    chip: { height: readNumber("control-md") - 2 * inset, paddingStart: outdent },
  };
}

/** Square/round IconButton side length matching standard control height across Pointer and Touch. */
export function iconButtonSize(): number {
  return readNumber("control-md");
}

/** Distance from the thumb of a split slider to the track on either side, and the corners of the track there. */
const SPLIT_GAP = 6;
const SPLIT_INNER_RADIUS = 2;

/** Slider track thickness and thumb geometry from `controls.slider`. `split` is there if the thumb parts the track. */
export function sliderMetrics() {
  const tier = isTouchSizing() ? "touch" : "pointer";
  const { style, sizes } = currentControls().slider;
  const cfg = sizes[tier];
  const split = style === "split";
  const track = onPixels(cfg.track);
  const width = onPixels(cfg.thumbW, cfg.track);
  const height = onPixels(cfg.thumbH, cfg.track);
  return {
    track: { height: track, borderRadius: track / 2 },
    thumb: { width, height, borderRadius: Math.min(width, height) / 2 },
    split: split ? { gap: SPLIT_GAP, innerRadius: SPLIT_INNER_RADIUS, outerRadius: track / 2 } : undefined,
    // Every thumb but that of a split slider grows under the finger or the pointer.
    bandHeight: Math.max(
      split ? height : height + 8,
      tier === "touch" ? hitMin() : isCompactSizing() ? readNumber("control-md") : 28,
    ),
  };
}

/** Switch thumb micro-animation classes & elevation driven by `controls.switch` and `controls.faces.knob`. */
export function switchThumbInteraction(checked: boolean, disabled = false): { className: string; style: ViewStyle } {
  const sw = currentControls().switch;
  const { style } = sw;
  const knob = knobFinish();
  // The dot of an outlined switch is flat.
  const shadow = style === "outlined" ? undefined : knob.shadow;
  const offThumb = style === "default" ? knob.fill : undefined;
  const baseStyle: ViewStyle = {
    ...(shadow ? { boxShadow: shadow } : {}),
    ...(offThumb ? { backgroundColor: checked ? token("primary-foreground") : offThumb } : {}),
  };
  if (sw.thumbScale) {
    const { off, on, press } = sw.thumbScale;
    const classes = [
      off !== 1 ? `scale-[${off}]` : "",
      `group-checked:scale-[${on}]`,
      !disabled && press !== undefined ? `motion-safe:group-active:scale-[${press}]` : "",
    ]
      .filter(Boolean)
      .join(" ");
    return {
      className: classes,
      style: baseStyle,
    };
  }
  if (disabled) return { className: "", style: baseStyle };
  if (style === "borderless") {
    return {
      className: "motion-safe:group-active:scale-[1.32] motion-safe:group-active:opacity-50",
      style: baseStyle,
    };
  }
  if (style === "outlined") {
    return {
      className:
        "motion-safe:group-hover:scale-[1.167] motion-safe:group-active:scale-x-[1.417] motion-safe:group-active:scale-y-[1.167]",
      style: {
        transformOrigin: checked ? "right center" : "left center",
        ...baseStyle,
      },
    };
  }
  return {
    className: "motion-safe:group-active:scale-105",
    style: baseStyle,
  };
}

/** Slider thumb micro-animation classes & elevation driven by `controls.slider` and `controls.faces.knob`. */
export function sliderThumbInteraction(vertical: boolean): { className: string; style: ViewStyle } {
  const { style } = currentControls().slider;
  const knob = knobFinish();
  // The handle of a split track is flat.
  const shadow = style === "split" ? undefined : knob.shadow;
  const fill = style === "default" ? knob.fill : undefined;
  // High contrast draws the `input` token, which that mode makes stronger.
  const border = style === "default" && !isContrastHigh() ? knob.border : undefined;
  const baseStyle: ViewStyle = {
    ...(shadow ? { boxShadow: shadow } : {}),
    ...(fill ? { backgroundColor: fill } : {}),
    ...(border ? { borderColor: border } : {}),
  };
  if (style === "pill") {
    return {
      className: "motion-safe:data-dragging:scale-[1.33] motion-safe:data-dragging:opacity-50",
      style: baseStyle,
    };
  }
  if (style === "split") {
    return {
      className: vertical
        ? "motion-safe:active:scale-y-50 motion-safe:data-dragging:scale-y-50"
        : "motion-safe:active:scale-x-50 motion-safe:data-dragging:scale-x-50",
      style: baseStyle,
    };
  }
  if (style === "ringed") {
    return {
      className: "border-solid border-[4px] hover:border-[3px] data-dragging:border-[5px]",
      style: baseStyle,
    };
  }
  return {
    className: "motion-safe:hover:scale-110 motion-safe:active:scale-110",
    style: baseStyle,
  };
}

/** Radio inner dot micro-animation driven explicitly by `controls.choice.radioDotInteraction`. */
export function radioDotInteraction(): string {
  const kind = currentControls().choice.radioDotInteraction;
  if (kind === "scale") {
    return "motion-safe:transition-transform motion-safe:group-hover:scale-[1.167] motion-safe:group-active:scale-[0.833]";
  }
  if (kind === "settle") {
    return "motion-safe:transition-transform motion-safe:group-active:scale-90";
  }
  return "";
}

/** Skeleton line height per tier (matches body text visual cap height). */
export function skeletonLineHeight(): number {
  return isTouchSizing() ? 16 : 14;
}

/** Distance of a sheet's content, or of a toast, from the edges of the window: the padding of any container. */
export function containerPadding(): number {
  return readNumber("space-container");
}

/** Size of a key cap: at least square, a little taller than the caption in it, with half the corners of a control. */
export function kbdMetrics() {
  const side = readNumber("text-caption--line-height") + 2;
  return { height: side, minWidth: side, borderRadius: Math.min(readNumber("radius"), side) / 2 };
}

/** Default padding for Badge. */
export function badgeMetrics() {
  return { paddingHorizontal: 8, paddingVertical: 2 };
}

/** Keeps a button at the end of a heading centered on the heading's first line, however tall the button is. */
export function besideHeading(text: "text-title" | "text-label"): ViewStyle {
  return { marginVertical: Math.min(0, (readNumber(`${text}--line-height`) - iconButtonSize()) / 2) };
}

/** Drag grabber pill dimensions for bottom sheets and mobile action menus. */
export function grabberMetrics(): ViewStyle {
  return { width: 36, height: 4 };
}

function segmentedIsCapsule(): boolean {
  const rule = currentControls().segmentedCapsule;
  return rule === "always" || (rule === "touch" && isTouchSizing());
}

/** Whether the plate fills its track to the edge. */
function plateIsFlush(): boolean {
  return currentControls().segmentedFit === "flush";
}

/** Width of the edge of a track, which may be none: the one glass draws, else the theme's. */
function trackEdge(glass: Glass | undefined): number {
  const width = glassSurface(glass)?.style.borderWidth ?? controlStateStyles("segmented-track").style?.borderWidth;
  return typeof width === "number" ? width : readNumber("stroke-hairline");
}

/** Distance from the outer edge of a track to the plate inside it, on all four sides. The plate never covers the edge. */
function trackInset(glass: Glass | undefined): number {
  return Math.max(plateIsFlush() ? 0 : 3, trackEdge(glass));
}

/**
 * Geometry shared by every track with a plate in it: SegmentedControl and a bare ToggleGroup. The plate keeps one
 * distance to the track on all sides, and its corners are concentric with the track's. The line around the track is
 * part of that distance.
 */
export function trackMetrics(o: { glass?: Glass } = {}) {
  const capsule = segmentedIsCapsule();
  const radius = capsule ? 999 : readNumber("radius") + 2;
  const inset = trackInset(o.glass);
  return {
    padding: inset - trackEdge(o.glass),
    radius,
    plateRadius: capsule ? 999 : Math.max(0, radius - inset),
  };
}

/** SegmentedControl height and segment padding per tier. */
export function segmentedMetrics(o: { glass?: Glass } = {}) {
  const height = readNumber("control-md");
  return {
    height,
    padX: readNumber("space-control-x"),
    plateHeight: Math.max(16, height - trackInset(o.glass) * 2),
    flush: plateIsFlush(),
  };
}

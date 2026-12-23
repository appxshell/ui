// Sizes and typography metrics looks cannot write as classes: hit target expansion, numeric font
// weights (NSH parses `font-(number:--x)` as fontFamily), and Pointer (desktop) vs Touch (mobile)
// per-control geometry driven explicitly by the resolved theme's `controls` and `motion` data.

import { colorScheme, token, type ViewStyle } from "nsh";

import { currentControls, currentMotion, isTouchSizing } from "./theme";

/** A token by name. ui's token names are typed against the app's theme, which need not list them. */
const read = (name: string) => Number(token(name as Parameters<typeof token>[0]));
const modeKey = (): "light" | "dark" => (colorScheme() === "dark" ? "dark" : "light");

/** How far presses count past a standard control so its hit target reaches `hit-min`. */
export function hitSlopFor(): number {
  const height = read("control-md");
  const min = read("hit-min");
  return Math.max(0, Math.ceil((min - height) / 2));
}

/** Numeric font weight for `label` or `title` roles from the active theme's tokens. */
export function fontWeightFor(role: "label" | "title"): number {
  const weight = read(`font-weight-${role}`);
  return Number.isFinite(weight) && weight > 0 ? weight : role === "title" ? 600 : 500;
}

/** Optional theme-declared button corner radius override per input tier (padding and font size follow tokens). */
export function buttonMetrics() {
  const tier = isTouchSizing() ? "touch" : "pointer";
  const borderRadius = currentControls().buttonCorners?.[tier];
  return { borderRadius };
}

/** Resolved body font size from active theme tokens for multiline auto-grow line-height calculation. */
export function textFieldMetrics() {
  const fallback = isTouchSizing() ? 15 : 14;
  const parsed = read("text-body");
  return { fontSize: Number.isFinite(parsed) && parsed > 0 ? parsed : fallback };
}

export type SwitchGeometry = {
  readonly track: { readonly width: number; readonly height: number; readonly borderWidth: number };
  readonly thumb: { readonly width: number; readonly height: number; readonly top: number; readonly left: number };
  /** Horizontal travel in points from unchecked (0) to checked (`travel`). */
  readonly travel: number;
};

/**
 * Switch track, thumb and travel geometry read directly from the active theme's `controls.switch`, guaranteeing
 * mathematical pixel-level centering (`top === bottom === left(off) === right(on)`).
 */
export function switchMetrics(checked: boolean): SwitchGeometry {
  const sw = currentControls().switch;
  const tier = isTouchSizing() ? "touch" : "pointer";
  const style = sw?.style ?? "default";
  const defaultBorder = style === "borderless" || style === "tonal" ? 0 : 1;
  const border = sw?.edge ? (checked ? sw.edge.on : sw.edge.off) : defaultBorder;
  const tuple = sw?.sizes?.[tier] ?? (tier === "touch" ? [44, 24, 20, 20] : [36, 20, 16, 16]);
  const [width, height, thumbW, thumbH] = tuple;
  if (sw?.edge && sw.edge.off !== sw.edge.on) {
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
  const cfg = currentControls().choice?.checkboxBox ?? {
    pointer: 16,
    touch: 20,
    radiusPointer: 4,
    radiusTouch: 5,
  };
  const side = touch ? cfg.touch : cfg.pointer;
  return {
    box: { width: side, height: side, borderRadius: touch ? cfg.radiusTouch : cfg.radiusPointer },
    mark: { size: Math.max(10, side - 4), strokeWidth: 3.5 },
  };
}

/** Minimum row height for ListRow across Pointer (desktop) and Touch (mobile), single-line vs two-line. */
export function listRowMetrics(hasSubtitle: boolean) {
  if (isTouchSizing()) return { minHeight: hasSubtitle ? 56 : 48 };
  if (hasSubtitle) return { minHeight: 44 };
  return { minHeight: currentControls().listRowHeight };
}

/** Popup option row height, embedded search sizing, and clear button positioning across Pointer and Touch. */
export function selectPopupMetrics() {
  const touch = isTouchSizing();
  const controlH = read("control-md") || (touch ? 44 : 28);
  const clearSide = touch ? 28 : 20;
  const rowCfg = currentControls().menuRowHeight;
  return {
    rowMinHeight: touch ? rowCfg.touch : rowCfg.pointer,
    rowFontSize: touch ? 15 : 13,
    searchHeight: touch ? 36 : 26,
    searchFontSize: touch ? 14 : 12,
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

export type SpinnerKind = "spokes" | "arc" | "ring";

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
  const n = read(`icon-${tier}`);
  if (Number.isFinite(n) && n > 0) return n;
  const touch = isTouchSizing();
  if (tier === "sm") return touch ? 16 : 12;
  return touch ? 20 : 16;
}

export type SemanticTone = "neutral" | "muted" | "accent" | "inverse" | "destructive" | "success" | "warning" | "info";

/** Resolves a semantic tone to the active theme's color string (for Canvas-drawn icons). */
export function toneColorFor(tone: SemanticTone): string {
  const key =
    tone === "neutral"
      ? "foreground"
      : tone === "muted"
        ? "muted-foreground"
        : tone === "accent"
          ? "primary-ink"
          : tone === "inverse"
            ? "primary-foreground"
            : tone;
  return String(token(key as Parameters<typeof token>[0]));
}

/** Radio ring and inner dot geometry from `controls.choice.radioOuter`. */
export function radioMetrics() {
  const touch = isTouchSizing();
  const cfg = currentControls().choice?.radioOuter ?? {
    pointer: 16,
    touch: 20,
    dotPointer: 7,
    dotTouch: 8,
  };
  const outer = touch ? cfg.touch : cfg.pointer;
  const dot = touch ? cfg.dotTouch : cfg.dotPointer;
  return {
    ring: { width: outer, height: outer, borderRadius: outer / 2 },
    dot: { width: dot, height: dot, borderRadius: dot / 2 },
  };
}

/** Square/round IconButton side length matching standard control height across Pointer and Touch. */
export function iconButtonSize(): number {
  const n = read("control-md");
  if (Number.isFinite(n) && n > 0) return n;
  return isTouchSizing() ? 44 : 28;
}

/** Slider track thickness and thumb geometry from `controls.slider.sizes`. */
export function sliderMetrics() {
  const tier = isTouchSizing() ? "touch" : "pointer";
  const cfg = currentControls().slider?.sizes?.[tier] ?? {
    track: tier === "touch" ? 6 : 4,
    thumbW: tier === "touch" ? 22 : 16,
    thumbH: tier === "touch" ? 22 : 16,
  };
  return {
    track: { height: cfg.track, borderRadius: cfg.track / 2 },
    thumb: { width: cfg.thumbW, height: cfg.thumbH, borderRadius: Math.min(cfg.thumbW, cfg.thumbH) / 2 },
    bandHeight: Math.max(cfg.thumbH + 8, tier === "touch" ? 44 : 28),
  };
}

/** Switch track surface overrides driven by `controls.switch.style`, `edge` and `trackOff`. */
export function switchTrackStyle(checked: boolean): ViewStyle {
  const sw = currentControls().switch;
  const style = sw?.style ?? "default";
  const offBg = sw?.trackOff?.[modeKey()];
  if (sw?.edge) {
    return {
      borderWidth: checked ? sw.edge.on : sw.edge.off,
      ...(!checked && offBg ? { backgroundColor: offBg } : {}),
    };
  }
  if (style === "borderless" || style === "tonal") {
    return {
      borderWidth: 0,
      ...(!checked && offBg ? { backgroundColor: offBg } : {}),
    };
  }
  if (style === "default" && offBg) {
    return {
      backgroundColor: checked ? token("primary") : offBg,
    };
  }
  return {};
}

/**
 * Switch thumb micro-animation classes & elevation driven by `controls.switch.thumbScale`, `thumbInteraction`,
 * `thumbOff` and `thumbShadow`.
 */
export function switchThumbInteraction(checked: boolean, disabled = false): { className: string; style: ViewStyle } {
  const sw = currentControls().switch;
  const style = sw?.style ?? "default";
  const kind = sw?.thumbInteraction ?? "subtle";
  const shadow = sw?.thumbShadow?.[modeKey()];
  const offThumb = style === "default" ? sw?.thumbOff?.[modeKey()] : undefined;
  const baseStyle: ViewStyle = {
    ...(shadow ? { boxShadow: shadow } : {}),
    ...(offThumb ? { backgroundColor: checked ? token("primary-foreground") : offThumb } : {}),
  };
  if (sw?.thumbScale) {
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
  if (kind === "lift") {
    return {
      className: "motion-safe:group-active:scale-[1.32] motion-safe:group-active:opacity-50",
      style: baseStyle,
    };
  }
  if (kind === "stretch") {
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

/**
 * Slider thumb micro-animation classes & elevation driven by `controls.slider.thumbInteraction`, `thumbFill`,
 * `thumbBorder` and `thumbShadow`.
 */
export function sliderThumbInteraction(): { className: string; style: ViewStyle } {
  const sl = currentControls().slider;
  const style = sl?.style ?? "default";
  const kind = sl?.thumbInteraction ?? "scale";
  const mode = modeKey();
  const shadow = sl?.thumbShadow?.[mode];
  const fill = style === "default" ? sl?.thumbFill?.[mode] : undefined;
  const border = style === "default" ? sl?.thumbBorder?.[mode] : undefined;
  const baseStyle: ViewStyle = {
    ...(shadow ? { boxShadow: shadow } : {}),
    ...(fill ? { backgroundColor: fill } : {}),
    ...(border ? { borderColor: border } : {}),
  };
  if (kind === "lift") {
    return {
      className: "motion-safe:data-dragging:scale-[1.33] motion-safe:data-dragging:opacity-50",
      style: baseStyle,
    };
  }
  if (kind === "ring") {
    return {
      className: "border-solid border-[4px] hover:border-[3px] data-dragging:border-[5px]",
      style: baseStyle,
    };
  }
  return {
    className: "motion-safe:hover:scale-110 motion-safe:active:scale-(--press-scale)",
    style: baseStyle,
  };
}

/** Radio inner dot micro-animation driven explicitly by `controls.choice.radioDotInteraction`. */
export function radioDotInteraction(): string {
  const kind = currentControls().choice?.radioDotInteraction ?? "none";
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

/** Default padding and text size for Badge. */
export function badgeMetrics() {
  return { paddingHorizontal: 8, paddingVertical: 2, fontSize: 11 };
}

/** Drag grabber pill dimensions for bottom sheets and mobile action menus. */
export function grabberMetrics(): ViewStyle {
  return { width: 36, height: 4 };
}

/** SegmentedControl track, concentric plate corner radii, padding and font metrics per tier. */
export function segmentedMetrics() {
  const touch = isTouchSizing();
  const capsuleRule = currentControls().segmentedCapsule;
  const height = read("control-md") || (touch ? 44 : 28);
  const inset = 3;
  const isCapsule = capsuleRule === "always" || (capsuleRule === "touch" && touch);
  const baseRadius = read("radius-control");
  const trackRadius = isCapsule ? 999 : Number.isFinite(baseRadius) && baseRadius > 0 ? baseRadius + 2 : 8;
  const plateRadius = isCapsule ? 999 : Math.max(2, trackRadius - inset);
  const padX = touch ? 14 : 10;
  const fontSize = touch ? 14 : 13;
  return {
    height,
    inset,
    padX,
    fontSize,
    plateHeight: Math.max(16, height - inset * 2),
    trackRadius,
    plateRadius,
  };
}

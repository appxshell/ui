// The chrome of the overlays: the surface of each on its layer, its scrim, and how it comes and goes.

import type { MacOsBackdrop, ViewStyle, WindowsBackdrop } from "nsh";
import { titleBar } from "nsh/desktop";

import type { EnterPreset } from "../../theme";
import { modeKey } from "./faces";
import { resolveSurface, surfaceCornerRadius } from "./material";
import { layerPaint, type SurfaceHostProps } from "./material-plan";
import type { ScopedMaterial } from "./material-scope";
import { calmTransition, springMotion } from "./motion";
import { currentControls, currentLayers, currentMotion, effectiveMotionMode } from "./theme";

export type PopupChromeProps = {
  translucent: boolean;
  /** The settings the popup is drawn with, for the `OverlayMaterial` around its content. */
  scope: ScopedMaterial;
  popupStyle: ViewStyle;
  popupStartingStyle?: ViewStyle;
  popupEndingStyle?: ViewStyle;
  scrimStyle: ViewStyle;
  popupMacos?: { backdrop?: MacOsBackdrop };
  popupWindows?: { backdrop?: WindowsBackdrop };
};

/**
 * What a popup grows from and what it leaves to. It leaves half as far as it came, so closing reads as the quicker of
 * the two. With less motion it only fades, and with none it does neither.
 */
function enterStates(enter: EnterPreset): { starting?: ViewStyle; ending?: ViewStyle } {
  const mode = effectiveMotionMode();
  if (mode === "none") return {};
  if (mode === "reduced") return { starting: { opacity: 0 }, ending: { opacity: 0 } };
  const { scale = 1, y = 0 } = enter;
  const away = (part: number): ViewStyle => ({
    opacity: 0,
    transform: [{ scale: 1 + (scale - 1) * part }, { translateY: y * part }],
  });
  return { starting: away(1), ending: away(0.5) };
}

/**
 * Native popup / flyout surface material, elevation shadow, and entrance/exit choreography driven by
 * `resolveSurface()`. Components get it from `createPopupChrome()`, which reads the settings around them.
 */
export function popupChromeProps(
  slot: "popover" | "menu",
  options: { scope: ScopedMaterial; nested: boolean },
): PopupChromeProps {
  const mode = modeKey();
  const paint = layerPaint("float", mode);
  const surface = resolveSurface({
    layer: "float",
    material: currentLayers().float.popupMaterial[mode],
    host: "popup",
    slot,
    ...options,
  });
  const line = surface.translucent ? undefined : paint.border;
  const { starting, ending } = enterStates(currentMotion().popupEnter);
  return {
    translucent: surface.translucent,
    scope: options.scope,
    popupStyle: {
      ...surface.style,
      ...(line === undefined ? {} : { borderColor: line }),
      ...springMotion("smooth", "opacity, transform"),
    },
    popupStartingStyle: starting,
    popupEndingStyle: ending,
    scrimStyle: { backgroundColor: currentControls().scrimColor },
    popupMacos: surface.hostProps?.macos,
    popupWindows: surface.hostProps?.windows,
  };
}

type TooltipChromeProps = {
  translucent: boolean;
  style: ViewStyle;
  startingStyle?: ViewStyle;
  endingStyle?: ViewStyle;
  hostProps?: SurfaceHostProps;
};

/**
 * Tooltip bubble chrome & entrance/exit motion driven by `resolveSurface()`, `controls.tooltipShadow` and
 * `motion.tooltipDuration`.
 */
export function tooltipChromeProps(nested?: boolean): TooltipChromeProps {
  const mode = modeKey();
  const ctl = currentControls();
  const inverse = ctl.tooltipSurface === "inverse";
  const paint = layerPaint("float", mode);
  const surface = resolveSurface({
    layer: "float",
    host: "popup",
    slot: "tooltip",
    material: inverse ? "none" : undefined,
    nested,
  });
  const shadow = ctl.tooltipShadow?.[mode] ?? paint.shadow;
  const { popupEnter, tooltipDuration } = currentMotion();
  // A tooltip opens on any side of its owner, so it grows in place.
  const { starting, ending } = enterStates({ scale: popupEnter.scale });
  const transition: ViewStyle = calmTransition("opacity") ?? {
    transitionProperty: "opacity, transform",
    transitionDuration: tooltipDuration,
    transitionTimingFunction: "ease-out",
  };
  return {
    translucent: surface.translucent,
    style: {
      ...surface.style,
      ...(inverse
        ? { borderColor: "transparent" }
        : !surface.translucent && paint.border !== undefined
          ? { borderColor: paint.border }
          : {}),
      ...(shadow ? { boxShadow: shadow } : {}),
      ...transition,
    },
    startingStyle: starting,
    endingStyle: ending,
    hostProps: surface.hostProps,
  };
}

type ModalChromeProps = {
  translucent: boolean;
  scrimStyle: ViewStyle;
  panelStyle: ViewStyle;
  hostProps?: SurfaceHostProps;
  enterFrom: Required<EnterPreset>;
};

/**
 * Centered modal Dialog chrome & entrance physics driven by `resolveSurface()`, `controls.scrimColor`, and
 * `motion.dialogEnter`.
 */
export function modalChromeProps(nested?: boolean): ModalChromeProps {
  const mode = modeKey();
  const ctl = currentControls();
  const paint = layerPaint("modal", mode);
  const surface = resolveSurface({
    layer: "modal",
    host: "view",
    slot: "sheet",
    singleView: true,
    nested,
  });
  const enter = currentMotion().dialogEnter;
  return {
    translucent: surface.translucent,
    scrimStyle: { backgroundColor: ctl.scrimColor },
    panelStyle: {
      ...surface.style,
      ...(!surface.translucent && paint.border !== undefined ? { borderColor: paint.border } : {}),
    },
    hostProps: surface.hostProps,
    enterFrom: {
      scale: enter.scale ?? 1,
      y: enter.y ?? 0,
    },
  };
}

type SheetChromeProps = {
  translucent: boolean;
  scrimStyle: ViewStyle;
  panelStyle: ViewStyle;
  hostProps?: SurfaceHostProps;
};

/**
 * How many points an edge-anchored overlay must clear for a hidden desktop title bar: `top` and `bottom` clear the
 * bar's height whenever present; `left` and `right` clear it only when the window controls (macOS traffic lights on the
 * left, Windows/Linux caption buttons on the right) sit on that side. Always 0 off desktops, with a system title bar,
 * in fullscreen, or in terminals.
 */
export function titleBarInset(edge: "top" | "bottom" | "left" | "right"): number {
  const bar = titleBar();
  const height = bar.height > 0 ? bar.height : 0;
  if (height === 0) return 0;
  if (edge === "left") return bar.left > 0 ? height : 0;
  if (edge === "right") return bar.right > 0 ? height : 0;
  return height;
}

/** Edge-docked Sheet panel chrome driven by `resolveSurface()`, the dialog radius, and `controls.scrimColor`. */
export function sheetChromeProps(side: "bottom" | "top" | "left" | "right", nested?: boolean): SheetChromeProps {
  const mode = modeKey();
  const ctl = currentControls();
  const paint = layerPaint("modal", mode);
  const surface = resolveSurface({
    layer: "modal",
    host: "view",
    slot: "sheet",
    // NSH's Sheet passes no platform props to its panel
    styleOnly: true,
    singleView: true,
    nested,
  });
  const r = surfaceCornerRadius("modal");
  const barInset = titleBarInset(side);
  const corners: ViewStyle =
    side === "bottom"
      ? { borderTopLeftRadius: r, borderTopRightRadius: r, borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }
      : side === "top"
        ? { borderBottomLeftRadius: r, borderBottomRightRadius: r, borderTopLeftRadius: 0, borderTopRightRadius: 0 }
        : side === "right"
          ? {
              borderTopLeftRadius: r,
              borderBottomLeftRadius: r,
              borderTopRightRadius: barInset > 0 ? r : 0,
              borderBottomRightRadius: 0,
            }
          : {
              borderTopRightRadius: r,
              borderBottomRightRadius: r,
              borderTopLeftRadius: barInset > 0 ? r : 0,
              borderBottomLeftRadius: 0,
            };

  return {
    translucent: surface.translucent,
    scrimStyle: { backgroundColor: ctl.scrimColor },
    panelStyle: {
      ...surface.style,
      ...corners,
      ...(!surface.translucent && paint.border !== undefined ? { borderColor: paint.border } : {}),
    },
    hostProps: surface.hostProps,
  };
}

type ToastChromeProps = {
  translucent: boolean;
  style: ViewStyle;
  hostProps?: SurfaceHostProps;
};

/** Floating Toast notification chrome & spring entrance/exit driven by `resolveSurface()` and `motion.smooth`. */
export function toastChromeProps(nested?: boolean): ToastChromeProps {
  const mode = modeKey();
  const paint = layerPaint("float", mode);
  const surface = resolveSurface({
    layer: "float",
    host: "view",
    slot: "toast",
    singleView: true,
    nested,
  });
  return {
    translucent: surface.translucent,
    style: {
      ...surface.style,
      ...(!surface.translucent && paint.border !== undefined ? { borderColor: paint.border } : {}),
      ...springMotion("smooth", "opacity, transform"),
    },
    hostProps: surface.hostProps,
  };
}

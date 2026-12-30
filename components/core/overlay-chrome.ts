// The chrome of the overlays: the surface of each on its layer, its scrim, and how it comes and goes.

import { horizontalSizeClass, safeArea, type ViewStyle } from "nsh";
import { titleBar } from "nsh/desktop";

import type { EnterPreset } from "../../theme";
import { modeKey, readColor, readNumber } from "./faces";
import { type Glass, glassSurface, isGlass } from "./glass";
import { layerSurface, surfaceCornerRadius } from "./layers";
import { calmTransition, springMotion } from "./motion";
import { currentControls, currentMotion, effectiveMotionMode, isTouchDevice } from "./theme";

/** The panel of an overlay on its layer or as glass, whose content never sets its least width. */
const overlaySurface = (layer: "modal" | "float", glass: Glass | undefined, tint?: string): ViewStyle => ({
  minWidth: 0,
  ...layerSurface(layer),
  ...glassSurface(glass, { shadow: layer, tint })?.style,
});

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

type PopupChromeProps = {
  popupStyle: ViewStyle;
  popupStartingStyle?: ViewStyle;
  popupEndingStyle?: ViewStyle;
  scrimStyle: ViewStyle;
};

/** Where a popup opens: at its trigger, or as a sheet at the bottom of the screen. */
export type PopupPresentation = "popover" | "sheet";

/** A list of options or a calendar is a sheet on every phone and tablet. */
export const pickerPresentation = (): PopupPresentation => (isTouchDevice() ? "sheet" : "popover");

/** A menu is a sheet only where the width is compact, unless the app asks for one of the two. */
export function menuPresentation(asked?: PopupPresentation | "auto"): PopupPresentation {
  if (asked && asked !== "auto") return asked;
  return isTouchDevice() && horizontalSizeClass() === "compact" ? "sheet" : "popover";
}

/**
 * What a popup changes as a sheet: it meets the edge of the screen with square corners, and its content clears the safe
 * area. The room below stays while the keyboard is up, since NSH lifts a sheet by the keyboard less that room.
 */
function sheetEdgeStyle(): ViewStyle {
  const area = safeArea();
  const pad = readNumber("space-popup");
  return {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    paddingLeft: area.left + pad,
    paddingRight: area.right + pad,
    paddingBottom: area.bottom + pad,
  };
}

/** The surface of a popup or menu, its scrim, and its entrance and exit from `motion.popupEnter`. */
export function popupChromeProps(glass?: Glass, presentation: PopupPresentation = "popover"): PopupChromeProps {
  const { starting, ending } = enterStates(currentMotion().popupEnter);
  return {
    popupStyle: {
      ...overlaySurface("float", glass),
      ...(presentation === "sheet" ? sheetEdgeStyle() : {}),
      ...springMotion("smooth", "opacity, transform"),
    },
    popupStartingStyle: starting,
    popupEndingStyle: ending,
    scrimStyle: { backgroundColor: readColor("scrim") },
  };
}

type TooltipChromeProps = {
  style: ViewStyle;
  startingStyle?: ViewStyle;
  endingStyle?: ViewStyle;
};

/**
 * The bubble of a tooltip, with `controls.tooltipShadow` and `motion.tooltipDuration`. As glass an inverse bubble keeps
 * its dark color, which its light label needs.
 */
export function tooltipChromeProps(glass?: Glass): TooltipChromeProps {
  const ctl = currentControls();
  const { popupEnter, tooltipDuration } = currentMotion();
  // A tooltip opens on any side of its owner, so it grows in place.
  const { starting, ending } = enterStates({ scale: popupEnter.scale });
  const transition: ViewStyle = calmTransition("opacity") ?? {
    transitionProperty: "opacity, transform",
    transitionDuration: tooltipDuration,
    transitionTimingFunction: "ease-out",
  };
  return {
    style: {
      ...overlaySurface("float", glass, ctl.tooltipSurface === "inverse" ? "foreground" : undefined),
      ...(isGlass(glass) ? {} : { boxShadow: ctl.tooltipShadow[modeKey()] }),
      ...transition,
    },
    startingStyle: starting,
    endingStyle: ending,
  };
}

type ModalChromeProps = {
  scrimStyle: ViewStyle;
  panelStyle: ViewStyle;
  enterFrom: Required<EnterPreset>;
};

/** The panel of a centered Dialog, its scrim, and its entrance from `motion.dialogEnter`. */
export function modalChromeProps(glass?: Glass): ModalChromeProps {
  const { scale = 1, y = 0 } = currentMotion().dialogEnter;
  return {
    scrimStyle: { backgroundColor: readColor("scrim") },
    panelStyle: overlaySurface("modal", glass),
    enterFrom: { scale, y },
  };
}

type SheetChromeProps = {
  scrimStyle: ViewStyle;
  panelStyle: ViewStyle;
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

/** The panel of a Sheet at an edge, with the dialog radius on the corners away from that edge, and its scrim. */
export function sheetChromeProps(side: "bottom" | "top" | "left" | "right", glass?: Glass): SheetChromeProps {
  const r = surfaceCornerRadius("modal");
  const barInset = titleBarInset(side);
  const corners: ViewStyle =
    side === "bottom"
      ? {
          borderTopLeftRadius: r,
          borderTopRightRadius: r,
          borderBottomLeftRadius: 0,
          borderBottomRightRadius: 0,
        }
      : side === "top"
        ? {
            borderBottomLeftRadius: r,
            borderBottomRightRadius: r,
            borderTopLeftRadius: 0,
            borderTopRightRadius: 0,
          }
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
    scrimStyle: { backgroundColor: readColor("scrim") },
    panelStyle: { ...overlaySurface("modal", glass), ...corners },
  };
}

/** The surface of a toast and the spring it comes and goes with. */
export function toastChromeProps(glass?: Glass): ViewStyle {
  return { ...overlaySurface("float", glass), ...springMotion("smooth", "opacity, transform") };
}

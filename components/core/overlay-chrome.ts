// The chrome of the overlays: the surface of each on its layer, its scrim, and how it comes and goes.

import { type Accessor, computed, horizontalSizeClass, safeArea, signal, type ViewStyle } from "nsh";
import type { PopoverProps } from "nsh/base";
import { titleBar } from "nsh/desktop";

import type { EnterPreset } from "../../theme";
import { type PopupAlign, popupOriginClass, type PopupSide } from "./classes";
import { cornerCurve, modeKey, readColor, readNumber } from "./faces";
import { type Glass, glassSurface } from "./glass";
import { overlaySurface, surfaceCornerRadius } from "./layers";
import { calmTransition, springMotion } from "./motion";
import { currentControls, currentMotion, effectiveMotionMode, isTouchDevice } from "./theme";

/** The panel of an overlay on its layer or as glass, whose content never sets its least width. */
const overlayPanel = (layer: "modal" | "float", glass: Glass | undefined): ViewStyle => ({
  minWidth: 0,
  borderCurve: cornerCurve(),
  ...(glassSurface(glass, { shadow: layer })?.style ?? overlaySurface(layer)),
});

/**
 * What a popup grows from and what it leaves to. It leaves half as far as it came, so closing reads as the quicker of
 * the two. With less motion it only fades, and with none it does neither. The offset of a theme is that of a popup
 * below its trigger; on another `side` it is turned, so that a popup always comes away from what opened it.
 */
function enterStates(enter: EnterPreset, side: PopupSide = "bottom"): { starting?: ViewStyle; ending?: ViewStyle } {
  const mode = effectiveMotionMode();
  if (mode === "none") return {};
  if (mode === "reduced") return { starting: { opacity: 0 }, ending: { opacity: 0 } };
  const { scale = 1, y = 0 } = enter;
  const offset = side === "top" || side === "left" ? -y : y;
  const away = (part: number): ViewStyle => ({
    opacity: 0,
    transform: [
      { scale: 1 + (scale - 1) * part },
      side === "left" || side === "right" ? { translateX: offset * part } : { translateY: offset * part },
    ],
  });
  return { starting: away(1), ending: away(0.5) };
}

type PopupChromeProps = {
  popupClass?: string;
  popupStyle: ViewStyle;
  popupStartingStyle?: ViewStyle;
  popupEndingStyle?: ViewStyle;
  scrimStyle: ViewStyle;
};

/** Where a popup opens: at its trigger, or as a sheet at the bottom of the screen. */
type PopupPresentation = "popover" | "sheet";

/** A list of options or a calendar is a sheet on every phone and tablet. */
export const pickerPresentation = (): PopupPresentation => (isTouchDevice() ? "sheet" : "popover");

/** A menu is a sheet only where the width is compact, unless the app asks for one of the two. */
export function menuPresentation(asked?: PopupPresentation | "auto"): PopupPresentation {
  if (asked && asked !== "auto") return asked;
  return isTouchDevice() && horizontalSizeClass() === "compact" ? "sheet" : "popover";
}

/**
 * The panel of a menu, a list of options or a calendar. Its padding makes up for a line it does not have, so that its
 * rows line up with the control that opens it. A sheet is a modal at the edge of the screen: it has square corners
 * there, and its content clears the safe area. The room below stays while the keyboard is up, since NSH lifts a sheet
 * by the keyboard less that room.
 */
function rowsPanel(glass: Glass | undefined, presentation: PopupPresentation): ViewStyle {
  const panel = overlayPanel(presentation === "sheet" ? "modal" : "float", glass);
  const pad = readNumber("space-popup") + readNumber("stroke-hairline") - (panel.borderWidth ?? 0);
  if (presentation === "popover") return { ...panel, padding: pad };
  const area = safeArea();
  return {
    ...panel,
    paddingTop: pad,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    paddingLeft: area.left + pad,
    paddingRight: area.right + pad,
    paddingBottom: area.bottom + pad,
  };
}

type PopupOptions = {
  glass?: Glass;
  /** How a popup that holds rows opens. One that holds the app's own content has none, and pads it itself. */
  rows?: PopupPresentation;
  /** The side asked for; it goes to the other one when only that one has room. */
  placement?: PopupSide;
  align?: PopupAlign;
  onPosition?: PopoverProps["onPosition"];
};

/**
 * The surface of a popup, its scrim, and its entrance and exit from `motion.popupEnter`. It grows out of its trigger,
 * so its owner hands `onPosition` to nsh/base, which tells the side the popup went on before it shows. A sheet has no
 * trigger to grow from.
 */
export function createPopupChrome(options: () => PopupOptions): {
  chrome: Accessor<PopupChromeProps>;
  onPosition: NonNullable<PopoverProps["onPosition"]>;
} {
  const placed = signal<PopupSide | null>(null);
  const chrome = computed(() => {
    const { glass, rows, placement, align } = options();
    const side = rows === "sheet" ? undefined : (placed() ?? placement ?? "bottom");
    return { ...popupChromeProps(glass, rows, side), popupClass: side && popupOriginClass(side, align ?? "start") };
  });
  return {
    chrome,
    onPosition: (event) => {
      placed.set(event.placement);
      options().onPosition?.(event);
    },
  };
}

/** The same for a popup that nsh/base does not tell the side of, as that of a date picker: it grows in place. */
export function popupChromeProps(glass?: Glass, rows?: PopupPresentation, side?: PopupSide): PopupChromeProps {
  const { starting, ending } = enterStates(currentMotion().popupEnter, side);
  return {
    popupStyle: {
      ...(rows ? rowsPanel(glass, rows) : overlayPanel("float", glass)),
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
  const inverse = ctl.tooltipSurface === "inverse";
  const surface: ViewStyle = glassSurface(glass, { shadow: "float", tint: inverse ? "foreground" : undefined })
    ?.style ?? {
    ...overlaySurface("float"),
    ...(inverse
      ? { backgroundColor: readColor("foreground"), backdropFilter: undefined, borderColor: "transparent" }
      : {}),
    boxShadow: ctl.tooltipShadow[modeKey()],
  };
  return {
    style: {
      minWidth: 0,
      borderCurve: cornerCurve(),
      ...surface,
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
    panelStyle: overlayPanel("modal", glass),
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
    panelStyle: { ...overlayPanel("modal", glass), ...corners },
  };
}

/** The surface of a toast and the spring it comes and goes with. */
export function toastChromeProps(glass?: Glass): ViewStyle {
  return { ...overlayPanel("float", glass), ...springMotion("smooth", "opacity, transform") };
}

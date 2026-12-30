// Glass: what a component is drawn with instead of its own fill when the app asks for it. The host's own glass where it has
// one, else a blur under a translucent fill. This is the one place that asks which of the two a host has.

import { platform, type ViewStyle } from "nsh";

import type { Layer } from "../../theme";
import { formatOklch, parseColor, stack, toOklch } from "../../theme/color";
import {
  cardFinish,
  type ControlInteractionProps,
  controlStateStyles,
  cornerCurve,
  readColor,
  scaleColorAlpha,
} from "./faces";
import { layerPaint, onPage, osVersion, supportsCssBlur } from "./layers";
import { isContrastHigh } from "./theme";

/**
 * Draws a component as glass, in the color of its `variant` or `tone`. `"clear"` lets more through than `true`, for a
 * control over a photo or a video.
 */
export type Glass = boolean | "clear";

type GlassOptions = {
  /** The token of the fill the glass takes on, when the component has a colored one. */
  tint?: string;
  /** What it stands for is on, so the plate of a chosen segment lies on the whole of it, whatever the pointer does. */
  chosen?: boolean;
  /** The glass answers to a press by itself, where the host can. */
  interactive?: boolean;
  /** The border of the component says something, such as an error or a choice, so it stays as it is. */
  keepsEdge?: boolean;
  /** The layer whose shadow it casts (default `"chrome"`), or null for a mark too small for one. */
  shadow?: Layer | null;
};

type GlassStyles = {
  style: ViewStyle;
  hoverStyle?: ViewStyle;
  activeStyle?: ViewStyle;
  /** The glass grows under a press by itself, so the control must not be scaled too. */
  swells: boolean;
};

/** The blur of glass under a theme whose window chrome has none, and of clear glass under every theme. */
const GLASS_FILTER = "blur(24px) saturate(180%)";
const CLEAR_FILTER = "blur(8px) saturate(140%)";

/**
 * How much of its color a tinted fill keeps where the host has no glass, at rest, under the pointer and pressed. At
 * rest the label still has 3:1 with white behind the glass, under every built-in theme, so clear glass keeps as much.
 */
const TINT_ALPHA = { rest: 0.86, hover: 0.92, active: 0.97 } as const;

/** What the same states do to the opacity of glass without a tint. */
const PLAIN_ALPHA = { rest: 1, hover: 1.25, active: 1.5 } as const;

/** How much of that opacity clear glass has. */
const CLEAR_ALPHA = 0.45;

/** Whether the host has a glass material: iOS and macOS from 26, Android from 13. */
function supportsNativeGlass(): boolean {
  if (platform.idiom === "terminal") return false;
  if (platform.os === "ios" || platform.os === "macos") return osVersion() >= 26;
  return platform.os === "android" && osVersion() >= 33;
}

/** A translucent color with the plate of what is chosen over it. */
function underPlate(color: string): string {
  const [plate, below] = [parseColor(readColor("glass-plate")), parseColor(color)];
  return plate && below ? formatOklch(toOklch(stack(plate, below))) : color;
}

const veil = (percent: number): ViewStyle => ({
  backgroundColor: scaleColorAlpha(readColor("foreground"), percent / 100),
});

/** Whether a component is drawn as glass: the app asked for it, and contrast is not high. */
export const isGlass = (glass: Glass | undefined): glass is true | "clear" => Boolean(glass) && !isContrastHigh();

/** The styles of a glass surface, or null when it keeps its own fill: glass was not asked for, or contrast is high. */
export function glassSurface(glass: Glass | undefined, options: GlassOptions = {}): GlassStyles | null {
  if (!isGlass(glass)) return null;
  const clear = glass === "clear";
  const effect = clear ? "clear" : "regular";
  const tint = options.tint ? readColor(options.tint) : undefined;
  const plain = scaleColorAlpha(readColor("glass-bg"), clear ? CLEAR_ALPHA : 1);

  if (supportsNativeGlass()) {
    const reacts = platform.os !== "macos" || osVersion() >= 27;
    // Android's glass stays light in a dark app, so there the theme's own color makes it follow.
    const shade = tint ?? (platform.os === "android" ? plain : undefined);
    const plate = { backgroundColor: readColor("glass-plate") };
    return {
      swells: Boolean(options.interactive) && reacts,
      style: {
        glassEffect: options.interactive ? `${effect} interactive` : effect,
        ...(shade ? { glassTintColor: shade } : {}),
        // What a view paints itself lies over its glass.
        ...(options.chosen ? plate : { backgroundColor: "transparent" }),
        ...(options.keepsEdge ? {} : { borderColor: "transparent" }),
        boxShadow: "none",
      },
      hoverStyle: options.chosen ? plate : veil(6),
      activeStyle: options.chosen ? plate : veil(10),
    };
  }

  const { filter } = layerPaint("chrome");
  const { shadow = "chrome" } = options;
  const blurs = supportsCssBlur();
  const fill = (state: keyof typeof TINT_ALPHA): ViewStyle => {
    const color = options.chosen
      ? underPlate(plain)
      : tint
        ? scaleColorAlpha(tint, TINT_ALPHA[state])
        : scaleColorAlpha(plain, PLAIN_ALPHA[state]);
    return { backgroundColor: blurs ? color : onPage(color) };
  };
  return {
    swells: false,
    style: {
      ...(blurs ? { backdropFilter: clear ? CLEAR_FILTER : (filter ?? GLASS_FILTER) } : {}),
      ...fill("rest"),
      ...(options.keepsEdge ? {} : { borderWidth: 1, borderColor: readColor("glass-border") }),
      boxShadow: (shadow && layerPaint(shadow).shadow) ?? "none",
    },
    hoverStyle: fill("hover"),
    activeStyle: fill("active"),
  };
}

/**
 * The plate that marks what is chosen in a track: the theme's own, or on glass a flat veil that lets the glass through.
 * A solid one would look like a patch on it.
 */
export function plateFinish(glass: Glass | undefined): ViewStyle {
  if (!isGlass(glass)) return controlStateStyles("segmented-plate").style ?? {};
  return { backgroundColor: readColor("glass-plate"), borderWidth: 0, boxShadow: "none" };
}

/** A checkbox or radio as a card, in the theme's own finish or as glass, where a veil marks what is chosen. */
export function choiceCardFinish(
  glass: Glass | undefined,
  o: { chosen: boolean; invalid: boolean },
): Pick<ControlInteractionProps, "style" | "hoverStyle"> {
  const surface = glassSurface(glass, { chosen: o.chosen, keepsEdge: o.invalid, shadow: "content" });
  return {
    style: { borderCurve: cornerCurve(), ...(surface?.style ?? cardFinish(o)) },
    hoverStyle: surface?.hoverStyle,
  };
}

/**
 * A chosen value in a field, over its `selection` fill: raised as a secondary button where the theme raises that, or on
 * glass the flat veil of what is chosen in a track.
 */
export function chipFinish(glass: Glass | undefined): ViewStyle {
  return isGlass(glass) ? plateFinish(glass) : (controlStateStyles("button-secondary").style ?? {});
}

/**
 * The states of an entry field, or of a trigger that opens a list or a calendar, in the theme's fill or as glass. A
 * `held` trigger, whose list is open, looks as it does at rest whatever the pointer does, so that the two match.
 */
export function fieldStateStyles(
  kind: "input" | "select-trigger",
  o: { glass: Glass | undefined; invalid: boolean; readOnly?: boolean; held?: boolean },
): ControlInteractionProps {
  const own = controlStateStyles(kind, o);
  const glass = glassSurface(o.glass, { keepsEdge: o.invalid });
  if (!glass) return own;
  const { style, hoverStyle, activeStyle } = glass;
  return o.held ? { ...own, style } : { ...own, style, hoverStyle, activeStyle };
}

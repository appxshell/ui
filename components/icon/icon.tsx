// Icon: crisp 24x24 vector icon drawn on NSH Canvas using theme icon sizes and semantic tones.
// Built-in icon paths follow Lucide geometry (ISC).

import { Canvas, Path2D, type StyleProp, token, View, type ViewStyle } from "nsh";

import { ForegroundTokenContext, iconSize, look, type SemanticTone, toneColorFor } from "../core";
import { iconLook } from "./look";

export type IconPrimitive =
  | readonly ["path", string]
  | readonly ["circle", number, number, number]
  | readonly ["rect", number, number, number, number, number?];

export type IconName =
  | "check"
  | "minus"
  | "plus"
  | "x"
  | "search"
  | "chevron-down"
  | "chevron-up"
  | "chevron-left"
  | "chevron-right"
  | "external-link"
  | "clock"
  | "calendar"
  | "settings"
  | "prompt"
  | "shield"
  | "sparkles"
  | "info"
  | "alert"
  | "sun"
  | "moon"
  | "monitor"
  | "pipette"
  | "smartphone"
  | "eye"
  | "eye-off";

export const ICON_PATHS: Record<IconName, readonly IconPrimitive[]> = {
  check: [["path", "M20 6 9 17l-5-5"]],
  minus: [["path", "M5 12h14"]],
  plus: [
    ["path", "M5 12h14"],
    ["path", "M12 5v14"],
  ],
  x: [
    ["path", "M18 6 6 18"],
    ["path", "m6 6 12 12"],
  ],
  search: [
    ["circle", 11, 11, 8],
    ["path", "m21 21-4.3-4.3"],
  ],
  "chevron-down": [["path", "m6 9 6 6 6-6"]],
  "chevron-up": [["path", "m18 15-6-6-6 6"]],
  "chevron-left": [["path", "m15 18-6-6 6-6"]],
  "chevron-right": [["path", "m9 18 6-6-6-6"]],
  "external-link": [
    ["path", "M15 3h6v6"],
    ["path", "M10 14 21 3"],
    ["path", "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"],
  ],
  clock: [
    ["circle", 12, 12, 10],
    ["path", "M12 6v6l4 2"],
  ],
  calendar: [
    ["path", "M8 2v4"],
    ["path", "M16 2v4"],
    ["rect", 3, 4, 18, 18, 2],
    ["path", "M3 10h18"],
  ],
  settings: [
    ["circle", 12, 12, 3],
    [
      "path",
      "M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z",
    ],
  ],
  prompt: [
    ["path", "m4 17 6-6-6-6"],
    ["path", "M12 19h8"],
  ],
  shield: [["path", "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"]],
  sparkles: [
    [
      "path",
      "m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z",
    ],
  ],
  info: [
    ["circle", 12, 12, 10],
    ["path", "M12 16v-4"],
    ["path", "M12 8h.01"],
  ],
  alert: [
    ["path", "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"],
    ["path", "M12 9v4"],
    ["path", "M12 17h.01"],
  ],
  sun: [
    ["circle", 12, 12, 4],
    ["path", "M12 2v2"],
    ["path", "M12 20v2"],
    ["path", "m4.93 4.93 1.41 1.41"],
    ["path", "m17.66 17.66 1.41 1.41"],
    ["path", "M2 12h2"],
    ["path", "M20 12h2"],
    ["path", "m6.34 17.66-1.41 1.41"],
    ["path", "m19.07 4.93-1.41 1.41"],
  ],
  moon: [["path", "M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"]],
  monitor: [
    ["rect", 2, 3, 20, 14, 2],
    ["path", "M8 21h8"],
    ["path", "M12 17v4"],
  ],
  pipette: [
    ["path", "m2 22 1-1h3l9-9"],
    ["path", "M3 21v-3l9-9"],
    ["path", "m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z"],
  ],
  smartphone: [
    ["rect", 5, 2, 14, 20, 2],
    ["path", "M12 18h.01"],
  ],
  eye: [
    ["path", "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"],
    ["circle", 12, 12, 3],
  ],
  "eye-off": [
    ["path", "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"],
    ["path", "M14.084 14.158a3 3 0 0 1-4.242-4.242"],
    ["path", "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"],
    ["path", "m2 2 20 20"],
  ],
};

const DIRECTIONAL = new Set<IconName>(["chevron-left", "chevron-right", "external-link"]);
const PATH_CACHE = new Map<string, Path2D>();

function path2d(d: string): Path2D {
  let p = PATH_CACHE.get(d);
  if (!p) {
    p = new Path2D(d);
    PATH_CACHE.set(d, p);
  }
  return p;
}

export type IconProps = {
  /** Built-in icon name. Ignored when `paths` is provided. */
  name?: IconName;
  /** Custom 24x24 vector primitives. */
  paths?: readonly IconPrimitive[];
  /** Side length in points; defaults to the active theme's standard icon size (16 pointer / 20 touch). */
  size?: number;
  /**
   * Semantic color tone: `"neutral"` (default), `"muted"`, `"accent"`, `"inverse"`, `"destructive"`, `"success"`,
   * `"warning"`, `"info"`.
   */
  tone?: SemanticTone;
  /** Stroke width in 24-unit coordinates (default `2.25` at `<= 14pt`, `2` otherwise). */
  strokeWidth?: number;
  class?: string;
  style?: StyleProp<ViewStyle>;
  /** When set, announces the icon as an image; omitted icons stay decorative. */
  accessibilityLabel?: string;
  testID?: string;
};

export function Icon(props: IconProps) {
  const inheritedToken = ForegroundTokenContext();
  const px = () => props.size ?? iconSize();
  const primitives = () => props.paths ?? ICON_PATHS[props.name ?? "sparkles"];
  const stroke = () => {
    if (props.tone !== undefined) return toneColorFor(props.tone);
    const tok = inheritedToken?.();
    return tok ? String(token(tok as Parameters<typeof token>[0])) : toneColorFor("neutral");
  };
  const directional = () => (props.name ? DIRECTIONAL.has(props.name) : false);
  const weight = () => props.strokeWidth ?? (px() <= 14 ? 2.25 : 2);

  const decorative = () => props.accessibilityLabel === undefined;

  return (
    <View
      accessible={!decorative()}
      role={decorative() ? "none" : "image"}
      accessibilityLabel={props.accessibilityLabel}
      accessibilityElementsHidden={decorative()}
      importantForAccessibility={decorative() ? "no-hide-descendants" : "auto"}
      testID={props.testID}
      class={props.class}
      style={[{ width: px(), height: px(), alignItems: "center", justifyContent: "center" }, props.style ?? null]}
    >
      <Canvas
        class={look(iconLook, "glyph", { directional: directional() })}
        style={{ pointerEvents: "none", width: px(), height: px() }}
        draw={(ctx, { width }) => {
          const color = stroke();
          ctx.scale(width / 24, width / 24);
          ctx.strokeStyle = color;
          ctx.fillStyle = color;
          ctx.lineWidth = weight();
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          for (const item of primitives()) {
            if (item[0] === "path") {
              ctx.stroke(path2d(item[1]));
            } else if (item[0] === "circle") {
              ctx.beginPath();
              ctx.arc(item[1], item[2], item[3], 0, Math.PI * 2);
              ctx.stroke();
            } else {
              const [, x, y, w, h, r] = item;
              ctx.beginPath();
              if (r && r > 0) ctx.roundRect(x, y, w, h, r);
              else ctx.rect(x, y, w, h);
              ctx.stroke();
            }
          }
        }}
      />
    </View>
  );
}

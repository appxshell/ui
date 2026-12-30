// Spinner: something is going on for an unknown time. `controls.spinnerKind` picks what turns:
// - `ring`: a plain arc in a round track, as the filled part of a slider in its track
// - `spokes`: twelve spokes, each fainter than the one before it
// - `arc`: an arc with no track

import { Canvas, type CanvasRenderingContext2D, type StyleProp, token, View, type ViewStyle } from "nsh";
import { t } from "nsh/i18n";

import {
  cx,
  ForegroundTokenContext,
  iconSize,
  look,
  loopMotion,
  spinnerDuration,
  spinnerKind,
  toneColorFor,
} from "../core";
import { spinnerLook, type SpinnerTone } from "./look";

export type SpinnerProps = {
  /** Diameter in points; defaults to the active theme's standard icon size (16 pointer / 20 touch). */
  size?: number;
  /** Highlight color: `"accent"` (default), `"neutral"` or `"muted"`. */
  tone?: SpinnerTone;
  class?: string;
  style?: StyleProp<ViewStyle>;
  /** What screen readers announce once while loading (defaults to the localised word for Loading). */
  accessibilityLabel?: string;
  testID?: string;
};

const SPOKE_COUNT = 12;
const TOP = -Math.PI / 2;
/** How strong the track is, in the color of the text around it, so that it shows on a filled button too. */
const TRACK_ALPHA = 0.18;

function drawSpokes(ctx: CanvasRenderingContext2D, r: number, color: string) {
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.25, r * 0.17);
  for (let i = 0; i < SPOKE_COUNT; i++) {
    const angle = TOP + (i / SPOKE_COUNT) * Math.PI * 2;
    const [x, y] = [Math.cos(angle) * r, Math.sin(angle) * r];
    ctx.globalAlpha = 0.14 + 0.86 * (i / (SPOKE_COUNT - 1));
    ctx.beginPath();
    ctx.moveTo(r + x * 0.44, r + y * 0.44);
    ctx.lineTo(r + x * 0.9, r + y * 0.9);
    ctx.stroke();
  }
}

function drawArc(ctx: CanvasRenderingContext2D, r: number, color: string, track?: string) {
  const stroke = Math.max(1.8, r * 0.24);
  const sweep = (from: number, turn: number) => {
    ctx.beginPath();
    ctx.arc(r, r, r - stroke / 2, from, from + turn * Math.PI * 2);
    ctx.stroke();
  };
  ctx.lineWidth = stroke;
  if (track) {
    ctx.strokeStyle = track;
    ctx.globalAlpha = TRACK_ALPHA;
    sweep(TOP, 1);
    ctx.globalAlpha = 1;
  }
  ctx.strokeStyle = color;
  sweep(TOP, track ? 0.3 : 0.675);
}

export function Spinner(props: SpinnerProps) {
  const inheritedToken = ForegroundTokenContext();
  const px = () => props.size ?? iconSize();
  const around = () => {
    const inherited = inheritedToken?.();
    return inherited ? String(token(inherited as Parameters<typeof token>[0])) : undefined;
  };
  const color = () => (props.tone === undefined ? around() : undefined) ?? toneColorFor(props.tone ?? "accent");

  return (
    <View
      role="status"
      accessibilityLiveRegion="polite"
      accessibilityLabel={props.accessibilityLabel ?? t("xshell-ui.loading")}
      accessibilityState={{ busy: true }}
      testID={props.testID}
      class={cx(look(spinnerLook, "container", {}), props.class)}
      style={[{ width: px(), height: px(), ...loopMotion("spin", spinnerDuration()) }, props.style ?? null]}
    >
      <Canvas
        style={{ pointerEvents: "none", width: px(), height: px() }}
        draw={(ctx, { width, height }) => {
          const kind = spinnerKind();
          const r = Math.min(width, height) / 2;
          ctx.lineCap = "round";
          if (kind === "spokes") drawSpokes(ctx, r, color());
          else drawArc(ctx, r, color(), kind === "ring" ? (around() ?? toneColorFor("neutral")) : undefined);
        }}
      />
    </View>
  );
}

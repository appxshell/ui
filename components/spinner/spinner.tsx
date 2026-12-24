// Spinner: indeterminate activity indicator adapting to each style family:
// - 12-spoke radial daisy indicator (`spokes`)
// - open rounded-cap progress arc (`arc`)
// - crisp circular ring (`ring`)

import { Canvas, type StyleProp, token, View, type ViewStyle } from "nsh";

import {
  cx,
  ForegroundTokenContext,
  iconSize,
  look,
  loopMotion,
  spinnerDuration,
  spinnerKind,
  toneColorFor,
  uiString,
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

export function Spinner(props: SpinnerProps) {
  const inheritedToken = ForegroundTokenContext();
  const tone = () => props.tone ?? "accent";
  const options = () => ({ tone: tone() });
  const kind = () => spinnerKind();
  const px = () => props.size ?? iconSize();
  const usesInherited = () => props.tone === undefined && inheritedToken?.() !== undefined;
  const color = () => {
    if (props.tone !== undefined) return toneColorFor(props.tone);
    const tok = inheritedToken?.();
    return tok ? String(token(tok as Parameters<typeof token>[0])) : toneColorFor("accent");
  };

  return (
    <If
      when={kind() === "ring"}
      else={
        <View
          role="status"
          accessibilityLiveRegion="polite"
          accessibilityLabel={props.accessibilityLabel ?? uiString("loading")}
          accessibilityState={{ busy: true }}
          testID={props.testID}
          class={props.class}
          style={[
            {
              width: px(),
              height: px(),
              alignItems: "center",
              justifyContent: "center",
              ...loopMotion("spin", spinnerDuration()),
            },
            props.style ?? null,
          ]}
        >
          <Canvas
            style={{ pointerEvents: "none", width: px(), height: px() }}
            draw={(ctx, { width, height }) => {
              const centerX = width / 2;
              const centerY = height / 2;
              const r = Math.min(centerX, centerY);
              ctx.strokeStyle = color();
              ctx.lineCap = "round";

              if (kind() === "spokes") {
                const inner = r * 0.44;
                const outer = r * 0.9;
                ctx.lineWidth = Math.max(1.25, r * 0.17);
                for (let i = 0; i < SPOKE_COUNT; i++) {
                  const angle = (i / SPOKE_COUNT) * Math.PI * 2 - Math.PI / 2;
                  ctx.globalAlpha = 0.14 + 0.86 * (i / (SPOKE_COUNT - 1));
                  ctx.beginPath();
                  ctx.moveTo(centerX + Math.cos(angle) * inner, centerY + Math.sin(angle) * inner);
                  ctx.lineTo(centerX + Math.cos(angle) * outer, centerY + Math.sin(angle) * outer);
                  ctx.stroke();
                }
                ctx.globalAlpha = 1;
              } else {
                // Open rounded ProgressRing arc with no background track ring.
                const strokeW = Math.max(1.8, r * 0.24);
                ctx.lineWidth = strokeW;
                ctx.beginPath();
                ctx.arc(centerX, centerY, r - strokeW / 2, -Math.PI / 2, Math.PI * 0.85);
                ctx.stroke();
              }
            }}
          />
        </View>
      }
    >
      <View
        role="status"
        accessibilityLiveRegion="polite"
        accessibilityLabel={props.accessibilityLabel ?? uiString("loading")}
        accessibilityState={{ busy: true }}
        testID={props.testID}
        class={cx(look(spinnerLook, "indicator", options()), props.class)}
        style={[
          {
            width: px(),
            height: px(),
            ...(usesInherited() ? { borderTopColor: color() } : {}),
            ...loopMotion("spin", spinnerDuration()),
          },
          props.style ?? null,
        ]}
      />
    </If>
  );
}

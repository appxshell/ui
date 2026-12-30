// Progress: nsh/base Progress bar with semantic tones, style-calibrated track height,
// optional label/value header, 10% step screen-reader announcements, spring fill glide,
// and style-appropriate indeterminate motion (dual staggered chase vs single ping-pong sweep).

import {
  announce,
  cleanup,
  createAnimatedValue,
  effect,
  locale,
  type StyleProp,
  Text,
  View,
  type ViewStyle,
} from "nsh";
import { Progress as BaseProgress } from "nsh/base";

import {
  cx,
  fontWeightFor,
  type Glass,
  glassSurface,
  grooveFinish,
  isGlass,
  look,
  progressSweepDuration,
  progressSweepMode,
  progressTrackHeight,
  springMotion,
  startDualSweep,
  startSweep,
} from "../core";
import { progressLook, type ProgressPart, type ProgressTone } from "./look";

export type ProgressProps = {
  /** Completion percentage from 0 to 100. */
  value?: number;
  /** True when the total work is unknown. */
  indeterminate?: boolean;
  /** Semantic fill color: `"accent"` (default), `"info"`, `"success"`, `"warning"`, or `"destructive"`. */
  tone?: ProgressTone;
  /** Optional label drawn above the track (also names the bar for screen readers). */
  label?: string;
  /** Displays a formatted percentage readout on the trailing end of the heading row. */
  valueVisible?: boolean;
  /** Custom formatter for `valueVisible` (defaults to locale-aware percentage via `locale()`). */
  formatValue?: (value: number) => string;
  accessibilityLabel?: string;
  /** Draws the track as glass; the finished part keeps its color. */
  glass?: Glass;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

const clamp = (value: number) => Math.max(0, Math.min(100, value));

export function Progress(props: ProgressProps) {
  const options = () => ({
    tone: props.tone ?? "accent",
  });
  const part = (name: ProgressPart) => look(progressLook, name, options());
  const sweep = createAnimatedValue(0);
  const sweep2 = createAnimatedValue(-1);
  const trackWidth = createAnimatedValue(0);
  const pingPongTravel = createAnimatedValue(0);
  const hasHeader = () => Boolean(props.label) || Boolean(props.valueVisible);
  const dualMode = () => progressSweepMode() === "dual";

  effect(() => {
    if (props.indeterminate) {
      const dur = progressSweepDuration();
      if (dualMode()) {
        startDualSweep(sweep, sweep2, dur);
      } else {
        void sweep2.stop();
        startSweep(sweep, dur);
      }
    } else {
      void sweep.stop();
      void sweep2.stop();
    }
  });
  cleanup(() => {
    void sweep.stop();
    void sweep2.stop();
  });

  const formatPercent = (v: number) =>
    (Math.round(v) / 100).toLocaleString(locale(), {
      style: "percent",
      maximumFractionDigits: 0,
    });

  let announced = false;
  let lastBucket = -1;
  effect(() => {
    if (props.indeterminate) {
      announced = false;
      lastBucket = -1;
      return;
    }
    const v = clamp(props.value ?? 0);
    const bucket = Math.floor(v / 10);
    if (!announced) {
      announced = true;
      lastBucket = bucket;
      return;
    }
    if (bucket !== lastBucket) {
      lastBucket = bucket;
      const name = props.accessibilityLabel ?? props.label;
      const pct = props.formatValue ? props.formatValue(v) : formatPercent(v);
      announce(name ? `${name}: ${pct}` : pct);
    }
  });

  const valueText = () => {
    if (props.indeterminate) return "—";
    const v = clamp(props.value ?? 0);
    return props.formatValue ? props.formatValue(v) : formatPercent(v);
  };

  const fillFinish = () => (isGlass(props.glass) ? {} : grooveFinish(true));
  const indicatorStyle = (): ViewStyle => {
    if (!props.indeterminate) {
      return {
        ...fillFinish(),
        width: "100%",
        translate: `${clamp(props.value ?? 0) - 100}% 0`,
        ...springMotion("smooth", "transform, background-color"),
      };
    }
    if (dualMode()) {
      return {
        ...fillFinish(),
        width: "38%",
        transform: [{ translateX: sweep.mul(trackWidth) }],
      };
    }
    return {
      ...fillFinish(),
      width: "33.333%",
      transform: [{ translateX: sweep.mul(pingPongTravel) }],
    };
  };

  const renderBar = () => (
    <View class={part("barWrap")}>
      <BaseProgress
        value={props.value}
        indeterminate={props.indeterminate}
        accessibilityLabel={props.accessibilityLabel ?? props.label}
        testID={props.testID}
        onLayout={({ bounds }) => {
          trackWidth.set(bounds.size.width);
          pingPongTravel.set((bounds.size.width * 2) / 3);
        }}
        class={hasHeader() ? part("container") : cx(part("container"), props.class)}
        style={hasHeader() ? undefined : props.style}
        trackClass={part("track")}
        trackStyle={{
          height: progressTrackHeight(),
          // The bar is laid out from the left: `barWrap` mirrors it.
          direction: "ltr",
          ...grooveFinish(),
          // A line inside the track would narrow the bar.
          ...glassSurface(props.glass, { keepsEdge: true, shadow: null })?.style,
        }}
        indicatorClass={part("fill")}
        indicatorStyle={indicatorStyle()}
      />
      <If when={props.indeterminate && dualMode()}>
        <View class={part("dualOverlay")} style={{ height: progressTrackHeight(), direction: "ltr" }}>
          <View
            class={part("fill")}
            style={{
              ...fillFinish(),
              width: "22%",
              transform: [{ translateX: sweep2.mul(trackWidth) }],
            }}
          />
        </View>
      </If>
    </View>
  );

  return (
    <If when={hasHeader()} else={renderBar()}>
      <View class={cx(part("root"), props.class)} style={props.style}>
        <View class={part("header")}>
          <Text class={part("label")} style={{ fontWeight: fontWeightFor("label") }}>
            {props.label ?? ""}
          </Text>
          <If when={props.valueVisible}>
            <Text class={part("value")}>{valueText()}</Text>
          </If>
        </View>
        {renderBar()}
      </View>
    </If>
  );
}

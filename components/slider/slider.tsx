// Slider: nsh/base Slider supporting single-value and two-thumb ranges, horizontal and vertical axes,
// FieldContext inheritance, custom thumb rendering, and tabular numeric readout.

import { computed, locale, signal, type StyleProp, Text, untracked, View, type ViewRef, type ViewStyle } from "nsh";
import {
  Slider as BaseSlider,
  type SliderProps as BaseSliderProps,
  type SliderValue as BaseSliderValue,
} from "nsh/base";

import {
  cx,
  fieldControl,
  type Glass,
  glassSurface,
  grooveFinish,
  haptic,
  isGlass,
  look,
  sliderMetrics,
  sliderThumbInteraction,
  springMotion,
} from "../core";
import { sliderLook, type SliderOrientation, type SliderPart } from "./look";

export type SliderValue = BaseSliderValue;

export type SliderProps<V extends SliderValue = number> = {
  /** Current value (controlled): single number or `[start, end]` range. */
  value?: V;
  /** Initial value when uncontrolled. */
  defaultValue?: V;
  /** Runs continuously while dragging or stepping with arrow keys. */
  onChange?: (event: { value: V }) => void;
  /** Runs once when the user releases the thumb or finishes stepping. */
  onChangeEnd?: (event: { value: V }) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Track direction: `"horizontal"` (default) or `"vertical"`. */
  orientation?: SliderOrientation;
  /** Track height in points when `orientation="vertical"` (default 136). */
  length?: number;
  disabled?: boolean;
  /** Displays a formatted value readout beside (or above) the track. */
  valueVisible?: boolean;
  /**
   * Custom formatter for each numeric endpoint in `valueVisible` (defaults to
   * `Math.round(v).toLocaleString(locale())`).
   */
  formatValue?: (value: number) => string;
  /** Optional custom thumb renderer forwarded to `nsh/base` Slider. */
  renderThumb?: BaseSliderProps["renderThumb"];
  /** The slider's name; of a range, the name of its end thumb ("Maximum price"). */
  accessibilityLabel?: string;
  /** The name of a range's start thumb ("Minimum price"). */
  startAccessibilityLabel?: string;
  accessibilityDescribedBy?: ViewRef | null;
  /** The focusable slider: its callback or signal. */
  ref?: BaseSliderProps["ref"];
  /** Draws the groove as glass; the chosen part keeps its color. */
  glass?: Glass;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function Slider<V extends SliderValue = number>(props: SliderProps<V>) {
  const { disabled, describedBy, accessibleLabel } = fieldControl(props);
  const innerValue = signal<SliderValue | undefined>(untracked(() => props.defaultValue));
  const orientation = (): SliderOrientation => props.orientation ?? "horizontal";
  const vertical = () => orientation() === "vertical";
  const part = (name: SliderPart) => look(sliderLook, name, { orientation: orientation() });
  const geom = computed(() => sliderMetrics());
  const thumbFx = computed(() => sliderThumbInteraction(vertical()));

  const formatOne = (n: number) => (props.formatValue ? props.formatValue(n) : Math.round(n).toLocaleString(locale()));
  const shownValue = (): SliderValue => props.value ?? innerValue() ?? props.min ?? 0;
  const displayValue = () => {
    const v = shownValue();
    return Array.isArray(v) ? `${formatOne(v[0])}–${formatOne(v[v.length - 1] ?? v[0])}` : formatOne(v);
  };

  const trackStyle = () => {
    const g = geom();
    if (vertical()) {
      return {
        width: g.bandHeight,
        height: props.length ?? 136,
        paddingVertical: g.thumb.width / 2,
      };
    }
    return {
      height: g.bandHeight,
      paddingHorizontal: g.thumb.width / 2,
    };
  };

  const railStyle = () => {
    const g = geom();
    return vertical() ? { width: g.track.height, borderRadius: g.track.borderRadius } : g.track;
  };

  // Values map onto the indicator, which ends half a thumb short so that the thumb stays inside. The groove behind it
  // and a range from `min` run on to the edge, in line with the label above and with a Progress bar.
  const rangeStyle = (): ViewStyle => {
    if (geom().split) return {};
    const reach = Array.isArray(shownValue()) ? 0 : -geom().thumb.width / 2;
    return {
      ...railStyle(),
      ...chosenFinish(),
      ...(vertical() ? { marginBottom: reach } : { marginStart: reach }),
    };
  };

  /** Where the chosen part starts and ends, from 0 to 1; a single value starts at the edge. */
  const chosen = computed(() => {
    const value = shownValue();
    const min = props.min ?? 0;
    const span = (props.max ?? 100) - min;
    const at = (n: number) => (span > 0 ? Math.min(1, Math.max(0, (n - min) / span)) : 0);
    return Array.isArray(value)
      ? { from: at(value[0]), to: at(value[value.length - 1] ?? value[0]) }
      : { from: undefined, to: at(value) };
  });

  const segmentsStyle = (): ViewStyle => {
    const g = geom();
    const inset = g.thumb.width / 2;
    return vertical()
      ? { width: g.track.height, top: inset, bottom: inset }
      : { height: g.track.height, start: inset, end: inset };
  };

  /** One part of a split track, between two thumbs, or from a thumb to the edge where `from` or `to` is left out. */
  const segmentStyle = (from: number | undefined, to: number | undefined): ViewStyle => {
    const { split, thumb } = geom();
    if (!split) return {};
    const half = thumb.width / 2;
    const before = from === undefined ? -half : half + split.gap;
    const after = to === undefined ? -half : half + split.gap;
    const first = from === undefined ? split.outerRadius : split.innerRadius;
    const last = to === undefined ? split.outerRadius : split.innerRadius;
    const start = `${(from ?? 0) * 100}%` as const;
    const end = `${(1 - (to ?? 1)) * 100}%` as const;
    return vertical()
      ? {
          bottom: start,
          top: end,
          marginBottom: before,
          marginTop: after,
          borderBottomStartRadius: first,
          borderBottomEndRadius: first,
          borderTopStartRadius: last,
          borderTopEndRadius: last,
        }
      : {
          start,
          end,
          marginStart: before,
          marginEnd: after,
          borderTopStartRadius: first,
          borderBottomStartRadius: first,
          borderTopEndRadius: last,
          borderBottomEndRadius: last,
        };
  };

  const partId = (name: SliderPart) => (props.testID ? `${props.testID}-${name}` : undefined);
  const restFinish = () => ({ ...grooveFinish(), ...glassSurface(props.glass, { shadow: null })?.style });
  const chosenFinish = () => (isGlass(props.glass) ? {} : grooveFinish(true));

  const thumbStyle = () => {
    const g = geom();
    const dims = vertical()
      ? { width: g.thumb.height, height: g.thumb.width, borderRadius: g.thumb.borderRadius }
      : g.thumb;
    return {
      ...dims,
      ...thumbFx().style,
      ...springMotion("snappy", "transform, opacity, background-color, border-color"),
    };
  };

  const emitHaptic = (val: SliderValue) => {
    const min = props.min ?? 0;
    const max = props.max ?? 100;
    const hitEnd = Array.isArray(val)
      ? val[0] <= min || (val[val.length - 1] ?? val[0]) >= max
      : val <= min || val >= max;
    if (hitEnd) haptic("impact");
    else if ((props.step ?? 1) > 1) haptic("selection");
  };

  return (
    <View disabled={disabled()} class={cx(part("container"), props.class)} style={props.style}>
      <View class={part("rail")}>
        <If when={geom().split} else={<View class={part("groove")} style={{ ...railStyle(), ...restFinish() }} />}>
          <View class={part("segments")} style={segmentsStyle()}>
            <If when={chosen().from !== undefined}>
              <View class={part("rest")} style={{ ...restFinish(), ...segmentStyle(undefined, chosen().from) }} />
            </If>
            <View
              testID={partId("chosen")}
              class={part("chosen")}
              style={{ ...chosenFinish(), ...segmentStyle(chosen().from, chosen().to) }}
            />
            <View
              testID={partId("rest")}
              class={part("rest")}
              style={{ ...restFinish(), ...segmentStyle(chosen().to, undefined) }}
            />
          </View>
        </If>
        <BaseSlider
          ref={props.ref}
          value={props.value}
          defaultValue={props.defaultValue}
          min={props.min ?? 0}
          max={props.max ?? 100}
          step={props.step ?? 1}
          axis={orientation()}
          disabled={disabled()}
          renderThumb={props.renderThumb}
          onChange={(event) => {
            if (props.value === undefined) innerValue.set(event.value);
            emitHaptic(event.value);
            props.onChange?.({ value: event.value as V });
          }}
          onChangeEnd={(event) => {
            props.onChangeEnd?.({ value: event.value as V });
          }}
          accessibilityLabel={accessibleLabel()}
          startAccessibilityLabel={props.startAccessibilityLabel}
          accessibilityDescribedBy={describedBy()}
          testID={props.testID}
          class={part("slider")}
          trackClass={part("track")}
          trackStyle={trackStyle()}
          indicatorClass={part("indicator")}
          indicatorStyle={railStyle()}
          rangeClass={part("range")}
          rangeStyle={rangeStyle()}
          thumbClass={cx(part("thumb"), thumbFx().className)}
          thumbStyle={thumbStyle()}
        />
      </View>
      <If when={props.valueVisible}>
        <Text class={part("value")}>{displayValue()}</Text>
      </If>
    </View>
  );
}

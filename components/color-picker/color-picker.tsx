// ColorPicker: nsh/base ColorPicker with its parts laid out: an area, sliders, the value as text, and swatches.

import { type StyleProp, View, type ViewRef, type ViewStyle } from "nsh";
import {
  ColorArea,
  ColorEyeDropper,
  ColorField,
  ColorPicker as BaseColorPicker,
  type ColorPickerProps as BaseColorPickerProps,
  ColorSlider,
  ColorSwatch,
} from "nsh/base";

import {
  cornerCurve,
  cx,
  FieldContext,
  fieldFocusWithinStyle,
  fieldInputColors,
  fieldRadius,
  fieldRestRingStyle,
  fieldStateStyles,
  focusRingStyle,
  iconButtonSize,
  iconSize,
  look,
  readColor,
  surfaceMotion,
  uiString,
} from "../core";
import { Icon } from "../icon";
import { colorPickerLook, type ColorPickerPart } from "./look";

const AREA_HEIGHT = 160;

export type ColorPickerProps = {
  /** The color, as CSS writes it, when the app keeps it. */
  value?: string;
  /** The color at first (default black). */
  defaultValue?: string;
  /** The color changed, also while the user drags. `formatted` is written as `format` says. */
  onChange?: BaseColorPickerProps["onChange"];
  /** The user is done with a change: save here. */
  onChangeEnd?: BaseColorPickerProps["onChangeEnd"];
  /** How the text field and `formatted` write the color (default `"hex"`). */
  format?: BaseColorPickerProps["format"];
  /** Lets the user set the opacity (default `false`). */
  alpha?: boolean;
  /** Colors to choose with one press. A name is what a screen reader says in place of the value. */
  swatches?: readonly { color: string; name?: string }[];
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityDescribedBy?: ViewRef | null;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

/** A line around a swatch, which clips a shadow, so it is an outline. */
function swatchRing(token: string, width: number): ViewStyle {
  return { outlineStyle: "solid", outlineWidth: width, outlineOffset: 2, outlineColor: readColor(token) };
}

export function ColorPicker(props: ColorPickerProps) {
  const field = FieldContext();
  const disabled = () => Boolean(props.disabled || field?.disabled());
  const part = (name: ColorPickerPart) => look(colorPickerLook, name, {});
  const partID = (name: string) => (props.testID === undefined ? undefined : props.testID + "-" + name);
  const thumb = () => ({ width: iconSize("md") + 2, height: iconSize("md") + 2 });
  const state = () => fieldStateStyles("input", { glass: undefined, invalid: false });

  const Slider = (slider: { channel: "hue" | "alpha"; label: string }) => (
    <ColorSlider
      channel={slider.channel}
      accessibilityLabel={slider.label}
      testID={partID(slider.channel)}
      class={part("slider")}
      style={{ height: thumb().height, paddingHorizontal: thumb().width / 2 }}
      trackClass={part("track")}
      trackStyle={{ height: Math.round(iconSize("sm") * 0.75) }}
      thumbClass={part("thumb")}
      thumbStyle={thumb()}
      fillThumb
      checkerboardColor={slider.channel === "alpha" ? readColor("line-strong") : undefined}
    />
  );

  return (
    <BaseColorPicker
      value={props.value}
      defaultValue={props.defaultValue}
      onChange={props.onChange}
      onChangeEnd={props.onChangeEnd}
      format={props.format}
      disabled={disabled()}
      role="group"
      accessibilityLabel={props.accessibilityLabel ?? field?.label()}
      accessibilityDescribedBy={props.accessibilityDescribedBy ?? field?.describedBy() ?? undefined}
      testID={props.testID}
      class={cx(part("container"), props.class)}
      style={props.style}
    >
      <ColorArea
        accessibilityLabel={uiString("shade")}
        testID={partID("area")}
        class={part("area")}
        style={{ height: AREA_HEIGHT }}
        panelClass={part("panel")}
        thumbClass={part("thumb")}
        thumbStyle={thumb()}
        fillThumb
      />
      <Slider channel="hue" label={uiString("hue")} />
      <If when={props.alpha}>
        <Slider channel="alpha" label={uiString("opacity")} />
      </If>
      <View class={part("row")}>
        <ColorSwatch
          class={part("preview")}
          style={{ width: iconButtonSize(), height: iconButtonSize() }}
          checkerboardColor={readColor("line-strong")}
        />
        <ColorField
          format={props.format}
          accessibilityLabel={uiString("colorValue")}
          testID={partID("value")}
          class={part("field")}
          hoverStyle={state().hoverStyle}
          focusStyle={fieldFocusWithinStyle()}
          style={{
            borderCurve: cornerCurve(fieldRadius()),
            ...state().style,
            ...fieldInputColors(),
            ...fieldRestRingStyle(),
            ...surfaceMotion(),
          }}
        />
        <ColorEyeDropper
          accessibilityLabel={uiString("pickFromScreen")}
          testID={partID("dropper")}
          class={part("dropper")}
          focusVisibleStyle={focusRingStyle()}
        >
          <Icon name="pipette" />
        </ColorEyeDropper>
      </View>
      <If when={props.swatches?.length}>
        <View class={part("row")}>
          <Each of={props.swatches} key="index">
            {(swatch) => (
              <ColorSwatch
                color={swatch().color}
                accessibilityLabel={swatch().name}
                class={part("swatch")}
                selectedStyle={swatchRing("primary-ink", 2)}
                focusVisibleStyle={swatchRing("ring", 3)}
                style={{ width: iconSize("md") + 6, height: iconSize("md") + 6 }}
                checkerboardColor={readColor("line-strong")}
              />
            )}
          </Each>
        </View>
      </If>
    </BaseColorPicker>
  );
}

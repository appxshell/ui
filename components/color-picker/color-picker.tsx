// ColorPicker: nsh/base ColorPicker with its parts laid out: an area, sliders, the value as
// numbers or text, and swatches.

import { signal, type StyleProp, Text, View, type ViewRef, type ViewStyle } from "nsh";
import {
  Button as BaseButton,
  ColorArea,
  ColorEyeDropper,
  ColorField,
  type ColorFieldProps,
  ColorPicker as BaseColorPicker,
  type ColorPickerProps as BaseColorPickerProps,
  ColorSlider,
  ColorSwatch,
} from "nsh/base";
import { t } from "nsh/i18n";

import {
  cornerCurve,
  cx,
  fieldControl,
  fieldFocusWithinStyle,
  fieldInputColors,
  fieldRadius,
  fieldRestRingStyle,
  fieldStateStyles,
  focusRingStyle,
  iconButtonProps,
  iconButtonSize,
  iconSize,
  look,
  readColor,
  readNumber,
  surfaceMotion,
} from "../core";
import { Icon } from "../icon";
import { Menu, MenuItem } from "../menu";
import { colorPickerLook, type ColorPickerPart } from "./look";

const AREA_HEIGHT = 160;

type Format = NonNullable<BaseColorPickerProps["format"]>;
type Space = Exclude<Format, "hex">;
type Channel = Exclude<NonNullable<ColorFieldProps["channel"]>, "alpha">;

const cellsOf = (space: Space, channels: readonly Channel[]) => channels.map((channel) => ({ space, channel }));

/** The numbers a color is written with in each format; `hex` is one text. */
const FORMATS: Record<Format, readonly { space: Space; channel: Channel }[]> = {
  hex: [],
  rgb: cellsOf("rgb", ["red", "green", "blue"]),
  hsl: cellsOf("hsl", ["hue", "saturation", "lightness"]),
  hsb: cellsOf("hsb", ["hue", "saturation", "brightness"]),
  oklch: cellsOf("oklch", ["lightness", "chroma", "hue"]),
};
const FORMAT_NAMES = Object.keys(FORMATS) as Format[];

export type ColorPickerProps = {
  /** The color, as CSS writes it, when the app keeps it. */
  value?: string;
  /** The color at first (default black). */
  defaultValue?: string;
  /** The color changed, also while the user drags. `formatted` is written as `format` says. */
  onChange?: BaseColorPickerProps["onChange"];
  /** The user is done with a change: save here. */
  onChangeEnd?: BaseColorPickerProps["onChangeEnd"];
  /** How `formatted` writes the color, and the fields until the user chooses another format (default `"hex"`). */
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
  const { disabled, describedBy, accessibleLabel } = fieldControl(props);
  const part = (name: ColorPickerPart) => look(colorPickerLook, name, {});
  const partID = (name: string) => (props.testID === undefined ? undefined : props.testID + "-" + name);
  const thumb = () => ({ width: iconSize("md") + 2, height: iconSize("md") + 2 });
  const state = () => fieldStateStyles("input", { glass: undefined, invalid: false });

  const chosen = signal<Format | undefined>(undefined);
  const format = (): Format => chosen() ?? props.format ?? "hex";
  /**
   * The fill of the format lies in the field's line and its free pixel: their corners share a center, and the name is
   * in line with the text of other fields.
   */
  const formatShape = () => {
    const radius = Math.max(0, fieldRadius() - readNumber("stroke-hairline") - 1);
    return {
      paddingStart: readNumber("space-field-x") - 1,
      borderTopStartRadius: radius,
      borderBottomStartRadius: radius,
    };
  };
  const inputStyle = () => ({ flexBasis: 0, minWidth: 0, ...fieldInputColors() });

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
      accessibilityLabel={accessibleLabel()}
      accessibilityDescribedBy={describedBy()}
      testID={props.testID}
      class={cx(part("container"), props.class)}
      style={props.style}
    >
      <ColorArea
        accessibilityLabel={t("xshell-ui.shade")}
        testID={partID("area")}
        class={part("area")}
        style={{ height: AREA_HEIGHT }}
        panelClass={part("panel")}
        thumbClass={part("thumb")}
        thumbStyle={thumb()}
        fillThumb
      />
      <View class={part("row")}>
        <ColorSwatch
          class={part("preview")}
          style={{ width: iconButtonSize(), height: iconButtonSize() }}
          checkerboardColor={readColor("line-strong")}
        />
        <View class={part("sliders")}>
          <Slider channel="hue" label={t("xshell-ui.hue")} />
          <If when={props.alpha}>
            <Slider channel="alpha" label={t("xshell-ui.opacity")} />
          </If>
        </View>
        <ColorEyeDropper
          accessibilityLabel={t("xshell-ui.pickFromScreen")}
          testID={partID("dropper")}
          class={part("dropper")}
          {...iconButtonProps()}
        >
          <Icon name="pipette" />
        </ColorEyeDropper>
      </View>
      <View
        testID={partID("field")}
        class={part("field")}
        hoverStyle={state().hoverStyle}
        focusWithinStyle={fieldFocusWithinStyle()}
        style={{
          borderCurve: cornerCurve(fieldRadius()),
          ...state().style,
          ...fieldRestRingStyle(),
          ...surfaceMotion(),
        }}
      >
        <Menu
          minWidth={120}
          trigger={
            <BaseButton
              disabled={disabled()}
              accessibilityLabel={t("xshell-ui.colorFormat") + ", " + format().toUpperCase()}
              testID={partID("format")}
              class={part("format")}
              focusVisibleStyle={focusRingStyle()}
              style={formatShape()}
            >
              <Text class={part("formatName")}>{format().toUpperCase()}</Text>
              <Icon name="chevron-down" size={iconSize("sm")} tone="muted" />
            </BaseButton>
          }
        >
          <Each of={FORMAT_NAMES} key="index">
            {(name) => (
              <MenuItem
                label={name().toUpperCase()}
                role="menuitemradio"
                checked={name() === format()}
                closeOnSelect
                onSelect={() => chosen.set(name())}
              />
            )}
          </Each>
        </Menu>
        <View class={part("divider")} />
        <If when={format() === "hex"}>
          <ColorField
            accessibilityLabel={t("xshell-ui.colorValue")}
            testID={partID("value")}
            class={part("text")}
            // "#" stands before the digits in every language.
            style={{ ...inputStyle(), direction: "ltr" }}
          />
        </If>
        {/* Keyed by the format too, so a field never changes its channel while it holds text. */}
        <Each of={FORMATS[format()]} key={(cell) => cell.space + "-" + cell.channel}>
          {(cell, index) => (
            <>
              <If when={index() > 0}>
                <View class={part("divider")} />
              </If>
              <ColorField
                channel={cell().channel}
                colorSpace={cell().space}
                accessibilityLabel={t(`xshell-ui.${cell().channel}`)}
                testID={partID(cell().channel + "-value")}
                class={part("number")}
                style={inputStyle()}
              />
            </>
          )}
        </Each>
        {/* The hex text has the opacity in it. */}
        <If when={props.alpha && format() !== "hex"}>
          <View class={part("divider")} />
          <ColorField
            channel="alpha"
            accessibilityLabel={t("xshell-ui.opacity")}
            testID={partID("alpha-value")}
            class={part("number")}
            style={inputStyle()}
          />
          <Text class={part("unit")}>%</Text>
        </If>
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
                focusVisibleStyle={swatchRing("ring", readNumber("focus-ring-width"))}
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

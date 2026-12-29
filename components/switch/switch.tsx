// Switch: nsh/base Switch wrapping an on/off setting with spring-gliding thumb,
// FieldContext disabled/describedBy inheritance, and OS-native mobile switch delegation.

import { cleanup, computed, type StyleProp, Text, View, type ViewRef, type ViewStyle } from "nsh";
import { Switch as BaseSwitch, type SwitchProps as BaseSwitchProps } from "nsh/base";

import {
  cx,
  FieldContext,
  focusRingStyle,
  fontWeightFor,
  type Glass,
  glassSurface,
  haptic,
  hitSlopFor,
  look,
  markFinish,
  nativeControlsModule,
  primaryAccentColor,
  springMotion,
  surfaceMotion,
  switchMetrics,
  switchThumbInteraction,
  useNativeControl,
} from "../core";
import { switchLook, type SwitchPart } from "./look";

export type SwitchProps = {
  /** Whether the setting is on. */
  checked: boolean;
  /** Runs when the user toggles the switch. */
  onChange?: (event: { checked: boolean }) => void;
  /** Visible label beside the switch. */
  label?: string;
  /** Override whether to render the OS-native mobile switch on supporting hosts. */
  native?: boolean;
  /** The focusable switch: its callback or signal. */
  ref?: BaseSwitchProps["ref"];
  disabled?: boolean;
  /** Draws the track as glass, tinted with the main color while on; the system's own switch has its own. */
  glass?: Glass;
  class?: string;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  accessibilityDescribedBy?: ViewRef | null;
  testID?: string;
};

export function Switch(props: SwitchProps) {
  const field = FieldContext();
  const disabled = () => Boolean(props.disabled || field?.disabled());
  const invalid = () => Boolean(field?.invalid());
  const describedBy = () => props.accessibilityDescribedBy ?? field?.describedBy() ?? null;
  const part = (name: SwitchPart) => look(switchLook, name, { invalid: invalid() });
  const nativeSwitch = () =>
    (props.native ?? useNativeControl("switch")) ? (nativeControlsModule()?.Switch ?? null) : null;
  const toggle = (next: boolean) => {
    if (!nativeSwitch()) haptic("selection");
    props.onChange?.({ checked: next });
  };
  if (field) {
    cleanup(
      field.register({
        press: () => {
          if (!disabled()) toggle(!props.checked);
        },
      }),
    );
  }
  const accessibleLabel = () => props.accessibilityLabel ?? (props.label ? undefined : field?.label());
  const geom = computed(() => switchMetrics(props.checked, invalid()));
  const thumbFx = computed(() => switchThumbInteraction(props.checked, disabled()));

  return (
    <If
      when={nativeSwitch()}
      else={
        <BaseSwitch
          ref={props.ref}
          checked={props.checked}
          onChange={(event) => toggle(event.checked)}
          disabled={disabled()}
          invalid={invalid()}
          accessibilityLabel={accessibleLabel()}
          accessibilityHint={props.accessibilityHint}
          accessibilityDescribedBy={describedBy()}
          hitSlop={hitSlopFor()}
          testID={props.testID}
          class={cx(part("container"), props.class)}
          style={props.style}
          focusVisibleStyle={focusRingStyle(invalid())}
          trackClass={part("track")}
          trackStyle={{
            justifyContent: "center",
            ...surfaceMotion(),
            ...markFinish(props.checked),
            ...glassSurface(props.glass, {
              tint: props.checked ? "primary" : undefined,
              keepsEdge: invalid(),
              shadow: null,
            })?.style,
            // The thumb is placed inside the border these set.
            ...geom().track,
          }}
          thumbStyle={{
            position: "absolute",
            left: geom().thumb.left,
            width: geom().thumb.width,
            height: geom().thumb.height,
            transform: [{ translateX: props.checked ? geom().travel : 0 }],
            ...springMotion("snappy", "transform"),
          }}
          thumb={
            <View
              class={cx(part("thumb"), thumbFx().className)}
              style={{
                width: "100%",
                height: "100%",
                borderRadius: Math.min(geom().thumb.width, geom().thumb.height) / 2,
                ...thumbFx().style,
                ...springMotion("snappy", "background-color, border-color, opacity, transform"),
              }}
            />
          }
        >
          <If when={props.label}>
            <Text class={part("label")} style={{ fontWeight: fontWeightFor("label") }}>
              {props.label}
            </Text>
          </If>
        </BaseSwitch>
      }
    >
      {(SwitchControl) => {
        const SysSwitch = SwitchControl();
        return (
          <View class={cx(part("container"), props.class)} style={props.style}>
            <SysSwitch
              ref={props.ref}
              checked={props.checked}
              disabled={disabled()}
              accessibilityLabel={props.accessibilityLabel ?? props.label ?? field?.label()}
              accessibilityHint={props.accessibilityHint}
              accessibilityDescribedBy={describedBy()}
              testID={props.testID}
              style={{ accentColor: primaryAccentColor() }}
              onChange={(event) => toggle(event.checked)}
            />
            <If when={props.label}>
              <Text class={part("label")} style={{ fontWeight: fontWeightFor("label") }}>
                {props.label}
              </Text>
            </If>
          </View>
        );
      }}
    </If>
  );
}

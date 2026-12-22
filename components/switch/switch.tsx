// Switch: nsh/base Switch wrapping an on/off setting with spring-gliding thumb,
// FieldContext disabled/describedBy inheritance, and OS-native mobile switch delegation.

import { type StyleProp, Text, View, type ViewRef, type ViewStyle } from "nsh";
import { Switch as BaseSwitch } from "nsh/base";

import {
  cx,
  FieldContext,
  focusRingStyle,
  haptic,
  hitSlopFor,
  look,
  nativeControlsModule,
  primaryAccentColor,
  springMotion,
  surfaceMotion,
  switchMetrics,
  switchThumbInteraction,
  switchTrackStyle,
  useNativeControl,
} from "../core";
import { switchLook, type SwitchPart } from "./look";

export type SwitchProps = {
  /** Whether the setting is on. */
  checked?: boolean;
  /** Runs when the user toggles the switch. */
  onCheckedChange?: (checked: boolean) => void;
  /** Visible label beside the switch. */
  label?: string;
  /** Override whether to render the OS-native mobile switch on supporting hosts. */
  native?: boolean;
  disabled?: boolean;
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
  const describedBy = () => props.accessibilityDescribedBy ?? field?.describedBy() ?? null;
  const part = (name: SwitchPart) => look(switchLook, name, {});
  const nativeSwitch = () =>
    (props.native ?? useNativeControl("switch")) ? (nativeControlsModule()?.Switch ?? null) : null;
  const geom = () => switchMetrics(Boolean(props.checked));
  const thumbFx = () => switchThumbInteraction(Boolean(props.checked), disabled());

  return (
    <If
      when={nativeSwitch()}
      else={
        <BaseSwitch
          checked={props.checked}
          onChange={(event) => {
            haptic("selection");
            props.onCheckedChange?.(event.checked);
          }}
          disabled={disabled()}
          accessibilityLabel={props.accessibilityLabel}
          accessibilityHint={props.accessibilityHint}
          accessibilityDescribedBy={describedBy()}
          hitSlop={hitSlopFor()}
          testID={props.testID}
          class={cx(part("container"), props.class)}
          style={props.style}
          focusVisibleStyle={focusRingStyle()}
          trackClass={part("track")}
          trackStyle={{
            justifyContent: "center",
            ...surfaceMotion(),
            ...geom().track,
            ...switchTrackStyle(Boolean(props.checked)),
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
            <Text class={part("label")} style={{ userSelect: "none" }}>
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
              checked={props.checked}
              disabled={disabled()}
              accessibilityLabel={props.accessibilityLabel ?? props.label}
              accessibilityHint={props.accessibilityHint}
              accessibilityDescribedBy={describedBy()}
              testID={props.testID}
              style={{ accentColor: primaryAccentColor() }}
              onChange={(event) => props.onCheckedChange?.(event.checked)}
            />
            <If when={props.label}>
              <Text class={part("label")} style={{ userSelect: "none" }}>
                {props.label}
              </Text>
            </If>
          </View>
        );
      }}
    </If>
  );
}

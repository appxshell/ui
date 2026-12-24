// Radio & RadioGroup: nsh/base RadioGroup + Radio with FieldContext inheritance,
// default and card looks, and bouncy dot pop-in.

import {
  cleanup,
  context,
  createAnimatedValue,
  effect,
  type StyleProp,
  Text,
  untracked,
  View,
  type ViewRef,
  type ViewStyle,
} from "nsh";
import { Radio as BaseRadio, RadioGroup as BaseRadioGroup, type RadioProps as BaseRadioProps } from "nsh/base";

import {
  animateSpring,
  controlElevation,
  cornerCurve,
  cx,
  FieldContext,
  focusRingStyle,
  fontWeightFor,
  haptic,
  hitSlopFor,
  look,
  pressMotion,
  radioDotInteraction,
  radioMetrics,
} from "../core";
import { radioLook, type RadioOrientation, type RadioPart, type RadioVariant } from "./look";

type RadioGroupCtx = {
  value: () => string | undefined;
  onSelect: (value: string) => void;
  disabled: () => boolean;
  invalid: () => boolean;
  variant: () => RadioVariant;
};

const GroupContext = context<RadioGroupCtx | null>(null);

export type RadioItemOption<T extends string = string> = {
  value: T;
  label: string;
  description?: string;
  disabled?: boolean;
};

export type RadioGroupProps<T extends string = string> = {
  /** Controlled selected value. */
  value?: T;
  /** Runs when another option is selected. */
  onChange?: (event: { value: T }) => void;
  /** Shorthand item list (alternative to composing `<Radio>` children). */
  items?: readonly RadioItemOption<T>[];
  /** `"default"` ring beside label, or `"card"` choice card. */
  variant?: RadioVariant;
  /** `"vertical"` (default) or `"horizontal"` layout. */
  orientation?: RadioOrientation;
  disabled?: boolean;
  invalid?: boolean;
  accessibilityLabel?: string;
  accessibilityDescribedBy?: ViewRef | null;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  children?: unknown;
};

export function RadioGroup<T extends string = string>(props: RadioGroupProps<T>) {
  const field = FieldContext();
  const variant = () => props.variant ?? "default";
  const orientation = () => props.orientation ?? "vertical";
  const disabled = () => Boolean(props.disabled || field?.disabled());
  const invalid = () => Boolean(props.invalid || field?.invalid());
  const describedBy = () => props.accessibilityDescribedBy ?? field?.describedBy() ?? undefined;
  const accessibleLabel = () => props.accessibilityLabel ?? field?.label();
  const groupClass = () =>
    look(radioLook, "group", {
      variant: variant(),
      orientation: orientation(),
      invalid: invalid(),
      checked: false,
    });

  return (
    <GroupContext.Provider
      value={{
        value: () => props.value,
        onSelect: (v) => props.onChange?.({ value: v as T }),
        disabled,
        invalid,
        variant,
      }}
    >
      <BaseRadioGroup
        axis={orientation()}
        invalid={invalid()}
        accessibilityLabel={accessibleLabel()}
        accessibilityDescribedBy={describedBy()}
        testID={props.testID}
        class={cx(groupClass(), props.class)}
        style={props.style}
      >
        <If when={props.items} else={props.children as never}>
          <Each of={props.items ?? []} key={(item) => item.value}>
            {(item) => (
              <Radio
                value={item().value}
                label={item().label}
                description={item().description}
                disabled={item().disabled}
                testID={props.testID === undefined ? undefined : props.testID + "-" + item().value}
              />
            )}
          </Each>
        </If>
      </BaseRadioGroup>
    </GroupContext.Provider>
  );
}

export type RadioProps = {
  /** Option value within its RadioGroup. */
  value: string;
  /** Visible option label. */
  label: string;
  /** Optional secondary copy (especially useful with `variant="card"`). */
  description?: string;
  /** Standalone checked flag when used outside a RadioGroup. */
  checked?: boolean;
  /** Runs when a standalone radio is pressed outside a RadioGroup. */
  onChange?: (event: { checked: boolean }) => void;
  /** Overrides group variant for this option. */
  variant?: RadioVariant;
  disabled?: boolean;
  invalid?: boolean;
  /** The focusable radio: its callback or signal. */
  ref?: BaseRadioProps["ref"];
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function Radio(props: RadioProps) {
  const group = GroupContext();
  const field = FieldContext();
  const checked = () => (group ? group.value() === props.value : Boolean(props.checked));
  const disabled = () => Boolean(props.disabled || group?.disabled() || field?.disabled());
  const invalid = () => Boolean(props.invalid || group?.invalid() || field?.invalid());
  const variant = () => props.variant ?? group?.variant() ?? "default";
  const options = () => ({
    variant: variant(),
    orientation: "vertical" as const,
    invalid: invalid(),
    checked: checked(),
  });
  const part = (name: RadioPart) => look(radioLook, name, options());
  const metrics = () => radioMetrics();

  const progress = createAnimatedValue(untracked(checked) ? 1 : 0);
  const dotScale = progress.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] });
  let lastChecked = untracked(checked);
  effect(() => {
    const next = checked();
    if (next !== lastChecked) {
      lastChecked = next;
      void animateSpring(progress, next ? 1 : 0, next ? "bouncy" : "snappy");
    }
  });
  cleanup(() => void progress.stop());

  return (
    <BaseRadio
      ref={props.ref}
      checked={checked()}
      disabled={disabled()}
      invalid={invalid()}
      onChange={(event) => {
        if (!disabled()) {
          haptic("selection");
          if (group) group.onSelect(props.value);
          else props.onChange?.({ checked: event.checked });
        }
      }}
      hitSlop={variant() === "card" ? undefined : hitSlopFor()}
      testID={props.testID}
      class={cx(part("item"), props.class)}
      focusVisibleStyle={focusRingStyle(invalid())}
      style={[
        variant() === "card"
          ? {
              borderCurve: cornerCurve(),
              ...controlElevation("card"),
              ...pressMotion(),
            }
          : null,
        props.style ?? null,
      ]}
    >
      <View
        class={part("ring")}
        style={{
          ...pressMotion(),
          ...metrics().ring,
        }}
      >
        <View
          class={cx(part("dot"), radioDotInteraction())}
          style={{
            ...metrics().dot,
            opacity: progress,
            transform: [{ scale: dotScale }],
          }}
        />
      </View>
      <View class={part("content")}>
        <Text class={part("label")} style={{ fontWeight: fontWeightFor("label") }}>
          {props.label}
        </Text>
        <If when={props.description}>
          <Text class={part("description")}>{props.description}</Text>
        </If>
      </View>
    </BaseRadio>
  );
}

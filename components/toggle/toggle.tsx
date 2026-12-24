// Toggle & ToggleGroup: two-state toggle buttons supporting `outline` and `ghost` variants,
// icon-only mode, and single/multiple ToggleGroup selection.

import { computed, context, type JSX, split, type StyleProp, Text, View, type ViewStyle } from "nsh";
import { Toggle as BaseToggle, ToggleGroup as BaseToggleGroup, type ToggleProps as BaseToggleProps } from "nsh/base";

import {
  controlStateStyles,
  cornerCurve,
  cx,
  fontWeightFor,
  haptic,
  hitSlopFor,
  iconButtonSize,
  look,
  pressMotion,
} from "../core";
import { toggleLook, type TogglePart, type ToggleVariant } from "./look";

type ToggleGroupCtx = {
  values: () => readonly string[];
  toggle: (value: string, pressed: boolean) => void;
  variant: () => ToggleVariant;
  disabled: () => boolean;
};

const GroupContext = context<ToggleGroupCtx | null>(null);

type ToggleOwnProps = {
  /** Visible label. Omit for an icon-only toggle (provide `accessibilityLabel`). */
  label?: string;
  /** Value inside a `ToggleGroup`. */
  value?: string;
  pressed?: boolean;
  /** Runs when the user toggles the pressed state. */
  onChange?: (event: { pressed: boolean }) => void;
  /** Visual variant: `"outline"` (default) or `"ghost"` (bare toolbar). */
  variant?: ToggleVariant;
  icon?: JSX.Element;
  disabled?: boolean;
  class?: string;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
};

const TOGGLE_KEYS = [
  "label",
  "value",
  "pressed",
  "onChange",
  "variant",
  "icon",
  "disabled",
  "class",
  "style",
  "accessibilityLabel",
  "testID",
  "pressedStyle",
  "children",
  "hitSlop",
  "classList",
  "hoverStyle",
  "activeStyle",
  "focusStyle",
  "focusWithinStyle",
  "focusVisibleStyle",
  "disabledStyle",
] as const;

export type ToggleProps = Omit<BaseToggleProps, (typeof TOGGLE_KEYS)[number]> & ToggleOwnProps;

export function Toggle(props: ToggleProps) {
  const group = GroupContext();
  const variant = () => props.variant ?? group?.variant() ?? "outline";
  const disabled = () => Boolean(props.disabled || group?.disabled());
  const pressed = () =>
    group && props.value !== undefined ? group.values().includes(props.value) : Boolean(props.pressed);
  const icon = computed(() => props.icon);
  const iconOnly = () => Boolean(icon() && !props.label);
  const options = () => ({
    variant: variant(),
    iconOnly: iconOnly(),
    hasIcon: Boolean(icon()),
  });
  const part = (name: TogglePart) => look(toggleLook, name, options());
  const side = () => iconButtonSize();
  const state = computed(() => controlStateStyles("button-ghost"));
  const [, rest] = split(props as BaseToggleProps & ToggleOwnProps, TOGGLE_KEYS);

  return (
    <BaseToggle
      {...rest}
      pressed={pressed()}
      onChange={(event) => {
        haptic("selection");
        if (group && props.value !== undefined) {
          group.toggle(props.value, event.pressed);
        } else {
          props.onChange?.({ pressed: event.pressed });
        }
      }}
      disabled={disabled()}
      accessibilityLabel={props.accessibilityLabel ?? props.label}
      hitSlop={hitSlopFor()}
      testID={props.testID}
      class={cx(part("container"), props.class)}
      hoverStyle={pressed() ? undefined : state().hoverStyle}
      activeStyle={state().activeStyle}
      focusVisibleStyle={state().focusVisibleStyle}
      style={[
        {
          borderCurve: cornerCurve(),
          ...(pressed() ? {} : state().style),
          ...pressMotion(),
          ...(iconOnly() ? { width: side(), paddingHorizontal: 0 } : {}),
        },
        props.style ?? null,
      ]}
    >
      <If when={icon()}>{(el) => <View class={part("icon")}>{el()}</View>}</If>
      <If when={props.label}>
        <Text
          class={part("label")}
          style={{
            fontWeight: fontWeightFor("label"),
          }}
        >
          {props.label}
        </Text>
      </If>
    </BaseToggle>
  );
}

export type ToggleGroupItemOption<T extends string = string> = {
  value: T;
  label?: string;
  icon?: JSX.Element;
  accessibilityLabel?: string;
  disabled?: boolean;
};

export type ToggleGroupProps<T extends string = string> = {
  /** Selected values (controlled). */
  value: readonly T[];
  /** Runs when selection changes. */
  onChange?: (event: { value: T[] }) => void;
  /** Optional shorthand item list. */
  items?: readonly ToggleGroupItemOption<T>[];
  /** Allow selecting multiple items simultaneously (default `false`). */
  multiple?: boolean;
  /** Allow deselecting the last active item (default `true`). */
  deselectable?: boolean;
  variant?: ToggleVariant;
  disabled?: boolean;
  class?: string;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
  children?: JSX.Element;
};

export function ToggleGroup<T extends string = string>(props: ToggleGroupProps<T>) {
  const variant = () => props.variant ?? "ghost";
  const multiple = () => Boolean(props.multiple);
  const deselectable = () => props.deselectable ?? true;

  const toggle = (val: string, nextPressed: boolean) => {
    const current = [...props.value] as string[];
    if (multiple()) {
      if (nextPressed) {
        if (!current.includes(val)) props.onChange?.({ value: [...current, val] as T[] });
      } else {
        if (current.length > 1 || deselectable()) {
          props.onChange?.({ value: current.filter((v) => v !== val) as T[] });
        }
      }
    } else if (nextPressed) {
      props.onChange?.({ value: [val] as T[] });
    } else if (deselectable()) {
      props.onChange?.({ value: [] as T[] });
    }
  };

  return (
    <GroupContext.Provider
      value={{
        values: () => props.value,
        toggle,
        variant,
        disabled: () => Boolean(props.disabled),
      }}
    >
      <BaseToggleGroup
        axis="horizontal"
        disabled={props.disabled}
        accessibilityLabel={props.accessibilityLabel}
        testID={props.testID}
        class={cx(look(toggleLook, "group", { variant: variant() }), props.class)}
        style={[{ borderCurve: cornerCurve() }, props.style ?? null]}
      >
        <If when={props.items} else={props.children}>
          <Each of={props.items ?? []} key={(item) => item.value}>
            {(item) => (
              <Toggle
                value={item().value}
                label={item().label}
                icon={item().icon}
                accessibilityLabel={item().accessibilityLabel}
                disabled={item().disabled}
                testID={props.testID === undefined ? undefined : props.testID + "-" + item().value}
              />
            )}
          </Each>
        </If>
      </BaseToggleGroup>
    </GroupContext.Provider>
  );
}

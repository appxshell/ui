// Checkbox & CheckboxGroup: nsh/base Checkbox with FieldContext inheritance,
// default/card looks, and multi-select CheckboxGroup with optional select-all parent linkage.

import {
  Canvas,
  cleanup,
  computed,
  createAnimatedValue,
  effect,
  type JSX,
  signal,
  type StyleProp,
  Text,
  untracked,
  View,
  type ViewRef,
  type ViewStyle,
} from "nsh";
import { Checkbox as BaseCheckbox, type CheckboxProps as BaseCheckboxProps } from "nsh/base";

import {
  animateSpring,
  cardFinish,
  checkboxMetrics,
  cornerCurve,
  createStrokeDraw,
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
  pressMotion,
  toneColorFor,
} from "../core";
import { checkboxLook, type CheckboxOrientation, type CheckboxPart, type CheckboxVariant } from "./look";

type CheckboxBaseProps = {
  checked?: boolean;
  indeterminate?: boolean;
  /** Runs when the user toggles the checkbox. */
  onChange?: (event: { checked: boolean }) => void;
  /** Draws the box as glass, tinted with the main color while checked; with `variant="card"` the card. */
  glass?: Glass;
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  accessibilityDescribedBy?: ViewRef | null;
  /** The focusable checkbox: its callback or signal. */
  ref?: BaseCheckboxProps["ref"];
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

/** The texts of a card, or of an option in a `CheckboxGroup`. */
type ChoiceProps = CheckboxBaseProps & { variant?: CheckboxVariant; label?: string; description?: string };

export type CheckboxProps = CheckboxBaseProps &
  (
    | {
        /** `"default"`: the box alone, which a `FieldLabel` beside it or `accessibilityLabel` names. */
        variant?: "default";
      }
    | {
        /** `"card"`: a card to choose, with its own name and description. */
        variant: "card";
        label: string;
        description?: string;
      }
  );

function Choice(props: ChoiceProps) {
  const field = FieldContext();
  const variant = () => props.variant ?? "default";
  const disabled = () => Boolean(props.disabled || field?.disabled());
  const invalid = () => Boolean(field?.invalid());
  const describedBy = () => props.accessibilityDescribedBy ?? field?.describedBy() ?? undefined;
  const visible = () => Boolean(props.indeterminate || props.checked);
  const options = () => ({ variant: variant(), lit: visible(), invalid: invalid() });
  const part = (name: CheckboxPart) => look(checkboxLook, name, options());
  if (field) {
    cleanup(
      field.register({
        press: () => {
          if (disabled()) return;
          haptic("selection");
          props.onChange?.({ checked: !props.checked });
        },
      }),
    );
  }
  const accessibleLabel = () => props.accessibilityLabel ?? (props.label ? undefined : field?.label());
  const initialVisible = untracked(visible);
  const progress = createAnimatedValue(initialVisible ? 1 : 0);
  const drawProgress = createStrokeDraw(visible);
  const markScale = progress.interpolate({ inputRange: [0, 1], outputRange: [0.82, 1] });
  const dashStart = drawProgress.interpolate({ inputRange: [0, 1], outputRange: [12, 5] });
  const dashEnd = drawProgress.interpolate({ inputRange: [0, 1], outputRange: [12, 19] });
  const checkMidX = drawProgress.interpolate({
    inputRange: [0, 0.36, 1],
    outputRange: [4.5, 9.5, 9.5],
  });
  const checkMidY = drawProgress.interpolate({
    inputRange: [0, 0.36, 1],
    outputRange: [12.2, 17.2, 17.2],
  });
  const checkTipX = drawProgress.interpolate({
    inputRange: [0, 0.36, 1],
    outputRange: [4.5, 9.5, 19.5],
  });
  const checkTipY = drawProgress.interpolate({
    inputRange: [0, 0.36, 1],
    outputRange: [12.2, 17.2, 6.8],
  });
  let lastVisible = initialVisible;
  effect(() => {
    const next = visible();
    if (next !== lastVisible) {
      lastVisible = next;
      void animateSpring(progress, next ? 1 : 0, next ? "bouncy" : "snappy");
    }
  });
  cleanup(() => void progress.stop());

  const metrics = () => checkboxMetrics();
  const card = computed(() =>
    variant() === "card" ? glassSurface(props.glass, { keepsEdge: visible() || invalid(), shadow: "content" }) : null,
  );
  const box = computed(() =>
    variant() === "card"
      ? null
      : glassSurface(props.glass, {
          tint: visible() ? (invalid() ? "destructive" : "primary") : undefined,
          keepsEdge: invalid(),
          shadow: null,
        }),
  );

  return (
    <BaseCheckbox
      ref={props.ref}
      checked={props.checked}
      indeterminate={props.indeterminate}
      onChange={(event) => {
        haptic("selection");
        props.onChange?.({ checked: event.checked });
      }}
      disabled={disabled()}
      invalid={invalid()}
      accessibilityLabel={accessibleLabel()}
      accessibilityHint={props.accessibilityHint}
      accessibilityDescribedBy={describedBy()}
      hitSlop={variant() === "card" ? undefined : hitSlopFor()}
      testID={props.testID}
      class={cx(part("container"), props.class)}
      hoverStyle={card()?.hoverStyle}
      focusVisibleStyle={focusRingStyle(invalid())}
      style={[
        variant() === "card"
          ? {
              borderCurve: cornerCurve(),
              ...cardFinish(),
              ...card()?.style,
              ...pressMotion(),
            }
          : null,
        props.style ?? null,
      ]}
      indicatorClass={part("box")}
      indicatorStyle={{
        borderCurve: cornerCurve(),
        ...pressMotion(),
        ...metrics().box,
        ...markFinish(visible()),
        ...box()?.style,
      }}
      indicator={
        <If when={visible()}>
          <View style={{ opacity: progress, transform: [{ scale: markScale }] }}>
            <Canvas
              style={{
                pointerEvents: "none",
                width: metrics().mark.size,
                height: metrics().mark.size,
              }}
              draw={(ctx, { width }) => {
                ctx.scale(width / 24, width / 24);
                ctx.strokeStyle = toneColorFor("inverse");
                ctx.lineWidth = metrics().mark.strokeWidth;
                ctx.lineCap = "round";
                ctx.lineJoin = "round";
                ctx.beginPath();
                if (props.indeterminate) {
                  ctx.moveTo(dashStart, 12);
                  ctx.lineTo(dashEnd, 12);
                } else {
                  // Pen-drawn checkmark on UI thread: short left leg (0 -> 0.36), then upward right leg (0.36 -> 1).
                  ctx.moveTo(4.5, 12.2);
                  ctx.lineTo(checkMidX, checkMidY);
                  ctx.lineTo(checkTipX, checkTipY);
                }
                ctx.stroke();
              }}
            />
          </View>
        </If>
      }
    >
      <If when={Boolean(props.label) || Boolean(props.description)}>
        <If
          when={props.description}
          else={
            <Text class={part("label")} style={{ fontWeight: fontWeightFor("label") }}>
              {props.label}
            </Text>
          }
        >
          <View class={part("content")}>
            <Text class={part("label")} style={{ fontWeight: fontWeightFor("label") }}>
              {props.label}
            </Text>
            <Text class={part("description")}>{props.description}</Text>
          </View>
        </If>
      </If>
    </BaseCheckbox>
  );
}

export const Checkbox: (props: CheckboxProps) => JSX.Element = Choice;

export type CheckboxGroupItem<T extends string = string> = {
  value: T;
  label: string;
  description?: string;
  disabled?: boolean;
};

export type CheckboxGroupProps<T extends string = string> = {
  /** Controlled selected values. */
  value?: readonly T[];
  /** Initial selected values when uncontrolled. */
  defaultValue?: readonly T[];
  /** Runs when any item or the select-all parent changes. */
  onChange?: (event: { value: T[] }) => void;
  /** Option items rendered in the group. */
  items: readonly CheckboxGroupItem<T>[];
  /** When set, renders a parent "select all" checkbox synced with all enabled items. */
  selectAllLabel?: string;
  /** `"vertical"` (default) or `"horizontal"` layout. */
  orientation?: CheckboxOrientation;
  /** `"default"` or `"card"` look for items. */
  variant?: CheckboxVariant;
  /** Draws the boxes as glass, or the cards. */
  glass?: Glass;
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityDescribedBy?: ViewRef | null;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function CheckboxGroup<T extends string = string>(props: CheckboxGroupProps<T>) {
  const field = FieldContext();
  const internal = signal<T[]>(untracked(() => [...(props.defaultValue ?? [])]));
  const selected = (): readonly T[] => props.value ?? internal();
  const disabled = () => Boolean(props.disabled || field?.disabled());
  const describedBy = () => props.accessibilityDescribedBy ?? field?.describedBy() ?? undefined;
  const variant = () => props.variant ?? "default";
  const orientation = () => props.orientation ?? "vertical";
  const accessibleLabel = () => props.accessibilityLabel ?? field?.label();
  const part = (name: CheckboxPart) =>
    look(checkboxLook, name, {
      variant: variant(),
      orientation: orientation(),
      lit: false,
    });

  const commit = (next: T[]) => {
    if (props.value === undefined) internal.set(next);
    props.onChange?.({ value: next });
  };

  const toggleItem = (itemValue: T, checked: boolean) => {
    const cur = selected();
    const next = checked
      ? cur.includes(itemValue)
        ? [...cur]
        : [...cur, itemValue]
      : cur.filter((v) => v !== itemValue);
    commit(next);
  };

  const enabledValues = () => props.items.filter((it) => !it.disabled && !disabled()).map((it) => it.value);
  const enabledSelectedCount = () => {
    const cur = selected();
    return enabledValues().filter((v) => cur.includes(v)).length;
  };
  const allChecked = () => enabledValues().length > 0 && enabledSelectedCount() === enabledValues().length;
  const someChecked = () => enabledSelectedCount() > 0 && !allChecked();

  const toggleAll = (checked: boolean) => {
    const enabledSet = new Set(enabledValues());
    const keptLocked = selected().filter((v) => !enabledSet.has(v));
    commit(checked ? [...keptLocked, ...enabledValues()] : keptLocked);
  };

  const childField = () =>
    field
      ? {
          invalid: field.invalid,
          disabled: field.disabled,
          describedBy: field.describedBy,
          label: () => undefined,
          register: () => () => {},
        }
      : null;

  return (
    <View
      role="group"
      accessibilityLabel={accessibleLabel()}
      accessibilityDescribedBy={describedBy()}
      testID={props.testID}
      class={cx(part("group"), props.class)}
      style={props.style}
    >
      <FieldContext.Provider value={childField()}>
        <If when={props.selectAllLabel}>
          <Choice
            label={props.selectAllLabel}
            checked={allChecked()}
            indeterminate={someChecked()}
            glass={variant() === "card" ? undefined : props.glass}
            disabled={disabled()}
            onChange={({ checked }) => toggleAll(checked)}
            testID={props.testID === undefined ? undefined : props.testID + "-all"}
          />
        </If>
        <View class={part("groupItems")}>
          <Each of={props.items} key={(item) => item.value}>
            {(item) => (
              <Choice
                label={item().label}
                description={item().description}
                checked={selected().includes(item().value)}
                variant={variant()}
                glass={props.glass}
                disabled={disabled() || item().disabled}
                onChange={({ checked }) => toggleItem(item().value, checked)}
                testID={props.testID === undefined ? undefined : props.testID + "-" + item().value}
              />
            )}
          </Each>
        </View>
      </FieldContext.Provider>
    </View>
  );
}

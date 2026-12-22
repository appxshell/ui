// Checkbox & CheckboxGroup: nsh/base Checkbox with FieldContext inheritance,
// default/card looks, and multi-select CheckboxGroup with optional select-all parent linkage.

import {
  Canvas,
  cleanup,
  createAnimatedValue,
  effect,
  signal,
  type StyleProp,
  Text,
  View,
  type ViewRef,
  type ViewStyle,
} from "nsh";
import { Checkbox as BaseCheckbox } from "nsh/base";

import {
  animateSpring,
  checkboxMetrics,
  controlElevation,
  cornerCurve,
  createStrokeDraw,
  cx,
  FieldContext,
  focusRingStyle,
  fontWeightFor,
  haptic,
  hitSlopFor,
  look,
  pressMotion,
  toneColorFor,
} from "../core";
import { checkboxLook, type CheckboxOrientation, type CheckboxPart, type CheckboxVariant } from "./look";

export type CheckboxProps = {
  checked?: boolean;
  indeterminate?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  label?: string;
  /** Optional secondary copy (especially helpful with `variant="card"`). */
  description?: string;
  /** `"default"` box beside label, or `"card"` choice card. */
  variant?: CheckboxVariant;
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  accessibilityDescribedBy?: ViewRef | null;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function Checkbox(props: CheckboxProps) {
  const field = FieldContext();
  const variant = () => props.variant ?? "default";
  const disabled = () => Boolean(props.disabled || field?.disabled());
  const describedBy = () => props.accessibilityDescribedBy ?? field?.describedBy() ?? undefined;
  const visible = () => Boolean(props.indeterminate || props.checked);
  const options = () => ({ variant: variant(), lit: visible() });
  const part = (name: CheckboxPart) => look(checkboxLook, name, options());
  const progress = createAnimatedValue(visible() ? 1 : 0);
  const drawProgress = createStrokeDraw(visible);
  const markScale = progress.interpolate({ inputRange: [0, 1], outputRange: [0.82, 1] });
  let lastVisible = visible();
  effect(() => {
    const next = visible();
    if (next !== lastVisible) {
      lastVisible = next;
      void animateSpring(progress, next ? 1 : 0, next ? "bouncy" : "snappy");
    }
  });
  cleanup(() => void progress.stop());

  const metrics = () => checkboxMetrics();

  return (
    <BaseCheckbox
      checked={props.checked}
      indeterminate={props.indeterminate}
      onChange={(event) => {
        haptic("selection");
        props.onCheckedChange?.(event.checked);
      }}
      disabled={disabled()}
      accessibilityLabel={props.accessibilityLabel}
      accessibilityHint={props.accessibilityHint}
      accessibilityDescribedBy={describedBy()}
      hitSlop={variant() === "card" ? undefined : hitSlopFor()}
      testID={props.testID}
      class={cx(part("container"), props.class)}
      focusVisibleStyle={focusRingStyle()}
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
      indicatorClass={part("box")}
      indicatorStyle={{
        borderCurve: cornerCurve(),
        ...pressMotion(),
        ...metrics().box,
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
                const p = drawProgress();
                if (p <= 0) return;
                ctx.scale(width / 24, width / 24);
                ctx.strokeStyle = toneColorFor("inverse");
                ctx.lineWidth = metrics().mark.strokeWidth;
                ctx.lineCap = "round";
                ctx.lineJoin = "round";
                ctx.beginPath();
                if (props.indeterminate) {
                  const half = 7 * p;
                  ctx.moveTo(12 - half, 12);
                  ctx.lineTo(12 + half, 12);
                } else {
                  // Pen-drawn checkmark: short left leg (0 -> 0.36), then crisp upward right leg (0.36 -> 1).
                  const split = 0.36;
                  const t1 = Math.min(1, p / split);
                  const x0 = 4.5;
                  const y0 = 12.2;
                  const xm = 9.5;
                  const ym = 17.2;
                  const x1 = 19.5;
                  const y1 = 6.8;
                  ctx.moveTo(x0, y0);
                  ctx.lineTo(x0 + (xm - x0) * t1, y0 + (ym - y0) * t1);
                  if (p > split) {
                    const t2 = Math.min(1, (p - split) / (1 - split));
                    ctx.lineTo(xm + (x1 - xm) * t2, ym + (y1 - ym) * t2);
                  }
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
  onValueChange?: (value: T[]) => void;
  /** Option items rendered in the group. */
  items: readonly CheckboxGroupItem<T>[];
  /** When set, renders a parent "select all" checkbox synced with all enabled items. */
  selectAllLabel?: string;
  /** `"vertical"` (default) or `"horizontal"` layout. */
  orientation?: CheckboxOrientation;
  /** `"default"` or `"card"` look for items. */
  variant?: CheckboxVariant;
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityDescribedBy?: ViewRef | null;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function CheckboxGroup<T extends string = string>(props: CheckboxGroupProps<T>) {
  const field = FieldContext();
  const internal = signal<T[]>([...(props.defaultValue ?? [])]);
  const selected = (): readonly T[] => props.value ?? internal();
  const disabled = () => Boolean(props.disabled || field?.disabled());
  const describedBy = () => props.accessibilityDescribedBy ?? field?.describedBy() ?? undefined;
  const variant = () => props.variant ?? "default";
  const orientation = () => props.orientation ?? "vertical";
  const part = (name: CheckboxPart) =>
    look(checkboxLook, name, {
      variant: variant(),
      orientation: orientation(),
      lit: false,
    });

  const commit = (next: T[]) => {
    if (props.value === undefined) internal.set(next);
    props.onValueChange?.(next);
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

  return (
    <View
      role="group"
      accessibilityLabel={props.accessibilityLabel}
      accessibilityDescribedBy={describedBy()}
      testID={props.testID}
      class={cx(part("group"), props.class)}
      style={props.style}
    >
      <If when={props.selectAllLabel}>
        <Checkbox
          label={props.selectAllLabel}
          checked={allChecked()}
          indeterminate={someChecked()}
          disabled={disabled()}
          onCheckedChange={toggleAll}
          testID={props.testID === undefined ? undefined : props.testID + "-all"}
        />
      </If>
      <View class={part("groupItems")}>
        <Each of={props.items} key={(item) => item.value}>
          {(item) => (
            <Checkbox
              label={item().label}
              description={item().description}
              checked={selected().includes(item().value)}
              variant={variant()}
              disabled={disabled() || item().disabled}
              onCheckedChange={(checked) => toggleItem(item().value, checked)}
              testID={props.testID === undefined ? undefined : props.testID + "-" + item().value}
            />
          )}
        </Each>
      </View>
    </View>
  );
}

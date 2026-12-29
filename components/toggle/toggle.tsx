// Toggle & ToggleGroup: two-state toggle buttons supporting `soft` and `ghost` variants,
// icon-only mode, and single/multiple ToggleGroup selection.

import { computed, context, type JSX, split, type StyleProp, Text, View, type ViewStyle } from "nsh";
import { Toggle as BaseToggle, ToggleGroup as BaseToggleGroup, type ToggleProps as BaseToggleProps } from "nsh/base";

import {
  buttonRadius,
  controlStateStyles,
  cornerCurve,
  createControlMaterial,
  cx,
  fontWeightFor,
  haptic,
  hitSlopFor,
  iconButtonSize,
  look,
  MaterialFace,
  type OwnFillOptions,
  pressMotion,
  trackMetrics,
} from "../core";
import { toggleLook, type TogglePart, type ToggleVariant } from "./look";

type ToggleGroupCtx = {
  values: () => readonly string[];
  toggle: (value: string, pressed: boolean) => void;
  variant: () => ToggleVariant;
  /** Cover of each toggle; a group with a track puts it on the track instead. */
  cover: () => number | undefined;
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
  /** Visual variant: `"soft"` (default) or `"ghost"` (bare toolbar). */
  variant?: ToggleVariant;
  /** How much of what lies behind is covered, `0..1`. A pressed toggle stays solid. */
  cover?: number;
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
  "cover",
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
  const variant = () => props.variant ?? group?.variant() ?? "soft";
  const disabled = () => Boolean(props.disabled || group?.disabled());
  const pressed = () =>
    group && props.value !== undefined ? group.values().includes(props.value) : Boolean(props.pressed);
  const icon = computed(() => props.icon);
  const iconOnly = () => Boolean(icon() && !props.label);
  const inTrack = () => group?.variant() === "ghost";
  const radius = () => (inTrack() ? trackMetrics().plateRadius : buttonRadius());
  const material = createControlMaterial(() => ({
    cover: props.cover ?? group?.cover(),
    bare: variant() === "ghost",
    tone: pressed() ? "selected" : "neutral",
    cornerRadius: radius(),
    interactive: !disabled(),
  }));
  const mat = () => material.render();
  const options = () => ({
    variant: variant(),
    iconOnly: iconOnly(),
    hasIcon: Boolean(icon()),
    inTrack: inTrack(),
    glass: Boolean(mat()),
    shader: mat()?.path === "shader",
  });
  const part = (name: TogglePart) => look(toggleLook, name, options());
  const side = () => iconButtonSize();
  const ownFill = (): OwnFillOptions => {
    // A soft toggle is a secondary button that stays down, so it has that button's face.
    const state = controlStateStyles(variant() === "soft" ? "button-secondary" : "button-ghost");
    if (pressed()) {
      // Its fill is the selection's, whatever the pointer does; the edge stays, so that nothing moves.
      const { backgroundColor: _, ...edge } = state.style ?? {};
      const held = { style: edge, focusVisibleStyle: state.focusVisibleStyle };
      // In a track the toggle lies on the track's own fill, which already blurs.
      return inTrack() ? { state: held } : { fill: "selection", state: held };
    }
    return variant() === "soft" ? { fill: "secondary", interactive: true, state } : { state };
  };
  const state = computed(() => material.ownFill(ownFill()));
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
      hoverStyle={(mat() ?? state()).hoverStyle}
      activeStyle={(mat() ?? state()).activeStyle}
      focusVisibleStyle={state().focusVisibleStyle}
      {...(mat()?.hostProps ?? {})}
      style={[
        {
          borderRadius: radius(),
          borderCurve: cornerCurve(radius()),
          ...(mat() ?? state()).style,
          ...pressMotion(),
          ...(iconOnly() ? { width: side(), paddingHorizontal: 0 } : {}),
        },
        props.style ?? null,
      ]}
    >
      <MaterialFace material={material} radius={radius} class={part("face")}>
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
      </MaterialFace>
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
  /** Cover of the shared track (`ghost`) or of each toggle (`soft`), `0..1`. */
  cover?: number;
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

  const tracked = () => variant() === "ghost";
  const trackRadius = () => trackMetrics().radius;
  const track = createControlMaterial(() => ({
    cover: props.cover,
    bare: !tracked(),
    tone: "track",
    cornerRadius: trackRadius(),
    interactive: false,
  }));
  const padding = () => trackMetrics({ glass: track.render() }).padding;
  /** WGSL draws in a view that holds the toggles, so the padding goes there. */
  const inShader = () => track.render()?.path === "shader";
  const part = (name: TogglePart) =>
    look(toggleLook, name, {
      variant: variant(),
      glass: Boolean(track.render()),
    });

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
        cover: () => (tracked() ? undefined : props.cover),
        disabled: () => Boolean(props.disabled),
      }}
    >
      <BaseToggleGroup
        axis="horizontal"
        disabled={props.disabled}
        accessibilityLabel={props.accessibilityLabel}
        testID={props.testID}
        class={cx(part("group"), props.class)}
        {...(track.render()?.hostProps ?? {})}
        style={[
          {
            ...(tracked()
              ? {
                  borderRadius: trackRadius(),
                  borderCurve: cornerCurve(trackRadius()),
                  padding: inShader() ? 0 : padding(),
                }
              : {}),
            ...(track.render()
              ? track.render()?.style
              : tracked()
                ? track.ownFill({ fill: "muted", state: controlStateStyles("segmented-track") }).style
                : {}),
          },
          props.style ?? null,
        ]}
      >
        <MaterialFace
          material={track}
          radius={trackRadius}
          class={part("groupFace")}
          style={{ padding: padding() }}
          pressable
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
        </MaterialFace>
      </BaseToggleGroup>
    </GroupContext.Provider>
  );
}

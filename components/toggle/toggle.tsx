// Toggle & ToggleGroup: two-state toggle buttons supporting `outline` and `ghost` variants,
// icon-only mode, and single/multiple ToggleGroup selection.

import { computed, context, type JSX, split, type StyleProp, Text, View, type ViewRef, type ViewStyle } from "nsh";
import { Toggle as BaseToggle, ToggleGroup as BaseToggleGroup, type ToggleProps as BaseToggleProps } from "nsh/base";

import {
  buttonRadius,
  controlStateStyles,
  cornerCurve,
  cx,
  fieldControl,
  fontWeightFor,
  ForegroundTokenContext,
  type Glass,
  glassSurface,
  haptic,
  hitSlopFor,
  iconButtonSize,
  isContrastHigh,
  isGlass,
  look,
  plateFinish,
  pressMotion,
  readColor,
  readNumber,
  ToolbarContext,
  trackMetrics,
} from "../core";
import { toggleLook, type TogglePart, type ToggleVariant } from "./look";

type ToggleGroupCtx = {
  values: () => readonly string[];
  toggle: (value: string, pressed: boolean) => void;
  variant: () => ToggleVariant;
  /** It draws a track around its toggles. */
  tracked: () => boolean;
  /** The glass of the track, or of each toggle in a group without one. */
  glass: () => Glass | undefined;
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
  /**
   * Visual variant: `"outline"` (default; a line around it, or a hollow where the tracks are sunk) or `"ghost"` (bare;
   * default in a `Toolbar`).
   */
  variant?: ToggleVariant;
  /**
   * Draws the toggle as glass, with the plate of a chosen segment on it while pressed. In a `"ghost"` group the track
   * is the glass.
   */
  glass?: Glass;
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
  "glass",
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
  const inToolbar = ToolbarContext() !== null;
  const variant = () => props.variant ?? group?.variant() ?? (inToolbar ? "ghost" : "outline");
  const disabled = () => Boolean(props.disabled || group?.disabled());
  const pressed = () =>
    group && props.value !== undefined ? group.values().includes(props.value) : Boolean(props.pressed);
  const icon = computed(() => props.icon);
  const iconOnly = () => Boolean(icon() && !props.label);
  const inTrack = () => group?.tracked() ?? false;
  const radius = () => (inTrack() ? trackMetrics().plateRadius : buttonRadius());
  const options = () => ({
    variant: variant(),
    iconOnly: iconOnly(),
    hasIcon: Boolean(icon()),
    inTrack: inTrack(),
    raised: raised(),
    sunk: sunk(),
    glass: onGlass(),
    swells: glass()?.swells,
  });
  const part = (name: TogglePart) => look(toggleLook, name, options());
  const side = () => iconButtonSize();
  const glass = computed(() =>
    inTrack()
      ? null
      : glassSurface(props.glass ?? group?.glass(), {
          chosen: pressed(),
          interactive: true,
        }),
  );
  /** It is glass, or lies in a track of glass. */
  const onGlass = () => isGlass(props.glass ?? group?.glass());
  const iconToken = () => {
    if (onGlass()) return "foreground";
    return pressed() ? "primary-ink" : "secondary-foreground";
  };
  const outlined = () => !inTrack() && variant() === "outline";
  /** In a theme that raises its buttons it is raised while on; elsewhere the plate would be lost on the page. */
  const raised = () => !inTrack() && Boolean(controlStateStyles("button-secondary").style?.boxShadow);
  const trackShadow = () => controlStateStyles("segmented-track").style?.boxShadow;
  /**
   * In a theme whose tracks are sunk, an outlined toggle is a track of its own: a hollow, with the plate of a chosen
   * segment in it while on. High contrast needs a line, and glass has its own plate.
   */
  const sunk = () => outlined() && raised() && !onGlass() && !isContrastHigh() && Boolean(trackShadow());
  const face = () => {
    const own = controlStateStyles("button-ghost", { held: pressed() });
    const plate = plateFinish(group?.glass());
    if (inTrack())
      return { ...own, style: { ...own.style, ...(pressed() ? plate : { borderWidth: plate.borderWidth }) } };
    if (sunk()) return { ...own, style: { ...own.style, boxShadow: trackShadow() } };
    // The line is a shadow, so that it takes no room and gives way to the light of a raised plate. High contrast keeps it.
    const line = `inset 0 0 0 ${readNumber("stroke-hairline")}px ${readColor("border")}`;
    const finish = {
      ...(pressed() && raised() ? plate : {}),
      ...(outlined() && (!pressed() || isContrastHigh()) ? { boxShadow: line } : {}),
    };
    return { ...own, style: { ...own.style, ...finish } };
  };
  const state = computed(() => ({ ...face(), ...glass() }));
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
      hoverStyle={state().hoverStyle}
      activeStyle={state().activeStyle}
      focusVisibleStyle={state().focusVisibleStyle}
      style={[
        {
          borderRadius: radius(),
          borderCurve: cornerCurve(radius()),
          ...state().style,
          ...pressMotion(),
          ...(iconOnly() ? { width: side(), paddingHorizontal: 0 } : {}),
        },
        props.style ?? null,
      ]}
    >
      <If when={sunk() && pressed()}>
        <View
          testID={props.testID === undefined ? undefined : props.testID + "-plate"}
          class={part("plate")}
          style={{
            top: trackMetrics().padding,
            bottom: trackMetrics().padding,
            start: trackMetrics().padding,
            end: trackMetrics().padding,
            borderRadius: trackMetrics().plateRadius,
            borderCurve: cornerCurve(trackMetrics().plateRadius),
            ...plateFinish(undefined),
          }}
        />
      </If>
      <If when={icon()}>
        <View class={part("icon")}>
          {/* Read again here, so that the icon is made where it takes this color. */}
          <ForegroundTokenContext.Provider value={iconToken}>{props.icon}</ForegroundTokenContext.Provider>
        </View>
      </If>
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
  /** Draws the track as glass, or each toggle of a group without a track. */
  glass?: Glass;
  disabled?: boolean;
  class?: string;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  accessibilityDescribedBy?: ViewRef | null;
  testID?: string;
  children?: JSX.Element;
};

export function ToggleGroup<T extends string = string>(props: ToggleGroupProps<T>) {
  const { disabled, describedBy, accessibleLabel } = fieldControl(props);
  const variant = () => props.variant ?? "ghost";
  const multiple = () => Boolean(props.multiple);
  const deselectable = () => props.deselectable ?? true;

  const toolbar = ToolbarContext();
  // An outlined toggle stands by itself, and a toolbar's surface holds the bare ones, so neither needs a track.
  const tracked = () => variant() === "ghost" && !toolbar;
  const geometry = () => trackMetrics({ glass: props.glass });
  const part = (name: TogglePart) =>
    look(toggleLook, name, {
      variant: variant(),
      tracked: tracked(),
      vertical: toolbar?.() === "vertical",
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
        tracked,
        glass: () => props.glass,
        disabled,
      }}
    >
      <BaseToggleGroup
        axis="horizontal"
        disabled={disabled()}
        accessibilityLabel={accessibleLabel()}
        accessibilityDescribedBy={describedBy()}
        testID={props.testID}
        class={cx(part("group"), props.class)}
        style={[
          tracked()
            ? {
                borderRadius: geometry().radius,
                borderCurve: cornerCurve(geometry().radius),
                padding: geometry().padding,
                ...controlStateStyles("segmented-track").style,
                ...glassSurface(props.glass)?.style,
              }
            : null,
          props.style ?? null,
        ]}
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

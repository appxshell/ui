// SegmentedControl: nsh/base ToggleGroup + Toggle with a spring-gliding selection plate,
// concentric track/plate corners, `fill` full-width option, optional icons,
// and OS-native mobile segmented control delegation.

import {
  cleanup,
  computed,
  createAnimatedValue,
  effect,
  fontScale,
  type JSX,
  signal,
  type StyleProp,
  Text,
  untracked,
  View,
  type ViewStyle,
} from "nsh";
import { Toggle, ToggleGroup } from "nsh/base";

import {
  animateSpring,
  controlStateStyles,
  cornerCurve,
  createControlMaterial,
  cx,
  focusRingStyle,
  fontWeightFor,
  ForegroundTokenContext,
  haptic,
  look,
  MaterialFace,
  nativeControlsModule,
  primaryAccentColor,
  segmentedMetrics,
  segmentedStretchScale,
  surfaceMotion,
  trackMetrics,
  useNativeControl,
} from "../core";
import { segmentedControlLook, type SegmentedControlPart } from "./look";

export type SegmentedItem<T extends string = string> = {
  value: T;
  /** Visible segment label. Omit for an icon-only segment (provide `accessibilityLabel`). */
  label?: string;
  /**
   * Optional leading icon (or sole content when `label` is omitted). Written as a function, `() => <Icon name="sun"
   * />`, an `Icon` without a `tone` follows the label's color.
   */
  icon?: JSX.Element;
  /** Optional platform symbol name for native segmented controls (e.g. `"sun.max"`). */
  symbol?: string;
  accessibilityLabel?: string;
  disabled?: boolean;
};

export type SegmentedControlProps<T extends string = string> = {
  items: readonly SegmentedItem<T>[];
  value: T;
  /** Runs when the user selects another segment. */
  onChange?: (event: { value: T }) => void;
  /** Stretch across the available width so segments share space equally. */
  fill?: boolean;
  /** How much of what lies behind the track is covered, `0..1`. The selected segment stays solid. */
  cover?: number;
  /** Override whether to render the OS-native segmented control on supporting mobile hosts. */
  native?: boolean;
  disabled?: boolean;
  class?: string;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
};

type SegmentBox = { readonly x: number; readonly width: number };

export function SegmentedControl<T extends string = string>(props: SegmentedControlProps<T>) {
  const fill = () => Boolean(props.fill);
  const nativeSegmented = () =>
    (props.native ?? useNativeControl("segmented")) ? (nativeControlsModule()?.SegmentedControl ?? null) : null;
  const metrics = computed(() => segmentedMetrics());

  const track = createControlMaterial(() => ({
    cover: props.cover,
    tone: "track",
    cornerRadius: trackMetrics().radius,
    interactive: false,
  }));
  const glass = () => track.render();
  const geometry = computed(() => trackMetrics({ glass: glass() }));
  const padding = () => geometry().padding;
  /** WGSL draws in a view that holds the segments, so the padding goes there. */
  const inShader = () => glass()?.path === "shader";

  const frameX = signal<number | undefined>(undefined);
  const boxes = signal<Record<string, SegmentBox>>({});

  const plate = computed((): SegmentBox | undefined => {
    const box = boxes()[props.value];
    const origin = frameX();
    if (!box || origin === undefined) return undefined;
    return { x: box.x - origin, width: box.width };
  });

  const plateX = createAnimatedValue(0);
  const plateStretch = createAnimatedValue(1);
  let settled = false;
  let lastVal = untracked(() => props.value);
  let lastFontScale = untracked(() => fontScale());
  let stretchGen = 0;

  effect(() => {
    const scale = fontScale();
    if (scale !== lastFontScale) {
      lastFontScale = scale;
      settled = false;
    }
    const p = plate();
    const val = props.value;
    if (!p) return;
    if (!settled) {
      settled = true;
      lastVal = val;
      plateX.set(p.x);
      return;
    }
    if (val !== lastVal) {
      lastVal = val;
      void animateSpring(plateX, p.x, "snappy");
      const peak = segmentedStretchScale();
      if (peak > 1) {
        const mine = ++stretchGen;
        void (async () => {
          await animateSpring(plateStretch, peak, "snappy");
          if (mine === stretchGen) void animateSpring(plateStretch, 1, "bouncy");
        })();
      }
    } else {
      plateX.set(p.x);
    }
  });
  cleanup(() => {
    void plateX.stop();
    void plateStretch.stop();
  });

  const options = () => ({
    fill: fill(),
    hasPlate: plate() !== undefined,
    glass: Boolean(glass()),
    overMaterial: track.overMaterial(),
  });
  const part = (name: SegmentedControlPart) => look(segmentedControlLook, name, options());

  const selectedIndex = () => {
    const idx = props.items.findIndex((it) => it.value === props.value);
    return idx >= 0 ? idx : props.items.length;
  };

  return (
    <If
      when={nativeSegmented()}
      else={
        <ToggleGroup
          axis="horizontal"
          disabled={props.disabled}
          accessibilityLabel={props.accessibilityLabel}
          testID={props.testID}
          class={cx(part("container"), props.class)}
          {...(glass()?.hostProps ?? {})}
          style={[
            {
              borderCurve: cornerCurve(geometry().radius),
              minHeight: metrics().height,
              padding: inShader() ? 0 : padding(),
              borderRadius: geometry().radius,
              ...(glass() ?? track.ownFill({ fill: "muted", state: controlStateStyles("segmented-track") })).style,
            },
            props.style ?? null,
          ]}
        >
          <MaterialFace
            material={track}
            radius={() => geometry().radius}
            class={part("face")}
            style={{ padding: padding() }}
            pressable
          >
            <View
              class={part("frame")}
              style={{
                top: padding(),
                bottom: padding(),
                start: padding(),
                end: padding(),
              }}
              onLayout={({ bounds }) => frameX.set(bounds.origin.x)}
            >
              <If when={plate() !== undefined}>
                <View
                  testID={props.testID === undefined ? undefined : props.testID + "-plate"}
                  class={part("plate")}
                  style={{
                    borderCurve: cornerCurve(geometry().plateRadius),
                    start: 0,
                    width: plate()?.width ?? 0,
                    borderRadius: geometry().plateRadius,
                    transform: [{ translateX: plateX }, { scaleX: plateStretch }],
                    ...controlStateStyles("segmented-plate").style,
                  }}
                />
              </If>
            </View>

            <Each of={props.items} key={(item) => item.value}>
              {(item) => {
                const pressed = () => props.value === item().value;
                const iconToken = () => (pressed() || track.overMaterial() ? "foreground" : "muted-foreground");
                const iconOnly = () => item().icon !== undefined && !item().label;
                return (
                  <Toggle
                    pressed={pressed()}
                    disabled={props.disabled || item().disabled}
                    accessibilityLabel={item().accessibilityLabel ?? item().label}
                    onChange={(event) => {
                      if (event.pressed) {
                        haptic("selection");
                        props.onChange?.({ value: item().value });
                      }
                    }}
                    onLayout={({ bounds }) => {
                      const key = item().value;
                      const prev = boxes()[key];
                      if (prev?.x !== bounds.origin.x || prev.width !== bounds.size.width) {
                        boxes.set({ ...boxes(), [key]: { x: bounds.origin.x, width: bounds.size.width } });
                      }
                    }}
                    testID={props.testID === undefined ? undefined : props.testID + "-" + item().value}
                    class={part("segment")}
                    focusVisibleStyle={focusRingStyle()}
                    style={{
                      borderCurve: cornerCurve(geometry().plateRadius),
                      minHeight: metrics().plateHeight,
                      minWidth: iconOnly() ? metrics().plateHeight : undefined,
                      paddingHorizontal: iconOnly() ? 0 : metrics().padX,
                      borderRadius: geometry().plateRadius,
                      ...surfaceMotion(),
                    }}
                  >
                    <ForegroundTokenContext.Provider value={iconToken}>
                      <If when={item().icon}>{item().icon}</If>
                    </ForegroundTokenContext.Provider>
                    <If when={item().label}>
                      <Text
                        class={part("label")}
                        maxFontSizeMultiplier={1.35}
                        style={{
                          fontWeight: fontWeightFor("label"),
                          numberOfLines: 1,
                        }}
                      >
                        {item().label}
                      </Text>
                    </If>
                  </Toggle>
                );
              }}
            </Each>
          </MaterialFace>
        </ToggleGroup>
      }
    >
      {(Segmented) => {
        const SysSegmented = Segmented();
        return (
          <SysSegmented
            items={props.items.map((it) => ({
              title: it.label ?? it.accessibilityLabel ?? it.value,
              icon: it.symbol ?? null,
              disabled: it.disabled,
            }))}
            selectedIndex={selectedIndex()}
            disabled={props.disabled}
            accessibilityLabel={props.accessibilityLabel}
            testID={props.testID}
            style={{
              accentColor: primaryAccentColor(),
              ...(fill() ? { alignSelf: "stretch" } : {}),
            }}
            onChange={(event) => {
              const picked = props.items[event.index];
              if (picked) props.onChange?.({ value: picked.value });
            }}
          />
        );
      }}
    </If>
  );
}

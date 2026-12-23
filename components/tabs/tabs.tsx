// Tabs: nsh/base Tabs + Tab with horizontal/vertical orientation, optional item icons,
// fill spread, and spring-animated indicator obeying `tab-indicator`.

import { effect, type JSX, type StyleProp, Text, untracked, type ViewStyle } from "nsh";
import { Tab, Tabs as BaseTabs } from "nsh/base";

import {
  controlStateStyles,
  cornerCurve,
  currentControls,
  cx,
  focusRingStyle,
  fontWeightFor,
  haptic,
  look,
  springMotion,
  surfaceMotion,
} from "../core";
import { tabsLook, type TabsOrientation, type TabsPart, type TabsVariant } from "./look";

export type TabItem<T extends string = string> = {
  value: T;
  label: string;
  /** Optional leading icon rendered before the label. */
  icon?: JSX.Element;
  disabled?: boolean;
};

export type TabsProps<T extends string = string> = {
  items: readonly TabItem<T>[];
  value: T;
  /** Runs when the user selects another tab. */
  onChange?: (event: { value: T }) => void;
  /** Indicator style: `"default"` (follows active theme), `"line"`, `"pill"`, or `"fill"`. */
  variant?: TabsVariant;
  /** Strip direction: `"horizontal"` (default) or `"vertical"`. */
  orientation?: TabsOrientation;
  /** Stretch horizontal tabs evenly across the container width. */
  fill?: boolean;
  accessibilityLabel?: string;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function Tabs<T extends string = string>(props: TabsProps<T>) {
  const orientation = (): TabsOrientation => props.orientation ?? "horizontal";
  const isPill = () => {
    const v = props.variant ?? "default";
    return v === "pill" || (v === "default" && currentControls().tabIndicator === "pill");
  };
  const useBevelPill = () => isPill() && currentControls().segmentedCapsule !== "always";
  const part = (name: TabsPart) =>
    look(tabsLook, name, {
      variant: props.variant ?? "default",
      orientation: orientation(),
      fill: Boolean(props.fill),
    });
  let lastValue = untracked(() => props.value);
  effect(() => {
    const next = props.value;
    if (next !== lastValue) {
      lastValue = next;
      haptic("selection");
    }
  });
  return (
    <BaseTabs
      orientation={orientation()}
      accessibilityLabel={props.accessibilityLabel}
      testID={props.testID}
      class={cx(part("list"), props.class)}
      style={[useBevelPill() ? controlStateStyles("segmented-track").style : null, props.style ?? null]}
      indicatorClass={part("indicator")}
      indicatorStyle={{
        ...(useBevelPill() ? controlStateStyles("segmented-plate").style : {}),
        ...springMotion("snappy", "transform, background-color, opacity"),
      }}
    >
      <Each of={props.items} key={(item) => item.value}>
        {(item) => (
          <Tab
            selected={props.value === item().value}
            disabled={item().disabled}
            onPress={() => props.onChange?.({ value: item().value })}
            testID={props.testID === undefined ? undefined : props.testID + "-" + item().value}
            class={part("tab")}
            focusVisibleStyle={focusRingStyle()}
            style={{
              borderCurve: cornerCurve(),
              ...surfaceMotion(),
            }}
          >
            <If when={item().icon}>{item().icon}</If>
            <Text class={part("label")} maxFontSizeMultiplier={1.35} style={{ fontWeight: fontWeightFor("label") }}>
              {item().label}
            </Text>
          </Tab>
        )}
      </Each>
    </BaseTabs>
  );
}

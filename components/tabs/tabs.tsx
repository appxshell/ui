// Tabs: a root that holds the selected value, a strip of tabs over nsh/base Tabs + Tab with a spring-animated
// indicator in the theme's `controls.tabIndicator` style, and one panel per tab.

import {
  cleanup,
  context,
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
import { Tab as BaseTab, Tabs as BaseTabs } from "nsh/base";

import {
  controlStateStyles,
  cornerCurve,
  createControlMaterial,
  currentControls,
  cx,
  focusRingStyle,
  fontWeightFor,
  haptic,
  look,
  MaterialFace,
  springMotion,
  surfaceMotion,
  trackMetrics,
} from "../core";
import { tabsLook, type TabsOrientation, type TabsPart } from "./look";

type TabEntry = { value: () => string; label: () => string };
type PanelEntry = { value: string; view: ViewRef };

type TabsCtx = {
  value: () => string;
  onSelect: (value: string) => void;
  orientation: () => TabsOrientation;
  /** Adds a tab while it is mounted, so its panel can take its name; returns the removal. */
  addTab: (tab: TabEntry) => () => void;
  labelOf: (value: string) => string | undefined;
  /** Adds a panel while it is mounted, so its tab can point to it; returns the removal. */
  addPanel: (panel: PanelEntry) => () => void;
  panelOf: (value: string) => ViewRef | undefined;
};

type TabsListCtx = {
  part: (name: TabsPart) => string;
  /** Radius and corner curve of a pill tab, the same as its indicator's. */
  plateCorners: () => ViewStyle | null;
};

const TabsContext = context<TabsCtx | null>(null);
const ListContext = context<TabsListCtx | null>(null);

function within<C>(ctx: C | null, part: string, parent: string): C {
  if (ctx === null) throw new Error(part + " must be inside " + parent + ".");
  return ctx;
}

export type TabsProps<T extends string = string> = {
  /** The `value` of the selected tab. */
  value: T;
  /** Runs when the user selects another tab. */
  onChange?: (event: { value: T }) => void;
  /** `"horizontal"` (default) puts the list above its panel, `"vertical"` beside it. */
  orientation?: TabsOrientation;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  /** One `TabsList` and a `TabsPanel` for each tab, with any layout between them. */
  children?: unknown;
};

export function Tabs<T extends string = string>(props: TabsProps<T>) {
  const orientation = (): TabsOrientation => props.orientation ?? "horizontal";
  const tabs = signal<readonly TabEntry[]>([]);
  const panels = signal<readonly PanelEntry[]>([]);
  let lastValue = untracked(() => props.value);
  effect(() => {
    const next = props.value;
    if (next !== lastValue) {
      lastValue = next;
      haptic("selection");
    }
  });
  return (
    <TabsContext.Provider
      value={{
        value: () => props.value,
        onSelect: (value) => props.onChange?.({ value: value as T }),
        orientation,
        addTab: (tab) => {
          tabs.update((list) => [...list, tab]);
          return () => tabs.update((list) => list.filter((item) => item !== tab));
        },
        labelOf: (value) =>
          tabs()
            .find((tab) => tab.value() === value)
            ?.label(),
        addPanel: (panel) => {
          panels.update((list) => [...list, panel]);
          return () => panels.update((list) => list.filter((item) => item !== panel));
        },
        panelOf: (value) => panels().find((panel) => panel.value === value)?.view,
      }}
    >
      <View
        testID={props.testID}
        class={cx(
          look(tabsLook, "root", { orientation: orientation(), fill: false, glass: false, overMaterial: false }),
          props.class,
        )}
        style={props.style}
      >
        {props.children as never}
      </View>
    </TabsContext.Provider>
  );
}

export type TabsListProps = {
  /** Stretch horizontal tabs evenly across the container width. */
  fill?: boolean;
  /** What screen readers call the list. */
  accessibilityLabel?: string;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  /** The `TabsTab`s. */
  children?: unknown;
};

export function TabsList(props: TabsListProps) {
  const { orientation } = within(TabsContext(), "TabsList", "Tabs");
  const isPill = () => currentControls().tabIndicator === "pill";
  const vertical = () => orientation() === "vertical";
  const trackRadius = () => trackMetrics({ tall: vertical() }).radius;
  const track = createControlMaterial(() => ({
    bare: !isPill(),
    tone: "track",
    cornerRadius: trackRadius(),
    interactive: false,
    // The list draws its plate itself, outside the view that WGSL would hold the tabs in.
    allowShader: false,
  }));
  const glass = () => track.render();
  const geometry = () => trackMetrics({ glass: glass(), tall: vertical() });
  const corners = (radius: number) => ({ borderRadius: radius, borderCurve: cornerCurve(radius) });
  const plateCorners = () => (isPill() ? corners(geometry().plateRadius) : null);
  /** Across the list the indicator keeps the track's padding; along it, it spans the tab. */
  const plateInset = (): ViewStyle => {
    const { padding } = geometry();
    return vertical() ? { start: padding, end: padding } : { top: padding, bottom: padding };
  };
  const part = (name: TabsPart) =>
    look(tabsLook, name, {
      orientation: orientation(),
      fill: Boolean(props.fill),
      glass: Boolean(glass()),
      overMaterial: isPill() && track.overMaterial(),
    });
  return (
    <ListContext.Provider value={{ part, plateCorners }}>
      <BaseTabs
        orientation={orientation()}
        accessibilityLabel={props.accessibilityLabel}
        testID={props.testID}
        class={cx(part("list"), props.class)}
        {...(glass()?.hostProps ?? {})}
        style={[
          isPill() ? { ...corners(trackRadius()), padding: geometry().padding } : null,
          glass()
            ? glass()?.style
            : isPill()
              ? track.ownFill({ fill: "muted", state: controlStateStyles("segmented-track") }).style
              : null,
          props.style ?? null,
        ]}
        indicatorClass={part("indicator")}
        indicatorStyle={{
          ...(isPill() ? { ...plateCorners(), ...plateInset(), ...controlStateStyles("segmented-plate").style } : {}),
          ...springMotion("snappy", "transform, background-color, opacity"),
        }}
      >
        <MaterialFace material={track} radius={trackRadius} pressable>
          {props.children as never}
        </MaterialFace>
      </BaseTabs>
    </ListContext.Provider>
  );
}

export type TabsTabProps = {
  /** Names the tab in `Tabs.value`, and pairs it with the `TabsPanel` of the same value. */
  value: string;
  label: string;
  /** Optional leading icon rendered before the label. */
  icon?: JSX.Element;
  disabled?: boolean;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function TabsTab(props: TabsTabProps) {
  const tabs = within(TabsContext(), "TabsTab", "Tabs");
  const { part, plateCorners } = within(ListContext(), "TabsTab", "TabsList");
  cleanup(tabs.addTab({ value: () => props.value, label: () => props.label }));
  return (
    <BaseTab
      selected={tabs.value() === props.value}
      disabled={props.disabled}
      onPress={() => tabs.onSelect(props.value)}
      accessibilityControls={tabs.panelOf(props.value)}
      testID={props.testID}
      class={cx(part("tab"), props.class)}
      focusVisibleStyle={focusRingStyle()}
      style={[{ borderCurve: cornerCurve(), ...plateCorners(), ...surfaceMotion() }, props.style ?? null]}
    >
      <If when={props.icon}>{props.icon}</If>
      <Text class={part("label")} maxFontSizeMultiplier={1.35} style={{ fontWeight: fontWeightFor("label") }}>
        {props.label}
      </Text>
    </BaseTab>
  );
}

export type TabsPanelProps = {
  /** The `value` of the tab that shows this panel. */
  value: string;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  /** Mounted only while the tab is selected. */
  children?: unknown;
};

export function TabsPanel(props: TabsPanelProps) {
  const tabs = within(TabsContext(), "TabsPanel", "Tabs");
  const view = signal<ViewRef | null>(null);
  effect(() => {
    const mounted = view();
    return mounted ? tabs.addPanel({ value: props.value, view: mounted }) : undefined;
  });
  return (
    <If when={tabs.value() === props.value}>
      <View
        ref={(node: ViewRef | null) => view.set(node)}
        role="tabpanel"
        accessibilityLabel={tabs.labelOf(props.value)}
        testID={props.testID}
        class={cx(
          look(tabsLook, "panel", { orientation: tabs.orientation(), fill: false, glass: false, overMaterial: false }),
          props.class,
        )}
        style={props.style}
      >
        {props.children as never}
      </View>
    </If>
  );
}

// Select: nsh/base Select wrapping a field-styled trigger with FieldContext inheritance,
// searchable filtering, group headers, empty state, rotating chevron, cleanable clear button,
// and theme-calibrated popup/sheet chrome.

import {
  cleanup,
  computed,
  type JSX,
  signal,
  type StyleProp,
  Text,
  untracked,
  View,
  type ViewRef,
  type ViewStyle,
} from "nsh";
import { Select as BaseSelect, type SelectProps as BaseSelectProps } from "nsh/base";

import {
  cornerCurve,
  currentControls,
  cx,
  FieldContext,
  fieldInputColors,
  fieldRadius,
  fieldRestRingStyle,
  fieldStateStyles,
  fieldTriggerFocusStyle,
  fontWeightFor,
  type Glass,
  haptic,
  iconSize,
  look,
  popupChromeProps,
  selectPopupMetrics,
  setRef,
  springMotion,
  surfaceMotion,
  uiString,
} from "../core";
import { Icon } from "../icon";
import { selectLook, type SelectPart } from "./look";

export type SelectOption<T extends string = string> = {
  value: T;
  label: string;
  /** Extra search terms matched alongside `label` when `searchable` is true (synonyms, English/Chinese aliases). */
  keywords?: readonly string[];
  disabled?: boolean;
  group?: string;
};

export type SelectProps<T extends string = string> = {
  /** Available choices. */
  items: readonly SelectOption<T>[];
  /** Controlled selected value. */
  value?: T | null;
  /** Initial value when uncontrolled. */
  defaultValue?: T | null;
  /** Runs when the user selects another item or clears selection. */
  onChange?: (event: { value: T | null }) => void;
  /** Fires when the desktop dropdown popup is placed, with its effective placement, frame bounds, and available size. */
  onPosition?: BaseSelectProps["onPosition"];
  placeholder?: string;
  /** Enables a filter search field inside the popup list. */
  searchable?: boolean;
  /** Placeholder copy for the popup search field (default `"Search…"`). */
  searchPlaceholder?: string;
  /** Copy shown when no items match search or the list is empty. */
  emptyText?: string;
  /** Optional leading icon or badge inside the trigger. */
  leading?: JSX.Element;
  cleanable?: boolean;
  invalid?: boolean;
  disabled?: boolean;
  /** The focusable select trigger: its callback or signal. */
  ref?: BaseSelectProps["ref"];
  accessibilityLabel?: string;
  accessibilityDescribedBy?: ViewRef | null;
  /** Draws the field and its list as glass; under a `"clear"` field the list is not clear. An error keeps its red edge. */
  glass?: Glass;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function Select<T extends string = string>(props: SelectProps<T>) {
  const field = FieldContext();
  const open = signal(false);
  const innerValue = signal<T | null>(untracked(() => props.defaultValue ?? null));
  const isControlled = () => props.value !== undefined;
  const currentValue = (): T | null => (isControlled() ? (props.value ?? null) : innerValue());
  const disabled = () => Boolean(props.disabled || field?.disabled());
  const invalid = () => Boolean(props.invalid || field?.invalid());
  const describedBy = () => props.accessibilityDescribedBy ?? field?.describedBy() ?? undefined;
  const accessibleLabel = () => props.accessibilityLabel ?? field?.label();
  const triggerRef = signal<ViewRef | null>(null);
  if (field) cleanup(field.register({ element: triggerRef }));
  const selectedItem = () => props.items.find((it) => it.value === currentValue());
  const showClear = () => Boolean(props.cleanable && !disabled() && selectedItem());
  // What holds much text takes glass that is not clear.
  const chrome = computed(() => popupChromeProps(Boolean(props.glass)));
  const options = () => ({
    invalid: invalid(),
    open: open(),
  });
  const part = (name: SelectPart) => look(selectLook, name, options());
  const popupDims = computed(() => selectPopupMetrics());
  const usePillMark = () => currentControls().menuSelectedMark === "pill";
  const triggerState = computed(() =>
    fieldStateStyles("select-trigger", { glass: props.glass, invalid: invalid(), held: open() }),
  );

  const baseItems = () =>
    props.items.map((it) => ({
      value: it.value,
      title: it.label,
      ...(it.keywords ? { keywords: [...it.keywords] } : {}),
      disabled: it.disabled,
      group: it.group,
    }));

  return (
    <BaseSelect
      items={baseItems()}
      value={props.value}
      defaultValue={props.defaultValue ?? null}
      presentation="auto"
      cover={false}
      offset={4}
      margin={8}
      searchable={props.searchable}
      searchPlaceholder={props.searchPlaceholder ?? uiString("search")}
      onOpenChange={(event) => open.set(event.open)}
      onPosition={props.onPosition}
      onChange={(event) => {
        const next = (event.value ?? null) as T | null;
        if (!isControlled()) innerValue.set(next);
        haptic("selection");
        props.onChange?.({ value: next });
      }}
      placeholder={props.placeholder ?? uiString("select")}
      disabled={disabled()}
      cleanable={props.cleanable}
      clearButtonClass={part("clearButton")}
      clearButtonStyle={popupDims().clearButton}
      clearButton={<Icon name="x" size={iconSize("sm")} tone="muted" />}
      clearButtonAccessibilityLabel={uiString("clearSelection")}
      accessibilityLabel={accessibleLabel()}
      accessibilityDescribedBy={describedBy()}
      testID={props.testID}
      popupClass={part("popup")}
      popupStyle={chrome().popupStyle}
      popupStartingStyle={chrome().popupStartingStyle}
      popupEndingStyle={chrome().popupEndingStyle}
      backdropClass={part("backdrop")}
      backdropStyle={chrome().scrimStyle}
      searchClass={part("search")}
      searchStyle={{
        height: popupDims().rowMinHeight,
        ...popupDims().searchInset,
        ...fieldInputColors(),
      }}
      listClass={part("list")}
      itemClass={part("item")}
      itemStyle={{ borderCurve: cornerCurve() }}
      renderItem={(item) => (
        <View class={part("itemContent")} style={{ minHeight: popupDims().rowMinHeight, ...popupDims().rowInset }}>
          <If when={usePillMark()}>
            <View class={part("itemPill")} />
          </If>
          <Text class={part("itemLabel")} style={{ numberOfLines: 1 }}>
            {item.title}
          </Text>
          <If when={!usePillMark()}>
            <View class={part("itemCheck")}>
              <View class={part("itemCheckRest")}>
                <Icon name="check" size={iconSize("sm")} tone="accent" />
              </View>
              <View class={part("itemCheckFocused")}>
                <Icon name="check" size={iconSize("sm")} tone="inverse" />
              </View>
            </View>
          </If>
        </View>
      )}
      renderGroup={(group) => (
        <Text class={part("groupHeader")} style={{ ...popupDims().rowInset, fontWeight: fontWeightFor("label") }}>
          {group.title}
        </Text>
      )}
      empty={<Text class={part("empty")}>{props.emptyText ?? uiString("noMatches")}</Text>}
      trigger={
        <View
          ref={(node) => {
            triggerRef.set(node);
            setRef(props.ref, node);
          }}
          disabled={disabled()}
          accessibilityLabel={accessibleLabel()}
          accessibilityDescribedBy={describedBy()}
          accessibilityState={{ invalid: invalid(), disabled: disabled() }}
          class={cx(part("trigger"), props.class)}
          hoverStyle={triggerState().hoverStyle}
          activeStyle={triggerState().activeStyle}
          focusVisibleStyle={fieldTriggerFocusStyle(invalid())}
          style={[
            {
              borderCurve: cornerCurve(fieldRadius()),
              ...triggerState().style,
              ...fieldRestRingStyle(invalid()),
              ...surfaceMotion(),
            },
            props.style ?? null,
          ]}
        >
          <If when={props.leading}>{(el) => <View class={part("leading")}>{el()}</View>}</If>
          <Text
            class={selectedItem() ? part("value") : part("placeholder")}
            style={{
              fontWeight: selectedItem() ? fontWeightFor("label") : undefined,
              numberOfLines: 1,
            }}
          >
            {selectedItem()?.label ?? props.placeholder ?? uiString("select")}
          </Text>
          <View
            class={part("chevronWrap")}
            style={{
              opacity: showClear() ? 0 : 1,
              transform: [{ rotate: open() ? "180deg" : "0deg" }],
              ...springMotion("snappy", "transform"),
            }}
          >
            <Icon name="chevron-down" size={iconSize("sm")} tone="muted" />
          </View>
        </View>
      }
    />
  );
}

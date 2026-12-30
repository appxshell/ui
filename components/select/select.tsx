// Select: nsh/base Select wrapping a field-styled trigger with FieldContext inheritance,
// searchable filtering, group headers, empty state, rotating chevron, cleanable clear button,
// and theme-calibrated popup/sheet chrome.

import { computed, type JSX, signal, type StyleProp, Text, untracked, View, type ViewRef, type ViewStyle } from "nsh";
import { Select as BaseSelect, type SelectProps as BaseSelectProps } from "nsh/base";
import { t } from "nsh/i18n";

import {
  cornerCurve,
  createPopupChrome,
  cx,
  fieldControl,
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
  pickerPresentation,
  selectPopupMetrics,
  setRef,
  springMotion,
  surfaceMotion,
} from "../core";
import { Icon } from "../icon";
import { selectLook, type SelectPart } from "./look";
import { baseOptions, ListHeader, NoOptions, OptionHeading, optionPart, OptionRow, type SelectOption } from "./options";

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
  /**
   * Above the search field and the options, and stays there while they scroll: a string is the title of the list. It
   * holds no controls, since the keys stay with the list.
   */
  header?: JSX.Element;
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
  const open = signal(false);
  const innerValue = signal<T | null>(untracked(() => props.defaultValue ?? null));
  const isControlled = () => props.value !== undefined;
  const currentValue = (): T | null => (isControlled() ? (props.value ?? null) : innerValue());
  const triggerRef = signal<ViewRef | null>(null);
  const { disabled, invalid, describedBy, accessibleLabel } = fieldControl(props, { element: triggerRef });
  const selectedItem = () => props.items.find((it) => it.value === currentValue());
  const showClear = () => Boolean(props.cleanable && !disabled() && selectedItem());
  // What holds much text takes glass that is not clear.
  const { chrome, onPosition } = createPopupChrome(() => ({
    glass: Boolean(props.glass),
    rows: pickerPresentation(),
    // The list is as wide as its field, or wider.
    align: "center",
    onPosition: props.onPosition,
  }));
  const options = () => ({
    invalid: invalid(),
    open: open(),
  });
  const part = (name: SelectPart) => look(selectLook, name, options());
  const header = computed(() => props.header);
  const popupDims = computed(() => selectPopupMetrics());
  const triggerState = computed(() =>
    fieldStateStyles("select-trigger", { glass: props.glass, invalid: invalid(), held: open() }),
  );

  return (
    <BaseSelect
      items={baseOptions(props.items)}
      value={props.value}
      defaultValue={props.defaultValue ?? null}
      presentation={pickerPresentation()}
      cover={false}
      offset={4}
      margin={8}
      searchable={props.searchable}
      searchPlaceholder={props.searchPlaceholder ?? t("xshell-ui.search")}
      onOpenChange={(event) => open.set(event.open)}
      onPosition={onPosition}
      onChange={(event) => {
        const next = (event.value ?? null) as T | null;
        if (!isControlled()) innerValue.set(next);
        haptic("selection");
        props.onChange?.({ value: next });
      }}
      placeholder={props.placeholder ?? t("xshell-ui.select")}
      disabled={disabled()}
      cleanable={props.cleanable}
      clearButtonClass={part("clearButton")}
      clearButtonStyle={popupDims().clearButton}
      clearButton={<Icon name="x" size={iconSize("sm")} tone="muted" />}
      clearButtonAccessibilityLabel={t("xshell-ui.clearSelection")}
      accessibilityLabel={accessibleLabel()}
      accessibilityDescribedBy={describedBy()}
      testID={props.testID}
      popupClass={cx(part("popup"), chrome().popupClass)}
      popupStyle={chrome().popupStyle}
      popupStartingStyle={chrome().popupStartingStyle}
      popupEndingStyle={chrome().popupEndingStyle}
      backdropClass={part("backdrop")}
      backdropStyle={chrome().scrimStyle}
      searchClass={part("search")}
      searchStyle={{
        minHeight: popupDims().rowMinHeight,
        ...popupDims().searchInset,
        ...fieldInputColors(),
      }}
      listClass={part("list")}
      itemClass={optionPart("item")}
      itemStyle={{ borderCurve: cornerCurve() }}
      renderItem={(item) => <OptionRow title={item.title} />}
      renderGroup={(group) => <OptionHeading title={group.title} />}
      header={header() ? <ListHeader content={header()} /> : undefined}
      empty={<NoOptions text={props.emptyText} />}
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
            {selectedItem()?.label ?? props.placeholder ?? t("xshell-ui.select")}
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

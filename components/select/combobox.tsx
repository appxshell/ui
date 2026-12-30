// Combobox: nsh/base Combobox as a field one types in to find an option, for one value or for several as chips.

import { computed, type JSX, signal, type StyleProp, Text, untracked, View, type ViewRef, type ViewStyle } from "nsh";
import { Button as BaseButton, Combobox as BaseCombobox, type ComboboxRef } from "nsh/base";
import { t } from "nsh/i18n";

import {
  bindPress,
  chipFinish,
  chipMetrics,
  cornerCurve,
  createPopupChrome,
  cx,
  fieldButtonMetrics,
  fieldControl,
  fieldFocusWithinStyle,
  fieldInputColors,
  fieldRadius,
  fieldRestRingStyle,
  fieldStateStyles,
  focusRingStyle,
  type Glass,
  haptic,
  hitSlopFor,
  iconSize,
  look,
  pickerPresentation,
  setRef,
  springMotion,
  surfaceMotion,
} from "../core";
import { Icon } from "../icon";
import { Spinner } from "../spinner";
import { selectLook, type SelectPart } from "./look";
import { baseOptions, ListHeader, NoOptions, OptionHeading, optionPart, OptionRow, type SelectOption } from "./options";

type ComboboxOwnProps<T extends string> = {
  /** The options to choose from. A value may leave the list, as when the app searches for them. */
  items: readonly SelectOption<T>[];
  /** What is typed, when the app keeps it. */
  query?: string;
  onQueryChange?: (event: { query: string }) => void;
  /** Off, every item shows whatever is typed: the app searches and sets `items` (default `true`). */
  filterable?: boolean;
  /** The app is searching. */
  loading?: boolean;
  placeholder?: string;
  /**
   * Above the options, and stays there while they scroll: a string is the title of the list. It holds no controls,
   * since the keys stay with the list.
   */
  header?: JSX.Element;
  /** Shown while nothing matches (default "No matches", in the app's language). */
  emptyText?: string;
  /** Before the text: an icon. */
  leading?: JSX.Element;
  /** A button that clears the choice. */
  cleanable?: boolean;
  invalid?: boolean;
  disabled?: boolean;
  ref?: ComboboxRef | ((ref: ComboboxRef) => void);
  accessibilityLabel?: string;
  accessibilityDescribedBy?: ViewRef | null;
  /** Draws the field and its list as glass; under a `"clear"` field the list is not clear. An error keeps its red edge. */
  glass?: Glass;
  class?: string;
  style?: StyleProp<ViewStyle>;
  /** Names the field; its input takes `<testID>-input`. */
  testID?: string;
};

type OneValue<T extends string> = {
  multiple?: false;
  value?: T | null;
  defaultValue?: T | null;
  onChange?: (event: { value: T | null }) => void;
};

type SeveralValues<T extends string> = {
  /** Several values, shown as chips; the list stays open while the user chooses. */
  multiple: true;
  value?: readonly T[];
  defaultValue?: readonly T[];
  onChange?: (event: { value: T[] }) => void;
};

export type ComboboxProps<T extends string = string> = ComboboxOwnProps<T> & (OneValue<T> | SeveralValues<T>);

const asList = (value: string | readonly string[] | null | undefined): string[] =>
  value === null || value === undefined ? [] : typeof value === "string" ? [value] : [...value];

export function Combobox<T extends string = string>(props: ComboboxProps<T>) {
  const open = signal(false);
  const inner = signal<string[]>(untracked(() => asList(props.defaultValue)));
  const isControlled = () => props.value !== undefined;
  const values = () => (isControlled() ? asList(props.value) : inner());
  const inputRef = signal<ComboboxRef | null>(null);
  const { disabled, invalid, describedBy, accessibleLabel } = fieldControl(props, { element: inputRef });

  // The names of chosen options outlast the options, which a search replaces.
  const names = new Map<string, string>();
  const labelOf = (value: string) => {
    const found = props.items.find((it) => it.value === value);
    if (found) names.set(value, found.label);
    return found?.label ?? names.get(value) ?? value;
  };

  const choose = (next: string[]) => {
    if (!isControlled()) inner.set(next);
    haptic("selection");
    if (props.multiple) props.onChange?.({ value: next as T[] });
    else props.onChange?.({ value: (next[0] ?? null) as T | null });
  };

  const { chrome, onPosition } = createPopupChrome(() => ({
    glass: Boolean(props.glass),
    rows: pickerPresentation(),
    // The list is as wide as its field, or wider.
    align: "center",
  }));
  const part = (name: SelectPart) =>
    look(selectLook, name, { invalid: invalid(), open: open(), multiple: props.multiple });
  const state = computed(() =>
    fieldStateStyles("select-trigger", { glass: props.glass, invalid: invalid(), held: open() }),
  );
  const leading = computed(() => props.leading);
  const header = computed(() => props.header);
  const chips = computed(() => {
    const { row, chip } = chipMetrics(Boolean(leading()));
    return { row, chip: { ...chip, ...chipFinish(props.glass) } };
  });

  // The button that removes a chip goes with it, so the focus it took from the input returns there.
  let focused = false;
  const remove = (value: string) => {
    const typing = focused;
    choose(values().filter((one) => one !== value));
    if (typing) untracked(inputRef)?.focus();
  };

  return (
    <BaseCombobox
      ref={(node) => {
        inputRef.set(node);
        setRef(props.ref, node);
      }}
      items={baseOptions(props.items)}
      multiple={props.multiple}
      value={values()}
      onChange={(event) => choose(event.value)}
      query={props.query}
      onQueryChange={props.onQueryChange}
      filterable={props.filterable}
      loading={props.loading}
      placeholder={props.multiple && values().length ? undefined : (props.placeholder ?? t("xshell-ui.search"))}
      onOpenChange={(event) => open.set(event.open)}
      onFocusIn={() => {
        focused = true;
      }}
      onFocusOut={() => {
        focused = false;
      }}
      presentation={pickerPresentation()}
      onPosition={onPosition}
      offset={4}
      margin={8}
      disabled={disabled()}
      accessibilityLabel={accessibleLabel()}
      accessibilityDescribedBy={describedBy()}
      testID={props.testID}
      inputTestID={props.testID === undefined ? undefined : props.testID + "-input"}
      class={cx(part("trigger"), props.class)}
      hoverStyle={state().hoverStyle}
      focusWithinStyle={fieldFocusWithinStyle(invalid())}
      style={[
        {
          borderCurve: cornerCurve(fieldRadius(props.multiple)),
          ...state().style,
          ...fieldRestRingStyle(invalid()),
          ...surfaceMotion(),
        },
        props.style ?? null,
      ]}
      inputClass={part("input")}
      inputStyle={fieldInputColors()}
      prefix={
        <>
          <If when={leading()}>{(el) => <View class={part("leading")}>{el()}</View>}</If>
          <If when={props.multiple && values().length > 0}>
            <View class={part("chips")} style={chips().row}>
              <Each of={values()} key={(value) => value}>
                {(value) => (
                  <View class={part("chip")} style={chips().chip}>
                    <Text class={part("chipLabel")} style={{ numberOfLines: 1 }}>
                      {labelOf(value())}
                    </Text>
                    <BaseButton
                      disabled={disabled()}
                      accessibilityLabel={t("xshell-ui.remove", { label: labelOf(value()) })}
                      hitSlop={hitSlopFor()}
                      class={part("chipRemove")}
                      focusVisibleStyle={focusRingStyle()}
                      style={fieldButtonMetrics()}
                      {...bindPress(() => remove(value()))}
                    >
                      <Icon name="x" size={iconSize("sm")} tone="muted" />
                    </BaseButton>
                  </View>
                )}
              </Each>
            </View>
          </If>
        </>
      }
      cleanable={props.cleanable}
      clearButtonClass={part("clearButton")}
      clearButtonStyle={fieldButtonMetrics()}
      clearButton={<Icon name="x" size={iconSize("sm")} tone="muted" />}
      clearButtonAccessibilityLabel={t("xshell-ui.clearSelection")}
      triggerButton={
        <View
          class={part("chevronWrap")}
          style={{
            transform: [{ rotate: open() ? "180deg" : "0deg" }],
            ...springMotion("snappy", "transform"),
          }}
        >
          <If when={props.loading} else={<Icon name="chevron-down" size={iconSize("sm")} tone="muted" />}>
            <Spinner size={iconSize("sm")} />
          </If>
        </View>
      }
      popupClass={cx(part("popup"), chrome().popupClass)}
      popupStyle={chrome().popupStyle}
      popupStartingStyle={chrome().popupStartingStyle}
      popupEndingStyle={chrome().popupEndingStyle}
      backdropClass={part("backdrop")}
      backdropStyle={chrome().scrimStyle}
      listClass={part("list")}
      itemClass={optionPart("item")}
      itemStyle={{ borderCurve: cornerCurve() }}
      renderItem={(item) => <OptionRow title={item.title} />}
      renderGroup={(group) => <OptionHeading title={group.title} />}
      header={header() ? <ListHeader content={header()} /> : undefined}
      empty={<NoOptions text={props.emptyText} />}
    />
  );
}

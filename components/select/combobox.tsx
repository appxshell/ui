// Combobox: nsh/base Combobox as a field one types in to find an option, for one value or for several as chips.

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
import { Button as BaseButton, Combobox as BaseCombobox, type ComboboxRef } from "nsh/base";

import {
  bindPress,
  cornerCurve,
  cx,
  FieldContext,
  fieldFocusWithinStyle,
  fieldInputColors,
  fieldRadius,
  fieldRestRingStyle,
  fieldStateStyles,
  type Glass,
  haptic,
  hitSlopFor,
  iconSize,
  look,
  pickerPresentation,
  popupChromeProps,
  selectPopupMetrics,
  setRef,
  springMotion,
  surfaceMotion,
  uiString,
} from "../core";
import { Icon } from "../icon";
import { Spinner } from "../spinner";
import { selectLook, type SelectPart } from "./look";
import { baseOptions, NoOptions, OptionHeading, optionPart, OptionRow, type SelectOption } from "./options";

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
  const field = FieldContext();
  const open = signal(false);
  const inner = signal<string[]>(untracked(() => asList(props.defaultValue)));
  const isControlled = () => props.value !== undefined;
  const values = () => (isControlled() ? asList(props.value) : inner());
  const disabled = () => Boolean(props.disabled || field?.disabled());
  const invalid = () => Boolean(props.invalid || field?.invalid());
  const inputRef = signal<ComboboxRef | null>(null);
  if (field) cleanup(field.register({ element: inputRef }));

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

  const chrome = computed(() => popupChromeProps(Boolean(props.glass), pickerPresentation()));
  const part = (name: SelectPart) =>
    look(selectLook, name, { invalid: invalid(), open: open(), multiple: props.multiple });
  const dims = computed(() => selectPopupMetrics());
  const state = computed(() =>
    fieldStateStyles("select-trigger", { glass: props.glass, invalid: invalid(), held: open() }),
  );
  const chipHeight = () => dims().clearButton.height;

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
      placeholder={props.multiple && values().length ? undefined : (props.placeholder ?? uiString("search"))}
      onOpenChange={(event) => open.set(event.open)}
      presentation={pickerPresentation()}
      offset={4}
      margin={8}
      disabled={disabled()}
      accessibilityLabel={props.accessibilityLabel ?? field?.label()}
      accessibilityDescribedBy={props.accessibilityDescribedBy ?? field?.describedBy() ?? undefined}
      testID={props.testID}
      inputTestID={props.testID === undefined ? undefined : props.testID + "-input"}
      class={cx(part("trigger"), props.class)}
      hoverStyle={state().hoverStyle}
      activeStyle={state().activeStyle}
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
          <If when={props.leading}>{(el) => <View class={part("leading")}>{el()}</View>}</If>
          <If when={props.multiple && values().length > 0}>
            <View class={part("chips")}>
              <Each of={values()} key={(value) => value}>
                {(value) => (
                  <View class={part("chip")} style={{ height: chipHeight() }}>
                    <Text class={part("chipLabel")} style={{ numberOfLines: 1 }}>
                      {labelOf(value())}
                    </Text>
                    <BaseButton
                      disabled={disabled()}
                      accessibilityLabel={uiString("remove", { label: labelOf(value()) })}
                      hitSlop={hitSlopFor()}
                      class={part("chipRemove")}
                      {...bindPress(() => choose(values().filter((one) => one !== value())))}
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
      clearButton={<Icon name="x" size={iconSize("sm")} tone="muted" />}
      clearButtonAccessibilityLabel={uiString("clearSelection")}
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
      popupClass={part("popup")}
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
      empty={<NoOptions text={props.emptyText} />}
    />
  );
}

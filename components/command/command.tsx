// Command: nsh/base Command, a list of actions one finds by typing. It has no surface: a Dialog, a Popover or a Card holds it.

import { type JSX, type StyleProp, Text, View, type ViewStyle } from "nsh";
import { Command as BaseCommand, type CommandRef } from "nsh/base";
import { t } from "nsh/i18n";

import {
  cornerCurve,
  currentControls,
  cx,
  fieldInputColors,
  ForegroundTokenContext,
  haptic,
  iconSize,
  look,
  optionClass,
  type OptionPart,
  popupHeadingWeight,
  rowGlyphToken,
  selectPopupMetrics,
} from "../core";
import { Icon } from "../icon";
import { Spinner } from "../spinner";
import { commandLook, type CommandPart } from "./look";

/** The most the list takes before it scrolls. */
const LIST_HEIGHT = 320;

export type CommandOption = {
  /** Names it in `onSelect`. */
  id: string;
  label: string;
  /** Before the label. */
  icon?: () => JSX.Element;
  /** Other words that find it. */
  keywords?: readonly string[];
  /** The heading it is under. Keep the items of a group together. */
  group?: string;
  /** The keys that do the same, as `keymap` names them: `"mod+shift+p"`. The row shows them; the app binds them. */
  shortcut?: string;
  /** It is the one in effect: the current theme, the current language. */
  checked?: boolean;
  disabled?: boolean;
};

export type CommandProps = {
  items: readonly CommandOption[];
  /** The user chose an item, by a press or Return. */
  onSelect?: (event: { id: string }) => void;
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
  /** The search field takes the focus when it shows. */
  autoFocus?: boolean;
  /** Escape was pressed with nothing typed: close what holds it. */
  onCancel?: () => void;
  /** Under the list: a hint about the keys, a count. */
  footer?: JSX.Element;
  /** What the list holds: "Commands". */
  accessibilityLabel: string;
  ref?: CommandRef | ((ref: CommandRef) => void);
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

/** The icon in the color of the row's text. A glyph is painted in one color, so the row at the cursor shows another. */
function RowIcon(props: { icon: () => JSX.Element }) {
  const row = (name: OptionPart) => optionClass(name, currentControls());
  return (
    <>
      <View class={row("checkRest")}>
        <ForegroundTokenContext.Provider value={() => rowGlyphToken(currentControls())}>
          {props.icon()}
        </ForegroundTokenContext.Provider>
      </View>
      <View class={row("checkFocused")}>
        <ForegroundTokenContext.Provider value={() => "primary-foreground"}>
          {props.icon()}
        </ForegroundTokenContext.Provider>
      </View>
    </>
  );
}

export function Command(props: CommandProps) {
  const part = (name: CommandPart) => look(commandLook, name, {});
  const row = (name: OptionPart) => optionClass(name, currentControls());
  const inset = () => selectPopupMetrics().rowInset;
  const iconOf = (id: string) => props.items.find((item) => item.id === id)?.icon;
  const items = () =>
    props.items.map((item) => ({
      id: item.id,
      label: item.label,
      ...(item.keywords ? { keywords: [...item.keywords] } : {}),
      group: item.group,
      shortcut: item.shortcut,
      checked: item.checked,
      disabled: item.disabled,
    }));

  return (
    <BaseCommand
      ref={props.ref}
      items={items()}
      onSelect={(event) => {
        haptic("selection");
        props.onSelect?.({ id: event.id });
      }}
      query={props.query}
      onQueryChange={props.onQueryChange}
      filterable={props.filterable}
      loading={props.loading}
      placeholder={props.placeholder ?? t("xshell-ui.search")}
      autoFocus={props.autoFocus}
      onCancel={props.onCancel}
      accessibilityLabel={props.accessibilityLabel}
      testID={props.testID}
      class={cx(part("container"), props.class)}
      style={props.style}
      searchBarClass={part("searchBar")}
      searchClass={part("search")}
      searchStyle={fieldInputColors()}
      searchPrefix={<Icon name="search" size={iconSize("sm")} tone="muted" />}
      searchSuffix={
        <If when={props.loading}>
          <Spinner size={iconSize("sm")} />
        </If>
      }
      listClass={part("list")}
      listStyle={{ maxHeight: LIST_HEIGHT }}
      separatorClass={part("separator")}
      itemClass={row("item")}
      itemStyle={{ borderCurve: cornerCurve() }}
      renderItem={(item) => (
        <View class={row("content")} style={{ ...selectPopupMetrics().row, ...inset() }}>
          <If when={iconOf(item.id)}>{(icon) => <RowIcon icon={icon()} />}</If>
          <Text class={row("label")} style={selectPopupMetrics().rowLabel}>
            {item.label}
          </Text>
          <If when={item.shortcutLabel}>
            <Text class={part("shortcut")} style={{ writingDirection: "ltr" }}>
              {item.shortcutLabel}
            </Text>
          </If>
          <If when={item.checked}>
            <View class={row("checkRest")}>
              <Icon name="check" size={iconSize("sm")} tone="accent" />
            </View>
            <View class={row("checkFocused")}>
              <Icon name="check" size={iconSize("sm")} tone="inverse" />
            </View>
          </If>
        </View>
      )}
      renderGroup={(group) => (
        <Text class={part("heading")} style={{ ...inset(), fontWeight: popupHeadingWeight() }}>
          {group.heading}
        </Text>
      )}
      empty={<Text class={row("empty")}>{props.emptyText ?? t("xshell-ui.noMatches")}</Text>}
      footer={props.footer}
    />
  );
}

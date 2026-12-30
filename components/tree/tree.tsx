// Tree: nsh/base Tree, items under items that open and close, in rows like those of a list.

import { type JSX, type StyleProp, Text, View, type ViewStyle } from "nsh";
import {
  Tree as BaseTree,
  type TreeEntry as BaseTreeEntry,
  type TreeItem as BaseTreeItem,
  type TreeRef,
} from "nsh/base";
import { t } from "nsh/i18n";

import {
  cornerCurve,
  cx,
  effectiveMotionMode,
  focusRingStyle,
  iconSize,
  listRowMetrics,
  look,
  springMotion,
} from "../core";
import { Icon } from "../icon";
import { treeLook, type TreePart } from "./look";

/** `{ id, label, children?, expandable?, disabled? }`. `expandable` marks a folder that is empty or not loaded yet. */
export type TreeItem = BaseTreeItem;
/** What a row shows: `{ id, label, depth, folder, disabled }`. */
export type TreeEntry = BaseTreeEntry;

export type TreeProps = {
  /** The items at the top, each with those under it. */
  items: readonly TreeItem[];
  /** The ids of the open items, when the app keeps them. */
  expanded?: readonly string[];
  /** The items open at first. */
  defaultExpanded?: readonly string[];
  onExpandedChange?: (event: { expanded: string[] }) => void;
  /** The id of the current item, when the app keeps it; `null` for none. */
  selected?: string | null;
  defaultSelected?: string | null;
  /** The current item changed, also as the arrow keys pass over the rows. */
  onSelectedChange?: (event: { selected: string }) => void;
  /** The user opened an item: a double press, or Return on one without children. */
  onAction?: (event: { id: string }) => void;
  /** Before the label of a row: an icon. */
  leading?: (entry: TreeEntry) => JSX.Element;
  /** After the label of a row: a count, a badge. */
  trailing?: (entry: TreeEntry) => JSX.Element;
  /** Above the rows, and scrolls with them. */
  header?: JSX.Element;
  /** Shown while there are no rows (default "No matches", in the app's language). */
  emptyText?: string;
  disabled?: boolean;
  /** What the tree holds: "Files". */
  accessibilityLabel: string;
  ref?: TreeRef | ((ref: TreeRef) => void);
  /** Gives it a height, or `flex-1` in a parent with one; its rows scroll. */
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function Tree(props: TreeProps) {
  const part = (name: TreePart) => look(treeLook, name, {});
  const step = () => iconSize("sm");

  return (
    <BaseTree
      ref={props.ref}
      items={[...props.items]}
      expanded={props.expanded && [...props.expanded]}
      defaultExpanded={props.defaultExpanded && [...props.defaultExpanded]}
      onExpandedChange={props.onExpandedChange}
      selected={props.selected}
      defaultSelected={props.defaultSelected}
      onSelectedChange={props.onSelectedChange}
      onAction={props.onAction}
      disabled={props.disabled}
      reveal={effectiveMotionMode() === "full"}
      accessibilityLabel={props.accessibilityLabel}
      testID={props.testID}
      class={cx(part("container"), props.class)}
      focusVisibleStyle={focusRingStyle()}
      style={props.style}
      listClass={part("list")}
      itemClass={part("item")}
      itemStyle={{ borderCurve: cornerCurve() }}
      renderItem={(entry) => (
        <View class={part("content")} style={{ minHeight: listRowMetrics(false).minHeight }}>
          <If when={part("indicator")}>
            <View class={part("indicator")} style={springMotion("snappy", "background-color, transform, opacity")} />
          </If>
          <View
            class={part("chevron")}
            style={{ width: step(), marginStart: entry.depth * step(), ...springMotion("snappy", "transform") }}
          >
            <If when={entry.folder}>
              <Icon name="chevron-right" size={step()} tone="muted" />
            </If>
          </View>
          <If when={props.leading}>{(leading) => <View class={part("leading")}>{leading()(entry)}</View>}</If>
          <Text class={part("label")} style={{ numberOfLines: 1 }}>
            {entry.label}
          </Text>
          <If when={props.trailing}>{(trailing) => <View class={part("trailing")}>{trailing()(entry)}</View>}</If>
        </View>
      )}
      header={props.header}
      empty={<Text class={part("empty")}>{props.emptyText ?? t("xshell-ui.noMatches")}</Text>}
    />
  );
}

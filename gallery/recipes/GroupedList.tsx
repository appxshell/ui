// Recipe: a long list in groups, on a card per group. Copy it and put the app's own rows in.
// NSH List mounts only the rows in view and hands one to another item as it scrolls, so what an item is (chosen, pinned)
// lives in the app's data by its id, never in a signal made inside the row.

import { computed, List, View } from "nsh";
import { ContextMenu, Icon, IconButton, ListRow, Menu, MenuItem, Separator, Text } from "xshell-ui";

export type Host = { id: string; name: string; address: string; group: string };

type HeadingLine = { kind: "heading"; id: string; title: string };
type HostLine = { kind: "host"; id: string; host: Host; first: boolean; last: boolean };
type Line = HeadingLine | HostLine;

/** The groups in the order they first appear, as one list of headings and rows. */
function linesOf(hosts: readonly Host[]): Line[] {
  const groups = new Map<string, Host[]>();
  for (const host of hosts) {
    const group = groups.get(host.group);
    if (group) group.push(host);
    else groups.set(host.group, [host]);
  }
  const lines: Line[] = [];
  for (const [title, items] of groups) {
    lines.push({ kind: "heading", id: "heading:" + title, title });
    for (const [i, host] of items.entries()) {
      lines.push({ kind: "host", id: host.id, host, first: i === 0, last: i === items.length - 1 });
    }
  }
  return lines;
}

export type GroupedListProps = {
  hosts: readonly Host[];
  /** The id of the current host. */
  selected?: string;
  onSelect: (id: string) => void;
  onRemove: (id: string) => void;
  testID?: string;
};

export function GroupedList(props: GroupedListProps) {
  const lines = computed(() => linesOf(props.hosts));
  const headings = computed(() => lines().flatMap((line, i) => (line.kind === "heading" ? [i] : [])));

  const HostRow = (row: { line: HostLine }) => {
    const host = () => row.line.host;
    const remove = () => props.onRemove(host().id);
    const items = () => <MenuItem label="Remove" destructive onSelect={remove} />;
    return (
      <View
        class={[
          "bg-layer-content-bg px-(--space-popup)",
          row.line.first ? "rounded-t-(--radius-container) pt-(--space-popup)" : "",
          row.line.last ? "rounded-b-(--radius-container) pb-(--space-popup)" : "",
        ].join(" ")}
      >
        <ContextMenu
          trigger={
            <ListRow
              testID={"host-" + host().id}
              title={host().name}
              subtitle={host().address}
              selected={props.selected === host().id}
              onPress={() => props.onSelect(host().id)}
              accessibilityActions={[{ name: "remove", label: "Remove" }]}
              onAccessibilityAction={remove}
              trailing={
                <Menu
                  align="end"
                  trigger={
                    <IconButton
                      variant="ghost"
                      testID={"more-" + host().id}
                      accessibilityLabel={"More for " + host().name}
                      icon={<Icon name="chevron-down" size={14} />}
                    />
                  }
                >
                  {items()}
                </Menu>
              }
            />
          }
        >
          {items()}
        </ContextMenu>
        <If when={!row.line.last}>
          <Separator />
        </If>
      </View>
    );
  };

  return (
    <List
      testID={props.testID}
      class="flex-1"
      contentClass="px-4 pb-4"
      each={lines()}
      keyExtractor={(line) => line.id}
      estimatedItemSize={52}
      stickyHeaderIndices={headings()}
      empty={() => (
        <View class="items-center gap-1 p-8">
          <Text role="headline">No hosts</Text>
          <Text role="caption" tone="muted">
            Add one to connect to it.
          </Text>
        </View>
      )}
    >
      {(line) => {
        const heading = computed(() => {
          const now = line();
          return now.kind === "heading" ? now : undefined;
        });
        const host = computed(() => {
          const now = line();
          return now.kind === "host" ? now : undefined;
        });
        return (
          <>
            {/* Opaque, because the rows pass under it while it sticks */}
            <If when={heading()}>
              {(now) => (
                <View class="bg-background px-(--space-container) pt-4 pb-2">
                  <Text role="label" tone="muted" headingLevel={3}>
                    {now().title}
                  </Text>
                </View>
              )}
            </If>
            <If when={host()}>{(now) => <HostRow line={now()} />}</If>
          </>
        );
      }}
    </List>
  );
}

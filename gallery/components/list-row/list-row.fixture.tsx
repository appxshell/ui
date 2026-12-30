// List rows under the theme the test names in storage.

import { mount, signal, Storage, Text, View, type ViewRef } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Button, Card, Checkbox, ListGroup, ListRow, type ListRowDropMark, Switch } from "xshell-ui";
import apple from "xshell-ui/themes/apple";
import material from "xshell-ui/themes/material";
import shellUi from "xshell-ui/themes/shellui";
import winui from "xshell-ui/themes/winui";

const THEMES = { shellui: shellUi, apple, material, winui };
const LONG = "A title long enough that it cannot fit on one line of a phone, so the row has to grow and show all of it";

function Fixture() {
  const ready = signal(false);
  const current = signal("inbox");
  const count = signal(0);
  const done = signal(false);
  const sync = signal(false);
  const refNode = signal<ViewRef | null>(null);
  const baseEvents = signal(0);
  const blockedEvents = signal(0);
  const mark = signal<ListRowDropMark | undefined>(undefined);
  void Storage.getItem("theme").then((theme) => {
    applyTheme(THEMES[theme as keyof typeof THEMES] ?? shellUi);
    ready.set(true);
  });
  return (
    <If when={ready()}>
      <View class="bg-background flex-1 gap-2">
        <Card testID="card">
          <View class="p-(--space-container)">
            <Text testID="heading">Mail</Text>
          </View>
          <ListGroup testID="group" accessibilityLabel="Mail">
            <ListRow
              testID="inbox"
              title="Inbox"
              subtitle="3 unread"
              selected={current() === "inbox"}
              onPress={() => current.set("inbox")}
              onPressDown={() => baseEvents.update((n) => n + 1)}
            />
            <ListRow
              testID="sent"
              title="Sent"
              trailing={<Text>12</Text>}
              selected={current() === "sent"}
              ref={refNode}
              onPress={() => {
                current.set("sent");
                count.update((c) => c + 1);
              }}
            />
            <ListRow
              testID="disabled"
              title="Archive"
              disabled
              onPress={() => count.update((c) => c + 100)}
              onPressDown={() => blockedEvents.update((n) => n + 1)}
            />
            <ListRow testID="long" title={LONG} />
            <ListRow testID="short" title="Short" />
            <ListRow
              testID="task"
              title="Task"
              leading={
                <Checkbox
                  testID="task-check"
                  accessibilityLabel="Done"
                  checked={done()}
                  onChange={({ checked }) => done.set(checked)}
                />
              }
              onPress={() => count.update((c) => c + 10)}
            />
            <ListRow
              testID="setting"
              title="Sync"
              trailing={
                <Switch
                  testID="setting-switch"
                  accessibilityLabel="Sync"
                  checked={sync()}
                  onChange={({ checked }) => sync.set(checked)}
                />
              }
            />
            <ListRow testID="custom" title="Ada" onPress={() => {}}>
              <Text>Ada Lovelace</Text>
            </ListRow>
          </ListGroup>
        </Card>
        <ListGroup>
          <ListRow testID="drop-first" title="First" dragValue="first" onPress={() => count.update((c) => c + 1000)} />
          <ListRow
            testID="drop-second"
            title="Second"
            dropMark={mark()}
            canDrop={() => true}
            onDragOver={(e) => mark.set(e.x < e.width / 3 ? "into" : e.y > e.height / 2 ? "after" : "before")}
            onDragLeave={() => mark.set(undefined)}
            onDrop={() => mark.set(undefined)}
          />
        </ListGroup>
        <Text testID="mark">{"mark " + (mark() ?? "none")}</Text>
        <Button testID="focus-ref" label="Focus ref" onPress={() => refNode()?.focus()} />
        <Text testID="state">{"current " + current() + " count " + count()}</Text>
        <Text>{["done", done(), "sync", sync()].join(" ")}</Text>
        <Text testID="ref-state">
          {`ref ${refNode() ? "set" : "none"} base ${baseEvents()} blocked ${blockedEvents()}`}
        </Text>
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

// List rows under the theme the test names in storage ("apple", else Shell UI).

import { mount, signal, Storage, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, ListRow, Surface } from "xshell-ui";
import apple from "xshell-ui/themes/apple";
import shellUi from "xshell-ui/themes/shellui";

const LONG = "A title long enough that it cannot fit on one line of a phone, so the row has to grow and show all of it";

function Fixture() {
  const ready = signal(false);
  const current = signal("inbox");
  const count = signal(0);
  const dropped = signal("none");
  void Storage.getItem("theme").then((theme) => {
    applyTheme(theme === "apple" ? apple : shellUi);
    ready.set(true);
  });
  return (
    <If when={ready()}>
      <View class="bg-background flex-1 py-2">
        <ListRow
          testID="inbox"
          title="Inbox"
          subtitle="3 unread"
          selected={current() === "inbox"}
          onPress={() => current.set("inbox")}
        />
        <ListRow
          testID="sent"
          title="Sent"
          trailing={<Text>12</Text>}
          selected={current() === "sent"}
          onPress={() => {
            current.set("sent");
            count.update((c) => c + 1);
          }}
        />
        <ListRow testID="disabled" title="Archive" disabled onPress={() => count.update((c) => c + 100)} />
        <ListRow testID="long" title={LONG} />
        <ListRow testID="short" title="Short" />
        <ListRow testID="drag-src" title="Scout" dragValue="scout" onPress={() => count.update((c) => c + 10)} />
        <Surface
          testID="drag-dst"
          layer="content"
          class="p-2"
          canDrop={(v) => v === "scout"}
          onDrop={({ value }) => dropped.set(String(value))}
        >
          <Text>Drop zone</Text>
        </Surface>
        <Text testID="state">{"current " + current() + " count " + count()}</Text>
        <Text testID="drop-state">{"dropped " + dropped()}</Text>
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

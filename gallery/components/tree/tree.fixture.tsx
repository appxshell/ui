import { mount, signal, Text, untracked, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Icon, Tree } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  untracked(() => applyTheme(shellUi));
  const picked = signal("none");
  const opened = signal("none");
  return (
    <View class="bg-background flex-1 gap-3 p-4" style={{ width: 320 }}>
      <Tree
        testID="files"
        accessibilityLabel="Files"
        style={{ height: 240 }}
        items={[
          {
            id: "src",
            label: "src",
            children: [
              { id: "main", label: "main.ts" },
              { id: "lib", label: "lib", children: [{ id: "deep", label: "deep.ts" }] },
            ],
          },
          { id: "readme", label: "README.md" },
        ]}
        defaultExpanded={["src"]}
        leading={(entry) => <Icon name={entry.folder ? "monitor" : "prompt"} />}
        onSelectedChange={(event) => picked.set(event.selected)}
        onAction={(event) => opened.set(event.id)}
      />
      <Tree testID="empty" accessibilityLabel="Nothing" items={[]} emptyText="No files" style={{ height: 60 }} />
      <Text testID="picked">{`picked ${picked()}`}</Text>
      <Text testID="opened">{`opened ${opened()}`}</Text>
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

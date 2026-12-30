import { mount, signal, Text, untracked, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Command, Icon } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  untracked(() => applyTheme(shellUi));
  const last = signal("none");
  const canceled = signal(0);
  return (
    <View class="bg-background flex-1 gap-3 p-4" style={{ width: 420 }}>
      <Command
        testID="palette"
        accessibilityLabel="Commands"
        autoFocus
        items={[
          { id: "new", label: "New file", icon: () => <Icon name="plus" />, shortcut: "mod+n", group: "File" },
          { id: "open", label: "Open file", keywords: ["browse"], group: "File" },
          { id: "dark", label: "Dark theme", checked: true, group: "View" },
          { id: "print", label: "Print", disabled: true, group: "View" },
        ]}
        onSelect={(event) => last.set(event.id)}
        onCancel={() => canceled.set(canceled() + 1)}
      />
      <Text testID="last">{`last ${last()}`}</Text>
      <Text testID="canceled">{`canceled ${canceled()}`}</Text>
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

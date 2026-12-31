import { mount, untracked, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Tree } from "xshell-ui";
import apple from "xshell-ui/themes/apple";

function Fixture() {
  untracked(() => applyTheme(apple));
  return (
    <View class="bg-background flex-1 p-4" style={{ width: 320 }}>
      <Tree
        accessibilityLabel="Files"
        style={{ height: 200 }}
        items={[
          { id: "main", label: "main.ts" },
          { id: "readme", label: "README.md" },
        ]}
        defaultSelected="main"
      />
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

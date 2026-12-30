import { mount, signal, Text, untracked, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Button, Icon, IconButton, Toggle, Toolbar, ToolbarGroup, ToolbarSeparator } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  untracked(() => applyTheme(shellUi));
  const last = signal("none");
  const bold = signal(false);
  return (
    <View class="bg-background flex-1 gap-3 p-4">
      <Button testID="before" label="Before" onPress={() => last.set("before")} />
      <Toolbar testID="bar" accessibilityLabel="Formatting">
        <ToolbarGroup accessibilityLabel="Style">
          <Toggle testID="bold" label="Bold" pressed={bold()} onChange={({ pressed }) => bold.set(pressed)} />
          <IconButton
            testID="search"
            variant="ghost"
            icon={<Icon name="search" />}
            accessibilityLabel="Find"
            onPress={() => last.set("find")}
          />
        </ToolbarGroup>
        <ToolbarSeparator testID="line" />
        <Button testID="save" variant="ghost" label="Save" onPress={() => last.set("save")} />
      </Toolbar>
      <Button testID="after" label="After" onPress={() => last.set("after")} />
      <Toolbar testID="off" accessibilityLabel="Off" disabled>
        <Button testID="off-item" label="Off item" />
      </Toolbar>
      <Toolbar testID="column" accessibilityLabel="Tools" orientation="vertical">
        <Button label="One" />
        <ToolbarSeparator testID="column-line" />
        <Button label="Two" />
      </Toolbar>
      <Text testID="last">{`last ${last()}`}</Text>
      <Text testID="is-bold">{`bold ${bold()}`}</Text>
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

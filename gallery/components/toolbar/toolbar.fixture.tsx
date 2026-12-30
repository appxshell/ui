import { mount, signal, Text, untracked, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  applyTheme,
  Button,
  Icon,
  IconButton,
  Popover,
  Toggle,
  ToggleGroup,
  Toolbar,
  ToolbarGroup,
  ToolbarSeparator,
} from "xshell-ui";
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
            icon={<Icon name="search" />}
            accessibilityLabel="Find"
            onPress={() => last.set("find")}
          />
        </ToolbarGroup>
        <ToolbarSeparator testID="line" />
        <Button testID="save" label="Save" onPress={() => last.set("save")} />
      </Toolbar>
      <Button testID="after" label="After" onPress={() => last.set("after")} />
      <Toolbar testID="off" accessibilityLabel="Off" disabled>
        <Button testID="off-item" label="Off item" />
      </Toolbar>
      <Toolbar testID="column" accessibilityLabel="Tools" orientation="vertical">
        <Button label="One" />
        <ToolbarSeparator testID="column-line" />
        <Button label="Two" />
        <ToggleGroup
          testID="group"
          accessibilityLabel="Marks"
          value={["a"]}
          items={[
            { value: "a", label: "A" },
            { value: "b", label: "B" },
          ]}
        />
        <Popover defaultOpen trigger={<Button testID="more" label="More" />}>
          <Button testID="inside" label="Inside" />
        </Popover>
      </Toolbar>
      <Text testID="last">{`last ${last()}`}</Text>
      <Text testID="is-bold">{`bold ${bold()}`}</Text>
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

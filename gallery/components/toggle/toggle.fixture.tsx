import { mount, signal, Storage, Text, View, type ViewRef } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Button, SegmentedControl, Toggle, ToggleGroup } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  const ready = signal(false);
  const pressed = signal(false);
  const marks = signal<readonly string[]>(["bold"]);
  const refNode = signal<ViewRef | null>(null);
  const baseEvents = signal(0);
  const blockedEvents = signal(0);
  void Storage.getItem("theme").then(() => {
    applyTheme(shellUi);
    ready.set(true);
  });
  return (
    <If when={ready()}>
      <View class="bg-background flex-1 items-start gap-3 p-4">
        <Toggle
          testID="main"
          label="Pin"
          pressed={pressed()}
          onChange={({ pressed: v }) => pressed.set(v)}
          ref={refNode}
          onPressDown={() => baseEvents.update((n) => n + 1)}
        />
        <Toggle testID="bare" variant="ghost" label="Wrap" pressed={pressed()} />
        <Toggle testID="disabled" label="Locked" disabled onPressDown={() => blockedEvents.update((n) => n + 1)} />
        <Button testID="focus-ref" label="Focus ref" onPress={() => refNode()?.focus()} />
        <ToggleGroup
          testID="marks"
          multiple
          value={marks()}
          onChange={({ value }) => marks.set(value)}
          items={[
            { value: "bold", label: "Bold" },
            { value: "italic", label: "Italic" },
          ]}
        />
        <SegmentedControl
          testID="views"
          items={[
            { value: "a", label: "A" },
            { value: "b", label: "B" },
          ]}
          value="a"
        />
        <Text testID="state">{pressed() ? "pressed yes" : "pressed no"}</Text>
        <Text testID="ref-state">
          {`ref ${refNode() ? "set" : "none"} base ${baseEvents()} blocked ${blockedEvents()}`}
        </Text>
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

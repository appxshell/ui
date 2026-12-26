import { mount, signal, Text, untracked, View, type ViewRef } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Button, Link } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  untracked(() => applyTheme(shellUi));
  const clicks = signal(0);
  const refNode = signal<ViewRef | null>(null);
  const opened = signal(0);
  const blocked = signal(0);
  const copied = signal(false);
  return (
    <View class="bg-background flex-1 gap-3 p-4">
      <Link
        testID="main"
        label="Open documentation"
        href="https://example.com"
        openWith="app"
        onOpen={() => opened.update((n) => n + 1)}
        onPress={() => clicks.set(clicks() + 1)}
        external
        ref={refNode}
      />
      <Link testID="muted" label="Privacy policy" variant="muted" />
      <Link testID="disabled" label="Unavailable" disabled />
      <Link
        testID="disabled-base"
        label="Disabled base"
        href="https://example.com"
        openWith="app"
        onOpen={() => blocked.update((n) => n + 1)}
        disabled
      />
      <Link
        testID="copy"
        label="Copy link"
        icon={copied() ? <Text>done</Text> : <Text>copy</Text>}
        onPress={() => copied.set(true)}
      />
      <Button testID="focus-ref" label="Focus ref" onPress={() => refNode()?.focus()} />
      <Text testID="count">{`clicks ${clicks()}`}</Text>
      <Text testID="ref-state">{`ref ${refNode() ? "set" : "none"} opened ${opened()} blocked ${blocked()}`}</Text>
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

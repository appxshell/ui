import { mount, Text, untracked, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Avatar, AvatarGroup, Icon } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  untracked(() => applyTheme(shellUi));
  const people = ["Ada Lovelace", "Lin Chen", "Omar Haddad", "Mia Berg", "Kofi Mensah"].map((name) => ({ name }));
  return (
    <View class="bg-background flex-1 gap-3 p-4">
      <Avatar testID="one" name="Ada Lovelace" />
      <Avatar testID="failed" name="Lin Chen" src="data:image/png;base64,AAAA" />
      <Avatar testID="team" name="Design team" fallback={<Icon name="monitor" />} size={48} />
      <View class="flex-row items-center gap-3">
        <Avatar testID="quiet" name="Mia Berg" accessibilityLabel="" />
        <Text>Mia Berg</Text>
      </View>
      <AvatarGroup testID="group" class="self-start" accessibilityLabel="Members" people={people} />
      <AvatarGroup testID="part" accessibilityLabel="Viewers" people={people.slice(0, 2)} limit={2} total={40} />
      <AvatarGroup testID="all" accessibilityLabel="Owners" people={people.slice(0, 2)} />
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

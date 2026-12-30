import { mount, signal, Text, untracked, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Carousel } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  untracked(() => applyTheme(shellUi));
  const index = signal(0);
  const photos = ["Front", "Side", "Back"];
  return (
    <View class="bg-background flex-1 gap-3 p-4" style={{ width: 320 }}>
      <Carousel
        testID="photos"
        accessibilityLabel="Photos"
        items={photos}
        itemLabel={(photo) => photo}
        renderItem={(photo) => (
          <View class="bg-muted items-center justify-center" style={{ height: 120 }}>
            <Text>{photo}</Text>
          </View>
        )}
        index={index()}
        onChange={(event) => index.set(event.index)}
      />
      <Carousel
        testID="loop"
        accessibilityLabel="Tips"
        items={photos}
        itemLabel={(tip) => tip}
        renderItem={(tip) => <Text>{`Tip ${tip}`}</Text>}
        loop
      />
      <Carousel
        testID="single"
        accessibilityLabel="One photo"
        items={["Only"]}
        itemLabel={(photo) => photo}
        renderItem={(photo) => <Text>{photo}</Text>}
      />
      <Text testID="index">{`index ${index()}`}</Text>
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

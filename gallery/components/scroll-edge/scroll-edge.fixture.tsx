// A scroll view with controls at both edges, and one whose content fits.

import { mount, Scroll, signal, Storage, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyPreferences, Button, createScrollEdges, ScrollEdge, Text } from "xshell-ui";

function Fixture() {
  void Promise.all([Storage.getItem("theme"), Storage.getItem("contrast")]).then(([theme, contrast]) =>
    applyPreferences({ theme: theme ?? "shellui", contrast: contrast === "high" ? "high" : "normal" }),
  );
  const edges = createScrollEdges();
  const presses = signal(0);
  return (
    <View class="bg-background relative h-60">
      <Scroll testID="scroll" class="flex-1" ref={edges.ref} onScroll={edges.onScroll}>
        <View class="h-160 pt-20">
          <Button testID="under" label={"Under " + String(presses())} onPress={() => presses.set(presses() + 1)} />
        </View>
      </Scroll>
      <ScrollEdge testID="top" scroll={edges} class="absolute inset-x-0 top-0 h-12">
        <Text>Title</Text>
      </ScrollEdge>
      <ScrollEdge testID="bottom" scroll={edges} edge="bottom" class="absolute inset-x-0 bottom-0 h-40" />
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

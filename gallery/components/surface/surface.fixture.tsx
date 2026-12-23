// Surfaces across layers, nesting and contrast under the theme in storage.

import { mount, signal, Storage, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, ProgressiveBlur, Surface } from "xshell-ui";
import apple from "xshell-ui/themes/apple";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  const ready = signal(false);
  void Promise.all([Storage.getItem("theme"), Storage.getItem("contrastHigh")]).then(([name, high]) => {
    applyTheme(name === "apple" ? apple : shellUi, { contrastHigh: high === "true" });
    ready.set(true);
  });
  return (
    <If when={ready()}>
      <Surface testID="base" layer="base" class="p-(--space-container)">
        <View class="gap-3">
          <Surface testID="content" layer="content" class="p-(--space-container)">
            <Text>Content card</Text>
          </Surface>
          <Surface testID="inset" variant="inset" class="p-(--space-control-x)">
            <Text>Inset well</Text>
          </Surface>
          <Surface testID="chrome" layer="chrome" class="p-(--space-control-x)">
            <Surface testID="nested" layer="float" class="p-(--space-control-x)">
              <Text>Nested surface</Text>
            </Surface>
          </Surface>
          <Surface testID="modal" layer="modal" class="p-(--space-container)" material={false}>
            <Text>Modal panel</Text>
          </Surface>
          <Surface testID="modal-flat" layer="modal" class="p-(--space-container)" material={false} elevation={false}>
            <Text>Flat modal panel</Text>
          </Surface>
          <Surface testID="float" layer="float" class="p-(--space-control-x)">
            <Text>Float panel</Text>
          </Surface>
          <Surface
            testID="acrylic-css"
            layer="float"
            material={{ kind: "acrylic", backend: "css", intensity: "thin" }}
            class="p-(--space-control-x)"
          >
            <Text>Acrylic CSS</Text>
          </Surface>
          <Surface
            testID="smoked-solid"
            layer="float"
            material={{ kind: "smoked", backend: "solid" }}
            class="p-(--space-control-x)"
          >
            <Text>Smoked Solid</Text>
          </Surface>
          <Surface
            testID="optics-custom"
            layer="float"
            material={{ kind: "glass-clear", backend: "shader", blur: 2, refract: 10 }}
            class="p-(--space-control-x)"
          >
            <Text>Custom Lens</Text>
          </Surface>
          <ProgressiveBlur testID="progressive-blur" edge="bottom" radius={20} class="p-(--space-control-x)">
            <Text>Progressive edge</Text>
          </ProgressiveBlur>
        </View>
      </Surface>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

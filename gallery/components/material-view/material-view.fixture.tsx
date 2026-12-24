// The internal MaterialView on each backend, nested and under high contrast. One of the files the gate lets import core.

import { type JSX, mount, signal, Storage, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, type MaterialProp } from "xshell-ui";
import apple from "xshell-ui/themes/apple";
import shellUi from "xshell-ui/themes/shellui";

import { MaterialView, resolveSurface } from "../../../components/core";

function Sample(props: { testID: string; material: MaterialProp; children: JSX.Element }) {
  return (
    <MaterialView
      testID={props.testID}
      resolve={(context) =>
        resolveSurface({
          layer: "float",
          material: props.material,
          nested: context.nested,
          allowShader: context.allowShader,
        })
      }
      look={(translucent) => (translucent ? "relative overflow-hidden p-2" : "bg-layer-float-bg p-2")}
    >
      {props.children}
    </MaterialView>
  );
}

function Fixture() {
  const ready = signal(false);
  void Promise.all([Storage.getItem("theme"), Storage.getItem("contrastHigh")]).then(([name, high]) => {
    applyTheme(name === "apple" ? apple : shellUi, { contrastHigh: high === "true" });
    ready.set(true);
  });
  return (
    <If when={ready()}>
      <View testID="base" class="bg-layer-base-bg flex-1 gap-3 p-(--space-container)">
        <Sample testID="native" material={{ kind: "acrylic", backend: "native" }}>
          <Text>Native</Text>
          <Sample testID="nested" material="glass">
            <Text>Nested</Text>
          </Sample>
        </Sample>
        <Sample testID="css" material={{ kind: "acrylic", backend: "css", intensity: "thin" }}>
          <Text>CSS</Text>
        </Sample>
        <Sample testID="shader" material={{ kind: "glass-clear", backend: "shader", blur: 2, refract: 10 }}>
          <Text>Shader</Text>
        </Sample>
        <Sample testID="solid" material={{ kind: "smoked", backend: "solid" }}>
          <Text>Solid</Text>
        </Sample>
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

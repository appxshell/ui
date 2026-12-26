// The internal MaterialView on each backend, nested and under high contrast. One of the files the gate lets import core.

import { type JSX, mount, signal, Storage, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyPreferences, Button, type MaterialProp, type PreferencesPatch, windowProps } from "xshell-ui";

import { MaterialView, resolveProgressiveBlur, resolveSurface } from "../../../components/core";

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
  void Storage.getItem("preferences").then((saved) => {
    applyPreferences(JSON.parse(saved ?? "{}") as PreferencesPatch);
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
          <Button testID="nested-button" material="glass" label="Nested button" />
        </Sample>
        <Sample testID="native-fill" material={{ kind: "mica", backend: "native" }}>
          <Text>Native fill</Text>
        </Sample>
        <Sample testID="css" material={{ kind: "acrylic", backend: "css" }}>
          <Text>CSS</Text>
        </Sample>
        <Sample testID="css-glass" material={{ kind: "glass", backend: "css" }}>
          <Text>CSS glass</Text>
        </Sample>
        <Sample testID="css-frosted" material={{ kind: "frosted", backend: "css" }}>
          <Text>CSS frosted</Text>
        </Sample>
        <Button testID="button" material={{ kind: "glass", backend: "css" }} label="Glass button" />
        <Button testID="theme-button" material label="Theme button" />
        <Button testID="plain-button" label="Plain button" />
        <Text>{`Windows ${windowProps("mica").backdrop} ${windowProps("acrylic").backdrop}`}</Text>
        <Text>{`Edge bands ${resolveProgressiveBlur({}).layers.length}`}</Text>
        <Sample testID="shader" material={{ kind: "glass-clear", backend: "shader", blur: 2, refract: 10 }}>
          <Text>Shader</Text>
        </Sample>
        <Sample testID="solid" material={{ kind: "mist", backend: "solid" }}>
          <Text>Solid</Text>
        </Sample>
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

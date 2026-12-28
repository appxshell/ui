// The internal MaterialView on each backend, nested and under high contrast. One of the files the gate lets import core.

import { type JSX, mount, signal, Storage, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  applyPreferences,
  Button,
  type Material,
  type MaterialBackend,
  MaterialScope,
  type PreferencesPatch,
  windowProps,
} from "xshell-ui";

import { MaterialView, resolveProgressiveBlur, resolveSurface } from "../../../components/core";

function Sample(props: {
  testID: string;
  material?: Material;
  backend?: MaterialBackend;
  blur?: number;
  children: JSX.Element;
}) {
  return (
    <MaterialView
      testID={props.testID}
      resolve={(context) =>
        resolveSurface({
          layer: "float",
          material: props.material,
          scope: { ...context.scope, ...(props.backend ? { backend: props.backend } : {}) },
          blur: props.blur,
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
        <Sample testID="native" material="acrylic" backend="native">
          <Text>Native</Text>
          <Sample testID="nested" material="glass">
            <Text>Nested</Text>
          </Sample>
          <Button testID="nested-button" label="Nested button" />
        </Sample>
        <Sample testID="native-fill" material="mica" backend="native">
          <Text>Native fill</Text>
        </Sample>
        <Sample testID="css" material="acrylic" backend="css">
          <Text>CSS</Text>
        </Sample>
        <Sample testID="css-glass" material="glass" backend="css">
          <Text>CSS glass</Text>
        </Sample>
        <Sample testID="css-frost" material="frost" backend="css">
          <Text>CSS frost</Text>
        </Sample>
        <Sample testID="css-pearl" material="pearl" backend="css">
          <Text>CSS pearl</Text>
        </Sample>
        <Sample testID="theme-layer">
          <Text>Theme layer</Text>
        </Sample>
        <MaterialScope backend="css">
          <Button testID="button" label="Glass button" />
        </MaterialScope>
        <Button testID="theme-button" label="Theme button" />
        <Text>{`Windows ${windowProps("mica").backdrop} ${windowProps("acrylic").backdrop}`}</Text>
        <Text testID="paths">
          {[undefined, 12].map((blur) => resolveSurface({ layer: "float", material: "linen", blur }).path).join(" ")}
        </Text>
        <Text>{`Edge bands ${resolveProgressiveBlur({}).layers.length}`}</Text>
        <Sample testID="shader" material="glass-clear" backend="shader" blur={2}>
          <Text>Shader</Text>
        </Sample>
        <Sample testID="solid" material="none">
          <Text>Solid</Text>
        </Sample>
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

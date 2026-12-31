// Sliders under the theme ("material", else Shell UI) in storage.

import { mount, signal, Storage, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Button, Field, FieldLabel, Slider } from "xshell-ui";
import material from "xshell-ui/themes/material";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  const ready = signal(false);
  void Storage.getItem("theme").then((theme) => {
    applyTheme(theme === "material" ? material : shellUi);
    ready.set(true);
  });
  const volume = signal(64);
  const price = signal<[number, number]>([20, 80]);
  const time = signal(1_700_000_000.25);
  const refNode = signal<{ focus: () => void } | null>(null);
  const timeRef = signal<{ focus: () => void } | null>(null);
  return (
    <If when={ready()}>
      <View class="bg-background flex-1 gap-4 p-4">
        <Slider
          testID="main"
          accessibilityLabel="Output gain"
          value={volume()}
          onChange={({ value: v }) => volume.set(v)}
          valueVisible
          formatValue={(v) => `${Math.round(v)}%`}
          ref={(el) => refNode.set(el)}
        />
        <Slider testID="disabled" accessibilityLabel="Locked gain" value={40} disabled />
        <Slider
          testID="range"
          accessibilityLabel="Maximum price"
          startAccessibilityLabel="Minimum price"
          value={price()}
          onChange={({ value: v }) => price.set(v)}
        />
        <Field testID="field">
          <FieldLabel testID="field-label">Field output gain</FieldLabel>
          <Slider testID="field-named" value={volume()} onChange={({ value: v }) => volume.set(v)} />
        </Field>
        <Field testID="disabled-field" disabled>
          <FieldLabel testID="disabled-field-label">Disabled gain field</FieldLabel>
          <Slider testID="field-disabled" value={40} />
        </Field>
        <Slider
          testID="time"
          accessibilityLabel="Playback time"
          min={1_700_000_000.25}
          max={1_700_000_005.25}
          value={time()}
          onChange={({ value: v }) => time.set(v)}
          ref={(el) => timeRef.set(el)}
        />
        <Button testID="focus-time" label="Focus time" onPress={() => timeRef()?.focus()} />
        <Text>{`time ${time()}`}</Text>
        <Button testID="focus-ref" label="Focus ref" onPress={() => refNode()?.focus()} />
        <Text testID="value">{`gain ${Math.round(volume())}`}</Text>
        <Text testID="ref-state">{refNode() ? "ref set" : "ref none"}</Text>
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

import { mount, signal, Text, untracked, View, type ViewRef } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Button, Field, FieldLabel, Radio, RadioGroup } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  untracked(() => applyTheme(shellUi));
  const mode = signal<"direct" | "relay" | "tor">("direct");
  const standalone = signal(false);
  const groupMode = signal("free");
  const refNode = signal<ViewRef | null>(null);
  return (
    <View class="bg-background flex-1 gap-4 p-4">
      <RadioGroup
        testID="modes"
        accessibilityLabel="Transport mode"
        value={mode()}
        onChange={({ value: v }) => mode.set(v)}
        items={[
          { value: "direct", label: "Direct peer" },
          { value: "relay", label: "Encrypted relay" },
          { value: "tor", label: "Onion route", disabled: true },
        ]}
      />
      <RadioGroup
        testID="tiles"
        variant="card"
        value={mode()}
        onChange={({ value: v }) => mode.set(v)}
        items={[
          { value: "direct", label: "Direct", description: "Lowest latency" },
          { value: "relay", label: "Relay", description: "Traverses strict NAT" },
        ]}
      />
      <RadioGroup
        testID="invalid-group"
        accessibilityLabel="Required plan"
        orientation="horizontal"
        invalid
        items={[
          { value: "free", label: "Free" },
          { value: "pro", label: "Pro" },
        ]}
      />
      <Field testID="field-field">
        <FieldLabel testID="field-field-label">Field transport mode</FieldLabel>
        <RadioGroup
          testID="field-group"
          value={groupMode()}
          onChange={({ value: v }) => groupMode.set(v)}
          items={[
            { value: "free", label: "Free field" },
            { value: "pro", label: "Pro field" },
          ]}
        />
      </Field>
      <Field testID="standalone-field">
        <FieldLabel testID="standalone-field-label">Standalone choice</FieldLabel>
        <Radio
          testID="standalone"
          value="only"
          label="Standalone option"
          checked={standalone()}
          onChange={({ checked: v }) => standalone.set(v)}
          ref={refNode}
        />
      </Field>
      <Button testID="focus-ref" label="Focus ref" onPress={() => refNode()?.focus()} />
      <Text testID="value">{`mode ${mode()}`}</Text>
      <Text testID="extra">{`group ${groupMode()} standalone ${standalone() ? "yes" : "no"}`}</Text>
      <Text testID="ref-state">{refNode() ? "ref set" : "ref none"}</Text>
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

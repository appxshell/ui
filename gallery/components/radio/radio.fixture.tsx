import { mount, signal, Text, untracked, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, RadioGroup } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  untracked(() => applyTheme(shellUi));
  const mode = signal<"direct" | "relay" | "tor">("direct");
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
      <Text testID="value">{`mode ${mode()}`}</Text>
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

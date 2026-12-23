import { mount, signal, Text, untracked, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Select } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

const REGIONS = [
  { value: "tokyo", label: "Tokyo · ap-northeast-1" },
  { value: "singapore", label: "Singapore · ap-southeast-1" },
  { value: "frankfurt", label: "Frankfurt · eu-central-1" },
];

function Fixture() {
  untracked(() => applyTheme(shellUi));
  const region = signal<string | null>("tokyo");
  return (
    <View class="bg-background flex-1 gap-3 p-4">
      <Select
        testID="main"
        accessibilityLabel="Relay region"
        items={REGIONS}
        value={region()}
        onChange={({ value: v }) => region.set(v)}
      />
      <Select testID="soft" variant="soft" items={REGIONS} placeholder="Pick fallback" />
      <Select testID="uncontrolled" items={REGIONS} defaultValue="singapore" />
      <Select testID="disabled" items={REGIONS} value="frankfurt" disabled />
      <Text testID="value">{`selected ${region() ?? "none"}`}</Text>
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

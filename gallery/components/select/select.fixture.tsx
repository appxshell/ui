import { mount, signal, Text, untracked, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyPreferences, applyTheme, Button, Select } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

const REGIONS = [
  { value: "tokyo", label: "Tokyo · ap-northeast-1", keywords: ["japan", "jp", "东亚"] },
  { value: "singapore", label: "Singapore · ap-southeast-1", keywords: ["sg", "sea"] },
  { value: "frankfurt", label: "Frankfurt · eu-central-1", keywords: ["germany", "de", "europe"] },
];

function Fixture() {
  untracked(() => applyTheme(shellUi));
  const region = signal<string | null>("tokyo");
  const placed = signal("none");
  return (
    <View class="bg-background flex-1 gap-3 p-4">
      <Select
        testID="main"
        accessibilityLabel="Relay region"
        searchable
        items={REGIONS}
        value={region()}
        onChange={({ value: v }) => region.set(v)}
        onPosition={(e) => placed.set(e.placement)}
      />
      <Select testID="soft" variant="soft" items={REGIONS} placeholder="Pick fallback" />
      <Select testID="unset" items={REGIONS} accessibilityLabel="Unset region" />
      <Button testID="locale-zh" label="中文" onPress={() => applyPreferences({ locale: "zh-CN" })} />
      <Select testID="uncontrolled" items={REGIONS} defaultValue="singapore" />
      <Select testID="disabled" items={REGIONS} value="frankfurt" disabled />
      <Text testID="value">{`selected ${region() ?? "none"}`}</Text>
      <Text testID="placed">{`placed ${placed()}`}</Text>
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

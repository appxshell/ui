import { mount, signal, Text, untracked, View, type ViewRef } from "nsh";
import { Window } from "nsh/desktop";
import { applyPreferences, applyTheme, Button, Field, FieldLabel, Select } from "xshell-ui";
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
  const refNode = signal<ViewRef | null>(null);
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
        ref={refNode}
      />
      <Select testID="placeholder" items={REGIONS} placeholder="Pick fallback" />
      <Select testID="unset" items={REGIONS} accessibilityLabel="Unset region" />
      <Button testID="locale-zh" label="中文" onPress={() => applyPreferences({ locale: "zh-CN" })} />
      <Select testID="uncontrolled" items={REGIONS} defaultValue="singapore" />
      <Select testID="disabled" items={REGIONS} value="frankfurt" disabled />
      <Field testID="field">
        <FieldLabel testID="field-label">Field relay region</FieldLabel>
        <Select testID="field-named" items={REGIONS} value="tokyo" />
      </Field>
      <Field testID="disabled-field" disabled>
        <FieldLabel testID="disabled-field-label">Field disabled select</FieldLabel>
        <Select testID="field-disabled" items={REGIONS} value="tokyo" />
      </Field>
      <Button testID="focus-ref" label="Focus ref" onPress={() => refNode()?.focus()} />
      <Text testID="value">{`selected ${region() ?? "none"}`}</Text>
      <Text testID="placed">{`placed ${placed()}`}</Text>
      <Text testID="ref-state">{refNode() ? "ref set" : "ref none"}</Text>
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

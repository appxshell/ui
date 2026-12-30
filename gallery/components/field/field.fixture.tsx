import { mount, signal, Storage, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  applyTheme,
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
  Input,
  SegmentedControl,
  Switch,
  ToggleGroup,
} from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  const ready = signal(false);
  const name = signal("");
  const relay = signal(false);
  void Storage.getItem("theme").then(() => {
    applyTheme(shellUi);
    ready.set(true);
  });
  return (
    <If when={ready()}>
      <View class="bg-background flex-1 gap-3 p-4">
        <Field testID="help">
          <FieldLabel>Relay host</FieldLabel>
          <Input testID="help-input" placeholder="relay.xshell.app" />
          <FieldDescription>Optional self-hosted iroh relay</FieldDescription>
        </Field>
        <Field testID="err">
          <FieldLabel>Node key</FieldLabel>
          <Input accessibilityLabel="Node key" invalid defaultValue="" />
          <FieldDescription>Hidden when invalid</FieldDescription>
          <FieldError>Key is required</FieldError>
        </Field>
        <Field testID="req" required>
          <FieldLabel>Endpoint</FieldLabel>
          <Input accessibilityLabel="Endpoint" />
        </Field>
        <Field testID="multi">
          <FieldLabel>Pair</FieldLabel>
          <Input accessibilityLabel="First" />
          <Input accessibilityLabel="Second" />
        </Field>
        <Field testID="live">
          <FieldLabel testID="live-label">Name</FieldLabel>
          <Input testID="live-input" value={name()} onChange={({ value }) => name.set(value)} />
          <FieldDescription testID="live-description">Shown to others</FieldDescription>
          <FieldError testID="live-error">{name().trim() === "" ? "Enter a name" : undefined}</FieldError>
        </Field>
        <Field testID="setting" orientation="horizontal">
          <FieldContent>
            <FieldLabel testID="setting-label">Relay</FieldLabel>
            <FieldDescription>Reach peers behind a firewall</FieldDescription>
          </FieldContent>
          <Switch testID="setting-switch" checked={relay()} onChange={({ checked }) => relay.set(checked)} />
        </Field>
        <Field disabled>
          <FieldLabel>Mode</FieldLabel>
          <SegmentedControl
            testID="mode"
            native={false}
            items={[
              { value: "day", label: "Day" },
              { value: "week", label: "Week" },
            ]}
            value="day"
          />
        </Field>
        <Field disabled>
          <FieldLabel>Panels</FieldLabel>
          <ToggleGroup testID="panels" items={[{ value: "log", label: "Log" }]} value={["log"]} />
        </Field>
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

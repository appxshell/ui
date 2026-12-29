// Inputs: TextField, Field, FieldSet, Select, DateTimeField and ShortcutInput.

import { signal, View } from "nsh";
import { Button, DateTimeField, Field, FieldSet, Icon, Select, ShortcutInput, TextField } from "xshell-ui";

import { COLUMN, Columns, Part, Section } from "./Section";

const REGIONS = [
  { value: "tokyo", label: "Tokyo · ap-northeast-1", group: "Asia-Pacific" },
  { value: "singapore", label: "Singapore · ap-southeast-1", group: "Asia-Pacific" },
  { value: "frankfurt", label: "Frankfurt · eu-central-1", group: "Europe & US" },
  { value: "virginia", label: "Virginia · us-east-1", group: "Europe & US" },
] as const;

function TextFields() {
  const host = signal("relay.xshell.app");
  const rejections = signal(0);
  return (
    <>
      <Field label="Relay endpoint" description="Clearable. It shakes when the app rejects what was typed.">
        <View class="flex-row items-center gap-2">
          <TextField
            testID="demo-host"
            class="min-w-0 flex-1"
            accessibilityLabel="Relay endpoint"
            placeholder="relay.xshell.app"
            leading={<Icon name="search" size={14} tone="muted" />}
            clearable
            reject={rejections()}
            value={host()}
            onChange={({ value }) => host.set(value)}
          />
          <Button label="Reject" onPress={() => rejections.set(rejections() + 1)} />
        </View>
      </Field>
      <FieldSet legend="Peer" description="A control takes the error and the disabled state of its Field.">
        <Field label="Token" required error="Check the public key of the peer">
          <TextField testID="demo-field-ctx-token" defaultValue="invalid-key" />
        </Field>
        <Field label="Fingerprint, read-only">
          <TextField readOnly defaultValue="ed25519:7f3a…9c10" />
        </Field>
        <Field label="Alias, disabled" disabled>
          <TextField placeholder="tokyo-01" />
        </Field>
      </FieldSet>
    </>
  );
}

function Selects() {
  const region = signal<string | null>("tokyo");
  return (
    <>
      <Field label="Searchable, in groups">
        <Select
          testID="demo-select"
          items={REGIONS}
          value={region()}
          onChange={({ value }) => region.set(value)}
          leading={<Icon name="shield" size={14} tone="muted" />}
          searchable
          cleanable
        />
      </Field>
      <Field label="Nothing chosen">
        <Select items={REGIONS} placeholder="Choose a region…" />
      </Field>
    </>
  );
}

function DateTimes() {
  const time = signal("09:30");
  const date = signal("2026-12-24");
  const startsAt = signal("2026-12-24T14:30");
  return (
    <>
      <Field label="Time">
        <DateTimeField testID="demo-time" value={time()} onChange={({ value }) => time.set(value)} />
      </Field>
      <Field label="Date">
        <DateTimeField testID="demo-date" mode="date" value={date()} onChange={({ value }) => date.set(value)} />
      </Field>
      <Field label="Date and time">
        <DateTimeField
          testID="demo-datetime"
          mode="dateTime"
          value={startsAt()}
          onChange={({ value }) => startsAt.set(value)}
        />
      </Field>
    </>
  );
}

export function InputsSection() {
  const shortcut = signal("ctrl+shift+k");
  return (
    <Section title="Inputs: TextField · Select · DateTimeField · ShortcutInput · Field">
      <Columns>
        <Part class={COLUMN} title="TextField and Field">
          <TextFields />
        </Part>
        <View class={[COLUMN, "gap-6"].join(" ")}>
          <Part title="Select">
            <Selects />
          </Part>
          <Part title="ShortcutInput">
            <ShortcutInput
              testID="demo-shortcut"
              accessibilityLabel="Quick connect"
              value={shortcut()}
              onChange={({ value }) => shortcut.set(value)}
            />
          </Part>
        </View>
        <Part class={COLUMN} title="DateTimeField">
          <DateTimes />
        </Part>
      </Columns>
    </Section>
  );
}

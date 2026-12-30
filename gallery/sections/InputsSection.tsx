// Inputs: Input, PasswordInput, Textarea, Field, FieldSet, Select, Combobox, DateTimeInput, ShortcutInput, Kbd and ColorPicker.

import { signal, View } from "nsh";
import {
  Button,
  ColorPicker,
  Combobox,
  DateTimeInput,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldSet,
  Icon,
  Input,
  Kbd,
  PasswordInput,
  Select,
  ShortcutInput,
  Textarea,
} from "xshell-ui";

import { COLUMN, Columns, Part, Section } from "./Section";

const REGIONS = [
  { value: "tokyo", label: "Tokyo · ap-northeast-1", group: "Asia-Pacific" },
  { value: "singapore", label: "Singapore · ap-southeast-1", group: "Asia-Pacific" },
  { value: "frankfurt", label: "Frankfurt · eu-central-1", group: "Europe & US" },
  { value: "virginia", label: "Virginia · us-east-1", group: "Europe & US" },
] as const;

function Inputs() {
  const host = signal("relay.xshell.app");
  const rejections = signal(0);
  return (
    <>
      <Field>
        <FieldLabel>Relay endpoint</FieldLabel>
        <View class="flex-row items-center gap-2">
          <Input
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
        <FieldDescription>Clearable. It shakes when the app rejects what was typed.</FieldDescription>
      </Field>
      <Field>
        <FieldLabel>Passphrase</FieldLabel>
        <PasswordInput testID="demo-password" defaultValue="correct horse" />
      </Field>
      <Field>
        <FieldLabel>Notes</FieldLabel>
        <Textarea testID="demo-notes" minRows={2} placeholder="What this host is for" />
      </Field>
      <FieldSet legend="Peer" description="A control takes the error and the disabled state of its Field.">
        <Field required>
          <FieldLabel>Token</FieldLabel>
          <Input testID="demo-field-ctx-token" defaultValue="invalid-key" />
          <FieldError>Check the public key of the peer</FieldError>
        </Field>
        <Field>
          <FieldLabel>Fingerprint, read-only</FieldLabel>
          <Input readOnly defaultValue="ed25519:7f3a…9c10" />
        </Field>
        <Field disabled>
          <FieldLabel>Alias, disabled</FieldLabel>
          <Input placeholder="tokyo-01" />
        </Field>
      </FieldSet>
    </>
  );
}

function Selects() {
  const region = signal<string | null>("tokyo");
  return (
    <>
      <Field>
        <FieldLabel>Searchable, in groups</FieldLabel>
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
      <Field>
        <FieldLabel>Nothing chosen</FieldLabel>
        <Select items={REGIONS} placeholder="Choose a region…" />
      </Field>
    </>
  );
}

const SWATCHES = [
  { color: "#ef4444", name: "Red" },
  { color: "#f59e0b", name: "Amber" },
  { color: "#22c55e", name: "Green" },
  { color: "#3b82f6", name: "Blue" },
  { color: "#8b5cf6", name: "Violet" },
];

function Comboboxes() {
  const region = signal<string | null>("tokyo");
  const mirrors = signal<readonly string[]>(["singapore", "frankfurt"]);
  return (
    <>
      <Field>
        <FieldLabel>Type to find one</FieldLabel>
        <Combobox
          testID="demo-combobox"
          items={REGIONS}
          value={region()}
          onChange={({ value }) => region.set(value)}
          cleanable
        />
      </Field>
      <Field>
        <FieldLabel>Several</FieldLabel>
        <Combobox
          testID="demo-combobox-several"
          multiple
          items={REGIONS}
          value={mirrors()}
          onChange={({ value }) => mirrors.set(value)}
        />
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
      <Field>
        <FieldLabel>Time</FieldLabel>
        <DateTimeInput testID="demo-time" value={time()} onChange={({ value }) => time.set(value)} />
      </Field>
      <Field>
        <FieldLabel>Date</FieldLabel>
        <DateTimeInput testID="demo-date" mode="date" value={date()} onChange={({ value }) => date.set(value)} />
      </Field>
      <Field>
        <FieldLabel>Date and time</FieldLabel>
        <DateTimeInput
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
    <Section title="Inputs: Input · PasswordInput · Textarea · Select · Combobox · DateTimeInput · ShortcutInput · Kbd · ColorPicker · Field">
      <Columns>
        <Part class={COLUMN} title="Input and Field">
          <Inputs />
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
          <Part title="Kbd">
            <View class="flex-row items-center gap-3">
              <Kbd keys="mod+k" />
              <Kbd keys="alt+shift+space" />
              <Kbd keys="escape" />
            </View>
          </Part>
        </View>
        <Part class={COLUMN} title="DateTimeInput">
          <DateTimes />
        </Part>
      </Columns>
      <Columns>
        <Part class={COLUMN} title="Combobox">
          <Comboboxes />
        </Part>
        <Part class={COLUMN} title="ColorPicker" detail="Put it in a Popover to open it from a button.">
          <ColorPicker
            testID="demo-color"
            accessibilityLabel="Accent"
            defaultValue="#3b82f6cc"
            format="hsl"
            alpha
            swatches={SWATCHES}
            class="max-w-80"
          />
        </Part>
      </Columns>
    </Section>
  );
}

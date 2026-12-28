// Gallery Sections 04 & 05: Choices & Range (Switch, Checkbox, Radio, Slider)
// and Inputs & Pickers (TextField, Select, DateTimeField, Field, FieldSet).

import { locale, signal, View } from "nsh";
import {
  Badge,
  Bar,
  Button,
  Card,
  Checkbox,
  CheckboxGroup,
  DateTimeField,
  Field,
  FieldSet,
  Icon,
  RadioGroup,
  Select,
  Separator,
  ShortcutInput,
  Slider,
  Switch,
  Text,
  TextField,
} from "xshell-ui";

import { Scene } from "./Scene";

const REGIONS = [
  { value: "tokyo", label: "Tokyo · ap-northeast-1", group: "Asia-Pacific" },
  { value: "singapore", label: "Singapore · ap-southeast-1", group: "Asia-Pacific" },
  { value: "frankfurt", label: "Frankfurt · eu-central-1", group: "Europe & US" },
  { value: "virginia", label: "Virginia · us-east-1", group: "Europe & US" },
] as const;

export function ChoicesSection(props: {
  narrow: boolean;
  transport: "direct" | "relay" | "tor";
  onTransportChange: (v: "direct" | "relay" | "tor") => void;
}) {
  const autoRelay = signal(true);
  const remember = signal(true);
  const cardNotify = signal(true);
  const cardAudit = signal(false);
  const capabilities = signal<string[]>(["ssh", "sftp"]);
  const gain = signal(68);
  const stepGain = signal(50);
  const portRange = signal<[number, number]>([25, 75]);
  const vertLevel = signal(60);
  const formatPercent = (v: number) =>
    (Math.round(v) / 100).toLocaleString(locale(), { style: "percent", maximumFractionDigits: 0 });
  const formatSeconds = (v: number) =>
    Math.round(v).toLocaleString(locale(), { style: "unit", unit: "second", unitDisplay: "narrow" });

  return (
    <Card class="p-(--space-container)">
      <View class="gap-4">
        <Text role="title" headingLevel={2}>
          04 · Choices & Range: Switch · Checkbox · Radio · Slider
        </Text>

        <View class="flex-row flex-wrap items-center gap-4">
          <Switch label="Auto relay fallback" checked={autoRelay()} onChange={({ checked: v }) => autoRelay.set(v)} />
          <Switch label="Off" checked={false} />
          <Switch label="Disabled" checked disabled />
        </View>

        <Scene picture="sunset" class="items-center">
          <Bar placement="floating" class="w-full max-w-sm p-4">
            <View class="gap-3">
              <View class="flex-row items-center justify-between gap-3">
                <Text role="label">On glass over a picture</Text>
                <Badge tone="accent" label="Live" />
              </View>
              <Slider
                accessibilityLabel="Relay bandwidth cap over a picture"
                value={gain()}
                onChange={({ value: v }) => gain.set(v)}
              />
              <View class="flex-row flex-wrap items-center gap-4">
                <Switch label="Relay" checked={autoRelay()} onChange={({ checked: v }) => autoRelay.set(v)} />
                <Switch label="Off" checked={false} />
                <Checkbox label="Trust" checked={remember()} onChange={({ checked: v }) => remember.set(v)} />
              </View>
            </View>
          </Bar>
        </Scene>

        <View class="flex-row flex-wrap items-center gap-4">
          <Checkbox label="Trust local peer" checked={remember()} onChange={({ checked: v }) => remember.set(v)} />
          <Checkbox label="Mixed state" indeterminate />
          <Checkbox label="Disabled box" disabled />
        </View>

        <Separator />

        <View class={props.narrow ? "gap-4" : "flex-row flex-wrap gap-6"}>
          <View class={props.narrow ? "w-full gap-3" : "min-w-60 flex-1 gap-3"}>
            <Text role="caption" tone="muted">
              CHECKBOX GROUP (SELECT-ALL LINKAGE) & CARD LOOK
            </Text>
            <CheckboxGroup
              testID="demo-cb-group"
              orientation="horizontal"
              selectAllLabel="Select all protocols"
              value={capabilities()}
              onChange={({ value: next }) => capabilities.set(next)}
              items={[
                { value: "ssh", label: "SSH" },
                { value: "sftp", label: "SFTP" },
                { value: "mosh", label: "Mosh" },
              ]}
            />
            <Checkbox
              variant="card"
              label="Push approval alerts"
              description="Notify paired desktop & phone before executing remote commands"
              checked={cardNotify()}
              onChange={({ checked: v }) => cardNotify.set(v)}
            />
            <Checkbox
              variant="card"
              label="Session audit log"
              description="Record encrypted command digests locally"
              checked={cardAudit()}
              onChange={({ checked: v }) => cardAudit.set(v)}
            />
          </View>

          <View class={props.narrow ? "w-full gap-2" : "min-w-60 flex-1 gap-2"}>
            <Text role="caption" tone="muted">
              RADIO · DEFAULT & CARD LOOKS
            </Text>
            <RadioGroup
              orientation="horizontal"
              value={props.transport}
              onChange={({ value: v }) => props.onTransportChange(v)}
              items={[
                { value: "direct", label: "Direct" },
                { value: "relay", label: "Relay" },
                { value: "tor", label: "Onion", disabled: true },
              ]}
            />
            <RadioGroup
              variant="card"
              value={props.transport}
              onChange={({ value: v }) => props.onTransportChange(v)}
              items={[
                { value: "direct", label: "Direct P2P", description: "Lowest latency over LAN / WireGuard" },
                { value: "relay", label: "Encrypted Relay", description: "Traverses strict enterprise NAT" },
              ]}
            />
          </View>
        </View>

        <Separator />

        <View class="gap-3">
          <Text role="caption" tone="muted">
            SLIDER · SINGLE · STEPPED · DUAL RANGE · VERTICAL
          </Text>
          <View class={props.narrow ? "gap-4" : "flex-row flex-wrap items-center gap-6"}>
            <View class={props.narrow ? "w-full gap-3" : "min-w-64 flex-1 gap-3"}>
              <Field label="Relay bandwidth cap">
                <Slider
                  accessibilityLabel="Relay bandwidth cap"
                  value={gain()}
                  onChange={({ value: v }) => gain.set(v)}
                  valueVisible
                  formatValue={formatPercent}
                />
              </Field>
              <Field label="Stepped retry budget (step 10)">
                <Slider
                  accessibilityLabel="Stepped retry budget"
                  value={stepGain()}
                  step={10}
                  onChange={({ value: v }) => stepGain.set(v)}
                  valueVisible
                  formatValue={formatSeconds}
                />
              </Field>
            </View>
            <View class={props.narrow ? "w-full gap-3" : "min-w-64 flex-1 gap-3"}>
              <Field label="Dual-thumb port window (range)">
                <Slider<[number, number]>
                  accessibilityLabel="Port window"
                  value={portRange()}
                  onChange={({ value: v }) => portRange.set(v)}
                  valueVisible
                  formatValue={formatPercent}
                />
              </Field>
              <Field label="Disabled slider">
                <Slider accessibilityLabel="Disabled slider" value={35} disabled valueVisible />
              </Field>
            </View>
            <View class="items-center gap-1">
              <Text role="caption" tone="muted">
                VERTICAL
              </Text>
              <Slider
                orientation="vertical"
                length={112}
                accessibilityLabel="Vertical gain"
                value={vertLevel()}
                onChange={({ value: v }) => vertLevel.set(v)}
                valueVisible
                formatValue={formatPercent}
              />
            </View>
          </View>
        </View>
      </View>
    </Card>
  );
}

export function InputsSection(props: { narrow: boolean; themeLabel: string }) {
  const host = signal("relay.xshell.app");
  const rejectTick = signal(0);
  const region = signal<string | null>("tokyo");
  const schedule = signal("09:30");
  const releaseDate = signal("2026-12-24");
  const startsAt = signal("2026-12-24T14:30");
  const shortcut = signal("ctrl+shift+k");

  return (
    <Card class="p-(--space-container)">
      <View class="gap-4">
        <View class="w-full min-w-0 flex-row flex-wrap items-center justify-between gap-2">
          <View class="min-w-0 flex-1">
            <Text role="title" headingLevel={2}>
              05 · Inputs & Pickers: TextField · Select · DateTimeField · ShortcutInput · Field
            </Text>
          </View>
          <Badge tone="info" label={props.themeLabel} />
        </View>

        <View class={props.narrow ? "gap-4" : "flex-row flex-wrap gap-4"}>
          <View class={props.narrow ? "w-full gap-3" : "min-w-72 flex-1 gap-3"}>
            <Text role="caption" tone="muted">
              TEXTFIELD
            </Text>
            <Field
              label="Clearable + reject shake"
              description="Box (Shell UI/Apple) · Beveled underline (WinUI 3) · Filled underline (Material 3)"
            >
              <View class="flex-row items-center gap-2">
                <View class="min-w-0 flex-1">
                  <TextField
                    testID="demo-host"
                    accessibilityLabel="Relay endpoint"
                    placeholder="relay.xshell.app"
                    leading={<Icon name="search" size={14} tone="muted" />}
                    clearable
                    reject={rejectTick()}
                    value={host()}
                    onChange={({ value: v }) => host.set(v)}
                  />
                </View>
                <Button label="Shake" onPress={() => rejectTick.set(rejectTick() + 1)} />
              </View>
            </Field>
            <FieldSet
              legend="FieldSet & Context Propagation"
              description="Child controls automatically inherit invalid/disabled state from Field."
            >
              <Field label="Required peer token" required error="Verification failed: check peer public key">
                <TextField testID="demo-field-ctx-token" accessibilityLabel="Token" defaultValue="invalid-key" />
              </Field>
              <Field label="Device fingerprint (read-only)">
                <TextField accessibilityLabel="Device fingerprint" readOnly defaultValue="ed25519:7f3a…9c10" />
              </Field>
            </FieldSet>
          </View>

          <View class={props.narrow ? "w-full gap-3" : "min-w-72 flex-1 gap-3"}>
            <Text role="caption" tone="muted">
              SELECT (SEARCHABLE · GROUPED) & DATETIMEFIELD
            </Text>
            <Field label="Select · searchable + grouped + leading icon">
              <Select
                testID="demo-select"
                accessibilityLabel="Primary region"
                items={REGIONS}
                value={region()}
                onChange={({ value: v }) => region.set(v)}
                leading={<Icon name="shield" size={14} tone="muted" />}
                searchable
                cleanable
              />
            </Field>
            <Field label="Select · placeholder">
              <Select accessibilityLabel="Fallback region" items={REGIONS} placeholder="Choose fallback region…" />
            </Field>
            <Field label="DateTimeField (segmented HH:mm entry)">
              <View class="flex-row flex-wrap items-center gap-3">
                <DateTimeField
                  testID="demo-time"
                  accessibilityLabel="Maintenance window"
                  value={schedule()}
                  onChange={({ value: v }) => schedule.set(v)}
                />
                <DateTimeField invalid defaultValue="12:00" accessibilityLabel="Invalid time" />
              </View>
            </Field>
            <Field label="DateTimeField · date (popup calendar)">
              <DateTimeField
                testID="demo-date"
                mode="date"
                accessibilityLabel="Release date"
                value={releaseDate()}
                onChange={({ value: v }) => releaseDate.set(v)}
              />
            </Field>
            <Field label="DateTimeField · dateTime (date and time)">
              <DateTimeField
                testID="demo-datetime"
                mode="dateTime"
                accessibilityLabel="Starts at"
                value={startsAt()}
                onChange={({ value: v }) => startsAt.set(v)}
              />
            </Field>
            <Field label="ShortcutInput (keyboard shortcut recorder)" description={`Bound: ${shortcut() || "none"}`}>
              <View class="flex-row flex-wrap items-center gap-3">
                <View class="min-w-36 flex-1">
                  <ShortcutInput
                    testID="demo-shortcut"
                    accessibilityLabel="Quick connect shortcut"
                    value={shortcut()}
                    onChange={({ value: v }) => shortcut.set(v)}
                  />
                </View>
                <View class="min-w-36 flex-1">
                  <ShortcutInput accessibilityLabel="Toggle split" placeholder="Press shortcut…" />
                </View>
              </View>
            </Field>
          </View>
        </View>
      </View>
    </Card>
  );
}

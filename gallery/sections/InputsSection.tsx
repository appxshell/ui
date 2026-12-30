// Inputs: Input, PasswordInput, Textarea, Field, FieldSet, Select, Combobox, DateTimeInput, ShortcutInput, Kbd and ColorPicker.

import { signal, View } from "nsh";
import { t } from "nsh/i18n";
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

/** The names a region goes by in the interface; its code is the same in every language. */
const regions = () => [
  { value: "tokyo", label: t("tokyo") + " · ap-northeast-1", group: t("asiaPacific") },
  { value: "singapore", label: t("singapore") + " · ap-southeast-1", group: t("asiaPacific") },
  { value: "frankfurt", label: t("frankfurt") + " · eu-central-1", group: t("europeAndUs") },
  { value: "virginia", label: t("virginia") + " · us-east-1", group: t("europeAndUs") },
];

function Inputs() {
  const host = signal("relay.xshell.app");
  const rejections = signal(0);
  return (
    <>
      <Field>
        <FieldLabel>{t("relayEndpoint")}</FieldLabel>
        <View class="flex-row items-center gap-2">
          <Input
            testID="demo-host"
            class="min-w-0 flex-1"
            accessibilityLabel={t("relayEndpoint")}
            placeholder="relay.xshell.app"
            leading={<Icon name="search" size={14} tone="muted" />}
            clearable
            reject={rejections()}
            value={host()}
            onChange={({ value }) => host.set(value)}
          />
          <Button label={t("reject")} onPress={() => rejections.set(rejections() + 1)} />
        </View>
        <FieldDescription>{t("inputDetail")}</FieldDescription>
      </Field>
      <Field>
        <FieldLabel>{t("passphrase")}</FieldLabel>
        <PasswordInput testID="demo-password" defaultValue="correct horse" />
      </Field>
      <Field>
        <FieldLabel>{t("notes")}</FieldLabel>
        <Textarea testID="demo-notes" minRows={2} placeholder={t("hostPurpose")} />
      </Field>
      <FieldSet legend={t("peer")} description={t("fieldSetDetail")}>
        <Field required>
          <FieldLabel>{t("token")}</FieldLabel>
          <Input testID="demo-field-ctx-token" defaultValue="invalid-key" />
          <FieldError>{t("tokenError")}</FieldError>
        </Field>
        <Field>
          <FieldLabel>{t("fingerprintReadOnly")}</FieldLabel>
          <Input readOnly defaultValue="ed25519:7f3a…9c10" />
        </Field>
        <Field disabled>
          <FieldLabel>{t("aliasDisabled")}</FieldLabel>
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
        <FieldLabel>{t("searchableInGroups")}</FieldLabel>
        <Select
          testID="demo-select"
          header={t("region")}
          items={regions()}
          value={region()}
          onChange={({ value }) => region.set(value)}
          leading={<Icon name="shield" size={14} tone="muted" />}
          searchable
          cleanable
        />
      </Field>
      <Field>
        <FieldLabel>{t("nothingChosen")}</FieldLabel>
        <Select items={regions()} placeholder={t("chooseRegion")} />
      </Field>
    </>
  );
}

const swatches = () => [
  { color: "#ef4444", name: t("red") },
  { color: "#f59e0b", name: t("amber") },
  { color: "#22c55e", name: t("green") },
  { color: "#3b82f6", name: t("blue") },
  { color: "#8b5cf6", name: t("violet") },
];

function Comboboxes() {
  const region = signal<string | null>("tokyo");
  const mirrors = signal<readonly string[]>(["singapore", "frankfurt"]);
  return (
    <>
      <Field>
        <FieldLabel>{t("typeToFindOne")}</FieldLabel>
        <Combobox
          testID="demo-combobox"
          items={regions()}
          value={region()}
          onChange={({ value }) => region.set(value)}
          cleanable
        />
      </Field>
      <Field>
        <FieldLabel>{t("several")}</FieldLabel>
        <Combobox
          testID="demo-combobox-several"
          multiple
          items={regions()}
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
        <FieldLabel>{t("time")}</FieldLabel>
        <DateTimeInput testID="demo-time" value={time()} onChange={({ value }) => time.set(value)} />
      </Field>
      <Field>
        <FieldLabel>{t("date")}</FieldLabel>
        <DateTimeInput testID="demo-date" mode="date" value={date()} onChange={({ value }) => date.set(value)} />
      </Field>
      <Field>
        <FieldLabel>{t("dateAndTime")}</FieldLabel>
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
    <Section title={t("sectionInputs")}>
      <Columns>
        <Part class={COLUMN} title={t("inputAndField")}>
          <Inputs />
        </Part>
        <View class={[COLUMN, "gap-6"].join(" ")}>
          <Part title="Select">
            <Selects />
          </Part>
          <Part title="ShortcutInput">
            <ShortcutInput
              testID="demo-shortcut"
              accessibilityLabel={t("quickConnect")}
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
        <Part class={COLUMN} title="ColorPicker" detail={t("colorPickerDetail")}>
          <ColorPicker
            testID="demo-color"
            accessibilityLabel={t("accent")}
            defaultValue="#3b82f6cc"
            format="hsl"
            alpha
            swatches={swatches()}
            class="max-w-80"
          />
        </Part>
      </Columns>
    </Section>
  );
}

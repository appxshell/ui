// Choices: Switch, Checkbox, RadioGroup and Slider.

import { locale, signal, View } from "nsh";
import { t } from "nsh/i18n";
import { Checkbox, CheckboxGroup, Field, FieldLabel, RadioGroup, Slider, Switch } from "xshell-ui";

import { COLUMN, Columns, Part, Row, Section } from "./Section";

const formatPercent = (v: number) =>
  (Math.round(v) / 100).toLocaleString(locale(), { style: "percent", maximumFractionDigits: 0 });
const formatSeconds = (v: number) =>
  Math.round(v).toLocaleString(locale(), { style: "unit", unit: "second", unitDisplay: "narrow" });

function Checkboxes() {
  const trust = signal(true);
  const notify = signal(true);
  const protocols = signal<string[]>(["ssh", "sftp"]);
  return (
    <>
      <Row>
        <Field orientation="horizontal">
          <Checkbox checked={trust()} onChange={({ checked }) => trust.set(checked)} />
          <FieldLabel>{t("trustThisPeer")}</FieldLabel>
        </Field>
        <Field orientation="horizontal">
          <Checkbox indeterminate />
          <FieldLabel>{t("mixed")}</FieldLabel>
        </Field>
        <Field orientation="horizontal" disabled>
          <Checkbox />
          <FieldLabel>{t("disabled")}</FieldLabel>
        </Field>
      </Row>
      <CheckboxGroup
        testID="demo-cb-group"
        orientation="horizontal"
        selectAllLabel={t("selectAllProtocols")}
        value={protocols()}
        onChange={({ value }) => protocols.set(value)}
        items={[
          { value: "ssh", label: "SSH" },
          { value: "sftp", label: "SFTP" },
          { value: "mosh", label: "Mosh" },
        ]}
      />
      <Checkbox
        variant="card"
        label={t("pushApprovalAlerts")}
        description={t("approvalDetail")}
        checked={notify()}
        onChange={({ checked }) => notify.set(checked)}
      />
    </>
  );
}

function Radios() {
  const transport = signal("direct");
  return (
    <>
      <RadioGroup
        orientation="horizontal"
        accessibilityLabel={t("transport")}
        value={transport()}
        onChange={({ value }) => transport.set(value)}
        items={[
          { value: "direct", label: t("direct") },
          { value: "relay", label: t("relay") },
          { value: "onion", label: t("disabled"), disabled: true },
        ]}
      />
      <RadioGroup
        variant="card"
        accessibilityLabel={t("transportCards")}
        value={transport()}
        onChange={({ value }) => transport.set(value)}
        items={[
          { value: "direct", label: t("direct"), description: t("directDetail") },
          { value: "relay", label: t("relay"), description: t("relayDetail") },
        ]}
      />
    </>
  );
}

function Sliders() {
  const bandwidth = signal(68);
  const retry = signal(50);
  const ports = signal<[number, number]>([25, 75]);
  const level = signal(60);
  return (
    <Columns>
      <View class="min-w-60 flex-1 gap-3">
        <Field>
          <FieldLabel>{t("continuous")}</FieldLabel>
          <Slider
            accessibilityLabel={t("bandwidth")}
            value={bandwidth()}
            onChange={({ value }) => bandwidth.set(value)}
            valueVisible
            formatValue={formatPercent}
          />
        </Field>
        <Field>
          <FieldLabel>{t("inStepsOf10")}</FieldLabel>
          <Slider
            accessibilityLabel={t("retry")}
            value={retry()}
            step={10}
            onChange={({ value }) => retry.set(value)}
            valueVisible
            formatValue={formatSeconds}
          />
        </Field>
      </View>
      <View class="min-w-60 flex-1 gap-3">
        <Field>
          <FieldLabel>{t("range")}</FieldLabel>
          <Slider<[number, number]>
            accessibilityLabel={t("ports")}
            value={ports()}
            onChange={({ value }) => ports.set(value)}
            valueVisible
            formatValue={formatPercent}
          />
        </Field>
        <Field>
          <FieldLabel>{t("disabled")}</FieldLabel>
          <Slider accessibilityLabel={t("disabled")} value={35} disabled valueVisible formatValue={formatPercent} />
        </Field>
      </View>
      <Slider
        orientation="vertical"
        length={112}
        accessibilityLabel={t("level")}
        value={level()}
        onChange={({ value }) => level.set(value)}
        valueVisible
        formatValue={formatPercent}
      />
    </Columns>
  );
}

export function ChoicesSection() {
  const relay = signal(true);
  return (
    <Section title={t("sectionChoices")}>
      <Part title="Switch">
        <Row>
          <Field orientation="horizontal">
            <Switch checked={relay()} onChange={({ checked }) => relay.set(checked)} />
            <FieldLabel>{t("relay")}</FieldLabel>
          </Field>
          <Field orientation="horizontal" disabled>
            <Switch checked />
            <FieldLabel>{t("disabledOn")}</FieldLabel>
          </Field>
          <Field orientation="horizontal" disabled>
            <Switch checked={false} />
            <FieldLabel>{t("disabledOff")}</FieldLabel>
          </Field>
        </Row>
      </Part>
      <Columns>
        <Part class={COLUMN} title="Checkbox" detail={t("checkboxDetail")}>
          <Checkboxes />
        </Part>
        <Part class={COLUMN} title="Radio" detail={t("radioDetail")}>
          <Radios />
        </Part>
      </Columns>
      <Part title="Slider">
        <Sliders />
      </Part>
    </Section>
  );
}

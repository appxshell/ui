// Choices: Switch, Checkbox, RadioGroup and Slider.

import { locale, signal, View } from "nsh";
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
          <FieldLabel>Trust this peer</FieldLabel>
        </Field>
        <Field orientation="horizontal">
          <Checkbox indeterminate />
          <FieldLabel>Mixed</FieldLabel>
        </Field>
        <Field orientation="horizontal" disabled>
          <Checkbox />
          <FieldLabel>Disabled</FieldLabel>
        </Field>
      </Row>
      <CheckboxGroup
        testID="demo-cb-group"
        orientation="horizontal"
        selectAllLabel="Select all protocols"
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
        label="Push approval alerts"
        description="Notify paired devices before a remote command runs"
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
        accessibilityLabel="Transport"
        value={transport()}
        onChange={({ value }) => transport.set(value)}
        items={[
          { value: "direct", label: "Direct" },
          { value: "relay", label: "Relay" },
          { value: "onion", label: "Disabled", disabled: true },
        ]}
      />
      <RadioGroup
        variant="card"
        accessibilityLabel="Transport, as cards"
        value={transport()}
        onChange={({ value }) => transport.set(value)}
        items={[
          { value: "direct", label: "Direct", description: "Lowest latency on the same network" },
          { value: "relay", label: "Relay", description: "Works behind a strict firewall" },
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
          <FieldLabel>Continuous</FieldLabel>
          <Slider
            accessibilityLabel="Bandwidth"
            value={bandwidth()}
            onChange={({ value }) => bandwidth.set(value)}
            valueVisible
            formatValue={formatPercent}
          />
        </Field>
        <Field>
          <FieldLabel>In steps of 10</FieldLabel>
          <Slider
            accessibilityLabel="Retry"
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
          <FieldLabel>Range</FieldLabel>
          <Slider<[number, number]>
            accessibilityLabel="Ports"
            value={ports()}
            onChange={({ value }) => ports.set(value)}
            valueVisible
            formatValue={formatPercent}
          />
        </Field>
        <Field>
          <FieldLabel>Disabled</FieldLabel>
          <Slider accessibilityLabel="Disabled" value={35} disabled valueVisible formatValue={formatPercent} />
        </Field>
      </View>
      <Slider
        orientation="vertical"
        length={112}
        accessibilityLabel="Level"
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
    <Section title="Choices: Switch · Checkbox · Radio · Slider">
      <Part title="Switch">
        <Row>
          <Field orientation="horizontal">
            <Switch checked={relay()} onChange={({ checked }) => relay.set(checked)} />
            <FieldLabel>Relay</FieldLabel>
          </Field>
          <Field orientation="horizontal" disabled>
            <Switch checked />
            <FieldLabel>Disabled, on</FieldLabel>
          </Field>
          <Field orientation="horizontal" disabled>
            <Switch checked={false} />
            <FieldLabel>Disabled, off</FieldLabel>
          </Field>
        </Row>
      </Part>
      <Columns>
        <Part class={COLUMN} title="Checkbox" detail="Alone, in a group with one for all, and as a card.">
          <Checkboxes />
        </Part>
        <Part class={COLUMN} title="Radio" detail="In a row, and as cards.">
          <Radios />
        </Part>
      </Columns>
      <Part title="Slider">
        <Sliders />
      </Part>
    </Section>
  );
}

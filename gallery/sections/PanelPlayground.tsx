// Panel playground: pick a material, move its amounts, and read the JSX that draws the same panel in an app.

import { colorScheme, type JSX, signal, View } from "nsh";
import {
  Button,
  MATERIAL_PRESETS,
  type MaterialPreset,
  Panel,
  SegmentedControl,
  Slider,
  Text,
  Toggle,
} from "xshell-ui";

import { Plate } from "./Plate";
import { Scene } from "./Scene";

const MATERIALS: readonly (MaterialPreset | undefined)[] = [undefined, ...MATERIAL_PRESETS];
/** Hues of the tints to try. Each is drawn light or dark with the appearance, so that the text on it reads. */
const TINTS: readonly { label: string; hue?: number }[] = [
  { label: "Own" },
  { label: "Blue", hue: 250 },
  { label: "Green", hue: 150 },
  { label: "Amber", hue: 75 },
];
const PICTURES = [
  { value: "meadow", label: "Meadow" },
  { value: "sunset", label: "Sunset" },
  { value: "dusk", label: "Dusk" },
] as const;

function Setting(props: { label: string; children: JSX.Element }) {
  return (
    <View class="flex-row items-center gap-3">
      <Text role="caption" tone="muted" class="w-16">
        {props.label}
      </Text>
      <View class="min-w-0 flex-1 flex-row flex-wrap items-center gap-1.5">{props.children}</View>
    </View>
  );
}

/** One amount. Until it is moved the panel keeps the material's own, and the slider rests at `rest`. */
function Amount(props: {
  label: string;
  testID: string;
  value: number | undefined;
  rest: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  return (
    <Setting label={props.label}>
      <View class="min-w-32 flex-1">
        <Slider
          testID={props.testID}
          accessibilityLabel={props.label}
          max={props.max}
          step={props.step}
          value={props.value ?? props.rest}
          onChange={({ value }) => props.onChange(value)}
        />
      </View>
      <Text role="caption" mono tabular class="w-12 text-right">
        {props.value ?? "own"}
      </Text>
    </Setting>
  );
}

export function PanelPlayground() {
  const material = signal<MaterialPreset | undefined>("frost");
  const intensity = signal<number | undefined>(undefined);
  const cover = signal<number | undefined>(undefined);
  const blur = signal<number | undefined>(undefined);
  const hue = signal<number | undefined>(undefined);
  const picture = signal<(typeof PICTURES)[number]["value"]>("meadow");
  const tint = () =>
    hue() === undefined ? undefined : `oklch(${colorScheme() === "dark" ? "0.32 0.06" : "0.88 0.07"} ${hue()})`;
  const round = (value: number) => Math.round(value * 100) / 100;

  const code = () => {
    const amount = (name: string, value: number | undefined) => (value === undefined ? "" : ` ${name}={${value}}`);
    const text = (name: string, value: string | undefined) => (value === undefined ? "" : ` ${name}="${value}"`);
    const props = [
      text("material", material()),
      amount("intensity", intensity()),
      amount("cover", cover()),
      text("tint", tint()),
      amount("blur", blur()),
    ];
    return `<Panel${props.join("")}>`;
  };
  const reset = () => {
    intensity.set(undefined);
    cover.set(undefined);
    blur.set(undefined);
    hue.set(undefined);
  };

  return (
    <View testID="panel-playground" class="gap-3">
      <Scene picture={picture()} class="h-56 items-center justify-center">
        <Panel
          testID="playground-panel"
          class="w-72 gap-2 p-4"
          material={material()}
          intensity={intensity()}
          cover={cover()}
          tint={tint()}
          blur={blur()}
        >
          <Text role="title">Harbour at dawn</Text>
          <Text role="caption" tone="muted">
            Drawn by the code below.
          </Text>
          <Button label="Open" class="self-start" />
        </Panel>
      </Scene>
      <Setting label="Material">
        <Each of={MATERIALS} key={(name) => name ?? "theme"}>
          {(name) => (
            <Toggle
              testID={"playground-" + (name() ?? "theme")}
              label={name() ?? "Theme's"}
              pressed={material() === name()}
              onChange={() => material.set(name())}
            />
          )}
        </Each>
      </Setting>
      <Amount
        label="Intensity"
        testID="playground-intensity"
        value={intensity()}
        rest={0.5}
        max={1}
        step={0.01}
        onChange={(value) => intensity.set(round(value))}
      />
      <Amount
        label="Cover"
        testID="playground-cover"
        value={cover()}
        rest={0.5}
        max={1}
        step={0.01}
        onChange={(value) => cover.set(round(value))}
      />
      <Amount
        label="Blur"
        testID="playground-blur"
        value={blur()}
        rest={20}
        max={60}
        step={1}
        onChange={(value) => blur.set(Math.round(value))}
      />
      <Setting label="Tint">
        <Each of={TINTS} key={(option) => option.label}>
          {(option) => (
            <Toggle
              testID={"playground-tint-" + option().label.toLowerCase()}
              label={option().label}
              pressed={hue() === option().hue}
              onChange={() => hue.set(option().hue)}
            />
          )}
        </Each>
      </Setting>
      <Setting label="Picture">
        <SegmentedControl
          accessibilityLabel="Picture"
          items={PICTURES}
          value={picture()}
          onChange={({ value }) => picture.set(value)}
        />
      </Setting>
      <Plate class="flex-row items-center justify-between gap-3 p-(--space-control-x)">
        <Text testID="playground-code" role="caption" mono class="min-w-0 flex-1">
          {code()}
        </Text>
        <Button testID="playground-reset" label="Reset" variant="ghost" onPress={reset} />
      </Plate>
    </View>
  );
}

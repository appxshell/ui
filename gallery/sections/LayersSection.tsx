// Gallery Section 09 · Layers: the theme's layers on a picture, and its controls on pictures, in a bar and as glass.

import { type JSX, signal, View } from "nsh";
import { Card, Panel, ProgressiveBlur, SegmentedControl, Text } from "xshell-ui";

import { ControlsOnPictures } from "./ControlsOnPictures";
import { GlassButtons } from "./GlassButtons";
import { GlassFields, GlassMarks } from "./GlassControls";
import { Scene } from "./Scene";

function Part(props: { title: string; detail: string; children: JSX.Element }) {
  return (
    <View class="gap-3">
      <View class="gap-0.5">
        <Text role="label" headingLevel={3}>
          {props.title}
        </Text>
        <Text role="caption" tone="muted">
          {props.detail}
        </Text>
      </View>
      {props.children}
    </View>
  );
}

/** The layers of the active theme in one small window, over a picture. */
function ThemeLayers(props: { narrow: boolean }) {
  return (
    <Scene picture="sunset" class="gap-3">
      <Panel edge="top" class="px-3 py-2">
        <Text role="label">Panel · top edge</Text>
      </Panel>
      <View class={props.narrow ? "gap-3" : "flex-row items-stretch gap-3"}>
        <Panel edge="left" class={props.narrow ? "p-3" : "w-44 p-3"}>
          <Text role="label">Panel · left edge</Text>
        </Panel>
        <Card class="min-w-0 flex-1 p-(--space-container)">
          <Text role="label">Card</Text>
        </Card>
        <View class="min-w-0 flex-1 items-center justify-center">
          <Panel class="px-3 py-2">
            <Text role="label">Panel · floating</Text>
          </Panel>
        </View>
      </View>
      <ProgressiveBlur edge="bottom" radius={20} class="h-16 justify-end">
        <Text role="label">ProgressiveBlur · bottom edge</Text>
      </ProgressiveBlur>
    </Scene>
  );
}

const GROUPS = [
  { value: "buttons", label: "Buttons" },
  { value: "fields", label: "Fields" },
  { value: "marks", label: "Marks" },
];
const PICTURES = [
  { value: "dusk", label: "Dark" },
  { value: "meadow", label: "Light" },
];

/** One group on one picture at a time: Android slows down with every more blur in a window. */
function Glass() {
  const group = signal("buttons");
  const picture = signal<"dusk" | "meadow">("dusk");
  return (
    <View class="gap-3">
      <View class="flex-row flex-wrap gap-3">
        <SegmentedControl
          testID="glass-group"
          accessibilityLabel="Components"
          items={GROUPS}
          value={group()}
          onChange={({ value }) => group.set(value)}
        />
        <SegmentedControl
          testID="glass-picture"
          accessibilityLabel="Picture"
          items={PICTURES}
          value={picture()}
          onChange={({ value }) => picture.set(value === "meadow" ? "meadow" : "dusk")}
        />
      </View>
      <Scene picture={picture()}>
        <If when={group() === "buttons"}>
          <GlassButtons />
        </If>
        <If when={group() === "fields"}>
          <GlassFields />
        </If>
        <If when={group() === "marks"}>
          <GlassMarks />
        </If>
      </Scene>
    </View>
  );
}

export function LayersSection(props: { narrow: boolean }) {
  return (
    <Card class="p-(--space-container)">
      <View class="gap-6">
        <Text role="title" headingLevel={2}>
          09 · Layers: Panel · Card · Glass
        </Text>
        <Part title="Layers" detail="How much of the page each layer lets through.">
          <ThemeLayers narrow={props.narrow} />
        </Part>
        <Part title="Controls" detail="The controls of the theme, on pictures.">
          <ControlsOnPictures />
        </Part>
        <Part title="Glass" detail="Components with the glass prop. Variant and tone decide the tint.">
          <Glass />
        </Part>
      </View>
    </Card>
  );
}

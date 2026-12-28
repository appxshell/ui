// Gallery Section 09 · Materials in use: the real components over one busy backdrop, in whatever material the active
// theme and preferences give them, then the controls on pictures.

import { platform, shadersAvailable, View } from "nsh";
import {
  Bar,
  Button,
  Card,
  Menu,
  MenuItem,
  Popover,
  ProgressiveBlur,
  type ProgressiveBlurEdge,
  Text,
  toast,
  TooltipTrigger,
  windowBackdrop,
} from "xshell-ui";

import { GlassControls } from "./GlassControls";
import { MaterialStage } from "./MaterialStage";
import type { OverlayControllers } from "./OverlaysSection";

const PROGRESSIVE_DEMO_EDGES: readonly {
  edge: ProgressiveBlurEdge;
  title: string;
  detail: string;
  boxClass: string;
}[] = [
  {
    edge: "top",
    title: "edge: top",
    detail: "5-band blur fading downward (header bar)",
    boxClass: "absolute inset-x-0 top-0 h-20 justify-start p-3",
  },
  {
    edge: "bottom",
    title: "edge: bottom",
    detail: "5-band blur fading upward (media caption)",
    boxClass: "absolute inset-x-0 bottom-0 h-20 justify-end p-3",
  },
  {
    edge: "left",
    title: "edge: left",
    detail: "5-band blur fading rightward (edge rail)",
    boxClass: "absolute inset-y-0 left-0 w-36 justify-center p-3",
  },
  {
    edge: "right",
    title: "edge: right",
    detail: "5-band blur fading leftward (inspector fade)",
    boxClass: "absolute inset-y-0 right-0 w-36 justify-center p-3",
  },
];

/** Section 09: what an app gets from the active theme, on its layers and on its controls. */
export function ThemeMaterialsSection(props: {
  narrow: boolean;
  appearance: "light" | "dark";
  controllers: OverlayControllers;
}) {
  return (
    <Card class="p-(--space-container)">
      <View class="gap-4">
        <View class="gap-0.5">
          <Text role="title" headingLevel={2}>
            09 · Materials in Use: Bar · Card · Overlays · Controls
          </Text>
          <Text role="caption" mono tabular tone="muted">
            Host: {platform.os} {platform.version} · Shader: {shadersAvailable() ? "GPU WGSL" : "Off"} · Window
            backdrop: {windowBackdrop()} · Mode: {props.appearance}
          </Text>
        </View>

        <MaterialStage
          narrow={props.narrow}
          label="REAL COMPONENTS — THE THEME PICKS EACH MATERIAL; INTENSITY IN THE TOP BAR MOVES THEM ALL"
        >
          <View class="w-full gap-3">
            <View class="relative">
              {/* Half under the bar, half below it, so its blur and tint show against the bare shapes. */}
              <View class="pointer-events-none absolute inset-x-0 -bottom-4 flex-row justify-around">
                <View class="bg-info size-10 rounded-full" />
                <View class="bg-warning size-10 rounded-(--radius-container)" />
                <View class="bg-destructive size-10 rounded-full" />
                <View class="bg-success size-10 rounded-(--radius-container)" />
              </View>
              <Bar testID="material-bar-top" class="px-3 py-2">
                <View class="flex-row items-center justify-between gap-2">
                  <Text role="label">Bar · top</Text>
                  <Text role="caption" tone="muted">
                    chrome layer
                  </Text>
                </View>
              </Bar>
            </View>
            <View class={props.narrow ? "gap-3" : "flex-row items-stretch gap-3"}>
              <Bar placement="left" class={props.narrow ? "p-3" : "w-44 p-3"}>
                <View class="gap-1">
                  <Text role="label">Bar · left</Text>
                  <Text role="caption" tone="muted">
                    Sidebar
                  </Text>
                </View>
              </Bar>
              <Card
                testID="material-card"
                class={props.narrow ? "p-(--space-container)" : "w-80 p-(--space-container)"}
              >
                <View class="gap-2">
                  <Text role="label">Card</Text>
                  <Text role="caption" tone="muted">
                    Reading content stays opaque in every theme.
                  </Text>
                  <Card variant="inset" class="p-(--space-control-x)">
                    <Text role="caption">Card · inset</Text>
                  </Card>
                </View>
              </Card>
              <View class="min-w-0 flex-1 justify-center gap-3">
                <View class="flex-row flex-wrap items-center justify-center gap-2.5">
                  <Bar placement="floating" class="px-3 py-2">
                    <Text role="label">Bar · floating</Text>
                  </Bar>
                  <Button label="Button" />
                </View>
                <View class="flex-row flex-wrap items-center justify-center gap-2.5">
                  <TooltipTrigger label="Tooltip on the float layer">
                    <Button variant="secondary" label="Tooltip" />
                  </TooltipTrigger>
                  <Popover
                    title="Popover"
                    description="Float layer, over the same backdrop."
                    trigger={<Button testID="material-popover" variant="secondary" label="Popover" />}
                  >
                    <Text role="detail" tone="muted">
                      Press Escape or outside to close.
                    </Text>
                  </Popover>
                  <Menu trigger={<Button variant="secondary" label="Menu" />}>
                    <MenuItem label="New terminal" shortcut="⌘T" onSelect={() => toast.info("New terminal")} />
                    <MenuItem label="Reconnect" onSelect={() => toast.info("Reconnecting")} />
                  </Menu>
                  <Button variant="secondary" label="Toast" onPress={() => toast.info("Toast", "Float layer")} />
                  <Button variant="secondary" label="Dialog" onPress={() => props.controllers.openDialog()} />
                  <Button variant="secondary" label="Sheet" onPress={() => props.controllers.openSheet("right")} />
                </View>
              </View>
            </View>
          </View>
        </MaterialStage>

        <View class="gap-2.5">
          <Text role="caption" tone="muted">
            THE CONTROLS OF THE THEME, ON PICTURES
          </Text>
          <GlassControls />
        </View>

        {/* ProgressiveBlur (NSH 5-band doubling blur + OKLCH maskImage) */}
        <View class="gap-1.5">
          <Text role="caption" tone="muted">
            PROGRESSIVE BLUR — &lt;ProgressiveBlur&gt; (5 doubling backdropFilter bands + OKLCH maskImage · native iOS
            26 scrollEdgeElement when bound to Scroll)
          </Text>
          <View class={props.narrow ? "gap-2.5" : "flex-row flex-wrap items-stretch gap-3"}>
            <Each of={PROGRESSIVE_DEMO_EDGES} key={(item) => item.edge}>
              {(item) => (
                <View class={props.narrow ? "w-full" : "min-w-56 flex-1"}>
                  <Card variant="inset" radius="modal" class="relative h-36 overflow-hidden">
                    <View class="pointer-events-none absolute inset-0 justify-between p-3">
                      <View class="flex-row items-center justify-between">
                        <View class="bg-primary size-9 rounded-full" />
                        <Text role="caption" mono tabular>
                          0123 · PROGRESSIVE
                        </Text>
                        <View class="bg-warning size-8 rounded-(--radius-control)" />
                      </View>
                      <View class="flex-row items-center justify-between gap-2">
                        <View class="bg-destructive size-7 rounded-full" />
                        <Text role="label" mono class="min-w-0 flex-1 text-center">
                          AaBbCc · 渐进模糊测试
                        </Text>
                        <View class="bg-success size-7 rounded-full" />
                      </View>
                      <View class="flex-row items-center justify-between">
                        <View class="bg-info size-8 rounded-(--radius-control)" />
                        <Text role="caption" mono tabular>
                          MASK · 5 BANDS · 20PT
                        </Text>
                        <View class="bg-primary size-9 rounded-full" />
                      </View>
                    </View>
                    <ProgressiveBlur edge={item().edge} radius={20} class={item().boxClass}>
                      <View class="gap-0.5">
                        <Text role="label" mono>
                          {item().title}
                        </Text>
                        <Text role="caption" tone="muted">
                          {item().detail}
                        </Text>
                      </View>
                    </ProgressiveBlur>
                  </Card>
                </View>
              )}
            </Each>
          </View>
        </View>
      </View>
    </Card>
  );
}

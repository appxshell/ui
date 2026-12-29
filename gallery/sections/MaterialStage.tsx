// MaterialStage: the busy backdrop of Sections 09 and 11. Text, rulers and vivid shapes make a material's blur, tint and
// refraction visible.

import { type JSX, View } from "nsh";
import { Text } from "xshell-ui";

import { Plate } from "./Plate";

/** Shared backdrop target combining crisp text, monospace rulers, stripes and vivid shapes beneath material cards. */
export function MaterialStage(props: { label: string; narrow: boolean; children: JSX.Element }) {
  return (
    <View class="gap-1.5">
      <Text role="caption" tone="muted">
        {props.label}
      </Text>
      <Plate radius="modal" class="relative overflow-hidden">
        <View class="pointer-events-none absolute inset-0 justify-between px-5 py-3">
          <View class="flex-row items-center justify-between gap-2">
            <Text role="caption" mono tabular tone="muted" numberOfLines={1}>
              OPTICAL CLARITY TARGET · 透明度 / 折射 / 颗粒噪点测试
            </Text>
            <Text role="caption" mono tabular tone="accent" numberOfLines={1}>
              AaBbCc · 0123456789 · OKLCH
            </Text>
          </View>
          <View class="relative flex-1 justify-center">
            <View class="flex-row items-center justify-around">
              <View class={props.narrow ? "bg-primary size-14 rounded-full" : "bg-primary size-20 rounded-full"} />
              <View
                class={
                  props.narrow ? "bg-info size-12 rounded-(--radius-modal)" : "bg-info size-18 rounded-(--radius-modal)"
                }
              />
              <View class={props.narrow ? "bg-success size-14 rounded-full" : "bg-success size-20 rounded-full"} />
              <View
                class={
                  props.narrow
                    ? "bg-warning size-12 rounded-(--radius-container)"
                    : "bg-warning size-18 rounded-(--radius-container)"
                }
              />
              <View
                class={props.narrow ? "bg-destructive size-14 rounded-full" : "bg-destructive size-20 rounded-full"}
              />
            </View>
            <View class="absolute inset-0 justify-center gap-1 px-2">
              <Text role={props.narrow ? "title" : "headline"} numberOfLines={1}>
                APP X SHELL · 材质透明度对比 0123456789 · LIQUID GLASS & ACRYLIC
              </Text>
              <Text role="body" numberOfLines={1}>
                The quick brown fox jumps over the lazy dog · 透过面板观察模糊、饱和度、折射、色散与颗粒噪点效果
              </Text>
            </View>
          </View>
          <View class="flex-row items-center justify-between gap-2">
            <Text role="caption" mono tabular tone="muted" numberOfLines={1}>
              1234567890 · SPECULAR RIM · BLUR · REFRACT · DISPERSION · GRAIN · LUMINOSITY
            </Text>
            <View class="shrink-0 flex-row items-center gap-1">
              <View class="bg-primary h-2.5 w-6 rounded-full" />
              <View class="bg-info h-2.5 w-6 rounded-full" />
              <View class="bg-success h-2.5 w-6 rounded-full" />
              <View class="bg-warning h-2.5 w-6 rounded-full" />
              <View class="bg-destructive h-2.5 w-6 rounded-full" />
            </View>
          </View>
        </View>

        <View
          class={
            props.narrow ? "relative gap-2.5 px-3 py-8" : "relative flex-row flex-wrap items-stretch gap-3 px-4 py-8"
          }
        >
          {props.children}
        </View>
      </Plate>
    </View>
  );
}

// Scene: what a preview lies on. A picture shows what lets it through, and gray shows an edge or a fill that is too weak.

import { type JSX, View } from "nsh";

const PICTURES = {
  dusk: "linear-gradient(150deg, oklch(0.56 0.17 262), oklch(0.36 0.14 285) 60%, oklch(0.5 0.17 330))",
  sunset: "linear-gradient(130deg, oklch(0.84 0.12 80), oklch(0.68 0.18 35) 55%, oklch(0.5 0.16 350))",
  meadow: "linear-gradient(130deg, oklch(0.9 0.08 150), oklch(0.82 0.1 200) 55%, oklch(0.8 0.09 270))",
};

export type Ground = keyof typeof PICTURES | "gray";

export function Scene(props: { ground: Ground; class?: string; children: JSX.Element }) {
  const picture = () => (props.ground === "gray" ? undefined : PICTURES[props.ground]);
  return (
    <View
      class={[
        "bg-muted border-border overflow-hidden rounded-(--radius-container) border-(length:--stroke-hairline) p-4",
        props.class ?? "",
      ].join(" ")}
      style={{ backgroundImage: picture() }}
    >
      {/* Shapes with an edge, for the blur and the bend of the glass to act on. */}
      <If when={picture()}>
        <View class="pointer-events-none absolute inset-0">
          <View
            class="absolute -top-10 left-[18%] size-36 rounded-full"
            style={{ backgroundColor: "oklch(1 0 0 / 0.22)" }}
          />
          <View
            class="absolute -bottom-14 left-[46%] size-44 rounded-full"
            style={{ backgroundColor: "oklch(0.88 0.15 90 / 0.5)" }}
          />
          <View
            class="absolute top-2 right-[6%] size-24 rounded-full"
            style={{ backgroundColor: "oklch(0.72 0.19 20 / 0.5)" }}
          />
        </View>
      </If>
      {props.children}
    </View>
  );
}

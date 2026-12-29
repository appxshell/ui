// Plate: the muted ground a section lays its previews on.

import { type JSX, View, type ViewProps } from "nsh";

export function Plate(props: {
  radius?: "container" | "modal";
  class?: string;
  style?: ViewProps["style"];
  children: JSX.Element;
}) {
  return (
    <View
      class={props.class}
      classList={{
        "bg-muted border-border border-(length:--stroke-hairline)": true,
        "rounded-(--radius-container)": props.radius !== "modal",
        "rounded-(--radius-modal)": props.radius === "modal",
      }}
      style={props.style}
    >
      {props.children}
    </View>
  );
}

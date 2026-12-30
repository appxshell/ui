// Section: one kind of component, straight on the page so that a Card in it looks as it does in an app, and the parts it is
// made of. Each part shows one component.

import { type JSX, View } from "nsh";
import { Text } from "xshell-ui";

export function Section(props: { title: string; class?: string; children: JSX.Element }) {
  return (
    <View class={["gap-6", props.class ?? ""].join(" ")}>
      <Text role="title" headingLevel={2}>
        {props.title}
      </Text>
      {props.children}
    </View>
  );
}

export function Part(props: { title: string; detail?: string; class?: string; children: JSX.Element }) {
  return (
    <View class={["min-w-0 gap-3", props.class ?? ""].join(" ")}>
      <View class="gap-0.5">
        <Text role="label" headingLevel={3}>
          {props.title}
        </Text>
        <If when={props.detail}>
          <Text role="caption" tone="muted">
            {props.detail}
          </Text>
        </If>
      </View>
      {props.children}
    </View>
  );
}

/** Previews side by side, on as many lines as they need. */
export function Row(props: { testID?: string; children: JSX.Element }) {
  return (
    <View testID={props.testID} class="flex-row flex-wrap items-center gap-3">
      {props.children}
    </View>
  );
}

/** Parts beside one another where there is room. */
export function Columns(props: { children: JSX.Element }) {
  return <View class="flex-row flex-wrap items-start gap-6">{props.children}</View>;
}

/** The width of a part in `Columns`. */
export const COLUMN = "min-w-72 flex-1";

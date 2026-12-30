// Kbd: the keys of a shortcut as key caps, in the color of the text they stand beside.

import { type StyleProp, Text, View, type ViewStyle } from "nsh";

import {
  cornerCurve,
  cx,
  fontWeightFor,
  ForegroundTokenContext,
  kbdMetrics,
  look,
  readColor,
  scaleColorAlpha,
  shortcutLabel,
} from "../core";
import { kbdLook, type KbdPart } from "./look";

export type KbdProps = {
  /** The keys as `nsh/keymap` names them: `"mod+shift+p"`. They show as the platform writes them. */
  keys: string;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

/** How much of the text color a key cap takes. */
const CAP_ALPHA = 0.12;

/** A platform writes modifiers as signs in a row, or as words with a plus between them. */
const caps = (label: string) => label.match(/[⌃⌥⇧⌘]|[^⌃⌥⇧⌘+]+/g) ?? [];

export function Kbd(props: KbdProps) {
  const inherited = ForegroundTokenContext();
  const part = (name: KbdPart) => look(kbdLook, name, {});
  const label = () => shortcutLabel(props.keys);
  const color = () => readColor(inherited?.() ?? "muted-foreground");
  const metrics = () => kbdMetrics();

  return (
    <View
      accessible
      role="text"
      accessibilityLabel={label()}
      testID={props.testID}
      class={cx(part("container"), props.class)}
      style={props.style}
    >
      <Each of={caps(label())} key="index">
        {(key) => (
          <View
            class={part("key")}
            style={{
              ...metrics(),
              borderCurve: cornerCurve(metrics().borderRadius),
              backgroundColor: scaleColorAlpha(color(), CAP_ALPHA),
            }}
          >
            <Text
              class={part("label")}
              style={{ color: color(), fontWeight: fontWeightFor("label"), numberOfLines: 1 }}
            >
              {key()}
            </Text>
          </View>
        )}
      </Each>
    </View>
  );
}

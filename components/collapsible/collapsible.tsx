// Collapsible: nsh/base Collapsible under a ListRow that opens and closes it.

import { type JSX, signal, type StyleProp, untracked, View, type ViewStyle } from "nsh";
import { Collapsible as BaseCollapsible } from "nsh/base";

import { bindPress, cx, effectiveMotionMode, iconSize, look, springMotion, springSpec } from "../core";
import { Icon } from "../icon";
import { ListRow } from "../list-row";
import { collapsibleLook } from "./look";

export type CollapsibleProps = {
  /** The row that opens and closes the content. */
  title: string;
  subtitle?: string;
  /** Before the title: an icon. */
  leading?: JSX.Element;
  /** Whether the content shows, when the app keeps it. */
  open?: boolean;
  /** Whether it shows at first. */
  defaultOpen?: boolean;
  onOpenChange?: (event: { open: boolean }) => void;
  disabled?: boolean;
  /** The content. It keeps its state while it is closed. */
  children?: JSX.Element;
  class?: string;
  style?: StyleProp<ViewStyle>;
  /** Names the region; the row takes `<testID>-trigger`. */
  testID?: string;
};

export function Collapsible(props: CollapsibleProps) {
  const inner = signal(untracked(() => props.defaultOpen ?? false));
  const open = () => props.open ?? inner();
  const toggle = () => {
    const next = !open();
    inner.set(next);
    props.onOpenChange?.({ open: next });
  };

  return (
    <BaseCollapsible
      open={open()}
      reveal={effectiveMotionMode() === "full"}
      revealSpring={springSpec("smooth")}
      content={<View class={look(collapsibleLook, "content", {})}>{props.children}</View>}
      testID={props.testID}
      class={cx(look(collapsibleLook, "container", {}), props.class)}
      style={props.style}
    >
      <ListRow
        title={props.title}
        subtitle={props.subtitle}
        leading={props.leading}
        disabled={props.disabled}
        expanded={open()}
        testID={props.testID === undefined ? undefined : props.testID + "-trigger"}
        trailing={
          <View
            style={{
              transform: [{ rotate: open() ? "180deg" : "0deg" }],
              ...springMotion("snappy", "transform"),
            }}
          >
            <Icon name="chevron-down" size={iconSize("sm")} tone="muted" />
          </View>
        }
        {...bindPress(toggle)}
      />
    </BaseCollapsible>
  );
}

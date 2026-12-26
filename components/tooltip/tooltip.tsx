// Tooltip: nsh/base Tooltip bubble (hover / keyboard focus hint on desktop; silent on touch unless controlled)
// plus TooltipTrigger convenience wrapper.

import { computed, type JSX, type StyleProp, Text, View, type ViewStyle } from "nsh";
import { Tooltip as BaseTooltip, type TooltipProps as BaseTooltipProps } from "nsh/base";

import { cx, InsideTranslucent, look, tooltipChromeProps } from "../core";
import { tooltipLook, type TooltipPart } from "./look";

export type TooltipProps = {
  /** Short hint text displayed inside the bubble. */
  label?: string;
  /** Optional keyboard shortcut hint displayed beside the label. */
  shortcut?: string;
  /** Custom content inside the tooltip bubble (overrides `label`). */
  children?: JSX.Element;
  /** Controlled open state. */
  open?: boolean | null;
  defaultOpen?: boolean;
  onOpenChange?: BaseTooltipProps["onOpenChange"];
  placement?: BaseTooltipProps["placement"];
  align?: BaseTooltipProps["align"];
  offset?: number;
  delay?: number;
  disabled?: boolean;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function Tooltip(props: TooltipProps) {
  const insideTranslucent = InsideTranslucent();
  const chrome = computed(() => tooltipChromeProps(insideTranslucent()));
  const part = (name: TooltipPart) => look(tooltipLook, name, { translucent: chrome().translucent });

  return (
    <BaseTooltip
      open={props.open}
      defaultOpen={props.defaultOpen}
      onOpenChange={props.onOpenChange}
      placement={props.placement ?? "top"}
      align={props.align ?? "center"}
      offset={props.offset ?? 6}
      delay={props.delay}
      disabled={props.disabled}
      testID={props.testID}
      class={cx(part("bubble"), props.class)}
      style={[{ paddingHorizontal: 8, paddingVertical: 4, maxWidth: 260, ...chrome().style }, props.style ?? null]}
      startingStyle={chrome().startingStyle}
      endingStyle={chrome().endingStyle}
      {...chrome().hostProps}
    >
      <InsideTranslucent.Provider value={() => chrome().translucent}>
        <If
          when={props.children}
          else={
            <>
              <Text class={part("label")}>{props.label ?? ""}</Text>
              <If when={props.shortcut}>
                <Text class={part("shortcut")}>{props.shortcut}</Text>
              </If>
            </>
          }
        >
          {(body) => <>{body()}</>}
        </If>
      </InsideTranslucent.Provider>
    </BaseTooltip>
  );
}

export type TooltipTriggerProps = Omit<TooltipProps, "children"> & {
  /** The element that displays the tooltip on hover or keyboard focus. */
  children: JSX.Element;
  /** Custom bubble content (if not using `label`). */
  content?: JSX.Element;
};

/** Convenience wrapper attaching a `<Tooltip>` to its child view. */
export function TooltipTrigger(props: TooltipTriggerProps) {
  return (
    <View
      tooltip={
        <Tooltip
          label={props.label}
          shortcut={props.shortcut}
          open={props.open}
          defaultOpen={props.defaultOpen}
          onOpenChange={props.onOpenChange}
          placement={props.placement}
          align={props.align}
          offset={props.offset}
          delay={props.delay}
          disabled={props.disabled}
          class={props.class}
          style={props.style}
          testID={props.testID}
        >
          {props.content}
        </Tooltip>
      }
    >
      {props.children}
    </View>
  );
}

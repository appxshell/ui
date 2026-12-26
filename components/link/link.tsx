// Link: nsh/base Link with `default` and `muted` variants,
// animated hover underline, and optional external indicator icon.

import { computed, type JSX, split, type StyleProp, Text, View, type ViewStyle } from "nsh";
import { Link as BaseLink, type LinkProps as BaseLinkProps } from "nsh/base";

import { cornerCurve, cx, focusRingStyle, fontWeightFor, iconSize, look, springMotion, surfaceMotion } from "../core";
import { Icon } from "../icon";
import { linkLook, type LinkPart, type LinkVariant } from "./look";

type LinkOwnProps = {
  /** Visible link text and accessible name. */
  label: string;
  /** Destination URL (optional when handled via `onPress`). */
  href?: string;
  /** Custom action when pressed. */
  onPress?: () => void;
  /** Visual role: `"default"` (accent) or `"muted"` (footer/secondary). */
  variant?: LinkVariant;
  /** Shows an external-link arrow after the label that nudges on hover. */
  external?: boolean;
  /** Custom icon after the label (overrides `external`). */
  icon?: JSX.Element;
  disabled?: boolean;
  class?: string;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
};

const LINK_KEYS = [
  "label",
  "href",
  "onPress",
  "variant",
  "external",
  "icon",
  "disabled",
  "class",
  "style",
  "accessibilityLabel",
  "testID",
  "children",
  "classList",
  "hoverStyle",
  "activeStyle",
  "focusStyle",
  "focusWithinStyle",
  "focusVisibleStyle",
  "disabledStyle",
] as const;

export type LinkProps = Omit<BaseLinkProps, (typeof LINK_KEYS)[number]> & LinkOwnProps;

export function Link(props: LinkProps) {
  const variant = () => props.variant ?? "default";
  const options = () => ({ variant: variant(), disabled: Boolean(props.disabled) });
  const part = (name: LinkPart) => look(linkLook, name, options());
  const icon = computed(() => props.icon);
  const iconTone = () => (props.disabled || variant() === "muted" ? "muted" : "accent");
  const [, rest] = split(props as BaseLinkProps & LinkOwnProps, LINK_KEYS);

  return (
    <BaseLink
      {...rest}
      href={props.href}
      onPress={props.onPress}
      disabled={props.disabled}
      accessibilityLabel={props.accessibilityLabel}
      testID={props.testID}
      class={cx(part("container"), props.class)}
      focusVisibleStyle={focusRingStyle()}
      style={[{ borderCurve: cornerCurve(), ...surfaceMotion() }, props.style ?? null]}
    >
      <View>
        <Text class={part("label")} style={{ fontWeight: fontWeightFor("label") }}>
          {props.label}
        </Text>
        <If when={!props.disabled && variant() !== "muted"}>
          <View class={part("underline")} />
        </If>
        <If when={!props.disabled}>
          <View class={part("hoverline")} style={springMotion("snappy", "transform, opacity")} />
        </If>
      </View>
      <If when={icon() || props.external}>
        <View class={part("icon")} style={springMotion("snappy", "transform")}>
          <If when={icon()} else={<Icon name="external-link" size={iconSize("sm")} tone={iconTone()} />}>
            {(el) => <>{el()}</>}
          </If>
        </View>
      </If>
    </BaseLink>
  );
}

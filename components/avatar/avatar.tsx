// Avatar: nsh/base Avatar, a person's picture or their initials. AvatarGroup: the first few of several people.

import { type JSX, type StyleProp, Text, View, type ViewStyle } from "nsh";
import { Avatar as BaseAvatar, AvatarGroup as BaseAvatarGroup, type AvatarProps as BaseAvatarProps } from "nsh/base";
import { t } from "nsh/i18n";

import { cx, fontWeightFor, iconButtonSize, look } from "../core";
import { avatarLook, type AvatarPart } from "./look";

export type AvatarProps = {
  /** Who it is: what a screen reader says, and the source of the initials. */
  name?: string;
  /** The picture. Until it has loaded, when it fails, and without one, the fallback shows. */
  src?: BaseAvatarProps["src"];
  /** Shown in place of the initials: an icon, for a team or someone without a name. */
  fallback?: JSX.Element;
  /** Side length in points (default the height of a button). */
  size?: number;
  /** Over the picture: a dot for who is online, a badge. Placed by the app. */
  children?: JSX.Element;
  /** Says more than `name`, or `""` beside a text that already names the person. */
  accessibilityLabel?: string;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

const part = (name: AvatarPart, size: number) => look(avatarLook, name, { size });

export function Avatar(props: AvatarProps) {
  const size = () => props.size ?? iconButtonSize();
  return (
    <BaseAvatar
      name={props.name}
      src={props.src}
      fallback={props.fallback}
      accessibilityLabel={props.accessibilityLabel}
      testID={props.testID}
      class={cx(part("container", size()), props.class)}
      style={[{ width: size(), height: size() }, props.style ?? null]}
      imageClass={part("image", size())}
      fallbackClass={part("fallback", size())}
    >
      {props.children}
    </BaseAvatar>
  );
}

export type AvatarGroupProps = {
  /** The people, the most relevant first. */
  people: readonly { name: string; src?: BaseAvatarProps["src"] }[];
  /** How many show; the others are counted after them (default 3). */
  limit?: number;
  /** How many people there are, when `people` holds only the first of them. */
  total?: number;
  /** Side length of each avatar in points (default the height of a button). */
  size?: number;
  /** What the group is: "Members". */
  accessibilityLabel?: string;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function AvatarGroup(props: AvatarGroupProps) {
  const size = () => props.size ?? iconButtonSize();
  const shown = () => props.people.slice(0, props.limit ?? 3);
  const total = () => props.total ?? props.people.length;
  const rest = () => total() - shown().length;
  const overlap = () => -Math.round(size() / 6);
  return (
    <BaseAvatarGroup
      limit={props.limit ?? 3}
      total={total()}
      accessibilityLabel={props.accessibilityLabel}
      testID={props.testID}
      class={cx(part("group", size()), props.class)}
      style={props.style}
      overflowClass={part("overflow", size())}
      overflowStyle={{ width: size(), height: size(), marginStart: overlap() }}
      overflowAccessibilityLabel={t("xshell-ui.morePeople", { n: rest() })}
      overflow={
        <View class={part("fallback", size())}>
          <Text class={part("count", size())} style={{ fontWeight: fontWeightFor("label") }}>
            {"+" + rest()}
          </Text>
        </View>
      }
    >
      <Each of={shown()} key="index">
        {(person, index) => (
          <Avatar
            name={person().name}
            src={person().src}
            size={size()}
            class={part("member", size())}
            style={{ marginStart: index() === 0 ? 0 : overlap() }}
          />
        )}
      </Each>
    </BaseAvatarGroup>
  );
}

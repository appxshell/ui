<!-- Generated from docs/reference/avatar.md by `bun run fix`. Do not edit by hand. -->

# Avatar

A person's picture or initials (`Avatar`), and the first few of several people (`AvatarGroup`) (`xshell-ui`).

## Usage

Show who something is from or about: an author, an assignee, the signed-in account, a team. Without a picture, while it loads and when it fails, the initials of `name` show. For a team or someone without a name, pass an icon as `fallback`.

Beside a text that already names the person, pass `accessibilityLabel=""`, so a screen reader does not say the name twice. The avatar takes no press: to open a profile, put it in a `ListRow` with `onPress`, or use it as the trigger of a `Menu`.

`AvatarGroup` overlaps the first `limit` people and counts the others. When `people` holds only the first of many, pass the full number as `total`.

Search terms: avatar, profile picture, user image, initials, facepile, members.

## When not to use

| Need                              | Use instead |
| --------------------------------- | ----------- |
| A photo or illustration           | NSH `Image` |
| A symbol for a thing or an action | `Icon`      |
| A status or a count               | `Badge`     |

## API

### `AvatarProps`

| Name                       | Type                     | Default                | Description                                                                           |
| -------------------------- | ------------------------ | ---------------------- | ------------------------------------------------------------------------------------- |
| `name`                     | `string`                 | —                      | Who it is: what a screen reader says, and the source of the initials.                 |
| `src`                      | `BaseAvatarProps["src"]` | —                      | The picture. Until it has loaded, when it fails, and without one, the fallback shows. |
| `fallback`                 | `JSX.Element`            | the initials           | Shown in their place: an icon.                                                        |
| `size`                     | `number`                 | the height of a button | Side length in points. The initials take a step of the type scale that fits.          |
| `children`                 | `JSX.Element`            | —                      | Over the picture: a dot for who is online. Placed by the app.                         |
| `accessibilityLabel`       | `string`                 | `name`                 | Says more than `name`, or `""` beside a text that names the person.                   |
| `class`, `style`, `testID` | —                        | —                      | Styling and test hooks.                                                               |

### `AvatarGroupProps`

| Name                       | Type                                | Default                | Description                                                            |
| -------------------------- | ----------------------------------- | ---------------------- | ---------------------------------------------------------------------- |
| `people`                   | `readonly { name: string; src? }[]` | required               | The people, the most relevant first.                                   |
| `limit`                    | `number`                            | `3`                    | How many show; the others are counted after them.                      |
| `total`                    | `number`                            | the length of `people` | How many people there are, when `people` holds only the first of them. |
| `size`                     | `number`                            | the height of a button | Side length of each avatar in points.                                  |
| `accessibilityLabel`       | `string`                            | —                      | What the group is: "Members".                                          |
| `class`, `style`, `testID` | —                                   | —                      | Styling and test hooks.                                                |

## Examples

```tsx
import { Avatar, AvatarGroup, ListRow } from "xshell-ui";

<ListRow
  title="Ada Lovelace"
  subtitle="Owner"
  leading={<Avatar name="Ada Lovelace" src={photo()} accessibilityLabel="" />}
  onPress={openProfile}
/>;

<AvatarGroup accessibilityLabel="Members" people={members()} total={48} />;
```

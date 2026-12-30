# Avatar

The spec summary for Avatar and AvatarGroup, as growth rule 3 asks. The design spec's row is in
[components.md](../../../docs/design/components.md) ("Atoms v0").

## Wraps

nsh/base `Avatar` and `AvatarGroup`, which load the picture, make the initials and count who is left out.

## Parts

| Part        | What it is                                                      |
| ----------- | --------------------------------------------------------------- |
| `container` | The round box of the picture; keeps its size in a row           |
| `image`     | The picture, cropped to fill the box                            |
| `fallback`  | The initials or an icon, on `secondary`                         |
| `group`     | The row of a group                                              |
| `member`    | The line in the color of the page around each avatar of a group |
| `overflow`  | The last circle of a group, the size of the others              |
| `count`     | How many are left out: "+5"                                     |

## Props

The props are in [avatar.md](../../../docs/reference/avatar.md).

## Looks

- Side: the height of a button, or `size`.
- The initials take the step of the type scale that fits: caption, label from 40 points, title from 56, display from 80.
- In a group each avatar covers a sixth of the one before it, so its initials stay whole.

## Acceptance

1. Shows initials without a picture and when it fails.
2. Is an image named after the person, and quiet beside their name.
3. A group counts the people it does not show.
4. Every avatar of a group has one size, and they overlap.

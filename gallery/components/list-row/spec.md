# ListRow

The spec summary for ListRow, as growth rule 3 asks. The design spec's rows are in
[components.md](../../../docs/design/components.md) ("Atoms v0", "Atom roles, states and keys").

## Wraps

nsh/base `Button`. ListRow is the only atom that holds a selected state: the current item, through nsh/base Button's
`selected`. Rows live in an NSH `List` or `Scroll`, which owns arrow keys and virtualization; ListRow adds no keys.

## Parts

| Part        | What it is                                         |
| ----------- | -------------------------------------------------- |
| `container` | The pressable row: inset background, radius, focus |
| `leading`   | An optional icon or avatar before the text         |
| `content`   | The column holding the title and the subtitle      |
| `title`     | The first line                                     |
| `subtitle`  | An optional second line                            |
| `trailing`  | An optional value or badge after the text          |
| `accessory` | An optional mark at the end, such as a chevron     |

## Props

| Prop                               | Type          | Default  |
| ---------------------------------- | ------------- | -------- |
| `title`                            | `string`      | required |
| `subtitle`                         | `string`      | none     |
| `leading`, `trailing`, `accessory` | `JSX.Element` | none     |
| `selected`, `disabled`             | `boolean`     | `false`  |
| `onPress`                          | `() => void`  | none     |
| `accessibilityLabel`, `testID`     | `string`      | none     |

## Looks

- Least height is `control-lg`; the row grows with its text and never truncates it.
- The background is inset `space-item-inset` from the list's edge, `space-item-x` from the text, with `radius`.
- Hover draws `accent` and press `accent-active`; selected draws `selection` and keeps it under the pointer; focus follows the `focus` switch.
- Title is the `text-body` step in `foreground`; subtitle the `text-detail` step in `muted-foreground`.
- Disabled is drawn at 50% opacity.

## Acceptance

1. It is reported as a button named by its title and subtitle.
2. A press runs the action once.
3. On the desktop, Tab reaches it and Return presses it.
4. Selected is reported selected and drawn with a fill; a row at rest draws none.
5. Disabled takes no press and is reported disabled.
6. A long title wraps instead of truncating.
7. The subtitle sits under the title.
8. Pointer sizing on the desktop (32 points least), touch sizing on a phone (48 points).
9. Shell UI and Apple change values only: radius 6 and 8.

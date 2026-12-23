# Button

The spec summary for Button, as growth rule 3 asks: parts, states, keys and acceptance items. The design spec's rows
for Button are in [components.md](../../../docs/design/components.md) ("Atoms v0", "Atom roles, states and keys").

## Wraps

nsh/base `Button`. Button performs its action once per press and never exposes a `selected` API; stateful on/off or
held selection belongs to `Toggle` / `ToggleGroup`.

## Parts

| Part        | What it is                                   |
| ----------- | -------------------------------------------- |
| `container` | The pressable box: fill, edge, radius, focus |
| `label`     | The text                                     |
| `icon`      | An optional icon before the label            |

## Props

| Prop                                                | Type                                                                | Default       |
| --------------------------------------------------- | ------------------------------------------------------------------- | ------------- |
| `label`                                             | `string`                                                            | required      |
| `onPress`                                           | `() => unknown`                                                     | none          |
| `variant`                                           | `"primary" \| "secondary" \| "outline" \| "ghost" \| "destructive"` | `"secondary"` |
| `material`                                          | `boolean \| Material \| MaterialOptions`                            | none (solid)  |
| `icon`                                              | `JSX.Element`                                                       | none          |
| `expanded`                                          | `boolean` (anchored popup trigger only, `aria-expanded`)            | `false`       |
| `disabled`, `busy`                                  | `boolean`                                                           | `false`       |
| `accessibilityLabel`, `accessibilityHint`, `testID` | `string`                                                            | none          |

`primary` is the one main action of a view, filled with the accent; `secondary` is a neutral fill; `ghost` has no fill
until hovered or pressed; `destructive` fills with the destructive color. A busy button refuses presses and is
announced busy.

## Looks

- Height is `control-md` (pointer vs touch sizing from the active theme); the hit target reaches `hit-min` through `hitSlop`, without changing the visible size.
- Radius is `button-radius`, continuous corners. Label is the `text-label` step at `font-weight-label`.
- Pressed: the fill deepens and, behind `motion-safe:`, the button scales to `press-scale` over `duration-instant`.
- Focus follows the `focus` switch: a `ring` of `focus-ring-width` in `ring`, or an `underline`.
- `control-inset: inset` adds an inner shadow to the secondary fill.
- Disabled is drawn at 50% opacity; busy at 70%.

## Acceptance

1. It is reported as a button named by its label.
2. A press runs the action once.
3. On the desktop, Tab reaches it and Return presses it.
4. Disabled takes no press, is reported disabled and is drawn dimmed.
5. Busy is reported busy and takes no press.
6. The four variants draw four different fills; plain draws none at rest.
7. Shell UI and Apple change values only: Shell UI's radius is 6, Apple's 8.
8. Pointer sizing on the desktop (28 points for `md`), touch sizing on a phone (44 points).
9. Dark appearance changes the fill.
10. Touch capsule buttons take wider horizontal padding than ghost and desktop buttons.
11. `material` renders translucent glass orthogonally to `variant` without breaking presses or roles, and degrades cleanly under High Contrast or `Preferences.material.enabled === false`.

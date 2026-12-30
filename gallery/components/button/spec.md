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

| Prop                                                | Type                                                     | Default       |
| --------------------------------------------------- | -------------------------------------------------------- | ------------- |
| `label`                                             | `string`                                                 | required      |
| `onPress`                                           | `() => unknown`                                          | none          |
| `variant`                                           | `"primary" \| "secondary" \| "ghost" \| "destructive"`   | `"secondary"` |
| `glass`                                             | `boolean \| "clear"`                                     | `false`       |
| `icon`                                              | `JSX.Element`                                            | none          |
| `expanded`                                          | `boolean` (anchored popup trigger only, `aria-expanded`) | `false`       |
| `disabled`, `busy`                                  | `boolean`                                                | `false`       |
| `accessibilityLabel`, `accessibilityHint`, `testID` | `string`                                                 | none          |

`primary` is the one main action of a view, filled with the accent; `secondary` is a neutral fill; `ghost` has no fill
until hovered or pressed; `destructive` fills with the destructive color. A busy button refuses presses, is
announced busy and keeps the keyboard focus: a disabled one gives it up.

## Looks

- Height is `control-md` (pointer vs touch sizing from the active theme); the hit target reaches `hit-min` through `hitSlop`, without changing the visible size.
- Radius is `button-radius`, continuous corners. Label is the `text-label` step at `font-weight-label`.
- Pressed: the fill deepens, except where a theme leaves a raised button's as it is, and, behind `motion-safe:`, the button grows to `press-scale` on the theme's `press`, a spring.
- Focus follows `focusStyle`. It is an outline, which no shadow of the surface hides; WinUI's double frame is a shadow of its own.
- `control-inset: inset` adds an inner shadow to the secondary fill.
- Disabled is drawn at 50% opacity; busy at 70%.

## Acceptance

1. It is reported as a button named by its label.
2. A press runs the action once.
3. On the desktop, Tab reaches it and Return presses it.
4. Disabled takes no press, is reported disabled and is drawn dimmed.
5. Busy is reported busy, takes no press and stays in the Tab order.
6. The four variants draw four different fills; plain draws none at rest.
7. Themes change values only, such as the radius: Shell UI's button is a capsule.
8. Pointer sizing on the desktop (32 points for `md`), touch sizing on a phone (44 points).
9. Dark appearance changes the fill.
10. Touch capsule buttons take wider horizontal padding than ghost and desktop buttons.
11. The refs of both buttons focus their controls.
12. The remaining `nsh/base` props pass through, and disabled and busy still block presses.
13. Glass is translucent in the color of its variant, and clear glass lets more through.
14. Under high contrast glass has its solid fill back.
15. In Shell UI and Apple no variant has a line of its own at rest; high contrast gives a quiet button one.
16. Right to left, the smaller room stays on the side of the icon (`language` tests).
17. The focus stays on a button while its action runs and after it.

# Interaction, Motion, Overlays and Accessibility

This page settles the interaction, motion, overlay selection and accessibility rules listed in the
[Design overview](README.md). Behavior itself comes exclusively from `nsh/base` and NSH primitives (decision 0001);
this page defines the visual and structural contract every component honors on top of it.

## 1. Eight-state priority matrix

Every interactive control renders states using shared helpers (`components/core/classes.ts`) so one state looks identical across
the entire library (P1-6). Higher rows override lower rows when multiple states coincide:

| Priority | State         | NSH selector / prop                | Visual rule                                                                                                    | Screen reader          |
| -------- | ------------- | ---------------------------------- | -------------------------------------------------------------------------------------------------------------- | ---------------------- |
| 1        | Disabled      | `disabled:`                        | `opacity-50`; suppresses hover, active and focus styling                                                       | `disabled: true`       |
| 2        | Busy          | `aria-busy:`                       | `opacity-70`; presses refused, focus kept; optional `Spinner`                                                  | `busy: true`           |
| 3        | Read-only     | `readOnly` prop                    | Recessed `muted` fill, transparent border, focus ring suppressed                                               | `readonly`             |
| 4        | Invalid       | `invalid` prop                     | `border-destructive`, and focus in `destructive`                                                               | `invalid: true`        |
| 5        | Active        | `active:`                          | `accent-active`, one step deeper than hover; tactile controls also grow to `press-scale` behind `motion-safe:` | —                      |
| 6        | Hover         | `hover:`                           | `accent` on a quiet control, 90% of the fill on one in the color of its role, a denser fill on glass           | —                      |
| 7        | Focus-visible | `focus-visible:` / `focus-within:` | Halo, ring, double frame or underline, per `focusStyle`; one form for all fields                               | Focused                |
| 8        | Selected      | `selected:` / `checked:`           | Quiet `selection` fill or semantic mark per `listSelectedMark` or `menuSelectedMark`                           | `selected` / `checked` |

- **What is chosen keeps its fill.** Hover and press leave a selected row, a pressed toggle and the plate of a segment as
  they are, so the choice never fades under the pointer. A row marked by a bar, as WinUI's, is the exception: its fill
  says "row", the bar says "chosen".
- **On glass, hover makes the color denser,** or lays a 6% veil of `foreground` over the system's own glass. A press goes further. A button
  grows as a solid one does; a field never scales.
- **A toggle that is on has one mark.** Where the theme raises its buttons that is the plate of a chosen segment, in a track,
  by itself and in a toolbar alike. In a theme with flat buttons only a track shows the plate; elsewhere it would be lost on the page, so
  the fill is `selection`. `outline` has a line while it is off, `ghost` has none. Where tracks are sunk, as in Shell UI,
  `outline` is a hollow instead, on and off, and the plate lies in it.
- **Fields share one focus.** Text fields, select triggers and date fields stand in one column, so they show the same
  one, in `primary-ink`. Only a theme with a double frame gives its triggers that of a button, as WinUI does.
- **Fields answer the pointer alike.** Where the system's text field keeps still, as Apple's and Material's do, only the
  triggers change; elsewhere both take the same fill.
- **A trigger rests while its list or calendar is open.** It keeps its resting fill under the pointer, so it matches the
  panel below it.
- **In an open list the row under the pointer or the keyboard has the fill, and a check marks the chosen one.** Material
  and WinUI add the fill their system gives a chosen option.
- **A disabled control fades once,** as a whole. Its parts are not faded again.

## 2. Keyboard, focus and IME rules

- **Full keyboard reachability:** every interactive control is reachable via Tab (or arrow keys inside roving-focus
  groups: RadioGroup, SegmentedControl, Menu, Toolbar).
- **Single Tab stop per group:** roving-focus groups take one Tab stop; arrows move focus inside the group.
- **IME composition protection:** Return never submits a `Input` while an IME composition session is active (handled
  by `nsh/base` `Input`).
- **One Escape, one layer:** pressing Escape closes only the topmost open overlay and returns focus to its trigger.
- **Focus never vanishes:** when an item is deleted or a dialog closes, focus moves deterministically to the next item
  or back to the opener. A list belongs to the app, so the app moves it there: `gallery/recipes/GroupedList.tsx` shows how.
- **Busy keeps the focus, disabled gives it up.** A control whose own action runs is `busy`, never `disabled` for that time, or the keyboard
  user starts again from the top of the page.
- **Focus is an outline.** A shadow of the surface, such as that of a raised button, would replace a ring that is itself a shadow. Only the
  double frame of WinUI is one, and it brings the shadow of the surface along. The gate holds this.
- **A popover does not take the focus** when it opens, because the page around it stays in use. One with a form focuses its first field from `onOpen`.

## 3. Motion choreography

Components request motion only by semantic role (`duration` × `curve` or `spring`); themes provide the numbers. All
animated classes sit behind `motion-safe:`.

| Semantic event                             | Duration token    | Curve / spring      | Notes                                                                                                      |
| ------------------------------------------ | ----------------- | ------------------- | ---------------------------------------------------------------------------------------------------------- |
| Press / tap feedback                       | Physics-timed     | `press`             | Fill shift; the control grows to `press-scale`, the system's own glass by itself                           |
| Hover, check, row selection                | `duration-fast`   | `standard`          | Color/opacity only; never layout jitter                                                                    |
| An icon that turns into another            | `duration-base`   | `standard`          | The old one shrinks to a quarter and fades as the new one grows in its place; a change of color only fades |
| Placeholders giving way to content         | Physics-timed     | `smooth`            | Opacity only, the two crossing; placeholders are as high as what comes, so nothing moves                   |
| Popover, Menu, Select                      | Physics-timed     | `smooth`            | Opacity, scale and offset of `popupEnter`, out of the trigger; leaves half as far as it came               |
| Tooltip                                    | `tooltipDuration` | ease-out            | Opacity and the scale of `popupEnter`, in place                                                            |
| Dialog, Sheet                              | Physics-timed     | `smooth`            | `dialogEnter` for a Dialog; the scrim fades in sync; a Sheet follows the finger                            |
| Theme switch                               | `duration-slower` | `standard`          | Instant for OS appearance/accent changes                                                                   |
| Drag, fling, a plate or thumb that travels | Physics-timed     | `smooth` / `snappy` | Interruptible velocity transfer                                                                            |
| Tiny toggle / confirmation detent          | Physics-timed     | `bouncy`            | Never used on panels, dialogs or large surfaces                                                            |

- **A popup grows out of what opened it.** It scales from the corner or the edge at its trigger and moves away from it, on
  whichever side it found room; reading from right to left mirrors the corner. A Tooltip and the calendar of a DateTimeInput
  grow in place, since nsh/base does not tell the side they are on. A bottom sheet slides up and has no trigger to grow from.
- **Every control grows under a press, in every theme.** It is the feel of the system's interactive glass: a button, Toggle, checkbox or
  radio gets a little larger and comes back on a spring with a little bounce. On the host's own glass the system does this, and ui does
  not scale it too. `glassEffect: "interactive"` is not put under a solid control: it adds a second edge and a fill to what has none.
  A choice card, a row and a field do not grow, since they are too wide for it.
- **Whatever opens can be turned back midway.** Overlays run on a spring without bounce, so closing one that is still
  opening goes on from where it is. Every theme uses `smooth` for this; only the distances differ.

**Every new or changed page has a motion inventory,** written in its design page or its pull request before the code. It has a line
for each of these: press and hover; icons and texts that change; a selected item that moves; content that arrives or leaves;
surfaces that open and close; layout that the user changes; drags and flings; loading and progress; what is live. Each line
names the component or the function and token above, and what happens under Reduce Motion, and is checked in the running app.
"No motion" is an answer when it has a reason; "everything fades in" is not one.

**Reduce Motion:** all translations, scales and springs turn off; state changes degrade to an instant switch or a
`duration-instant` opacity fade. Icons that turn into another switch at once. `Spinner` and `Skeleton` remain static indicators rather than looping motion.

## 4. Overlay selection and responsive form

Choose an overlay strictly by the user's relationship to underlying context:

```mermaid
flowchart TD
  Q1{"Needs user decision\nto continue?"}
  Q1 -- Yes --> Q2{"A question, or\na task?"}
  Q2 -- Question --> AlertDialog["AlertDialog (layer: modal)\nCentered, starts on Cancel, needs an answer"]
  Q2 -- Short task --> Dialog["Dialog (layer: modal)\nCentered, can be left at any time"]
  Q2 -- Task / Mobile flow --> Sheet["Sheet (layer: modal)\nBottom drawer (touch) / Side sheet (pointer)"]
  Q1 -- No --> Q3{"Transient feedback\nwithout blocking?"}
  Q3 -- Yes --> Toast["Toast (layer: float)\nCorner (pointer) / Top-bottom (touch)"]
  Q3 -- No --> Q4{"Command list,\nrich panel, or hint?"}
  Q4 -- Commands --> Menu["Menu (layer: float)\nAnchored menu / Action sheet"]
  Q4 -- Rich panel --> Popover["Popover (layer: float)\nAnchored / Bottom sheet on narrow touch"]
  Q4 -- Pointer hint --> Tooltip["Tooltip (layer: float)\nHover & keyboard focus only; omitted on touch"]
```

- **On Windows a web view covers what floats over it.** NSH shows it in a window of its own, so a Dialog, Menu or Toast
  drawn there lies under the page. Place a Toast clear of it, and take the web view off the screen while a modal is open.

## 5. Forms, feedback and destructive confirmation

- **Names of controls:** a `FieldLabel` names the control in its `Field`, and pressing it focuses that control or toggles a `Checkbox` or `Switch`. It is
  never a keyboard stop or an announced button. A disabled field dims control and texts, not the container.
- **Validation timing:** validate on blur (`onBlur` of the text fields) or submit (never flash red errors on the first keystroke); clear an error as
  soon as the value becomes valid. Help goes in `FieldDescription`, what is wrong in `FieldError`, which takes its place.
- **Wait-time feedback thresholds:**
  - `< 150 ms`: no loading indicator (feels instant).
  - `150 ms – 1 s`: inline `Spinner` or `Button` `busy` state.
  - `> 1 s`: `Skeleton` matching final layout or determinate `Progress` with a cancel path when possible.
- **Unsaved work:** while there is any, a dialog, sheet or popover refuses to close and asks in an `AlertDialog`.
- **Destructive actions (three tiers):**
  1. _Reversible_ (archive, mute, hide): execute immediately + `Toast` with Undo.
  2. _Costly or shared_ (delete session, revoke paired device): `AlertDialog` naming the target, with a `destructive`
     button named after the action.
  3. _Irreversible / high impact_ (wipe keys, delete workspace): `AlertDialog` with a word to type first
     (`confirmDisabled`).

## 6. Accessibility and system preferences checklist

Every release verifies five preferences across built-in themes:

1. **Appearance (Light / Dark):** automatic via NSH `colorScheme`, overridable per app setting.
2. **High contrast (`contrast-high`, in-app `contrast: "high"`; NSH reports no Increase Contrast):** body text ≥ 7:1, heavier borders (`border`, `line`, `input`), all glass
   surfaces automatically drawn solid.
3. **Reduce Motion:** all transitions behind `motion-safe:`; static `Spinner` / `Skeleton` fallback.
4. **Reduce Transparency:** NSH does not report it. An app offers high contrast instead, which draws every layer and all glass solid.
5. **Dynamic Type / Text Scale:** containers expand cleanly up to 200% with no clipped labels.

## 7. Languages and reading direction

One preference, `Preferences.locale`, sets the language of the app: its texts, built-in words, the names of days and months, and reading direction.
How a date and a time are written is a setting of the system, not of the language.

- **Start and end mirror.** In a right-to-left language rows, padding, icons beside text and the knob of a Switch change sides,
  Progress and Slider fill from the right, and chevrons turn around. Look files say `start` and `end`, not `left` and `right`.
- **A named side stays.** `side="left"` of a Sheet and `edge="left"` of a Panel are the physical edges; an app that wants the leading edge picks
  the side by the reading direction.
- **What reads the same everywhere stays left to right:** digits, times, key names, code, addresses and color values.
- **Short dates and times are written as the system writes them.** Someone who set `24.12.2026` and a 24-hour clock sees both in every
  app, whatever language the app is in. A date with its weekday or its month in words has no such setting and follows the language.
- **Texts grow.** A translation can be much longer than the English, so a control takes the width of its text, and none has a
  fixed width for a word.

## 8. Touch and gestures

- **No action is only a gesture.** Whatever a swipe, long press or pull does is also in a button or a menu, because a mouse,
  a keyboard and a screen reader cannot make the gesture.
- **Pull to refresh:** use the system's indicator, through `refreshing` and `onRefresh` of NSH `Scroll` or `List`. A mouse does not pull, so
  the desktop and the Web also get a button or a shortcut.
- **Actions of a row:** a `ContextMenu` (secondary click or long press), the same actions in a visible `Menu` or on the page the row
  opens, and `accessibilityActions` on the row. Swipe actions are not offered until NSH has them.
- **Taps while the keyboard is up:** a `Scroll` with fields in it sets `keyboardShouldPersistTaps="handled"`, so the first tap on a
  button counts. A Dialog does so for its own body.
- **Drags follow the finger** and can be turned back until it lifts. What a drag sets, such as a Slider or a Resizable, can also be
  set with the keys.
- **What is dragged fades in its place, and a copy follows the pointer** on the surface of what floats. A line in the gap says it goes between two
  rows, an outline that it goes into one. Neither moves a row, and there is none where letting go would change nothing.
- **An order set by a drag has "Move up" and "Move down"** in the menu of the row and in its `accessibilityActions`, and the new place is announced.
  `gallery/recipes/ReorderList.tsx` shows it.
- **Selected text has the system's color,** in a field and on a page alike. An app that needs another sets `selection:bg-*` once, on the
  outermost `selectable` View, never on one text among several: the selection runs across them.

## 9. Haptics and sound

- **ui plays the haptics of its controls** through `haptic`, on phones and only while `Preferences.haptics` is on. An app calls it for
  its own events and never a second time for a control's.
- **No sound by default.** ui plays none, and an app adds one only for an event that is worth it, such as a finished call.
- **A sound confirms what the eye has already seen** and never carries a meaning alone: with the sound off, everything is still clear.
  It plays when the change is done, and never on hover, a keystroke, streamed text or a number that keeps changing.
- **Few, short and quiet:** one small family, chosen by the event and not by the control, loaded ahead and quieter than the
  system's own. The user can turn it off in the app.

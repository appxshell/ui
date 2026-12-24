# Interaction, Motion, Overlays and Accessibility

This page settles the interaction, motion, overlay selection and accessibility rules listed in the
[Design overview](README.md). Behavior itself comes exclusively from `nsh/base` and NSH primitives (decision 0001);
this page defines the visual and structural contract every component honors on top of it.

## 1. Eight-state priority matrix

Every interactive control renders states using shared helpers (`components/core/classes.ts`) so one state looks identical across
the entire library (P1-6). Higher rows override lower rows when multiple states coincide:

| Priority | State         | NSH selector / prop                | Visual rule                                                                          | Screen reader          |
| -------- | ------------- | ---------------------------------- | ------------------------------------------------------------------------------------ | ---------------------- |
| 1        | Disabled      | `disabled:`                        | `opacity-50`; suppresses hover, active and focus styling                             | `disabled: true`       |
| 2        | Busy          | `aria-busy:`                       | `opacity-70`; presses refused; optional `Spinner`                                    | `busy: true`           |
| 3        | Read-only     | `readOnly` prop                    | Recessed `muted` fill, transparent border, focus ring suppressed                     | `readonly`             |
| 4        | Invalid       | `invalid` prop                     | `border-destructive` + `ring-destructive` when focused                               | `invalid: true`        |
| 5        | Active        | `active:`                          | Deepened fill + `scale(press-scale)` behind `motion-safe:` over `duration-instant`   | —                      |
| 6        | Hover         | `hover:`                           | Subtle neutral shift (`accent`) or 90% primary fill                                  | —                      |
| 7        | Focus-visible | `focus-visible:` / `focus-within:` | `focus-ring-width` ring in `ring` (`ring-offset-2`), or underline per `focus` switch | Focused                |
| 8        | Selected      | `selected:` / `checked:`           | Quiet `selection` fill or semantic mark per `selected-mark` switch                   | `selected` / `checked` |

## 2. Keyboard, focus and IME rules

- **Full keyboard reachability:** every interactive control is reachable via Tab (or arrow keys inside roving-focus
  groups: RadioGroup, Tabs, SegmentedControl, Menu, Toolbar).
- **Single Tab stop per group:** roving-focus groups take one Tab stop; arrows move focus inside the group.
- **IME composition protection:** Return never submits a `TextField` while an IME composition session is active (handled
  by `nsh/base` `Input`).
- **One Escape, one layer:** pressing Escape closes only the topmost open overlay and returns focus to its trigger.
- **Focus never vanishes:** when an item is deleted or a dialog closes, focus moves deterministically to the next item
  or back to the opener.

## 3. Motion choreography

Components request motion only by semantic role (`duration` × `curve` or `spring`); themes provide the numbers. All
animated classes sit behind `motion-safe:`.

| Semantic event                    | Duration token     | Curve / spring      | Notes                                                   |
| --------------------------------- | ------------------ | ------------------- | ------------------------------------------------------- |
| Press / tap feedback              | `duration-instant` | `press`             | `scale(press-scale)` + fill shift                       |
| Hover, check, row selection       | `duration-fast`    | `standard`          | Color/opacity only; never layout jitter                 |
| Popover, Menu, Tooltip, Select    | `duration-base`    | `enter` / `exit`    | Opacity + `0.97 → 1` scale from trigger; exit is faster |
| Dialog, Sheet, expand/collapse    | `duration-slow`    | `enter` / `exit`    | Scrim fades in sync; Sheet follows drag with `smooth`   |
| Theme switch                      | `duration-slower`  | `standard`          | Instant for OS appearance/accent changes                |
| Drag, fling, Sheet release        | Physics-timed      | `smooth` / `snappy` | Interruptible velocity transfer                         |
| Tiny toggle / confirmation detent | Physics-timed      | `bouncy`            | Never used on panels, dialogs or large surfaces         |

**Reduce Motion:** all translations, scales and springs turn off; state changes degrade to an instant switch or a
`duration-instant` opacity fade. `Spinner` and `Skeleton` remain static indicators rather than looping motion.

## 4. Overlay selection and responsive form

Choose an overlay strictly by the user's relationship to underlying context:

```mermaid
flowchart TD
  Q1{"Needs user decision\nto continue?"}
  Q1 -- Yes --> Q2{"Quick confirmation\nor multi-field task?"}
  Q2 -- Quick --> Dialog["Dialog (layer: modal)\nCentered + scrim + focus trap"]
  Q2 -- Task / Mobile flow --> Sheet["Sheet (layer: modal)\nBottom drawer (touch) / Side sheet (pointer)"]
  Q1 -- No --> Q3{"Transient feedback\nwithout blocking?"}
  Q3 -- Yes --> Toast["Toast (layer: float)\nCorner (pointer) / Top-bottom (touch)"]
  Q3 -- No --> Q4{"Command list,\nrich panel, or hint?"}
  Q4 -- Commands --> Menu["Menu (layer: float)\nAnchored menu / Action sheet"]
  Q4 -- Rich panel --> Popover["Popover (layer: float)\nAnchored / Bottom sheet on narrow touch"]
  Q4 -- Pointer hint --> Tooltip["Tooltip (layer: float)\nHover & keyboard focus only; omitted on touch"]
```

## 5. Forms, feedback and destructive confirmation

- **Field labels and names:** `Field` labels name wrapped controls that have no own label (`Switch`/`Checkbox` keep their own visible label or `accessibilityLabel`). Pressing a label focuses the sole registered target or toggles a sole `Switch`/`Checkbox`; disabled fields suppress activation. The label itself is never a keyboard stop or announced button, the required mark is hidden from assistive tech, and disabled fields dim controls and copy rather than the container.
- **Validation timing:** validate on blur or submit (never flash red errors on the first keystroke); clear an error as
  soon as the value becomes valid. Attach descriptions and errors via `Field` (`accessibilityDescribedBy`).
- **Wait-time feedback thresholds:**
  - `< 150 ms`: no loading indicator (feels instant).
  - `150 ms – 1 s`: inline `Spinner` or `Button` `busy` state.
  - `> 1 s`: `Skeleton` matching final layout or determinate `Progress` with a cancel path when possible.
- **Destructive actions (three tiers):**
  1. _Reversible_ (archive, mute, hide): execute immediately + `Toast` with Undo.
  2. _Costly or shared_ (delete session, revoke paired device): `Dialog` (`alertdialog`) naming the target and using a
     `destructive` action button.
  3. _Irreversible / high impact_ (wipe keys, delete workspace): `Dialog` requiring explicit typed confirmation.

## 6. Accessibility and system preferences checklist

Every release verifies five preferences across built-in themes:

1. **Appearance (Light / Dark):** automatic via NSH `colorScheme`, overridable per app setting.
2. **High contrast (`contrast-high`, in-app `contrast: "high"`; NSH reports no Increase Contrast):** body text ≥ 7:1, heavier borders (`border`, `line`, `input`), all glass
   surfaces automatically drawn solid.
3. **Reduce Motion:** all transitions behind `motion-safe:`; static `Spinner` / `Skeleton` fallback.
4. **Transparency off (in-app `material.enabled: false`; NSH reports no Reduce Transparency):** every material draws
   solid.
5. **Dynamic Type / Text Scale:** containers expand cleanly up to 200% with no clipped labels.

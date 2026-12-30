# Shell UI and the App X Shell Visual Language

Shell UI (`app.xshell.theme.shellui`) is the visual expression of the **App X Shell** brand across every surface the
organization ships: native apps built on `ui.xshell` (DSH Shell, Link Shell, and future shells), the `xshell.app`
websites and documentation, and shared brand assets.

Where platform themes (Apple, WinUI, Material) disappear into the host operating system, Shell UI gives the entire
App X Shell family one unmistakable identity without sacrificing native interaction or accessibility.

## 1. Brand temperament: Ink on Gray · Lit Glass · Product Seal

Three ideas hold the whole visual language together across apps, sites and tooling:

1. **Ink on gray, never harsh.**
   - In light appearance the page is a light gray (lightness 0.92), cards and overlays are a little lighter (0.953 and 0.962)
     and ink is near black (`oklch(0.16 0 0)`). No surface is white: white is left to the controls, which rise from the gray.
   - The gray takes the hue of the product color, so faintly (chroma 0.002 at most) that it still reads as gray. With `ink`
     it is a pure gray.
   - In dark appearance the page is a dark gray (lightness 0.195), every layer above it is lighter, except window chrome, which
     lies darker than the page, and text is near white (`oklch(0.985 0 0)`).
   - Lines and quiet fills are thin veils of that ink, so they take the tone of what they lie on.
2. **Lit glass (chrome lets the page through, and light falls from above).**
   - Bars, sidebars and floating tools are about half see-through, over a 26-point blur.
   - What rises from the page, a control, a card or an overlay, has a bright top edge and a soft shadow, and no line around it. A
     track set into it has the shadow inside, and in light the page catches the light below it. The filled part of a slider and of a progress bar
     is too thin for light: it is plain color. A spinner is the same track bent into a ring, with a plain arc in it.
   - Docked chrome lets the page through. What floats over the page (a popup, a menu, a floating tool) lets through only a hint of its
     color, 14%, over the same blur, so its text stays easy to read. Cards, dialogs and sheets are opaque.
   - Controls are solid. An app draws one as glass with `glass` where it floats over content (decision 0020).
3. **One Product Seal (90% ink and gray, 10% solid product color).**
   - Each shell carries exactly one solid product color from `brand/products.json` of `appxshell/xshell.app` (no
     gradients, never two product colors in one view).
   - Like a red seal stamped onto paper, the product color marks only what deserves immediate attention: the single
     primary action, active selection indicator, keyboard focus ring, text caret, and on-state toggles.
   - An app or site with no product color uses `ink` itself, keeping a calm editorial tool tone.
   - Product colors are graphic accents: small text never reads directly in a raw product color unless `primary-ink`
     passes legibility checks.

## 2. Theme policy across the organization

- **Library default (`ui.xshell`):** stays native by default (P0-1). Calling `applyTheme()` with no arguments picks the
  platform theme on macOS, iOS, Windows and Android, and Shell UI on Linux, the Web and the terminal.
- **App X Shell first-party shells (DSH Shell, Link Shell, …):** may choose Shell UI as their signature look on every
  platform and pair it with a one-step appearance switch in settings (**Shell UI** ↔ **System native**), so users
  experience the App X Shell family immediately while keeping full freedom to go native.
- **Websites and docs (`*.xshell.app`):** share the same gray and ink neutrals, concentric radii, and per-product
  seal color so moving from `xshell.app` to an installed desktop or mobile shell feels continuous.

## 3. Color architecture and 5-layer elevation

### Surface hierarchy

| Layer     | Role                                               | Light appearance | Dark appearance | Behind it                                                            | Light and shadow              |
| --------- | -------------------------------------------------- | ---------------- | --------------- | -------------------------------------------------------------------- | ----------------------------- |
| `base`    | Window canvas                                      | `0.92`           | `0.195`         | Nothing                                                              | None                          |
| `chrome`  | Title bars, sidebars, bottom bars                  | `0.97` at 44%    | `0.11` at 50%   | The page, blurred by 26 points; in light its color is 180% as strong | A bar's divider               |
| `content` | Cards, grouped lists                               | `0.953`          | `0.245`         | Hidden                                                               | Bright top edge, small shadow |
| `modal`   | Dialogs, sheets, over a `scrim`                    | `0.962`          | `0.265`         | Hidden                                                               | Bright top edge, wide shadow  |
| `float`   | Popovers, menus, toasts, tooltips, floating Panels | `0.962` at 86%   | `0.265` at 86%  | A hint of the page, under the same blur                              | Bright top edge, soft shadow  |

The numbers are lightness. The chroma of every layer is that of the product color, 0.002 at most, in its hue.

Where the host cannot blur, and under high contrast, every layer is solid. On Windows `float` is at 96%. The numbers started from those of the `solid-glass` project (see `NOTICE`).

### Three rules for surfaces and controls

1. **All surfaces share one tone.** Page, cards and overlays have the same trace of the product color's hue; they differ in lightness only.
   The veils of ink and the shadows on them have the same hue, and stay gray too (chroma 0.006 and 0.017 at most).
2. **A quiet control is a veil, not a color of its own.** Quiet buttons are 9% ink in light and 10% white in dark, tracks 7%,
   and a field is the veil of white a raised button has (55%, and 7% in dark). So the same control sits well on the page, a card or a panel. A white or gray box
   fits only one of them. Overlays are gray as the page is, not white, so the white of a button or field shows in a dialog as it does on a card.
3. **Light tells what rises from what is set in.** A button, a field, a select trigger, a chosen segment, a chip, a card and an overlay have the light on their top edge.
   They have no border: the light would lie inside it and the edge would look doubled. A field keeps the place of
   its line, so that its text lines up with the list it opens: the line is see-through, and its top is the light. For the same reason a choice card
   at rest, which has a line, has no light. A chosen one is raised like the plate of a segment: the line gives way to the light, and the fill gets lighter. On a field with an error the whole line is red. A button that stays down, such as one whose menu is open, has
   neither light nor shadow. All others share one small shadow, and none has a dark
   line at the bottom. The light is written `inset 0 2px 0 -1px`: with `inset 0 1px 0` macOS also draws a faint line down both sides,
   and the edge looks doubled. On a colored fill the light is faint (30% white in light, 20% in dark), or it reads as a white bar.
   The track of a segmented control, a switch, a slider and a progress bar has a shadow at the top inside. In light a bright line lies
   below them, outside, so that the space around a chosen segment looks the same above and below; in dark it is faint (6%).
   An empty radio or checkbox is a small hollow of the same kind, with a line in the ink of the groove (18%) and a breath of fill (3%): a
   track is told by its fill, a hollow this small by its rim. A switch is a hollow when it is on too, since its knob still moves in it,
   and so is the filled part of a slider or progress bar: the color fills the groove and does not cover its shadow.
   What is filled, a chosen radio or checkbox, has its light over the whole face and not on the top edge: on something 18 high
   a bright edge on one side weighs as much as the shape, and the dot of a radio looks out of its center. So has a solid badge. A raised part is always
   lighter than what it moves in: knobs and chosen segments never take the color of `card`. In dark a chosen segment is 16%
   white, over twice the veil of its track, or the two run together. A knob is the
   smallest part and lies on two colors at once, so its shadow is the strongest: a tight one that draws its edge and one that falls below it. It has no light
   on its top edge: on a switch that is on it may be dark, and the light would cut into it.
4. **A line between two things is fainter than an edge around one.** `line` (8% ink, 7% white in dark) parts rows, panels and the
   content of a bar, wherever it stands: a Separator, the handle of a Resizable, a menu, a toolbar. `border` (13%, 11%) goes
   around a choice card that is not chosen, which has nothing else to show where it ends.

**State has the product color, rest has only its trace in the gray.** What is selected or under the pointer is a veil of `primary`:
`accent` for hover (10% light, 17% dark), `selection` for chosen and highlighted rows (12%, 20%),
`primary-subtle` for accent badges (20%, 30%), and `primary` itself for a chosen day, radio, checkbox and a switch that is on. With `ink`, for apps
without a product color, these veils are gray. A chosen segment is told by its raised plate, or on glass by a flat veil,
and so is a toggle that is on, wherever it stands, and a chosen choice card, whose mark has the product color. An outlined toggle by itself is a small track: a hollow that holds the plate while on.

### Semantic status, terminal and syntax tuning

Ink's generic status colors are tuned for zero-chroma neutral surfaces. Shell UI calibrates its own `destructive`,
`info`, `success`, `warning` and the terminal's magenta and cyan, from which the other terminal and code colors follow, to sit well beside the
gray neutrals while passing every contrast bar (4.5:1 body, 3:1 large/filled control labels, 7:1 high contrast):

- **`destructive-foreground`** is always an explicit semantic token separate from `primary-foreground`, guaranteeing
  legible labels on destructive buttons regardless of whether the shell's primary accent is light, dark ink, or a
  vivid product color.
- **`destructive-ink`** is the red of text and icons. In dark it is lighter (`L=0.72`) than the fill of a destructive
  button (`L=0.56`), whose white label needs a deep red; in light both are one color.
- **Statuses as text** (`destructive-ink`, `info`, `success`, `warning`) reach 4.5:1 on page, card and popover, and on the subtle
  fill of a soft badge.
- **`*-subtle`** backgrounds stay quiet (12% OKLCH mix in light, 20% in dark) so status badges, banners and approval
  callouts never overpower the primary seal color.

## 4. Glass

Shell UI is a set of CSS values. It draws the same on every host that can blur, and asks for no material of the system. Two things
look like glass:

- **Window chrome and what floats,** always. A docked `Panel` has the color, blur and edge of the layer `chrome`; popups and a
  floating `Panel` have those of `float`, which lets far less through. A bar or sidebar is told from the
  page by its tone, a bar by its divider too.
- **Any component with `glass`,** because the app asked for it. It is the system's own glass on iOS 26, macOS 26 and Android 13
  and later. Elsewhere it has the blur and color of window chrome, so it matches the bars around it. The rules and the hosts are
  in [Glass](tokens-and-themes.md#glass).

When to ask for it:

| Where                                                                        | Use                                           |
| ---------------------------------------------------------------------------- | --------------------------------------------- |
| Buttons, a search field or a segmented control floating over a list or a map | `glass`                                       |
| Controls over a photo or a video                                             | `glass="clear"`                               |
| A form, a settings page, a dialog                                            | Nothing: the theme's own fill                 |
| `Card`, `Sheet`, `Menu` over a picture                                       | `glass`, never `"clear"`: they hold much text |

**Who draws which layer:**

- **Overlays (`Dialog`, `Sheet`, `Popover`, `Menu`, `Select`, `Tooltip`, `Toast`)** draw their own surface; apps never wrap them in a
  `<Card>` or `<Panel>`.
- **Page regions** use `<Panel edge>` for window chrome and `<Card>` for content groups. The page is `bg-background`.
- **Tools floating over content** go in a `<Panel>` without an `edge`, which looks as a popup does.
- **Controls** sit on these and draw no layer of their own. Do not put glass controls on a glass panel.

## 5. Geometry, typography and density

### Concentric radii

Shell UI follows a strict concentric corner equation:

```
r_inner = max(0, r_outer - padding)
```

| Token              | Pointer | Touch | Compact | Used by                                                      |
| ------------------ | ------- | ----- | ------- | ------------------------------------------------------------ |
| `button-radius`    | 999     | 999   | 999     | Buttons and Toggles are capsules; an icon button is a circle |
| `input-radius`     | 999     | 999   | 999     | Text fields, Select, date and shortcut entry are capsules    |
| `segmentedCapsule` | 999     | 999   | 999     | SegmentedControl, ToggleGroup: track and plate, 3 pt apart   |
| `radius-container` | 16 pt   | 22 pt | 12 pt   | Cards, Popovers, Menus, Toasts, Panels                       |
| `radius-modal`     | 16 pt   | 22 pt | 12 pt   | Dialogs, Sheets                                              |
| `textarea-radius`  | 16 pt   | 22 pt | 12 pt   | A text field of several lines, which no capsule fits         |
| `radius`           | 12 pt   | 18 pt | 8 pt    | Menu rows, ListRows, Tooltips (`inset = 4 pt`)               |

A capsule of `control-md` has a corner of half its height, and a panel takes the same one. Only `radius` is written, as
`calc(var(--control-md) / 2 - var(--space-popup))`; the others follow from it, so a panel matches the button beside it in every sizing.

A capsule's round ends take room from its label, so a button's side padding is about half its height: 16 pt pointer,
22 pt touch, 12 pt compact. A field keeps a little less (`space-field-x`): 14, 18 and 10 pt.

All rectangular surfaces use `borderCurve: "continuous"` (`corner-squircle`); pills and circular indicators use
`"circular"` (`rounded-full`).

### Typography and CJK harmony

- **Latin stack**: system UI sans (`-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`) and system monospace
  (`ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`).
- **CJK fallback table** (never overridden by user themes):
  - macOS / iOS: `PingFang SC`, `Hiragino Sans GB`
  - Windows: `Microsoft YaHei UI`, `Segoe UI`
  - Android / Linux / Web: `Noto Sans CJK SC`, `Source Han Sans SC`, `sans-serif`
- **Tabular numerals**: counters, latency readouts (`14 ms`), token counts, timestamps, and badge numbers use
  `fontVariant: ["tabular-nums"]` (`tabular` prop on `Text` and default on numeric `Badge`) so live updates never jitter
  horizontally.

### Dual density

- **Standard (default)**: comfortable reading, forms, conversation panes, settings (`control-md: 32 pt` pointer,
  `44 pt` touch). Pointer sizes of controls (24 / 32 / 40), menu rows (32) and the checkbox (18) are the ones the
  Material theme uses. The radio and the thumb of a slider are 18 as well and the switch 32 × 18, so all four share one
  height and sit quietly beside a line of text. A chosen radio is filled with `primary` around a `primary-foreground` dot, as shadcn draws it and as a checked
  checkbox is filled; the others are hollow. The dot is 8. Touch sizes are Shell UI's own: checkbox, radio and slider thumb are 20.
- **Compact (the user's choice, pointer only)**: the whole app tightens (`control-md: 24 pt`, `space-control-x: 8 pt`,
  `space-field-x: 10 pt`, `space-button-x: 12 pt`, menu rows 24, list rows 28). Touch devices keep touch sizing to honor
  the 44 pt hit-target floor (48 pt on Android).

## 6. Interaction state matrix and precision motion

Every interactive atom shares one state vocabulary (P1-6 "One state, one drawing"):

| State           | Visual treatment                                                                                                                                                                                                                                                                                                                              | Accessibility               |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| Rest            | Semantic fill, or transparent on a quiet surface; raised parts, fields and select triggers among them, have a bright top edge and a small shadow                                                                                                                                                                                              | Default role & name         |
| Hover           | `accent`, a veil of `primary`, on a quiet control; `selection` on menu and select rows; glass gets denser, or a 6% veil on the system's own                                                                                                                                                                                                   | —                           |
| Active / Press  | `accent-active` on a quiet control; a raised one keeps the fill and the light it has under the pointer, since gray would read as a flash, and its shadow gets closer, whether it is a main button, a quiet one or a trigger; a button or toggle grows to `press-scale`, as one on the system's own glass does by itself; a field never scales | —                           |
| Focus-visible   | 3 pt halo directly around the control at 50% (`ring`; fields `primary-ink`); solid ring under high contrast                                                                                                                                                                                                                                   | Keyboard focus              |
| Selected        | Quiet `selection` tint (`primary` mixed 12% light / 20% dark), which hover and press leave alone; never loud solid blocks                                                                                                                                                                                                                     | `selected: true`            |
| Invalid         | `destructive` border + `destructive` focus ring                                                                                                                                                                                                                                                                                               | `invalid: true` + described |
| Read-only       | Recessed `muted` fill, transparent border, no focus ring                                                                                                                                                                                                                                                                                      | `readonly`                  |
| Disabled / Busy | `opacity-50` (disabled) or `opacity-70` (busy), presses refused; busy keeps the focus                                                                                                                                                                                                                                                         | `disabled` / `busy`         |

### Shell UI motion signature

Shell UI's motion feels crisp and mechanical — like precision stationery and hardware detents rather than playful
jelly:

- `enter`: `cubic-bezier(0.23, 1, 0.32, 1)` (swift initial response, calm settle)
- `exit`: `cubic-bezier(0.4, 0, 1, 1)` (clean departure, faster than enter)
- `standard`: `cubic-bezier(0.23, 1, 0.32, 1)`
- `press`: the one spring every theme has, with one small bounce
- Springs (`smooth [494, 40]`, `snappy [578, 42]`, `bouncy [625, 37]`): the first for overlays, the second for
  plates and thumbs that travel, the last only for tiny confirmations such as a check. Under Reduce Motion, movement becomes a `duration-instant` fade.

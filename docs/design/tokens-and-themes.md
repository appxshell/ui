# Tokens and themes

This page defines what a theme decides and what a component's look decides, the full list of semantic tokens, the structure
of the theme file, and how a theme is resolved at runtime, built by users, and imported. It is the full text of the
"Tokens and themes" and "Themes and user themes" sections listed in the [Design overview](README.md), and it also holds
the token part of the "Color" and "Dark mode and contrast" sections.

## Scope and how to read this page

- **This page covers:** what a theme owns and how tokens are named; the full table of semantic tokens;
  what the theme file looks like; what overrides what when the theme changes or follows the system; what a user theme
  can change and what is checked on import.
- **This page does not cover:** the parts and states of each component, which are written with each component; the
  visual reasoning behind the type scale and spacing, which belongs to the visual sections.
- **Values:** a value marked _initial value_ is taken from the current shadcn-nsh themes as a starting point and may be
  tuned in implementation. An unmarked value is a rule; changing it means changing this page.
- **Names:** token names are always lowercase English words joined by hyphens, matching shadcn and NSH.

## Themes, looks and tokens

A theme decides how everything looks, and it is data only: one `.theme.json`. Most of it is values, such as colors, corner
radii, fonts, shadows and motion. A few choices change how a part is built, such as whether focus is a ring or a
double frame, and those are typed fields in `ui.controls` ([decision 0009](../decisions/0009-controls-replace-styles.md)).

Each component has exactly one look file, shared by all themes. It reads values from tokens and structure from the
theme's resolved `ui.controls`, so adding a theme does not mean rewriting a component.

### Rules

- Tokens are named by role, not by component, so no token becomes a private switch of one control. The only exception
  is the "Component overrides" list below.
- Each component has one shared look file, attached to the styling entry points that the nsh/base parts expose: the main
  part's `class` and `style`, each part's `<part>Class` and `<part>Style`, state styles, and slots. A look changes no
  behavior, screen reader output or keyboard handling.
- Values in a look file come only from tokens and component overrides; structural differences depend only on
  `ui.controls`. A look file never names a theme and never says "if Apple, then …".
- Areas the app draws itself (terminal emulator, editor, chart, diff view) read only tokens, never `ui.controls`.

### Structural choices

These fields of `ui.controls` change structure. A theme that leaves one out takes the value of the theme it extends.

| Field                          | What it controls                                                                                                                                           | Values                                      |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| `fieldEdge`                    | Whether a text field draws four edges, or a card with a stronger bottom line. A field without a line is a `box` whose `field` face has a transparent one   | `box`, `bevel-underline`                    |
| `focusStyle`                   | How focus is drawn                                                                                                                                         | `ring`, `halo`, `double`                    |
| `listSelectedMark`             | How the current `ListRow` is marked                                                                                                                        | `tint`, `bar`                               |
| `menuSelectedMark`             | How the selected item in Menu and Select lists is marked                                                                                                   | `check`, `pill`                             |
| `menuHighlight`                | The fill of the active row in Menu and Select lists                                                                                                        | `accent`, `selection`, `primary`            |
| `segmentedCapsule`             | Where SegmentedControl and ToggleGroup are capsules                                                                                                        | `never`, `touch`, `always`                  |
| `segmentedFit`                 | Whether the plate stands off its track, or fills it to the edge                                                                                            | `inset`, `flush`                            |
| `scrollbar`                    | The bars of scroll views on Windows, Linux and the Web: the system's, or a thin pill that hides at rest. macOS, phones and high contrast keep the system's | `system`, `thin`                            |
| `cornerCurve`                  | The curve of corners                                                                                                                                       | `continuous`, `circular`                    |
| `badgeShape`, `tooltipSurface` | The shape of a badge and the surface of a tooltip                                                                                                          | `control`, `pill`; `popover`, `inverse`     |
| `spinnerKind`, `progressSweep` | How waiting is drawn                                                                                                                                       | `ring`, `spokes`, `arc`; `pingpong`, `dual` |

The other fields are sizes and paints of single controls (`switch`, `slider`, `choice`, `faces` and the like);
`ControlsSettings` in `theme/format.ts` describes each. Import checks all of them. A new
structural field adds a branch to the shared look, so the bar is: the difference is structural and cannot be expressed as
a value.

### Naming

- A token name is the CSS variable in cssVars without the leading `--`, lowercase with hyphens, matching shadcn and NSH:
  `muted-foreground`, `radius`, `chart-1`. This lets shadcn and tweakcn themes be read directly, and NSH class names
  (`bg-primary`, `rounded-(--radius-container)`) and `token("x")` work as is.
- Names that shadcn already has are used as is, even when the literal meaning is unclear: shadcn's `accent` is the light
  background under the pointer, not the accent color; the accent color is `primary`. ui adds its own names only where
  shadcn has no equivalent.
- Light and dark are not part of the name; the `light` and `dark` sections of cssVars give their values. High contrast,
  touch and compact are not part of the name either; they are modes in the theme file, see "Theme file".

### Component overrides

To tune one kind of component, the spec opens one fixed list. Each item on the
list has a default, which is a role token; a theme may set it or leave it out. Any other component name is not
recognized: import warns and ignores it. Card, Popover, menus and Dialog have none: they are panels, and take
`radius-container` or `radius-modal` so that all panels match. Only this page can add to the list, and adding to it is not a breaking change.

| Token              | What it controls                                          | Default               |
| ------------------ | --------------------------------------------------------- | --------------------- |
| `button-radius`    | Corner radius of buttons                                  | `var(--radius)`       |
| `input-radius`     | Corner radius of text fields, select boxes and date entry | `var(--radius)`       |
| `textarea-radius`  | Corner radius of a text field of several lines            | `var(--input-radius)` |
| `focus-ring-width` | Width of the focus ring, halo, frame or field underline   | `2`                   |
| `press-scale`      | Scale when pressed                                        | `1.04`                |

The whole list lives in cssVars. How the current list row is marked is structure, so it is not on this list; it is
`ui.controls.listSelectedMark`.

## Semantic colors

There are 43 semantic colors (including `glass-border`, `destructive-foreground`, 5 subtle backgrounds and 5 chart
colors). 13 are required, and shadcn
themes already have those 13. Every other color, when not written, is derived from other colors by the CSS expression in
the table. These expressions are the defaults in ui's base theme, so a theme's own value wins when written, and the
derived value follows automatically when not.

| Token                                                                   | Use                                                                                                                  | When not written                                            |
| ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| `background`                                                            | Window and page background                                                                                           | Required                                                    |
| `card`                                                                  | Cards, grouped lists, sidebar content area                                                                           | Required                                                    |
| `popover`                                                               | Menus, Popover, dropdown lists                                                                                       | Required                                                    |
| `muted`                                                                 | Quiet surfaces: tracks of segments, read-only fields, neutral badges, skeletons                                      | Required                                                    |
| `chrome`                                                                | Solid color of top bars, sidebars and bottom bars, where nothing blurs what lies behind them                         | `var(--card)`                                               |
| `glass-bg`                                                              | Fill of glass without a color of its own, translucent; drawn over the blur where the host has no glass               | `card` at 60%                                               |
| `glass-border`                                                          | The line around that glass                                                                                           | `foreground` at 12%                                         |
| `glass-plate`                                                           | The plate that marks what is chosen in a track of glass                                                              | `foreground` at 11%, 22% in dark                            |
| `scrim`                                                                 | Scrim under modals, shared by light and dark                                                                         | `oklch(0 0 0 / 40%)`                                        |
| `foreground`                                                            | Body text, headings, icons                                                                                           | Required                                                    |
| `muted-foreground`                                                      | Secondary text, placeholders, descriptions                                                                           | Required                                                    |
| `card-foreground`, `popover-foreground`                                 | Text on cards and overlays                                                                                           | `var(--foreground)`                                         |
| `primary`                                                               | Fill of primary buttons, switches that are on, selection indicators; platform themes write `var(--system-accent, …)` | Required                                                    |
| `primary-foreground`                                                    | Text on a `primary` fill                                                                                             | Required                                                    |
| `primary-ink`                                                           | The accent color used as text, icons or edge lines                                                                   | `var(--primary)`                                            |
| `secondary`                                                             | Neutral fills such as secondary buttons and tags                                                                     | Required                                                    |
| `secondary-foreground`, `accent-foreground`                             | Text on the two fills above                                                                                          | `var(--foreground)`                                         |
| `accent`                                                                | Background of rows, menu items and quiet controls under the pointer                                                  | Required                                                    |
| `accent-active`                                                         | The same while pressed, one step deeper                                                                              | `color-mix(in oklch, var(--accent) 94%, var(--foreground))` |
| `selection`                                                             | Background of the selected row                                                                                       | `color-mix(in oklch, var(--primary) 12%, transparent)`      |
| `primary-subtle`                                                        | Subtle background of the accent, for badges with the accent tone                                                     | `var(--selection)`                                          |
| `border`                                                                | Outer edge of containers and controls                                                                                | Required                                                    |
| `line`                                                                  | Divider lines, table lines                                                                                           | `var(--border)`                                             |
| `input`                                                                 | Edge of choices: an unchecked box or radio; the line of fields in high contrast                                      | Required                                                    |
| `line-strong`                                                           | The line around what is filled in: text fields, select triggers; Shell UI's overlays                                 | `var(--input)`                                              |
| `field`                                                                 | Fill of fields and select triggers                                                                                   | `var(--card)`                                               |
| `groove`                                                                | The part of a switch, slider or progress bar that is not filled                                                      | `var(--muted)`                                              |
| `ring`                                                                  | Focus ring                                                                                                           | `var(--primary-ink)`                                        |
| `destructive`                                                           | Fill and edge of errors and dangerous actions                                                                        | Required                                                    |
| `destructive-ink`                                                       | The same red as text or an icon: a deep fill for white labels is too dark to read on a dark page                     | `var(--destructive)`                                        |
| `destructive-foreground`                                                | Text on a `destructive` fill                                                                                         | `oklch(1 0 0)`                                              |
| `info-foreground`, `success-foreground`, `warning-foreground`           | Text on a fill of the three                                                                                          | White in light, `var(--background)` in dark                 |
| `info-subtle`, `success-subtle`, `warning-subtle`, `destructive-subtle` | Subtle backgrounds of the four statuses, for banners and badges                                                      | `color-mix` of the status color, 12% in light, 20% in dark  |
| `chart-1` to `chart-5`                                                  | Chart series colors                                                                                                  | `primary` and the four status colors, in order              |

The `sidebar-*` tokens of the NSH default theme stay, for places that use NSH components directly; ui components read
`chrome`.

### Rules

- Text on its background has a contrast ratio of at least 4.5:1; large text and icons at least 3:1. The pairs to check
  are listed in theme validation, for example `foreground` on `background`, `card` and `popover`.
- Accent text and icons (`primary-ink`) reach 3:1 on the plate of a chosen segment too, on every layer. In dark, Apple's
  `primary-ink` is therefore the accent color at lightness 0.72, lighter than the fill of a primary button, much as
  links of the Mac are.
- `primary-foreground` on `primary`, and `destructive-foreground` on `destructive`, the labels of filled controls,
  need 3:1, as large text does, so the white label on Apple's system blue and on destructive buttons stays white, as the
  platforms draw it ([decision 0007](../decisions/0007-filled-control-labels.md)). An app's product color gets as deep as
  its label needs, so that the label reads on a solid button and on a glass one
  ([decision 0020](../decisions/0020-layers-and-glass.md)). They count as large text under high contrast too.
- `background`, `card`, `popover` and `chrome` are opaque. `selection`, `*-subtle` and `scrim` are translucent, and a
  theme may write its quiet fills and lines (`muted`, `secondary`, `accent`, `field`, `groove`, `border`, `line`,
  `line-strong`) as veils of ink. High contrast makes those fills opaque.
- **One role has one value.** A theme writes the token, and every component with that role reads it: no control has a
  second value of its own, and a built-in theme writes nothing that it would inherit anyway. `controls.faces` holds only
  what no token says, such as a shadow, a bevel or the opacity of a pressed button. A color that several faces and shadows
  of one theme share is written once, as a [paint](#paints).
- A color value is any CSS color NSH can read; built-in themes always use `oklch()`.
- No hue appears in a name; there is no `blue`, for example. Hues appear only in a theme's values.

## Size, type, corner radius, layers and glass, motion

These tokens take values per device sizing: one set for pointer devices (mouse, trackpad) and one for touch devices,
chosen at runtime by input method, not by platform. Pointer sizing is written in cssVars; touch sizing is written in the
theme file's `input-touch` mode. Lengths are in points, as in NSH.

### Size and spacing

| Token                                      | Use                                                                                                           | Pointer initial value                               | Touch initial value                                 |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- | --------------------------------------------------- |
| `control-sm` / `control-md` / `control-lg` | Height of buttons, text fields, select boxes                                                                  | 24 / 28 / 32                                        | 36 / 44 / 48                                        |
| `icon-sm` / `icon-md` / `icon-lg`          | Icon edge length                                                                                              | 12 / 16 / 20                                        | 16 / 20 / 24                                        |
| `hit-min`                                  | Minimum hit target; extended outward when the control's visible size is smaller                               | No limit                                            | 44 or more; at least 48 on Android                  |
| `space-row-gap`                            | Between lines or rows that read as one: a label and its description, the rows of a menu, the parts of a track | 2                                                   | 2                                                   |
| `space-part-gap`                           | Between the parts of one thing: a label and its control, a heading and its text, separate toggles             | 4                                                   | 4                                                   |
| `space-control-gap`                        | Between things side by side: an icon and its label, the buttons of a footer                                   | 8                                                   | 8                                                   |
| `space-control-x`                          | Input, ghost control and segment horizontal padding                                                           | 10                                                  | 12                                                  |
| `space-field-x`                            | Text field, select box, date and shortcut entry horizontal padding                                            | `var(--space-control-x)`                            | `var(--space-control-x)`                            |
| `space-button-x` / `space-button-icon-x`   | Filled button horizontal padding (pure label / optical start with icon)                                       | 12 / 10                                             | 18 / 14                                             |
| `space-item-x`                             | List row: background to text, so that the text lines up with the heading of the container                     | `calc(var(--space-container) - var(--space-popup))` | `calc(var(--space-container) - var(--space-popup))` |
| `space-popup`                              | Edge of a menu, option list, calendar or group of list rows to its rows                                       | 4                                                   | 4                                                   |
| `space-menu-x`                             | Row of a menu or Select popup: background to text                                                             | `calc(var(--space-field-x) - var(--space-popup))`   | `calc(var(--space-field-x) - var(--space-popup))`   |
| `space-container` / `space-container-gap`  | Padding of cards and groups, spacing between children                                                         | 12 / 12                                             | 12 / 12                                             |

A look file writes no spacing as a number: it takes one of these tokens, by the relation between the two parts, and the
gate blocks anything else. The four gaps are the same in every theme and sizing, but for `space-container-gap`, which
compact density and WinUI tighten. Pages use NSH's spacing steps (`gap-2`, `p-3`, 4 points per step) for their own layout.

A control height is the outer height: the border is part of it, so a control with an edge is exactly as tall as one
without. A group that draws a track (SegmentedControl, ToggleGroup) is itself `control-md` tall, and the
parts inside it are no taller. The plate in a track sits 3 points from its outer edge on all four sides, whatever the width
of the track's own border or of the line around glass, and its corners are concentric: both are capsules, or the plate's radius is the track's less 3.
A track that is see-through gets lighter on a lighter layer, so its plate must stand out from it on every layer; in dark, Apple's is a veil of white (11%).
In Material the plate is as tall as the track (`segmentedFit: "flush"`), up to a line around it if there is one. Such a
track is flat: it has neither a line nor a shadow.
Both controls share these numbers in both looks and both input tiers (`trackMetrics`).

The default is standard density. Compact is the user's choice for the whole app (`Preferences.density: "compact"`), so
controls that sit side by side always share one height. Its values are in the `density-compact` mode: control heights
20 / 24 / 28, padding 8 in a control and 10 in a button (12 where the button is a capsule), 12 in a container with 8
between its children. A menu row is then as tall as `control-md` and a list row 4 points lower than standard. Type,
icons, corners and the checkbox, radio and switch stay as they are. Compact tightens pointer sizing only: a phone or
tablet keeps touch sizing under it.

### Corner radius and stroke

| Token              | Use                                                                                                                                                                                          | Initial value                              |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| `radius`           | The one radius a theme writes, for what lies in a panel: menu rows, list rows, Tooltip, square badges; buttons and fields that are no capsules. NSH's `rounded-*` steps are computed from it | 8                                          |
| `radius-container` | Panels: Card, Panel, Popover, menus, Toast                                                                                                                                                   | `calc(var(--radius) + var(--space-popup))` |
| `radius-modal`     | Dialog, Sheet                                                                                                                                                                                | `var(--radius-container)`                  |
| `stroke-hairline`  | Divider lines                                                                                                                                                                                | 1; Apple theme 0.5                         |
| `stroke-control`   | Control edges                                                                                                                                                                                | 1                                          |

A theme writes `radius` and the rest follows, so that parts that touch or hold each other have corners that match:

- **A panel is `space-popup` rounder than its rows,** because that is the padding between them.
- **Where buttons are capsules, `radius` is `calc(var(--control-md) / 2 - var(--space-popup))`.** The panel then has the corner of the
  button that opens it, half its height, and keeps it when touch or compact sizing changes that height. Shell UI and
  Material do this everywhere, and Apple under touch.
- **Where they are not, `radius` is the number of the system,** the same in every sizing: WinUI, and Apple under pointer.
- **A row and a button differ in shape.** What runs across a panel, a menu row or an option, has `radius` and follows the panel's
  corner. What stands alone and is pressed, a button, a Toggle or a day of the calendar, has `button-radius`: round where the theme's
  buttons are capsules, and the corner of a button elsewhere.
- **`radius-modal` is written only where a system has a larger one:** Material, and Apple under pointer.

A built-in theme writes a size only where it differs from the initial value, so a number in a theme file is always a
difference of that system. `radius` alone is always written.

The text of a popup is aligned the same way: `space-menu-x` is the padding of the field less `space-popup`, so the
options of a Select, and the text of the search field above them, start where its value does. WinUI indents every row
by 5 more, for the bar beside the chosen one. Under a pointer Apple has the insets of a menu of the Mac instead: rows of
24, 5 from the edge, text 11 in. What marks a chosen row never moves its text: a check stands at the end of the row, and
the bar of WinUI in the room every row leaves it. The
search field of a Select is a row like the options, with their height and corners. The calendar has the same padding around its days.

A stroke under 1 point is drawn as exactly 1 device pixel. Nested corner radii follow the concentric rule: inner radius
equals outer radius minus the spacing, with a minimum of 0. Capsules and circles use no token; their radius is half the
height.

The corner curve is not a token but `ui.controls.cornerCurve`; capsules and circles are always `"circular"`. A continuous curve eases from the straight edge into the corner, without the hard turn a circular arc has at
the tangent point; the difference shows on large radii and large panels and is barely visible on small radii of 4 to 8.
Where the renderer cannot draw a continuous curve it falls back to a plain arc, which is not an error.

### Type and type scale

The type scale has 7 steps. Font size and line height are shared by all themes and take values per device sizing; font
weight and tracking are set by the theme. Names follow NSH's `text-<step>` form, and line height is
`text-<step>--line-height`. NSH's `text-<step>` classes take Tailwind's step names only, so looks write
`text-(length:--text-body) leading-(--text-body--line-height)`.

| Token           | Use                                   | Pointer size / line height | Touch size / line height |
| --------------- | ------------------------------------- | -------------------------- | ------------------------ |
| `text-caption`  | Badges, timestamps                    | 11 / 16                    | 12 / 16                  |
| `text-detail`   | Descriptions, secondary table columns | 12 / 16                    | 13 / 20                  |
| `text-body`     | Body text                             | 13 / 20                    | 15 / 20                  |
| `text-label`    | Buttons, menu items, form labels      | 14 / 20                    | 15 / 20                  |
| `text-title`    | Card and group titles                 | 16 / 24                    | 16 / 24                  |
| `text-headline` | Page titles                           | 20 / 28                    | 22 / 28                  |
| `text-display`  | Large titles, empty states            | 26 / 32                    | 28 / 36                  |

- `font-sans` and `font-mono` are given by the theme; when not written they are the system font and the system
  monospace font, as in NSH.
- Chinese fonts are not given by the theme. They come from the Chinese font fallback table set in the
  [Design overview](README.md), which picks the system Chinese font per platform; a theme can only set Latin fonts.
- Font weight and tracking use tokens such as `font-weight-label`, `font-weight-title` and `tracking-title`, given by
  the theme.
- When the system text size is enlarged, font size and line height scale together, up to 200%; control height grows
  with them and text is never clipped.

### Layers and glass

The UI has exactly five layers. They are where a thing sits, not a nesting depth: a card inside a card is no
layer of its own but a flat tint, and so is one in an overlay. Each component belongs to one layer, and apps pick a component rather than a layer; background, edge line, blur
and shadow come from the layer. The table lists the layers in stacking order, bottom to top; the order is fixed and is not a
token.

| Layer     | What goes in it                                                 | Component                                                                        | How it shows elevation                                                             | What lies behind it                                    |
| --------- | --------------------------------------------------------------- | -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------ |
| `base`    | Window background                                               | The window and its root view                                                     | Lowest layer                                                                       | Nothing: the page is opaque                            |
| `content` | Cards, grouped lists                                            | `Card`                                                                           | Edge line, light or background difference; a soft shadow where the theme gives one | Hidden                                                 |
| `chrome`  | Top bars, sidebars, bottom bars                                 | `Panel` with an `edge`                                                           | A bar has a divider on its content side                                            | Shows through, blurred, under Shell UI and Apple       |
| `modal`   | Dialog, Sheet, a list that opens as a sheet, with a scrim below | `Dialog`, `Sheet`                                                                | Shadow and scrim                                                                   | Hidden                                                 |
| `float`   | Popups, toasts, tooltips, floating tools                        | `Popover`, `Menu`, `Select` popup, `Toast`, `Tooltip`, `Panel` without an `edge` | Shadow, and an edge line or light                                                  | A hint of its color, blurred, under Shell UI and Apple |

Each layer has two tokens, both optional:

- `layer-<layer>-bg`: the layer's background. When not written, base uses `background`, content uses `card`, chrome uses
  `chrome`, and modal and float use `popover`. A theme may write it translucent, and high contrast makes it opaque.
- `layer-<layer>-border`: edge line color. When it is `transparent`, the surface has no line at all. When not written, content, modal and float use `border`,
  and chrome uses `line`.

NSH cssVars cannot hold a blur or a shadow, so they go in the theme file's `ui.layers.<layer>`. Write one value for both
appearances, or `{ "light": …, "dark": … }`:

- `filter`: on `chrome` only, the blur of what lies behind it: `blur(26px)`, with or without `saturate(180%)`. A translucent `float`
  has the same one, so a theme has a single blur.
- `shadow`: on every layer but `base`. Its `inset` parts are the light on the edge of the surface.

#### Rules

- **The thinner the layer, the less text it holds.** A docked bar holds a few labels, so it lets half of the page through. A popup
  holds rows to read, so it lets through a hint of color and no shapes. A card, a dialog and a sheet are opaque: they hold the most, and
  a scrim hides what lies behind the last two. See [decision 0028](../decisions/0028-one-look-for-what-floats.md).
- **On Windows a popup is nearly opaque.** Whatever the theme writes, `float` is at least 96% opaque there, as NSH advises for
  popups over the materials of that system. The theme file does not change.
- **A translucent layer is blurred or it is solid.** A host that cannot blur (Linux, Android before 12, a terminal) gets the color the
  layer makes on the page.
- **Fills are translucent.** `muted` and `secondary` tint what they lie on, so a button or a track shows on a card, on a sheet and on a
  flat card. An opaque gray disappears on a surface of the same gray. WinUI keeps opaque ones, whose controls have a line or a strong
  track of their own.
- **One edge per surface.** A card or an overlay has either a line or light in its shadow (a ring or an `inset` part), never both, so
  it does not look like two panes. Under high contrast it has the line and not the light.
- In dark appearance, elevation comes mainly from background color: a layer without a color of its own is lifted in OKLCH
  lightness above the page. In light appearance it comes from edge lines and shadows.
- Recessed parts such as field fills and tracks use `field` and `muted`; these are component fills, not layers.

This follows three systems: Material 3 shows elevation with background color; Fluent 2 keeps
content solid; Apple lets only bars and overlays through.

`line` parts two things and `border` goes around one. Every divider is a `stroke-hairline` in `line`: Separator, the handle of a
Resizable, and the lines in a menu, a toolbar and a sheet. A theme may make `line` fainter than `border`, as Shell UI does.

#### Glass

By default every component has the fill its theme gives it. An app asks for glass with one property, `glass`, on any
component that has a fill ([decision 0020](../decisions/0020-layers-and-glass.md)):

| Value             | Use                                                                                         |
| ----------------- | ------------------------------------------------------------------------------------------- |
| left out, `false` | The theme's own fill. Most controls                                                         |
| `true`            | Glass: controls that float over content, a search bar, a toolbar, one action over a picture |
| `"clear"`         | Thinner glass, for controls over a photo or a video only                                    |

- **`variant` and `tone` decide the color, `glass` decides the material.** A `primary` button on glass is glass in the product
  color, a badge with a status keeps the color of its status. Apps give no color of their own.
- **`"clear"` thins only glass without a color.** Glass with a color keeps its opacity, because its label is made for it.
- **What holds much text takes `true`, not `"clear"`:** `Card`, `Sheet`, `Dialog`, `Menu`, `Popover`.
- **A glass field opens glass.** The list of a `Select` and the calendar of a `DateTimeInput` take the material of their field; under a
  `"clear"` one they are `true`, since they hold much text.
- **Glass goes on the few parts that float.** Do not put it on a row of a long list, nor glass on glass.
- **At most a dozen blurs on one screen.** NSH 0.11.1 on Android records what lies behind each blur with the blurs before it, so the
  work doubles with each one: 12 are fine, 24 take about a second to draw, and about 40 end the app with no memory left. Every blur counts:
  a component with `glass`, a translucent `Panel`, an open popup and each of the 3 bands of a `ScrollEdge`.
- **What a border says stays:** the red line of an error and the divider of a docked panel are drawn on
  glass too.
- **On a track of glass every label has `foreground`,** chosen or not, because muted text is made for the page.
- **What is chosen on glass is a veil,** `glass-plate`, which lets the glass through: the plate of a SegmentedControl
  a pressed toggle, alone or in a group, and a chosen choice card. Under Material it is a veil of `primary`. Glass in the main color is for the
  main button and for marks such as a Switch, so a toggle that is on never looks like the main button.
- **High contrast and a terminal ignore it.**
- **Without a fill there is no `glass`:** `Text`, `Icon`, `Link`, `Separator`, `Spinner`, `Skeleton`, `Field`.

One place, `components/core/glass.ts`, knows what the host can do:

| Host                                   | `glass` is drawn as                                                                                  | Under a press                                           |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| iOS 26, macOS 26, Android 13 and later | The system's own glass (`glassEffect`), tinted with the component's color (`glassTintColor`)         | The system swells and lights a button, on macOS from 27 |
| Other hosts that can blur              | A `backdropFilter` blur under `glass-bg`, or under the component's color at 86%, with `glass-border` | As a solid control                                      |
| Linux, Android before 12               | The color this makes on the page, solid                                                              | As a solid control                                      |

The blur is that of the theme's window chrome, or 24 points where it has none. Clear glass blurs by 8 points and has 45% of
the opacity. Android's glass stays light in a dark app, so there glass without a color is tinted with `glass-bg`.

#### Blur and materials, by what shows through

| What shows through         | Drawn by                     | Who decides                          |
| -------------------------- | ---------------------------- | ------------------------------------ |
| The desktop                | `backdrop` of NSH's `Window` | The app; off by default              |
| The page, behind a bar     | `Panel` with an `edge`       | The theme's `chrome` layer           |
| A hint of the page         | Popups, `Panel` without one  | The theme's `float` layer            |
| Content that scrolls away  | `ScrollEdge`                 | The theme's `chrome` layer           |
| What lies behind a control | `glass`                      | The app, on the few parts that float |

- **`ScrollEdge` follows the `chrome` layer and has no token of its own.** With a `filter` there it blurs, more toward the
  edge; without one, on a host that cannot blur and under high contrast it fades to the page's color. iOS 26's own effect
  is not used: it takes its shape from the controls, so a bar with only a title has next to none.
- **One blur per place.** A `ScrollEdge` takes the place of a `Panel` over the same content, never lies under one.
- **Components never set `macos={{ backdrop }}` or `windows={{ backdrop }}`.** They draw one platform each, and the macOS one
  covers glass and blur ([decision 0022](../decisions/0022-scroll-edge.md)).

### Motion

Durations use the five steps of the NSH design guide. They are values, written in cssVars:

| Token              | Use                                               | Initial value (ms) |
| ------------------ | ------------------------------------------------- | ------------------ |
| `duration-instant` | Every change under Reduce Motion, drawing a check | 120                |
| `duration-fast`    | Hover, press, focus, state changes; press glow in | 180                |
| `duration-base`    | Movement of an app's own that a curve times       | 240                |
| `duration-slow`    | Press glow out; expand and collapse in an app     | 360                |
| `duration-slower`  | Large-area changes, theme switch                  | 500                |

NSH cssVars cannot hold curves and springs, so they go in the theme file's `ui.motion`, and a theme can tune them:

- Curves: `enter` uses deceleration (ease-out) for entering, `exit` uses acceleration (ease-in) for leaving, `standard`
  is for changes that stay in place.
- `press` is a spring, `spring(600, 24)`, with a little bounce. The built-in themes leave it and `press-scale` as they are, so that a
  press feels the same in all of them; an imported theme may write its own, a curve included.
- Springs: `smooth` and `snappy` have no bounce, `bouncy` has a little bounce; each sets stiffness and damping, and look
  files read them through NSH's `spring(stiffness, damping)` transition.

When to use which:

- Color and opacity of a control use curves. A press uses `press`: a control grows to `press-scale`,
  and the system's own glass swells by itself.
- Springs are for whatever moves: overlays opening and closing, a plate or thumb that travels, dragging, settling after a
  fling. A Popover, Menu, Select dropdown and Dialog use `smooth`. How far they come is the theme's: `popupEnter` and
  `dialogEnter` give a scale and an offset, and a popup leaves half as far. The offset of `popupEnter` is that of a popup
  below its trigger; above or beside it, the offset turns with the side. A Tooltip is too small and brief for a spring
  and has `tooltipDuration`. A spring can be interrupted: when the finger changes direction midway, motion continues
  from the current velocity, which is why springs feel more connected to the hand than curves.
- `bouncy` is only for small confirmations, such as a switch snapping into place or a favorite lighting up; never for
  overlays or large surfaces.
- In NSH, size and position are layout and do not use transitions; use LayoutAnimation for them.

When Reduce Motion is on, all movement and scaling becomes a fade lasting `duration-instant`, and springs are off.

### States

Look files write states with NSH's state style names and add no names of their own:

| State                                             | NSH name                                                            |
| ------------------------------------------------- | ------------------------------------------------------------------- |
| Pointer hover                                     | `hover`                                                             |
| Pressed                                           | `active`                                                            |
| Keyboard focus (draws the focus ring)             | `focus-visible`                                                     |
| Focused (however it got focus)                    | `focus`                                                             |
| Selected, checked, expanded, toggle held on, busy | `selected`, `checked`, `aria-expanded`, `aria-pressed`, `aria-busy` |
| Invalid                                           | `aria-invalid`                                                      |
| Read-only                                         | `data-readonly` (NSH has no dedicated state name)                   |
| Disabled                                          | `disabled`, overrides every other state                             |

## Extended color groups

Every built-in theme has two groups: terminal colors and code highlight colors. A user theme may leave them out; missing
values are derived from semantic colors. These two groups are only for areas the app draws itself and for NSH's code
components; ui components do not read them.

### Terminal colors

| Token                                             | Use                                                                      | When not written                                                                                                                                                                               |
| ------------------------------------------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `terminal-bg`                                     | Terminal background                                                      | `var(--background)`                                                                                                                                                                            |
| `terminal-fg`                                     | Default text                                                             | `var(--foreground)`                                                                                                                                                                            |
| `terminal-cursor`                                 | Cursor                                                                   | `var(--primary-ink)`                                                                                                                                                                           |
| `terminal-cursor-text`                            | Text under the cursor                                                    | `var(--terminal-bg)`                                                                                                                                                                           |
| `terminal-selection`                              | Selection background                                                     | `var(--selection)`                                                                                                                                                                             |
| `terminal-black` … `terminal-white`               | 8 standard colors: black, red, green, yellow, blue, magenta, cyan, white | red, green, yellow, blue use `destructive-ink`, `success`, `warning`, `info`; black and white use foreground and background; magenta and cyan are hue-rotated from the accent color and `info` |
| `terminal-bright-black` … `terminal-bright-white` | 8 bright colors                                                          | The matching standard color with adjusted lightness: in dark, OKLCH L plus 0.12; in light, minus 0.08                                                                                          |

### Code highlight colors

Code highlighting uses NSH's `syntax` group directly, written in the `light` and `dark` sections of cssVars. NSH's code
block, Editor and DiffView read it, and places where the app draws code itself read the same-named tokens such as
`syntax-keyword`. Each key's value is `{ "color", "font_style", "font_weight" }`; every field is optional.

| Key         | Use                                  | Color when not written     |
| ----------- | ------------------------------------ | -------------------------- |
| `comment`   | Comments                             | `muted-foreground`, italic |
| `keyword`   | Keywords                             | `terminal-magenta`         |
| `string`    | Strings                              | `terminal-green`           |
| `number`    | Numbers, constants                   | `terminal-yellow`          |
| `title`     | Function names, class names          | `terminal-blue`            |
| `attribute` | Attributes, parameters, fields, keys | `terminal-yellow`          |
| `type`      | Types, built-in names, tags          | `terminal-cyan`            |
| `operator`  | Operators written as words           | Follows `keyword`          |

### Rules

- The 16 terminal colors and the code colors each reach 3:1 against their own background. When they fall short, the
  import tool warns but does not reject, because terminal programs choose their own colors.
- New color groups (for example a chart palette or a diff view) are added the same way: give the names, uses and default
  expressions, and write them into this page before they can be used.

## Theme file

A theme is one `.theme.json` with two sections: `cssVars` and `ui`.

- `cssVars`: NSH's theme format, with three sections: `theme` (values shared by light and dark), `light` and `dark`.
  This section on its own is a valid NSH theme and is also the format of shadcn and tweakcn themes, so those themes can
  be copied in whole.
- `ui`: what NSH does not recognize and only ui uses: metadata, inheritance, override values for the three modes, shadow
  and blur per layer, motion curves and spring parameters, and `controls`. cssVars cannot hold
  shadows, curves and blurs, so they live here and are converted together when importing other formats.

#### Paints

`ui.paints` gives names to the colors that a theme's faces and shadows share, in `light` and `dark`. A color of
`controls.faces`, and a shadow written for `light` or `dark`, uses one as `var(--<name>)`:

```json
{
  "paints": { "light": { "shade": "oklch(0 0 0 / 0.1)" }, "dark": { "shade": "oklch(0 0 0 / 0.3)" } },
  "controls": { "faces": { "card": { "light": { "shadow": "0 1px 2px var(--shade)" } } } }
}
```

A paint belongs to its theme: components and `cssVars` cannot read it, and it cannot have the name of a token. What more
than one theme or any component needs is a token.

A paint, like any color of a theme, can follow the accent color: `oklch(from {primary} L C H / A)` starts from the token in
braces, after the app or the user has chosen the accent. Each part is a number, `l`, `c` or `h` of that color, or an
expression in `calc()` or `min()`. `min()` keeps a gray gray under every accent, and an accent without color, whose hue means
nothing, gives a pure gray: `oklch(from {primary} 0.955 min(c, 0.002) h)`.

A face whose recipe is the same in light and dark is written once, without the two keys, as the `shadow` and `filter` of a
layer are; its paints then need a value in both.

A select trigger that looks like a secondary button says so with `"trigger": { "from": "secondary" }` and writes only what
differs. Without `from` and without fills of its own, a trigger does not answer the pointer.

One theme is one file: light and dark are the two sections of `cssVars`, and high contrast, touch and compact are in
`ui.modes`, so importing one file brings a complete look.

### Modes

| Mode              | Where it is written                                        | Who chooses it                                                         |
| ----------------- | ---------------------------------------------------------- | ---------------------------------------------------------------------- |
| Light and dark    | `cssVars.light`, `cssVars.dark`; NSH switches between them | Follows the system; the user can pin one                               |
| `contrast-high`   | `ui.modes.contrast-high`, split into `light` and `dark`    | The in-app contrast preference; NSH does not report the system setting |
| `input-touch`     | `ui.modes.input-touch`, usually only `theme`               | The current primary input method; can change at runtime                |
| `density-compact` | `ui.modes.density-compact`, usually only `theme`           | The user's density preference; no effect under touch                   |

Each mode holds only the tokens that differ from normal, in the same format as `cssVars`. A sizing mode may write colors in
`light` and `dark` too; high contrast wins over them.

NSH (as of 0.12.0) reports no Increase Contrast setting, so until it does, the app passes it to `applyTheme`
(`contrastHigh`) when it knows it.

### Metadata

| Field                                    | Meaning                                                             | Required                           |
| ---------------------------------------- | ------------------------------------------------------------------- | ---------------------------------- |
| `ui.id`                                  | Unique name in reverse-domain form, such as `app.xshell.theme.ink`  | Yes                                |
| `ui.name`                                | Display name; may be given per language                             | Yes                                |
| `ui.version`                             | The theme's own version number                                      | Yes                                |
| `ui.spec`                                | The ui token spec version it targets, such as `1`                   | Yes                                |
| `ui.kind`                                | `platform`, `builtin`, `user`                                       | Yes                                |
| `ui.extends`                             | `id` of the inherited theme; only a built-in theme can be inherited | No                                 |
| `ui.platform`                            | The platform of a platform theme: `apple`, `windows`, `android`     | Required when `kind` is `platform` |
| `ui.author`, `ui.license`, `ui.homepage` | Author information                                                  | No                                 |

### Inheritance

A user theme can inherit one built-in theme with `ui.extends` and write only the tokens it changes. Merging starts from
the inherited theme's `cssVars` and `ui`, then lays this file's values on top, key by key at any depth; a list, such as
the two numbers of a spring, is replaced whole. Only
one level of inheritance is allowed, and a user theme cannot inherit another user theme, so importing one file never
needs a second file.

### Example

```json
{
  "ui": {
    "id": "app.xshell.theme.ink",
    "name": "Ink",
    "version": "1.0.0",
    "spec": 1,
    "kind": "builtin",
    "modes": {
      "contrast-high": { "light": { "border": "oklch(0.4 0 0)" }, "dark": { "border": "oklch(0.75 0 0)" } },
      "input-touch": { "theme": { "control-md": "44px", "text-body": "15px" } },
      "density-compact": {
        "theme": {
          "control-md": "24px",
          "space-control-x": "8px",
          "space-button-x": "10px",
          "space-button-icon-x": "8px"
        }
      }
    },
    "layers": {
      "chrome": { "filter": "blur(24px) saturate(180%)" },
      "float": { "shadow": "0 4px 16px oklch(0 0 0 / 0.12)" }
    },
    "motion": {
      "enter": "cubic-bezier(0, 0, 0.2, 1)",
      "exit": "cubic-bezier(0.4, 0, 1, 1)",
      "snappy": [500, 30],
      "smooth": [300, 30],
      "bouncy": [400, 18]
    }
  },
  "cssVars": {
    "theme": { "radius": "8px", "button-radius": "999px" },
    "light": {
      "background": "oklch(1 0 0)",
      "foreground": "oklch(0.145 0 0)",
      "primary": "oklch(0.205 0 0)",
      "syntax": { "keyword": { "color": "oklch(0.5 0.2 25)" } }
    },
    "dark": {
      "background": "oklch(0.145 0 0)",
      "foreground": "oklch(0.985 0 0)",
      "primary": "oklch(0.922 0 0)"
    }
  }
}
```

The example writes only a few tokens; a complete built-in theme gives every required item listed on this page.

## Runtime resolution

ui resolves the theme file into one flat set of cssVars and hands it to NSH's `setTheme`. When a system setting
changes, only step 2 onward is redone, with no restart and no loss of component state.

1. **Choose theme:** the theme is the user's choice, else the app's, else the platform default. Platform
   defaults: Apple on macOS and iOS, WinUI on Windows, Material on Android, Shell UI on Linux, the Web and the
   terminal. The app can limit what the user may choose.
2. **Set modes:** light/dark and Increase Contrast come from system settings, unless the user pinned a value in the app;
   touch comes from the current primary input method, and compact from the user's density preference. Touch wins over
   compact.
3. **Merge:** ui's base theme (with every default expression) → the inherited built-in theme → this file's `cssVars` →
   the active `ui.modes` → component overrides; later entries override earlier ones. Light and dark are not merged in
   this step; both sections are kept and NSH switches between them.
4. **Fill system values:** at runtime, `system-accent` (the system accent color) and, on Android 12 and later,
   `system-dynamic-*` (dynamic color) are written into the result. Themes reference them as
   `var(--system-accent, fallback)`; where the platform has no such value, the fallback is used, and fallbacks always
   take Ink's matching value.
5. **Guarantee legibility:** the system accent color is known only at runtime and cannot be checked on import. So this
   step recomputes the contrast of `primary-foreground` on `primary`, and below 3:1 switches to whichever of black or
   white has higher contrast; an app's product color is then moved along OKLCH L until that label has 5:1, while the
   system's accent stays as it is; if `primary-ink` is below 3:1 against the background, it is moved along OKLCH L until it
   just passes. Text on a layer is checked against that layer's color on the page.
   Under high contrast, the quiet fills a theme writes as a veil of ink are then laid over
   the layer nearest to them in lightness, `chrome` in light and `float` in dark, and handed on as opaque colors.
6. **Hand to NSH:** the result is set as the app theme with `setTheme`. A theme override from the host app cascades on
   top by NSH's rules, and tokens derived from other colors with `var()` follow the host's values. `setTheme` rejects
   the whole theme if it meets a value it cannot read, so ui has already removed everything that is not CSS before this
   step.
7. **Decide system controls:** when the current theme is this platform's platform theme and the app has
   the system control package installed, system controls are enabled; otherwise ui draws its own. This step is redone
   when the theme changes.

In the app's `nsh.json`, `"theme"` points to a plain cssVars file generated from Ink, which NSH uses at build time to
check class names; at runtime, ui's resolved result is what counts.

### Switching

- When the theme changes, the whole window fades into the new look over `duration-slower`; under Reduce Motion
  it switches instantly.
- When the system appearance, accent color or contrast changes, there is no transition, so the change stays in step with
  the system's own switch.
- A window has exactly one theme at a time. A local region (for example a preview that is always dark) can
  pin its own light/dark, but cannot change theme.

## User themes and import

A user theme can change the value of every token, but not the token list, the modes or a few baseline rules. Import
validates each rule in turn; if any fails, the theme is rejected with the reasons listed.

### What can be imported

| Format                                                           | How it is handled                                                                                                                                          |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ui's own `.theme.json`                                           | Validated directly                                                                                                                                         |
| shadcn or tweakcn cssVars JSON, or CSS with `:root` plus `.dark` | Taken whole as `cssVars`; missing tokens are filled from default expressions, and the `ui` section is Ink's                                                |
| W3C DTCG token file (including resolver documents)               | Converted to cssVars through a name mapping table; light/dark and other modifiers become sections and modes; tokens that do not map are dropped and listed |

After import, every theme is stored in ui's own format; export produces only this format.

### What can and cannot change

| Can change                                                                                                                                                               | Cannot change                                                                                                                            |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Values of semantic colors, extended color groups and component overrides                                                                                                 | The token list: no new tokens; unknown names are ignored with a warning                                                                  |
| Latin fonts, font weight, tracking                                                                                                                                       | Font size and line height (shared by all themes); the Chinese font fallback table                                                        |
| Corner radii, strokes, each layer's background, edge line and shadow, the blur of `chrome`, `glass-bg` and `glass-border`, motion durations, curve and spring parameters | The kinds of modes; the layers and their stacking order; the corner curve; which actions use springs; where the host's own glass is used |
| Control heights, spacing, and every field of `ui.controls`                                                                                                               | Touch hit target no smaller than 44, or 48 on Android; control height no smaller than 20 for pointer and 32 for touch                    |

### Checks on import

- **Format:** every value in `cssVars` is a CSS value NSH can read (checked the same way as `setTheme`); ui recognizes
  the `ui.spec` version.
- **Completeness:** without `extends`, all 13 required colors have values; with `extends`, the inherited theme is a
  built-in theme.
- **References:** `var()` references only tokens in the spec or `system-*`, and in faces and shadows the theme's paints; there are
  no circular references.
- **Contrast:** in all four combinations of light/dark × contrast, body text pairs are at least 4.5:1, and large text
  and icons at least 3:1; under high contrast, body text is at least 7:1.
- **Safety:** the file holds only data, no scripts, and references no external files or URLs; fonts are given by name
  only, with no download address; the file is no larger than 1 MB.

Failing checks 1 to 3 or 5 rejects the import. Failing check 4 also rejects it, but lists every pair that falls short
and by how much, so the author can fix it. Contrast of the extended color groups only warns and never rejects.

### What the app can do

- Limit the themes the user may choose, for example only built-in themes.
- Export the current theme to a file; the export holds what the author wrote, without values filled in at runtime or
  system values.
- Preview a theme in settings, using the same resolution flow applied only to the preview area.

## Built-in themes

v0 has four built-in themes: three platform themes and Shell UI. Shell UI extends Ink, which holds the
neutral defaults and is not offered to users as a theme of its own. Every
theme gives every required item on this page, light and dark plus high contrast, pointer and touch sizing, and terminal
and code colors; any theme works on any platform and device. The corner radii in the table are initial
values carried over from the matching shadcn-nsh themes. Platform themes borrow each platform's look, but the feel
follows ui's own standard everywhere: continuous corner curves, a touch hit target of 44 (48 on Android), and motion by NSH's five
durations and usage. Feeling right to use comes before copying platform specs literally.

| Theme                                 | Default on                 | Accent color                                                                       | Look                                                                                                                                                              | Layers                                                                                                                                                                       |
| ------------------------------------- | -------------------------- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Apple                                 | macOS, iOS                 | System accent color                                                                | Radius 8, panels 13, modal 16; under touch half a button, 22, and fields 12, filled and without a line; 0.5-point dividers                                        | Bars and sidebars at 72% over a 30-point blur; gray cards on a white page without a line; opaque overlays with a half-point ring in their shadow                             |
| WinUI                                 | Windows                    | System accent color                                                                | Radius 4, panels and modal 8                                                                                                                                      | All opaque; shadows under overlays                                                                                                                                           |
| Material                              | Android                    | Dynamic color from Android 12; the Material default seed color on earlier versions | Panels half a button, 16; fields 8, under touch 12, filled and without a line; modal 28; a slider whose bar parts the track; Material curve and spring parameters | All opaque: Material 3's container tones of the accent color, page `surface`, cards `low` with the shadow of level 1, bars, sidebars and overlays `container`, modals `high` |
| Ink (base only)                       | None; not offered to users | Its own neutral accent color                                                       | Adapted from shadcn neutral; radii 8 / 12 / 12                                                                                                                    | All opaque, with the shadows every theme starts from (`BASE_LAYERS`)                                                                                                         |
| Shell UI (`app.xshell.theme.shellui`) | Linux, Web, terminal       | The shell's product color; `ink` for apps without one                              | Extends Ink; grays with a trace of the product color; panels and modals half a button, 16; spacing from the brand's `space-*` tokens; system type                 | Bars and sidebars at about half over a 26-point blur; overlays at 86%, opaque cards, both with a lit edge ([Shell UI](shell-ui.md))                                          |

The shadcn-nsh nsh-gallery theme is not carried over. Any future built-in theme meets the same completeness
bar and is registered in this table.

## Settled rules

- **The runtime uses NSH cssVars; other formats are converted only on import.** DTCG, shadcn and tweakcn can all be
  imported, and are stored in ui's own format after import.
- **One look per component, shared by all themes.** It reads values from tokens and structure from `ui.controls`
  (decision 0009). Both are data in the theme file, so a user theme can set them too.
- **Shadows, blurs, motion curves and springs live in the `ui` section of the theme file**, because cssVars
  cannot hold these values.
- **Motion follows NSH:** durations 120 / 180 / 240 / 360 / 500 ms; curves time
  color and opacity, springs time whatever moves, overlays and presses included, and the bouncy spring is only for small
  confirmations.
- **Apps pick components, not layers.** The theme gives each layer its color, blur and shadow (decision 0011). The one choice of
  material an app has is `glass` (decision 0020).
- **Density is one setting for the whole app.** The user picks standard or compact. Regions do not pick their own, or
  controls next to each other would differ in height.
- **Component overrides are one fixed list.** Each item defaults to a role token, and a theme may set it.
- **One theme is one file.** Light and dark, high contrast, pointer and touch, and density are all in one file, rather
  than split into one file per light and dark mode as in shadcn-nsh.
- **A theme inherits at most one level, from a built-in theme.** A user theme cannot inherit a user theme, so importing
  one file depends on no other file.
- **Font size and line height are shared by all themes.** A theme changes only weight and tracking, so switching themes
  never pushes the layout out of shape.
- **Body text under high contrast is 7:1, and a theme that falls short is rejected on import.** User themes need a
  carefully written high-contrast variant.
- **Terminal targets use the 16 ANSI colors.** On a terminal, semantic colors map to the 16 ANSI colors (for example
  `destructive` to red); when the terminal supports truecolor, the theme's values are used. The mapping table goes in
  the future "Device forms and safe areas" section of the [Design overview](README.md).
- **Shell UI is the default on Linux, the Web and the terminal.** It extends Ink, takes App X Shell's
  radii and spacing, uses the shell's product color as its accent; it meets the
  same completeness and contrast bar as every built-in theme. Ink is only its base.
- **Shell UI's layers are the same on every platform.** They are CSS values, and only `glass` uses what the host has.

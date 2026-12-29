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
radii, fonts, shadows and motion. A few choices change how a part is built, such as whether focus is a ring or an
underline, and those are typed fields in `ui.controls` ([decision 0009](../decisions/0009-controls-replace-styles.md)).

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

| Field                          | What it controls                                                                                                  | Values                                       |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| `material`                     | Whether controls are glass or have the theme's own fill                                                           | `none`, `glass`                              |
| `fieldEdge`                    | Whether a text field draws four edges, a card with a stronger bottom line, or a gray fill with only a bottom line | `box`, `bevel-underline`, `filled-underline` |
| `focusStyle`                   | How focus is drawn                                                                                                | `ring`, `halo`, `double`, `underline`        |
| `listSelectedMark`             | How the current `ListRow` is marked                                                                               | `tint`, `bar`, `capsule`                     |
| `menuSelectedMark`             | How the selected item in Menu and Select lists is marked                                                          | `check`, `pill`                              |
| `menuHighlight`                | The fill of the active row in Menu and Select lists                                                               | `accent`, `selection`, `primary`             |
| `tabIndicator`                 | How the selected item in Tabs is marked                                                                           | `line`, `pill`, `fill`                       |
| `segmentedCapsule`             | Where SegmentedControl and pill Tabs are capsules                                                                 | `never`, `touch`, `always`                   |
| `cornerCurve`                  | The curve of corners                                                                                              | `continuous`, `circular`                     |
| `badgeShape`, `tooltipSurface` | The shape of a badge and the surface of a tooltip                                                                 | `control`, `pill`; `popover`, `inverse`      |
| `spinnerKind`, `progressSweep` | How waiting is drawn                                                                                              | `ring`, `spokes`, `arc`; `pingpong`, `dual`  |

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
| `focus-ring-width` | Focus ring width                                          | `2`                   |
| `press-scale`      | Scale when pressed                                        | `0.97`                |

The whole list lives in cssVars. How the selected item in Tabs is marked is structure, so it is not on this list; it is
`ui.controls.tabIndicator`.

## Semantic colors

There are 42 semantic colors (including `glass-rim`, `destructive-foreground`, 5 subtle backgrounds and 5 chart
colors). 13 are required, and shadcn
themes already have those 13. Every other color, when not written, is derived from other colors by the CSS expression in
the table. These expressions are the defaults in ui's base theme, so a theme's own value wins when written, and the
derived value follows automatically when not.

| Token                                                                                                                                                 | Use                                                                                                                  | When not written                                                |
| ----------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `background`                                                                                                                                          | Window and page background                                                                                           | Required                                                        |
| `card`                                                                                                                                                | Cards, grouped lists, sidebar content area                                                                           | Required                                                        |
| `popover`                                                                                                                                             | Menus, Popover, dropdown lists                                                                                       | Required                                                        |
| `muted`                                                                                                                                               | Quiet surfaces: tracks of segments, read-only fields, neutral badges, skeletons                                      | Required                                                        |
| `chrome`                                                                                                                                              | Solid color of top bars, sidebars and bottom bars when no material is available                                      | `var(--card)`                                                   |
| `glass-tint`                                                                                                                                          | What glass lays over the blurred backdrop, translucent (decision 0008)                                               | `var(--background)` at 56% light, 64% dark                      |
| `glass-rim`                                                                                                                                           | Specular hairline edge drawn around optical glass surfaces (decision 0008)                                           | `oklch(1 0 0 / 88%)` light, `oklch(1 0 0 / 24%)` dark           |
| `scrim`                                                                                                                                               | Scrim under modals, shared by light and dark                                                                         | `oklch(0 0 0 / 40%)`                                            |
| `foreground`                                                                                                                                          | Body text, headings, icons                                                                                           | Required                                                        |
| `muted-foreground`                                                                                                                                    | Secondary text, placeholders, descriptions                                                                           | Required                                                        |
| `card-foreground`, `popover-foreground`                                                                                                               | Text on cards and overlays                                                                                           | `var(--foreground)`                                             |
| `primary`                                                                                                                                             | Fill of primary buttons, switches that are on, selection indicators; platform themes write `var(--system-accent, …)` | Required                                                        |
| `primary-foreground`                                                                                                                                  | Text on a `primary` fill                                                                                             | Required                                                        |
| `primary-ink`                                                                                                                                         | The accent color used as text, icons or edge lines                                                                   | `var(--primary)`                                                |
| `secondary`                                                                                                                                           | Neutral fills such as secondary buttons and tags                                                                     | Required                                                        |
| `secondary-foreground`, `accent-foreground`                                                                                                           | Text on the two fills above                                                                                          | `var(--foreground)`                                             |
| `accent`                                                                                                                                              | Background of rows, menu items and quiet controls under the pointer                                                  | Required                                                        |
| `accent-active`                                                                                                                                       | The same while pressed, one step deeper                                                                              | `color-mix(in oklch, var(--accent) 94%, var(--foreground))`     |
| `selection`                                                                                                                                           | Background of the selected row                                                                                       | `color-mix(in oklch, var(--primary) 12%, transparent)`          |
| `primary-subtle`                                                                                                                                      | Subtle background of the accent, for badges with the accent tone                                                     | `var(--selection)`                                              |
| `border`                                                                                                                                              | Outer edge of containers and controls                                                                                | Required                                                        |
| `line`                                                                                                                                                | Divider lines, table lines                                                                                           | `var(--border)`                                                 |
| `input`                                                                                                                                               | Edge of choices: an unchecked box or radio; the line of fields in high contrast                                      | Required                                                        |
| `line-strong`                                                                                                                                         | The line around what is filled in: text fields, select triggers; Shell UI's overlays                                 | `var(--input)`                                                  |
| `field`                                                                                                                                               | Fill of fields and select triggers; on glass also of tracks                                                          | `var(--card)`                                                   |
| `groove`                                                                                                                                              | The part of a switch, slider or progress bar that is not filled                                                      | `var(--muted)`                                                  |
| `ring`                                                                                                                                                | Focus ring                                                                                                           | `var(--primary-ink)`                                            |
| `destructive`                                                                                                                                         | Fill and edge of errors and dangerous actions                                                                        | Required                                                        |
| `destructive-ink`                                                                                                                                     | The same red as text or an icon: a deep fill for white labels is too dark to read on a dark page                     | `var(--destructive)`                                            |
| `destructive-foreground`                                                                                                                              | Text on a `destructive` fill                                                                                         | `oklch(1 0 0)`                                                  |
| m=>m+row("`info-foreground`, `success-foreground`, `warning-foreground`","Text on a fill of the three","White in light, `var(--background)` in dark") | `info-subtle`, `success-subtle`, `warning-subtle`, `destructive-subtle`                                              | Subtle backgrounds of the four statuses, for banners and badges | `color-mix` of the status color, 12% in light, 20% in dark |
| `chart-1` to `chart-5`                                                                                                                                | Chart series colors                                                                                                  | `primary` and the four status colors, in order                  |

The `sidebar-*` tokens of the NSH default theme stay, for places that use NSH components directly; ui components read
`chrome`.

### Rules

- Text on its background has a contrast ratio of at least 4.5:1; large text and icons at least 3:1. The pairs to check
  are listed in theme validation, for example `foreground` on `background`, `card` and `popover`.
- `primary-foreground` on `primary`, and `destructive-foreground` on `destructive`, the labels of filled controls,
  need 3:1, as large text does, so the white label on Apple's system blue and on destructive buttons stays white, as the
  platforms draw it ([decision 0007](../decisions/0007-filled-control-labels.md)). An app's product color gets as deep as
  its label needs, so that the label reads in solid and in material
  ([decision 0015](../decisions/0015-filled-glass-controls.md)). They count as large text under high contrast too.
- `background`, `card`, `popover` and `chrome` are opaque. `selection`, `*-subtle` and `scrim` are translucent, and a
  theme may write its quiet fills and lines (`muted`, `secondary`, `accent`, `field`, `groove`, `border`, `line`,
  `line-strong`) as veils of ink. High contrast makes those fills opaque.
- **One role has one value.** A theme writes the token, and every component with that role reads it: no control has a
  second value of its own, and a built-in theme writes nothing that it would inherit anyway. `controls.faces` holds only
  what no token says, such as a shadow, a bevel or the opacity of a pressed button.
- A color value is any CSS color NSH can read; built-in themes always use `oklch()`.
- No hue appears in a name; there is no `blue`, for example. Hues appear only in a theme's values.

## Size, type, corner radius, layers and materials, motion

These tokens take values per device sizing: one set for pointer devices (mouse, trackpad) and one for touch devices,
chosen at runtime by input method, not by platform. Pointer sizing is written in cssVars; touch sizing is written in the
theme file's `input-touch` mode. Lengths are in points, as in NSH.

### Size and spacing

| Token                                      | Use                                                                                                           | Pointer initial value                             | Touch initial value                               |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- | ------------------------------------------------- |
| `control-sm` / `control-md` / `control-lg` | Height of buttons, text fields, select boxes                                                                  | 24 / 28 / 32                                      | 36 / 44 / 48                                      |
| `icon-sm` / `icon-md` / `icon-lg`          | Icon edge length                                                                                              | 12 / 16 / 20                                      | 16 / 20 / 24                                      |
| `hit-min`                                  | Minimum hit target; extended outward when the control's visible size is smaller                               | No limit                                          | 44, the same in every theme                       |
| `space-row-gap`                            | Between lines or rows that read as one: a label and its description, the rows of a menu, the parts of a track | 2                                                 | 2                                                 |
| `space-part-gap`                           | Between the parts of one thing: a label and its control, a heading and its text, separate toggles             | 4                                                 | 4                                                 |
| `space-control-gap`                        | Between things side by side: an icon and its label, the buttons of a footer                                   | 8                                                 | 8                                                 |
| `space-control-x`                          | Input, ghost control, tab and segment horizontal padding                                                      | 10                                                | 12                                                |
| `space-field-x`                            | Text field, select box, date and shortcut entry horizontal padding                                            | `var(--space-control-x)`                          | `var(--space-control-x)`                          |
| `space-button-x` / `space-button-icon-x`   | Filled button horizontal padding (pure label / optical start with icon)                                       | 12 / 10                                           | 18 / 14                                           |
| `space-item-inset` / `space-item-x`        | List row: background to list edge, background to text                                                         | 4 / 8                                             | 8 / 8                                             |
| `space-popup`                              | Edge of a menu, option list or calendar to its rows                                                           | 4                                                 | 4                                                 |
| `space-menu-x`                             | Row of a menu or Select popup: background to text                                                             | `calc(var(--space-field-x) - var(--space-popup))` | `calc(var(--space-field-x) - var(--space-popup))` |
| `space-container` / `space-container-gap`  | Padding of cards and groups, spacing between children                                                         | 12 / 12                                           | 12 / 12                                           |

A look file writes no spacing as a number: it takes one of these tokens, by the relation between the two parts, and the
gate blocks anything else. The four gaps are the same in every theme and sizing, but for `space-container-gap`, which
compact density and WinUI tighten. Pages use NSH's spacing steps (`gap-2`, `p-3`, 4 points per step) for their own layout.

A control height is the outer height: the border is part of it, so a control with an edge is exactly as tall as one
without. A group that draws a track (SegmentedControl, ToggleGroup, pill Tabs) is itself `control-md` tall, and the
parts inside it are smaller. The plate in a track sits 3 points from its outer edge on all four sides, whatever the width
of the track's own border, and its corners are concentric: both are capsules, or the plate's radius is the track's less 3.
The three controls share these numbers in every theme, in both looks and both input tiers (`trackMetrics`).

The default is standard density. Compact is the user's choice for the whole app (`Preferences.density: "compact"`), so
controls that sit side by side always share one height. Its values are in the `density-compact` mode: control heights
20 / 24 / 28, padding 8 in a control and 10 in a button (12 where the button is a capsule), 12 in a container with 8
between its children. A menu row is then as tall as `control-md` and a list row 4 points lower than standard. Type,
icons, corners and the checkbox, radio and switch stay as they are. Compact tightens pointer sizing only: a phone or
tablet keeps touch sizing under it.

### Corner radius and stroke

| Token              | Use                                                                                                                                                                                                | Initial value                              |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| `radius`           | The one radius a theme writes, for what lies in a panel: menu rows, list rows, days, Tooltip, square badges; buttons and fields that are no capsules. NSH's `rounded-*` steps are computed from it | 8                                          |
| `radius-container` | Panels: Card, Panel, Popover, menus, Toast                                                                                                                                                         | `calc(var(--radius) + var(--space-popup))` |
| `radius-modal`     | Dialog, Sheet                                                                                                                                                                                      | `var(--radius-container)`                  |
| `stroke-hairline`  | Divider lines                                                                                                                                                                                      | 1; Apple theme 0.5                         |
| `stroke-control`   | Control edges                                                                                                                                                                                      | 1                                          |

A theme writes `radius` and the rest follows, so that parts that touch or hold each other have corners that match:

- **A panel is `space-popup` rounder than its rows,** because that is the padding between them.
- **Where buttons are capsules, `radius` is `calc(var(--control-md) / 2 - var(--space-popup))`.** The panel then has the corner of the
  button that opens it, half its height, and keeps it when touch or compact sizing changes that height. Shell UI and
  Material do this everywhere, and Apple under touch.
- **Where they are not, `radius` is the number of the system,** the same in every sizing: WinUI, and Apple under pointer.
- **`radius-modal` is written only where a system has a larger one:** Material, and Apple under pointer.

A built-in theme writes a size only where it differs from the initial value, so a number in a theme file is always a
difference of that system. `radius` alone is always written.

The text of a popup is aligned the same way: `space-menu-x` is the padding of the field less `space-popup`, so the
options of a Select, and the text of the search field above them, start where its value does. A theme whose fields have
no line at the sides writes 1 less, for the line of the panel (Material). WinUI indents options by 5 more, as the
system does, for the bar beside the chosen one. The search field of a Select is a row like the options, with their height
and corners. The calendar has the same padding around its days.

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

### Layers and materials

The UI has exactly five layers. They are where a thing sits, not a nesting depth: a card inside a card is still
`content`. Each component belongs to one layer, and apps pick a component rather than a layer; background, edge line, shadow and material
are decided by the layer, not chosen by the component. This replaces the shadcn-nsh approach of nine surface roles,
eight stacking levels, five blur steps and four CSS fallback presets crossing each other. The table lists layers in
stacking order, bottom to top; the order is fixed and is not a token.

| Layer     | What goes in it                                    | Component                                          | How it shows elevation                                                      | Material                                                                |
| --------- | -------------------------------------------------- | -------------------------------------------------- | --------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `base`    | Window background                                  | The window and its root view                       | Lowest layer                                                                | The window's own, `ui.window.backdrop`; `layer-base-bg` lets it through |
| `content` | Cards, grouped lists                               | Card                                               | Edge line or background difference; a soft shadow where the theme gives one | Theme's choice, nearly opaque                                           |
| `chrome`  | Top bars, sidebars, bottom bars                    | Panel with an `edge`                               | Bars: divider on the content side                                           | Theme's choice                                                          |
| `modal`   | Dialog, Sheet, with a scrim below                  | Dialog, Sheet                                      | Shadow and scrim                                                            | Theme's choice                                                          |
| `float`   | Popover, menus, Toast, tooltips, floating toolbars | Popover, Menu, Select popup, Toast, Tooltip, Panel | Shadow and edge line                                                        | Theme's choice; a free Panel takes that of `chrome`                     |

Each layer has two tokens, both optional:

- `layer-<layer>-bg`: the layer's background: solid, except that `base` and `content` may be translucent
  (decision 0019), which high contrast flattens. When not written, base uses `background`, content uses `card`,
  chrome uses `chrome`, and modal and float use `popover`.
- `layer-<layer>-border`: edge line color, may be empty. When not written, content, modal and float use `border`, and
  chrome uses `line`.

NSH cssVars cannot hold shadows and materials, so they go in the theme file's `ui.layers.<layer>`:

- `shadow`: the shadow value. Modal and float cast one, and content may cast a smaller one, as under Shell UI.
- `material`: on every layer but `base`, one of the named materials below, or `none` for solid. Write one name for
  both appearances, or `{ "light": …, "dark": … }` (decision 0014): the system has bright materials in light appearance
  and dark ones in dark appearance, seldom under one name. An appearance a theme leaves out keeps the parent theme's
  material. Import rejects a material on `base`: behind the page lies the window's backdrop. On `content` pick a nearly opaque one, because text and shapes must not
  show through a card; ui draws it at the density of its recipe, whatever the user's intensity. A theme
  can tune a named material in `ui.controls.materials`; the backend that draws it is ui's choice per host (decision 0010).
- `sideMaterial`: on `chrome`, the material of a `Panel` docked to the left or right edge, where a sidebar differs from
  a bar. Left out, it is `material`; a theme that names a new `material` and no `sideMaterial` changes both.
- `tint`: the color of the layer's material in place of its neutral gray, at the same density. Shell UI gives its cards the
  warmth of the page with it. High contrast draws the solid color of the layer instead.
- `border`: the edge line of the layer where it is solid, in place of `layer-<layer>-border`. High contrast ignores it. A
  translucent popup has the bright edge of the glass and no line: a line with that edge inside it looks like two panes.

Whether controls are glass too is one value, `ui.controls.material`: `glass`, or `none` for the theme's own fill, which is
what a theme gets when it writes nothing.

#### Base and derived materials

Every material belongs to one of two tiers (decisions 0012 and 0013):

| Tier    | Materials                                            | Values                                                                                  | Follows the user's intensity |
| ------- | ---------------------------------------------------- | --------------------------------------------------------------------------------------- | ---------------------------- |
| Base    | `glass`, `glass-clear`                               | Fitted on native captures of the system's glass; `glass` is denser than those above 50% | Yes                          |
| Derived | `mist`, `frost`, `pearl`, `acrylic`, `linen`, `mica` | One recipe per name on top of `glass` at 50%, moved from there by the curve of `glass`  | Yes                          |

The derived ones stand in order from see-through to nearly opaque, here and wherever they are listed (decision 0019).

- **Base** is the optical foundation: what the glass itself does. The set is closed. `glass-clear` lets more through
  and is for a `Panel` whose picture matters more than its text; no layer or control uses it.
- **Derived** is a named tone and texture made from it. A new one is a name in `DERIVED_MATERIALS` and one entry in `DERIVED_MATERIAL_RECIPES`: its values at 50% (blur, veil, lens, grain), its light and dark
  face, each with the system material it copies or its tint for native glass.
- **Intensity:** at 50% a derived material equals its recipe. Toward 0% its face thins to about 78% of that opacity and
  shapes behind it turn sharp. Toward 100% it blurs more and turns nearly solid: what shows through falls to a fifth, on
  `glass` too (decision 0017). Text on it must stay readable over the whole range.
- **On native** the intensity moves only what is drawn as system glass, by its tint; the system's own setting decides how
  thick that glass is. A system material stays as the system draws it on macOS, and fades in up to 50% on iOS. WGSL and
  CSS follow the intensity in full.

#### The derived materials

From see-through to nearly opaque. `mist` and `linen` are gray, `frost` and `pearl` white, and `acrylic` and `mica` come
from Windows.

Tone is the sRGB gray of the face over a plain page at 50% intensity, from 0 to 1:

| Material  | Tone, light | Tone, dark | Look                                        | Native, light                 | Native, dark                |
| --------- | ----------- | ---------- | ------------------------------------------- | ----------------------------- | --------------------------- |
| `mist`    | 0.90        | 0.15       | Thin fog that lets color through; bars      | macOS `popover`, iOS `thin`   | macOS `popover`, iOS `thin` |
| `frost`   | 0.96        | 0.21       | Dense frost; modals                         | macOS `titlebar`, iOS `thick` | macOS `titlebar`            |
| `pearl`   | 0.99        | 0.12       | Bright white, soft sheen                    | macOS `headerView`            | macOS `headerView`          |
| `acrylic` | 0.98        | 0.19       | Windows Acrylic: near white, vivid in dark  | macOS `titlebar` + fill       | macOS `titlebar` + fill     |
| `linen`   | 0.89        | 0.17       | Plain cloth, nearly opaque                  | macOS `sidebar`               | macOS `sidebar`             |
| `mica`    | 0.97        | 0.13       | Windows Mica: nearly opaque, trace of color | macOS `headerView` + fill     | macOS `headerView` + fill   |

- **Where the platform has no system material for a face,** iOS and Android draw tinted glass, and so does a popup on macOS
  that has no fill either. In a macOS window such a face is drawn with CSS (decisions 0014 and 0018).
- **The tones hold over the page, not over every backdrop:** each material lets a different share of the backdrop
  through, so over a black or a vivid picture two of them can swap.
- **They are close in light appearance:** the page itself is at 0.93, so they differ mostly in how much they let
  through.
- **Text:** over the page `foreground` and `muted-foreground` pass 4.5:1 on all six, in both appearances and at every
  intensity.
- **All six are neutral grays.** They differ in tone, clarity, grain and rim, never in hue; color comes from the backdrop
  or from a `tint`.
- **"+ fill"** is a translucent fill over the blur of a system material. Only `acrylic` and `mica` have one, to keep the
  tones of Windows. The fill of `acrylic` is thin; `mica` is nearly opaque.
- **One system material per name:** where a material copies the system in both appearances, it is the same system material
  in both. The system itself adapts it to dark.

#### One look per theme

Each theme has one look, and nothing switches it (decision 0015). Shell UI's controls are glass; those of Apple, WinUI and
Material have the fill their system gives them. Bars and overlays have a material in all four:

| Part                                                                                | Shell UI                                                           | Apple, WinUI, Material                                                         |
| ----------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| Quiet buttons, toggles, soft badges                                                 | Glass with a thin gray                                             | The theme's own fill; a translucent one gets denser (0.7) over a 24-point blur |
| Tracks: `SegmentedControl`, `ToggleGroup`, pill `Tabs`                              | Glass with a thin veil and a hairline                              | As above                                                                       |
| `primary` and `destructive` buttons                                                 | Glass filled with the color: solid in the middle, thin at the edge | The theme's solid color                                                        |
| Fields and select triggers                                                          | Glass with a gray of its own and a thin line                       | The theme's own field                                                          |
| Chosen segment, pressed toggle                                                      | Solid                                                              | Solid                                                                          |
| `Panel`                                                                             | The theme's material, or the one its caller names                  | The same                                                                       |
| Overlays: popups, Dialog, Sheet, Toast, Tooltip                                     | The theme's material, edged by its glass                           | The theme's material                                                           |
| Page                                                                                | Translucent, without a blur                                        | Opaque                                                                         |
| `Card`                                                                              | `mica`, nearly opaque                                              | Opaque                                                                         |
| `ListRow`, `Switch`, `Checkbox`, `Radio`, `Slider`, `Progress`, line `Tabs`, `Link` | Opaque or bare                                                     | Opaque or bare                                                                 |

- **The theme decides with values, not with code.** `ui.controls.material` says whether controls are glass, and
  `ui.layers.*.material` names the material of each layer. A user theme sets both the same way.
- **There is no opaque look to choose.** A host without system glass or shaders blurs with CSS. Only high
  contrast, the terminal and a host that cannot blur make everything opaque, besides a layer whose theme writes `none`.
- **A popup looks like what opened it.** The list of a `Select`, the calendar of a `DateTimeField`, a `Menu` and a
  `Popover` take the intensity and backend of the region they open from, and the edge line of the fields. `cover` and the red
  line of an error stay on the field. Dialog, Sheet, Toast and Tooltip belong to the app and follow it.

#### Adjusting a material

| Setting                | Where                  | What it does                                                               |
| ---------------------- | ---------------------- | -------------------------------------------------------------------------- |
| `Preferences.material` | The whole app          | `intensity` and `backend`; the user's choice                               |
| `<MaterialScope>`      | One region             | The same two; what it leaves out follows the scope around it, then the app |
| `cover`                | One control or `Panel` | How much of what lies behind is covered, 0 to 1                            |
| `intensity`            | One `Panel`            | Its thickness, in place of the scope's                                     |
| `tint`                 | One `Panel`            | The color of what covers, in place of the material's own                   |
| `blur`                 | One `Panel`            | Blur radius in points, 0 to 60                                             |
| `material`             | One `Panel`            | A material by name                                                         |

- **The nearest setting wins:** the component, then its scope, then the app. Two exceptions: high contrast is opaque and
  ignores `cover`, `tint` and `blur`; and Dialog, Sheet, Toast and Tooltip follow the app alone, also when opened from inside a scope.
- **Left out, `cover` changes nothing.** Every part has a default that reads well. Raise it over a busy picture; lower it where
  the picture matters more than the label. Keep a `primary` button at 0.6 or more, because its label is made for that color.
- **On glass `cover` is the opacity of the control's fill,** in the tone the fill has over the page. On a panel it is
  the opacity of a layer in the material's own color, which takes the place of the material's veil.
- **On the theme's own fill `cover` takes the place of 0.7,** also for a fill the theme wrote opaque. Buttons in a color of their own keep it.
- **What is chosen or pressed ignores `cover`,** so a state never depends on the page. So does anything inside a translucent
  part.
- **`tint` is a color and `cover` its opacity,** so an alpha in the color is ignored. Without a `cover` it lies as dense as the
  material's own veil, or at 0.2 on `glass-clear`, which has none. Controls take no `tint`: their variant chooses the color.
- **ui draws an adjusted panel itself,** in CSS, or in WGSL where CSS cannot blur. The system's materials take none of
  `intensity`, `cover`, `tint` and `blur`, so there a slider would do nothing or the opposite. A panel that is only named keeps
  the system's material.
- **`blur` belongs to surfaces only.** Optical values such as refraction stay in the material's definition.

ui's base theme gives the layers their materials: `chrome` is `mist` in light and `pearl` in dark, `modal` and `float` are
`pearl` in light and `linen` in dark. A theme names others where its system has its own or its look asks for it: WinUI has
`acrylic` bars and overlays, solid modals, and a sidebar that shows the window's backdrop, Mica on Windows 11 and the nearest window material on macOS, or Mica's plain color without one; Apple
has `frost` bars and modals, `linen` sidebars and `glass` overlays, which on macOS are the system's title bar, sidebar and popover, and Shell UI `mica` cards, `mist` bars, and `frost` modals and overlays (decision 0019). Material has none: its bars, modals and overlays are solid, each a tone of
`primary`'s hue (`ui.dynamicSurface`), as Material 3 shows elevation. A user theme that writes `none` keeps that layer solid.

#### Glass controls

Under a theme with `controls.material: "glass"`, which is Shell UI, a control is glass without being asked. The variant
chooses its color (decision 0015):

| Variant       | The theme's own fill   | On glass                                                        | Label                    |
| ------------- | ---------------------- | --------------------------------------------------------------- | ------------------------ |
| `primary`     | `primary`              | Filled with `primary`: solid in the middle, 72% at the edge     | `primary-foreground`     |
| `destructive` | `destructive`          | Filled with `destructive`: solid in the middle, 72% at the edge | `destructive-foreground` |
| The others    | Their own fill or none | Glass with a thin gray in it; `ghost` has none                  | `foreground`             |

- **The label reads as on the solid button,** because it sits on the same color. The page shows only along the edge.
- **The fill is ui's own layer on every backend.** On native it lies over the system's glass and is not its tint, which
  macOS turns gray in a window without focus.
- **These controls are glass:** `Button`, `IconButton`, `Toggle`, `ToggleGroup`, `SegmentedControl`, pill `Tabs`, `Select`,
  `TextField`, `DateTimeField`, `ShortcutInput` and the `soft` `Badge`. All but `Tabs` take `cover`, in every theme.
  A `ghost` control and a read-only field have no surface, so they stay bare. The glass replaces the field; what marks the choice stays solid, so the state never
  depends on the page. Text on it is `foreground`, and a placeholder 75% of it, because muted text is made for the page.
- **The gray in the glass is that of the theme's tokens:** `field` for entry fields, select triggers and the pane under
  segments, pill tabs and toggle groups, `secondary` for buttons, toggles and neutral badges. Shell UI writes them as thin
  veils of ink, or of the light foreground in dark, so a control takes the tone of what it lies on. A theme whose fills are
  opaque gets them thinned over glass.
  A pressed toggle is `selection` over the gray it has at rest, made opaque, so it always stands out further from the page, and a badge with a status keeps its subtle color at 70% opacity. The pointer lays `accent` over all of them.
- **What is small, a row or a plain line takes none:** `Switch`, `Checkbox`, `Radio`, `Slider`, `Progress`, `ListRow`, line
  `Tabs` and `Link`.
- **A track is a pane of glass like the other controls,** and the plate on it is a flat veil without an edge or a shadow of
  its own, in `selection`. The plate stands out by its tone, so
  the bright edge of the glass does not make the 3 points around it look uneven.
- **Buttons on glass have no outline, fields and tracks have one.** The bright edge of the glass is the only one of a
  button; focus and an invalid value are drawn around it. A field and a select trigger have `line-strong`: a gray fill
  alone reads as a button, and over a picture it has no clear shape. A track has the hairline `line`, because it would fade
  into a plain page.
- **Inside another material a control has the theme's own fill,** because materials do not stack. Shell UI's fields and
  tracks have the same thin veil there, so the pane still shows through them. The labels on a track
  stay `foreground` there, chosen or not: the plate marks the choice, and muted text is made for the page.
- **Use one filled button per view, as with the accent.**

#### Rules

- **Who decides:** the theme picks each layer's material. The user's preferences apply to the whole app: the
  intensity of every material, and what draws it. Controls, `Card` and a `Panel` with an `edge` name none, so window chrome
  follows the theme. A free `Panel` may, because its caller knows the picture it lies on.
- **Backend:** each material takes the first that works: native (the system's material, or NSH's `glassEffect` on iOS 26,
  macOS 26 and Android 13 and later), then a `backdropFilter` blur, then ui's WGSL shader, then solid. The system comes
  first for every material but one kind: in a macOS window a derived material without a system material goes to CSS
  (decision 0014). WGSL comes last because it reads what is behind it: while something moves there, the page is pictured again
  for every frame, at about twenty times the CPU of the other two (decision 0018). A theme that wants ui's own glass everywhere
  sets `preferShader: true` on a material, which suits a page shown for its looks with little moving behind the glass.
- **Where glass goes:** on the few surfaces that stay in place, and on controls. List rows and `Card` have none, because they
  are many and scroll.- **System materials first:** on native a derived material draws the system material named in its face (`system`), and
  WGSL and CSS copy that material's measured color. Where the platform has none for that tone, it is `glassEffect` under a tint; in a macOS window it is CSS instead, because `regular` glass on macOS
  drops the color of the tint and keeps only its opacity. `glass` and `glass-clear`
  take no tint. A filled control takes a fill instead. The system keeps a tint with a hue from getting brighter than about 0.97.
- **One view, one blur:** Dialog, Toast, Sheet and popups are a single view with no room for the extra layers CSS and WGSL
  stack inside. Their CSS material blurs on that view itself, without the sharp core and the additive sheen.
- **Windows draws its own Mica and Acrylic where NSH offers them:** behind a whole window with `windowProps("mica")` or
  `windowProps("acrylic")`, and behind a popup with `acrylic`, which is the blur of a system flyout under the material's
  own fill. Inside a window it has neither, so there CSS or WGSL draws both from WinUI's published values. Other systems
  draw them as the table above says.
- A shader reads only its own window, so popup windows never use it. Until it has drawn its first frame, its view shows the material's plain fill. The shader pictures the backdrop each frame it
  changes, and on Windows, Linux and Android each glass view takes its own picture, so a control that
  repeats in a long list is `ghost`.
- No material on material: any layer that appears inside a material layer is solid.
- **One edge per overlay:** Dialog, Sheet, Toast, Tooltip and popups draw one line in `glass-rim`, and their material adds no
  rim inside it.
- Overlays on system glass draw no background, edge line or shadow of their own, only content, matching what the system
  does on iOS 26 and macOS 26.
- Hover and selected backgrounds on a material are lighter than on a solid layer, so the glass does not turn into one
  block of color.
- When the window loses focus, layers that use the window material switch to solid.
- Legibility is computed on import: text first passes against the `layer-*-bg` solid color; then the drawn translucent
  background (at each platform's opacity above) is laid over `background` and over `foreground` and checked once each.
  If it fails, the layer's opacity is raised to just pass and written into the resolved result. Text on a system
  material uses the platform's own label colors. `glass-tint` itself is checked the same way: laid over `background` and
  over `foreground`, step 5 thickens it just enough when it falls short. A material then lays the tint on at its own
  strength, usually thinner, so this check is a floor for the token and not a promise for text over any backdrop. Text
  on a material is checked where a component adopts it. Nothing else thickens the material or adds an underlay at
  runtime.
- High contrast and the terminal draw every material solid. NSH reports neither Increase Contrast nor Reduce
  Transparency, so an app offers one setting for both: `contrast: "high"`.
- In dark appearance, elevation comes mainly from background color: each layer up is 0.03 lighter in OKLCH, and shadows
  weaken automatically; if the theme writes `bg`, the theme's value is used. In light appearance, elevation comes from
  edge lines and shadows.
- Recessed surfaces such as text field fills and tracks use `muted`; this is a component fill, not a layer.

This approach draws on three systems: Fluent 2 uses Mica for the window and solid colors for content; Material 3 uses
background color for elevation in dark mode and gives shadows only to things that float; Apple uses materials only for
bars and overlays and keeps content opaque. Shell UI goes further: its page lets the window's material through, and its
cards are `mica`, which keeps a trace of the color behind them (decision 0019).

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
  is for changes that stay in place, and `press` is for pressing, default `cubic-bezier(0.22, 1, 0.36, 1)`.
- Springs: `smooth` and `snappy` have no bounce, `bouncy` has a little bounce; each sets stiffness and damping, and look
  files read them through NSH's `spring(stiffness, damping)` transition.

When to use which:

- Color and opacity of a control always use curves. A press uses the `press` curve: a solid control goes to `press-scale`
  (0.95 to 0.97), and glass swells to 1.03, the same in every theme.
- Springs are for whatever moves: overlays opening and closing, a plate or thumb that travels, dragging, settling after a
  fling. A Popover, Menu, Select dropdown and Dialog use `smooth`. How far they come is the theme's: `popupEnter` and
  `dialogEnter` give a scale and an offset, and a popup leaves half as far. A Tooltip is too small and brief for a spring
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
  and material switches per layer, motion curves and spring parameters, and `controls`. cssVars cannot hold
  shadows, curves and materials, so they live here and are converted together when importing other formats.

One theme is one file: light and dark are the two sections of `cssVars`, and high contrast, touch and compact are in
`ui.modes`, so importing one file brings a complete look.

### Modes

| Mode              | Where it is written                                        | Who chooses it                                                         |
| ----------------- | ---------------------------------------------------------- | ---------------------------------------------------------------------- |
| Light and dark    | `cssVars.light`, `cssVars.dark`; NSH switches between them | Follows the system; the user can pin one                               |
| `contrast-high`   | `ui.modes.contrast-high`, split into `light` and `dark`    | The in-app contrast preference; NSH does not report the system setting |
| `input-touch`     | `ui.modes.input-touch`, usually only `theme`               | The current primary input method; can change at runtime                |
| `density-compact` | `ui.modes.density-compact`, usually only `theme`           | The user's density preference; no effect under touch                   |

Each mode holds only the tokens that differ from normal, in the same format as `cssVars`.

NSH (as of 0.11.1) reports no Increase Contrast setting, so until it does, the app passes it to `applyTheme`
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
the inherited theme's `cssVars` and `ui`, then lays this file's values on top, section by section and mode by mode. Only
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
      "chrome": { "material": "none" },
      "float": { "material": "none", "shadow": "0 4px 16px oklch(0 0 0 / 0.12)" }
    },
    "motion": {
      "enter": "cubic-bezier(0, 0, 0.2, 1)",
      "exit": "cubic-bezier(0.4, 0, 1, 1)",
      "press": "cubic-bezier(0.22, 1, 0.36, 1)",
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
   system's accent stays as it is (decision 0015); if `primary-ink` is below 3:1 against the background, it is moved along OKLCH L until it
   just passes. Text on a material is checked against that layer's solid background, and text on glass against
   `glass-tint` over `background` and over `foreground`, see "Layers and materials".
   Under high contrast, the quiet fills a theme writes as a veil of ink are then laid over
   the layer nearest to them in lightness, `chrome` in light and `float` in dark, and handed on as opaque colors.
6. **Hand to NSH:** the result is set as the app theme with `setTheme`. A theme override from the host app cascades on
   top by NSH's rules, and tokens derived from other colors with `var()` follow the host's values. `setTheme` rejects
   the whole theme if it meets a value it cannot read, so ui has already removed everything that is not CSS before this
   step.
7. **Decide system controls and materials:** when the current theme is this platform's platform theme and the app has
   the system control package installed, system controls are enabled; otherwise ui draws its own. Materials are chosen
   by the steps in "Layers and materials", from NSH's `platform` and `shadersAvailable()`. This step is redone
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

| Can change                                                                                                          | Cannot change                                                                                                |
| ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Values of semantic colors, extended color groups and component overrides                                            | The token list: no new tokens; unknown names are ignored with a warning                                      |
| Latin fonts, font weight, tracking                                                                                  | Font size and line height (shared by all themes); the Chinese font fallback table                            |
| Corner radii, strokes, each layer's background, edge line and shadow, motion durations, curve and spring parameters | The kinds of modes; the layers and their stacking order; the corner curve; which actions use springs         |
| Which named material `content`, `chrome`, `modal` and `float` take, and how it is tuned                             | Which backend draws a material; whether system controls are used; a material on `base`; component look files |
| Control heights, spacing, and every field of `ui.controls`                                                          | Touch hit target no smaller than 44; control height no smaller than 20 for pointer and 32 for touch          |

### Checks on import

- **Format:** every value in `cssVars` is a CSS value NSH can read (checked the same way as `setTheme`); ui recognizes
  the `ui.spec` version.
- **Completeness:** without `extends`, all 13 required colors have values; with `extends`, the inherited theme is a
  built-in theme.
- **References:** `var()` references only tokens in the spec or `system-*`; there are no circular references.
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
and code colors; any theme works on any platform and device. The corner radii and materials in the table are initial
values carried over from the matching shadcn-nsh themes. Platform themes borrow each platform's look, but the feel
follows ui's own standard everywhere: continuous corner curves, a touch hit target of 44, and motion by NSH's five
durations and usage. Feeling right to use comes before copying platform specs literally.

| Theme                                 | Default on                 | Accent color                                                                       | Look                                                                                                                                                                                                         | Material                                                                                                                                    |
| ------------------------------------- | -------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Apple                                 | macOS, iOS                 | System accent color                                                                | Radius 8, panels 12, modal 16; under touch half a button, 22; 0.5-point dividers                                                                                                                             | `frost` bars and modals, `linen` sidebars, `glass` overlays; system glass from macOS 26 and iOS 26                                          |
| WinUI                                 | Windows                    | System accent color                                                                | Radius 4, panels and modal 8                                                                                                                                                                                 | Mica behind the window, shown by the sidebar; a lighter page over it; `acrylic` bars and overlays; solid modals                             |
| Material                              | Android                    | Dynamic color from Android 12; the Material default seed color on earlier versions | Panels half a button, 16; fields 4, modal 28; Material curve and spring parameters                                                                                                                           | None: Material 3's container tones of the accent color, page `surface`, cards `low`, bars, sidebars and overlays `container`, modals `high` |
| Ink (base only)                       | None; not offered to users | Its own neutral accent color                                                       | Adapted from shadcn neutral; radii 8 / 12 / 12                                                                                                                                                               | The base materials every theme starts from (`BASE_LAYERS`)                                                                                  |
| Shell UI (`app.xshell.theme.shellui`) | Linux, Web, terminal       | The shell's product color; `ink` for apps without one                              | Extends Ink; neutrals from the App X Shell brand colors (`ink`, `ink-muted`, `paper`, `surface-raised`, `line`); panels and modals half a button, 16; spacing from the brand's `space-*` tokens; system type | `sidebar` backdrop behind a translucent page; `mica` cards, `mist` bars, `frost` modals and overlays, on every platform                     |

The shadcn-nsh nsh-gallery theme is not carried over. Any future built-in theme meets the same completeness
bar and is registered in this table.

## Settled rules

- **The runtime uses NSH cssVars; other formats are converted only on import.** DTCG, shadcn and tweakcn can all be
  imported, and are stored in ui's own format after import.
- **One look per component, shared by all themes.** It reads values from tokens and structure from `ui.controls`
  (decision 0009). Both are data in the theme file, so a user theme can set them too.
- **Shadows, motion curves, springs and material switches live in the `ui` section of the theme file**, because cssVars
  cannot hold these values.
- **Motion follows NSH:** durations 120 / 180 / 240 / 360 / 500 ms; curves time
  color, opacity and presses, springs time whatever moves, overlays included, and the bouncy spring is only for small
  confirmations.
- **Apps pick components, not layers or materials.** The theme gives each layer its material (decision 0011). Only `Panel`,
  which lies on a picture, names one (decision 0016).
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
- **Shell UI is the default on Linux, the Web and the terminal.** It extends Ink, takes App X Shell's brand
  colors, radii and spacing, uses the shell's product color as its accent; it meets the
  same completeness and contrast bar as every built-in theme. Ink is only its base.
- **Shell UI's bars, modals and overlays keep one material family on every platform** (decision 0010): the system's glass
  where NSH draws it, a CSS blur elsewhere, ui's glass shader where CSS cannot blur, solid only where none of them draws.

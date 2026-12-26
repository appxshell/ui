# Tokens and themes

This page defines how ui.xshell splits work between themes and styles, the full list of semantic tokens, the structure
of the theme file, and how a theme is resolved at runtime, built by users, and imported. It is the full text of the
"Tokens and themes" and "Themes and user themes" sections listed in the [Design overview](README.md), and it also holds
the token part of the "Color" and "Dark mode and contrast" sections.

## Scope and how to read this page

- **This page covers:** what themes and styles each own and how tokens are named; the full table of semantic tokens;
  what the theme file looks like; what overrides what when the theme changes or follows the system; what a user theme
  can change and what is checked on import.
- **This page does not cover:** the parts and states of each component, which are written with each component; the
  visual reasoning behind the type scale and spacing, which belongs to the visual sections.
- **Values:** a value marked _initial value_ is taken from the current shadcn-nsh themes as a starting point and may be
  tuned in implementation. An unmarked value is a rule; changing it means changing this page.
- **Names:** token names are always lowercase English words joined by hyphens, matching shadcn and NSH.

## Themes, styles and tokens

Appearance is split into two things: the theme owns values, the style owns a few structural choices. When the user
switches theme, colors, corner radii, fonts, shadows and motion change. When the user switches style, structure changes:
whether focus is drawn as a ring or an underline, whether the selected item uses a check or a pill, whether a text field
draws four edges or only a bottom line. The two come paired by default and can also be chosen separately.

Each component has exactly one look file, shared by all styles: values come from tokens, and structure depends only on
the current style's switches. Adding a style therefore does not mean rewriting every component.

|                    | Theme                                                                                                           | Style                                                                                                                          |
| ------------------ | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| What it owns       | Colors, corner radii, strokes, fonts, sizes, motion, the background of each layer, shadow and material switches | About 7 structural switches, see "Style switches" below                                                                        |
| What it looks like | One `.theme.json` file; at runtime it is NSH cssVars, and values cssVars cannot hold go in the `ui` section     | A fixed set of switch values written in ui's code                                                                              |
| Who can write it   | Built-in themes, user themes, imports from other formats                                                        | Only ui itself; v0 has four styles on the shared look, `apple`, `winui`, `material`, `ink`, plus `terminal` for terminals only |
| What users can do  | Choose, import, build                                                                                           | Choose; cannot import; a theme cannot change the switches either                                                               |
| What it contains   | Only token values                                                                                               | Only switches, no color values or point sizes                                                                                  |

### Rules

- Tokens are named by role, not by component, so no token becomes a private switch of one control. The only exception
  is the "Component overrides" list below.
- Each component has one shared look file, attached to the styling entry points that the nsh/base parts expose: the main
  part's `class` and `style`, each part's `<part>Class` and `<part>Style`, state styles, and slots. A look changes no
  behavior, screen reader output or keyboard handling.
- Values in a look file come only from tokens and component overrides; structural differences depend only on style
  switches. A look file never names a style and never says "if Apple, then …".
- The terminal is the only exception: character-cell UI is drawn too differently from every other platform, so the
  `terminal` style has its own complete set of look files, and the shared look never checks for the terminal. It is
  used automatically when rendering in a terminal.
- Areas the app draws itself (terminal emulator, editor, chart, diff view) read only tokens, never the style.

### Style switches

Of the 19 control slot groups in shadcn-nsh, only the ones below change structure; the rest are values and are now
theme tokens. Switches belong to the style, and a user theme cannot change them. Each style's values are carried over
from the current slot values of the three shadcn-nsh platform themes.

| Switch          | What it controls                                                                     | Values                 |
| --------------- | ------------------------------------------------------------------------------------ | ---------------------- |
| `field-trigger` | Whether the trigger of Select and DateTimeField looks like a text field or a button  | `field`, `button`      |
| `field-edge`    | Whether a text field draws four edges or only a bottom line                          | `box`, `underline`     |
| `focus`         | Whether focus is drawn as a ring or an underline                                     | `ring`, `underline`    |
| `control-inset` | Whether controls have an inner shadow                                                | `none`, `inset`        |
| `thumb-stroke`  | Whether the thumb of Switch and Slider has a stroke                                  | `none`, `stroke`       |
| `selected-mark` | Whether the selected item in Menu and Select lists uses a check or a pill background | `check`, `pill`        |
| `tab-indicator` | How the selected item in Tabs is marked                                              | `line`, `pill`, `fill` |

Only this page can add a switch. Each switch adds a branch to the shared look, so the bar is: the difference is
structural and cannot be expressed as a value.

### Naming

- A token name is the CSS variable in cssVars without the leading `--`, lowercase with hyphens, matching shadcn and NSH:
  `muted-foreground`, `radius`, `chart-1`. This lets shadcn and tweakcn themes be read directly, and NSH class names
  (`bg-primary`, `rounded-(--radius-control)`) and `token("x")` work as is.
- Names that shadcn already has are used as is, even when the literal meaning is unclear: shadcn's `accent` is the light
  background under the pointer, not the accent color; the accent color is `primary`. ui adds its own names only where
  shadcn has no equivalent.
- Light and dark are not part of the name; the `light` and `dark` sections of cssVars give their values. High contrast,
  touch and compact are not part of the name either; they are modes in the theme file, see "Theme file".

### Component overrides

So that a theme can look clearly different without switching style, the spec opens one fixed list. Each item on the
list has a default, which is a role token; a theme may set it or leave it out. Any other component name is not
recognized: import warns and ignores it. Only this page can add to the list, and adding to it is not a breaking change.

| Token              | What it controls                                                       | Default                   |
| ------------------ | ---------------------------------------------------------------------- | ------------------------- |
| `button-radius`    | Corner radius of buttons                                               | `var(--radius-control)`   |
| `input-radius`     | Corner radius of text fields, select boxes and date entry              | `var(--radius-control)`   |
| `card-radius`      | Corner radius of Card and of a floating Bar                            | `var(--radius-container)` |
| `popover-radius`   | Corner radius shared by Popover, Menu, the Select dropdown and Tooltip | `var(--radius-container)` |
| `dialog-radius`    | Corner radius of Dialog and Sheet                                      | `var(--radius-modal)`     |
| `focus-ring-width` | Focus ring width                                                       | `2`                       |
| `press-scale`      | Scale when pressed                                                     | `0.97`                    |

The whole list lives in cssVars. How the selected item in Tabs is marked is structure, so it is not on this list; it is
the style switch `tab-indicator`.

## Semantic colors

There are 37 semantic colors (including `glass-rim`, `destructive-foreground`, 4 subtle status backgrounds and 5 chart
colors). 13 are required, and shadcn
themes already have those 13. Every other color, when not written, is derived from other colors by the CSS expression in
the table. These expressions are the defaults in ui's base theme, so a theme's own value wins when written, and the
derived value follows automatically when not.

| Token                                                                   | Use                                                                                                                  | When not written                                           |
| ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `background`                                                            | Window and page background                                                                                           | Required                                                   |
| `card`                                                                  | Cards, grouped lists, sidebar content area                                                                           | Required                                                   |
| `popover`                                                               | Menus, Popover, dropdown lists                                                                                       | Required                                                   |
| `muted`                                                                 | Recessed surfaces: text field fill, tracks, code blocks                                                              | Required                                                   |
| `chrome`                                                                | Solid color of top bars, sidebars and bottom bars when no material is available                                      | `var(--card)`                                              |
| `glass-tint`                                                            | What glass lays over the blurred backdrop, translucent (decision 0008)                                               | `var(--background)` at 72% light, 84% dark                 |
| `glass-rim`                                                             | Specular hairline edge drawn around optical glass surfaces (decision 0008)                                           | `oklch(1 0 0 / 60%)` light, `oklch(1 0 0 / 14%)` dark      |
| `scrim`                                                                 | Scrim under modals, shared by light and dark                                                                         | `oklch(0 0 0 / 40%)`                                       |
| `foreground`                                                            | Body text, headings, icons                                                                                           | Required                                                   |
| `muted-foreground`                                                      | Secondary text, placeholders, descriptions                                                                           | Required                                                   |
| `card-foreground`, `popover-foreground`                                 | Text on cards and overlays                                                                                           | `var(--foreground)`                                        |
| `primary`                                                               | Fill of primary buttons, switches that are on, selection indicators; platform themes write `var(--system-accent, …)` | Required                                                   |
| `primary-foreground`                                                    | Text on a `primary` fill                                                                                             | Required                                                   |
| `primary-ink`                                                           | The accent color used as text, icons or edge lines                                                                   | `var(--primary)`                                           |
| `secondary`                                                             | Neutral fills such as secondary buttons and tags                                                                     | Required                                                   |
| `secondary-foreground`, `accent-foreground`                             | Text on the two fills above                                                                                          | `var(--foreground)`                                        |
| `accent`                                                                | Background of list rows and menu items under the pointer                                                             | Required                                                   |
| `selection`                                                             | Background of the selected row                                                                                       | `color-mix(in oklch, var(--primary) 12%, transparent)`     |
| `border`                                                                | Outer edge of containers and controls                                                                                | Required                                                   |
| `line`                                                                  | Divider lines, table lines                                                                                           | `var(--border)`                                            |
| `input`                                                                 | Text field edge                                                                                                      | Required                                                   |
| `ring`                                                                  | Focus ring                                                                                                           | `var(--primary-ink)`                                       |
| `destructive`                                                           | Errors, dangerous actions                                                                                            | Required                                                   |
| `destructive-foreground`                                                | Text on a `destructive` fill                                                                                         | `oklch(1 0 0)`                                             |
| `info`, `success`, `warning`                                            | Info, success, warning                                                                                               | The Ink theme's values                                     |
| `info-subtle`, `success-subtle`, `warning-subtle`, `destructive-subtle` | Subtle backgrounds of the four statuses, for banners and badges                                                      | `color-mix` of the status color, 12% in light, 20% in dark |
| `chart-1` to `chart-5`                                                  | Chart series colors                                                                                                  | `primary` and the four status colors, in order             |

The `sidebar-*` tokens of the NSH default theme stay, for places that use NSH components directly; ui components read
`chrome`.

### Rules

- Text on its background has a contrast ratio of at least 4.5:1; large text and icons at least 3:1. The pairs to check
  are listed in theme validation, for example `foreground` on `background`, `card` and `popover`.
- `primary-foreground` on `primary`, and `destructive-foreground` on `destructive`, the labels of filled controls,
  need 3:1, as large text does, so the white label on Apple's system blue and on destructive buttons stays white, as the
  platforms draw it ([decision 0007](../decisions/0007-filled-control-labels.md)). An app's product color gets as deep as
  its label needs, so that the label reads in solid and in material
  ([decision 0015](../decisions/0015-tinted-glass-and-styles.md)). They count as large text under high contrast too.
- `background`, `card`, `popover`, `muted` and `chrome` are opaque. Translucency appears only in `selection`,
  `*-subtle`, `scrim` and `accent`.
- A color value is any CSS color NSH can read; built-in themes always use `oklch()`.
- No hue appears in a name; there is no `blue`, for example. Hues appear only in a theme's values.

## Size, type, corner radius, layers and materials, motion

These tokens take values per device sizing: one set for pointer devices (mouse, trackpad) and one for touch devices,
chosen at runtime by input method, not by platform. Pointer sizing is written in cssVars; touch sizing is written in the
theme file's `input-touch` mode. Lengths are in points, as in NSH.

### Size and spacing

| Token                                      | Use                                                                               | Pointer initial value | Touch initial value         |
| ------------------------------------------ | --------------------------------------------------------------------------------- | --------------------- | --------------------------- |
| `control-sm` / `control-md` / `control-lg` | Height of buttons, text fields, select boxes                                      | 24 / 28 / 32          | 36 / 44 / 48                |
| `icon-sm` / `icon-md` / `icon-lg`          | Icon edge length                                                                  | 12 / 16 / 20          | 16 / 20 / 24                |
| `hit-min`                                  | Minimum hit target; extended outward when the control's visible size is smaller   | No limit              | 44, the same in every theme |
| `space-control-x` / `space-control-gap`    | Input/ghost control horizontal padding, spacing between elements inside a control | 10 / 8                | 12 / 8                      |
| `space-button-x` / `space-button-icon-x`   | Filled/outlined button horizontal padding (pure label / optical start with icon)  | 12 / 10               | 18 / 14                     |
| `space-item-inset` / `space-item-x`        | List row: background to list edge, background to text                             | 4 / 8                 | 8 / 8                       |
| `space-container` / `space-container-gap`  | Padding of cards and groups, spacing between children                             | 12 / 12               | 12 / 12                     |

All other spacing uses NSH's spacing steps (`gap-2`, `p-3`, 4 points per step), with no extra tokens.

The default is standard density, the middle setting. Compact does not switch the whole window; it is applied per region:
dense regions such as toolbars, menus and tables turn on compact on their own container, and other regions stay
standard. Compact values are written in the `density-compact` mode: control heights 20 / 24 / 28, padding 4. A
container that turns on compact passes these values to its subtree as token overrides; NSH token overrides cascade down
like CSS variables. Compact takes effect only on pointer devices; touch devices always use standard density.

### Corner radius and stroke

| Token              | Use                                                                                    | Initial value               |
| ------------------ | -------------------------------------------------------------------------------------- | --------------------------- |
| `radius`           | Base radius, equal to the control radius; NSH's `rounded-*` steps are computed from it | 8                           |
| `radius-control`   | Buttons, text fields, select boxes                                                     | `var(--radius)`             |
| `radius-container` | Cards, groups, Popover                                                                 | `calc(var(--radius) + 4px)` |
| `radius-modal`     | Dialog, Sheet                                                                          | `calc(var(--radius) + 6px)` |
| `stroke-hairline`  | Divider lines                                                                          | 1; Apple theme 0.5          |
| `stroke-control`   | Control edges                                                                          | 1                           |

A stroke under 1 point is drawn as exactly 1 device pixel. Nested corner radii follow the concentric rule: inner radius
equals outer radius minus the spacing, with a minimum of 0. Capsules and circles use no token; their radius is half the
height.

The corner curve is not a token. Look files always write `borderCurve: "continuous"`, and `"circular"` for capsules and
circles. A continuous curve eases from the straight edge into the corner, without the hard turn a circular arc has at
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

| Layer     | What goes in it                                    | Component                                   | How it shows elevation                                      | Material                                                   |
| --------- | -------------------------------------------------- | ------------------------------------------- | ----------------------------------------------------------- | ---------------------------------------------------------- |
| `base`    | Window background                                  | The root view, with `bg-layer-base-bg`      | Lowest layer                                                | Always `none`; the window backdrop is `ui.window.backdrop` |
| `content` | Cards, grouped lists                               | Card                                        | Edge line or background difference, no shadow               | Always `none`                                              |
| `chrome`  | Top bars, sidebars, bottom bars, floating toolbars | Bar                                         | Divider on the content side; a full edge line when floating | Theme's choice                                             |
| `modal`   | Dialog, Sheet, with a scrim below                  | Dialog, Sheet                               | Shadow and scrim                                            | Theme's choice                                             |
| `float`   | Popover, menus, Toast, tooltips                    | Popover, Menu, Select popup, Toast, Tooltip | Shadow and edge line                                        | Theme's choice                                             |

Each layer has two tokens, both optional:

- `layer-<layer>-bg`: the layer's solid background. When not written, base uses `background`, content uses `card`,
  chrome uses `chrome`, and modal and float use `popover`.
- `layer-<layer>-border`: edge line color, may be empty. When not written, content, modal and float use `border`, and
  chrome uses `line`.

NSH cssVars cannot hold shadows and materials, so they go in the theme file's `ui.layers.<layer>`:

- `shadow`: the shadow value. Only modal and float cast one; chrome may carry an inset highlight, as under WinUI.
- `material`: on `chrome`, `modal` and `float`, one of the named materials below, or `none` for solid. Write one name for
  both appearances, or `{ "light": …, "dark": … }` (decision 0014): the system has bright materials in light appearance
  and dark ones in dark appearance, seldom under one name. An appearance a theme leaves out keeps the parent theme's
  material. Import rejects a material on `base` or `content`. A theme
  can tune a named material in `ui.controls.materials`; the backend that draws it is ui's choice per host (decision 0010).

#### Base, derived and tinted materials

Every material belongs to one of three tiers (decisions 0012, 0013 and 0015):

| Tier    | Materials                                              | Values                                                                                  | Follows the user's intensity | Follows the user's base |
| ------- | ------------------------------------------------------ | --------------------------------------------------------------------------------------- | ---------------------------- | ----------------------- |
| Base    | `glass`, `glass-clear`                                 | Fitted on native captures of the system's glass at 0%, 50% and 100%, and in between     | Yes                          | `glass` only            |
| Derived | `mist`, `linen`, `frosted`, `pearl`, `acrylic`, `mica` | One recipe per name on top of `glass` at 50%, moved from there by the curve of the base | Yes                          | Yes                     |
| Tinted  | `glass-tinted`                                         | Stained with the control's color, or a gray opposite to the page; one of three styles   | Blur and rim, not its tone   | No                      |

- **Base** is the optical foundation: what the glass itself does. The set is closed.
- **Derived** is a named tone and texture made from it. A new one is a name in `DERIVED_MATERIALS` and one entry in `DERIVED_MATERIAL_RECIPES`: its values at 50% (blur, veil, lens, grain), its light and dark
  face, each with the system material it copies or its tint for native glass.
- **Intensity:** at 50% a derived material equals its recipe. Toward 0% its face thins to about 78% of that opacity and
  shapes behind it turn sharp; toward 100% it thickens by about 10% and blurs more. Text on it must stay readable over
  the whole range.
- **Base:** when the user prefers `glass-clear`, every derived material is built on it instead: it keeps its color, at about 40%, 65% and 95% of its recipe's opacity at 0%, 50% and 100%, with less blur and a sharp
  core below 100%. Native then draws `glassEffect: "clear"` under a tint of its own (`clearTint`), because a system material has no clear form and clear glass has no frost of its own. That tint holds the tone and color of WGSL; how far the glass blurs stays with the system.
- **On native** the intensity moves only what is drawn as system glass, by its tint; the system's own setting decides how
  thick that glass is. A system material stays as the system draws it on macOS, and fades in up to 50% on iOS. WGSL and
  CSS follow the intensity in full.

#### The derived materials

Six known looks in pairs that stand close to each other in light appearance: the grays `mist` and `linen`, the whites
`frosted` and `pearl`, and `acrylic` and `mica` from Windows. In the first and last pair the clearer one leads.

Tone is the sRGB gray of the face over a plain page at 50% intensity, from 0 to 1. On `glass-clear` each tone lies closer
to the page:

| Material  | Tone, light | Tone, dark | Look                                        | Native, light                 | Native, dark                |
| --------- | ----------- | ---------- | ------------------------------------------- | ----------------------------- | --------------------------- |
| `mist`    | 0.90        | 0.15       | Thin fog that lets color through; bars      | macOS `popover`, iOS `thin`   | macOS `popover`, iOS `thin` |
| `linen`   | 0.89        | 0.17       | Plain cloth, nearly opaque                  | macOS `sidebar`               | macOS `sidebar`             |
| `frosted` | 0.96        | 0.21       | Dense frost; modals                         | macOS `titlebar`, iOS `thick` | macOS `titlebar`            |
| `pearl`   | 0.99        | 0.12       | Bright white, soft sheen                    | macOS `headerView`            | macOS `headerView`          |
| `acrylic` | 0.98        | 0.19       | Windows Acrylic: near white, vivid in dark  | macOS `titlebar` + fill       | macOS `titlebar` + fill     |
| `mica`    | 0.97        | 0.13       | Windows Mica: nearly opaque, trace of color | macOS `headerView` + fill     | macOS `headerView` + fill   |

- **Where the platform has no system material for a face,** iOS and Android draw tinted glass, and so does a popup on macOS
  that has no fill either. In a macOS window such a face is drawn with WGSL, or with CSS where a shader cannot run
  (decision 0014).
- **The tones hold over the page, not over every backdrop:** each material lets a different share of the backdrop
  through, so over a black or a vivid picture two of them can swap.
- **They are close in light appearance:** the page itself is at 0.93, so they differ mostly in how much they let
  through.
- **Text:** over the page `foreground` and `muted-foreground` pass 4.5:1 on all six, in both appearances and at every
  intensity. On `glass-clear`
  text depends more on what lies behind, as it does on the base material itself.
- **All six are neutral grays.** They differ in tone, clarity, grain and rim, never in hue; color comes from the backdrop
  or from a `tint`.
- **"+ fill"** is a translucent fill over the blur of a system material. Only `acrylic` and `mica` have one, to keep the
  tones of Windows. The fill of `acrylic` is thin; `mica` is nearly opaque.
- **One system material per name:** where a material copies the system in both appearances, it is the same system material
  in both. The system itself adapts it to dark.

#### Tinted glass and its styles

`glass-tinted` is for the one button that has to stand out (decision 0015). A `primary` or `destructive` control stains it
with its whole color. Without a color, or in a theme whose `primary` is itself a gray, it is dark on a light page and light
on a dark one.

An app picks one of three styles for all of it, in `Preferences.material.style`:

| Style     | Gray, light | Gray, dark | Look                                                                    |
| --------- | ----------- | ---------- | ----------------------------------------------------------------------- |
| `crystal` | 0.24        | 0.86       | Thin and clear, the page sharp behind it, a colored edge                |
| `lens`    | 0.22        | 0.86       | The default: a thick dome that bends the page, lit above, glowing below |
| `glaze`   | 0.15        | 0.92       | A glossy coat, nearly solid, with a crisp bright line                   |

- **It takes light away or adds it, never both:** on a light page what lies behind only darkens the glass. In dark
  appearance it only brightens a pale color, and only darkens a deep one such as `destructive`. So the label keeps its
  contrast.
- **Text on it takes the color of the page:** `background`, or `primary-foreground` and `destructive-foreground` on those
  variants. So a theme cannot give it to a layer, and import rejects it.
- **Text contrast:** at least 4.5:1 over the page, black, white and a vivid picture, in every style and backend.
- **WGSL draws the optics.** Native and CSS lay one denser fill with gradients and a rim over the system's glass or a blur,
  so they look flatter. No system material is used, because each has the brightness of the page.
- **Use one per view, as with the accent,** and give it `variant="primary"`: where materials draw solid, the button follows
  its variant.
- **Buttons only for now:** the styles are not checked on panels and overlays.

#### Rules

- **Who decides:** the theme picks each layer's material. The user's preferences apply to the whole app: which base
  material `glass` is drawn as and derived materials are built on, the intensity of every material, the style of tinted glass, or no transparency at all. `Bar` and `Card` take no `material` prop, so an app cannot step around the theme.
  `Button` and `IconButton` do take one, because there it is the control's own option and not its layer.
- **Backend:** each material takes the first that works: native (the system's material, or NSH's `glassEffect` on iOS 26,
  macOS 26 and Android 13 and later), then ui's WGSL shader, then a `backdropFilter` blur, then solid. The system comes
  first for every material but one kind: in a macOS window a derived material without a system material goes to WGSL
  (decision 0014). A theme that wants ui's own glass everywhere sets `preferShader: true` on a material.
- **System materials first:** on native a derived material draws the system material named in its face (`system`), and
  WGSL and CSS copy that material's measured color. Where the platform has none for that tone, as for the dark end in light
  appearance, or where the caller passes a `tint`, it is `glassEffect` under a tint; in a macOS window it is WGSL instead, because `regular` glass on macOS
  drops the color of the tint and keeps only its opacity. `glass` and `glass-clear`
  take no tint. Tinted glass takes a fill instead. The system keeps a tint with a hue from getting brighter than about 0.97.
- **One view, one blur:** Dialog, Toast, Sheet and popups are a single view with no room for the extra layers CSS and WGSL
  stack inside. Their CSS material blurs on that view itself, without the sharp core and the additive sheen.
- **Windows draws its own Mica and Acrylic where NSH offers them:** behind a whole window with `windowProps("mica")` or
  `windowProps("acrylic")`, and behind a popup with `acrylic`, which is the blur of a system flyout under the material's
  own fill. Inside a window it has neither, so there WGSL and CSS draw both from WinUI's published values. Other systems
  draw them as the table above says.
- A shader reads only its own window, so popup windows never use it. The shader pictures the backdrop each frame it
  changes, and on Windows, Linux and Android each glass view takes its own picture, so glass stays on bars, overlays and
  single buttons, never on controls in a list.
- No material on material: any layer that appears inside a material layer is solid.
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
- High contrast, transparency turned off and the terminal all draw every material solid. NSH reports neither Increase
  Contrast nor Reduce Transparency, so both are in-app preferences (`contrast`, `material.enabled`).
- In dark appearance, elevation comes mainly from background color: each layer up is 0.03 lighter in OKLCH, and shadows
  weaken automatically; if the theme writes `bg`, the theme's value is used. In light appearance, elevation comes from
  edge lines and shadows.
- Recessed surfaces such as text field fills and code blocks use `muted`; this is a component fill, not a layer.

This approach draws on three systems: Fluent 2 uses Mica for the window and solid colors for content; Material 3 uses
background color for elevation in dark mode and gives shadows only to things that float; Apple uses materials only for
bars and overlays and keeps content opaque.

### Motion

Durations use the five steps of the NSH design guide. They are values, written in cssVars:

| Token              | Use                                                | Initial value (ms) |
| ------------------ | -------------------------------------------------- | ------------------ |
| `duration-instant` | Press, immediate color and opacity feedback        | 120                |
| `duration-fast`    | Hover, check, switch, state changes                | 180                |
| `duration-base`    | Popover, menu, Tooltip, Select dropdown in and out | 240                |
| `duration-slow`    | Dialog, Sheet, expand and collapse                 | 360                |
| `duration-slower`  | Large-area changes, theme switch                   | 500                |

NSH cssVars cannot hold curves and springs, so they go in the theme file's `ui.motion`, and a theme can tune them:

- Curves: `enter` uses deceleration (ease-out) for entering, `exit` uses acceleration (ease-in) for leaving, `standard`
  is for changes that stay in place, and `press` is for pressing, default `cubic-bezier(0.22, 1, 0.36, 1)`.
- Springs: `smooth` and `snappy` have no bounce, `bouncy` has a little bounce; each sets stiffness and damping, and look
  files read them through NSH's `spring(stiffness, damping)` transition.

When to use which:

- Overlays (Popover, Menu, Tooltip, Select dropdown) and Dialog enter and leave with curves: they grow from the trigger,
  with opacity plus a scale from 0.97 to 1; leaving is slightly faster than entering.
- Press uses `press-scale` (0.95 to 0.97) and the `press` curve; color and opacity always use curves.
- Springs are only for structural movement: dragging, settling after a fling, and Sheets and drawers following the
  finger and being released. A spring can be interrupted: when the finger changes direction midway, motion continues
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

| Token                                             | Use                                                                      | When not written                                                                                                                                                                           |
| ------------------------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `terminal-bg`                                     | Terminal background                                                      | `var(--background)`                                                                                                                                                                        |
| `terminal-fg`                                     | Default text                                                             | `var(--foreground)`                                                                                                                                                                        |
| `terminal-cursor`                                 | Cursor                                                                   | `var(--primary-ink)`                                                                                                                                                                       |
| `terminal-cursor-text`                            | Text under the cursor                                                    | `var(--terminal-bg)`                                                                                                                                                                       |
| `terminal-selection`                              | Selection background                                                     | `var(--selection)`                                                                                                                                                                         |
| `terminal-black` … `terminal-white`               | 8 standard colors: black, red, green, yellow, blue, magenta, cyan, white | red, green, yellow, blue use `destructive`, `success`, `warning`, `info`; black and white use foreground and background; magenta and cyan are hue-rotated from the accent color and `info` |
| `terminal-bright-black` … `terminal-bright-white` | 8 bright colors                                                          | The matching standard color with adjusted lightness: in dark, OKLCH L plus 0.12; in light, minus 0.08                                                                                      |

### Code highlight colors

Code highlighting uses NSH's `syntax` group directly, written in the `light` and `dark` sections of cssVars. NSH's code
block, Editor and DiffView read it, and places where the app draws code itself read the same-named tokens such as
`syntax-keyword`. Each key's value is `{ "color", "font_style", "font_weight" }`; every field is optional.

| Key         | Use                                  | Color when not written     |
| ----------- | ------------------------------------ | -------------------------- |
| `comment`   | Comments                             | `muted-foreground`, italic |
| `keyword`   | Keywords                             | `primary-ink`              |
| `string`    | Strings                              | `success`                  |
| `number`    | Numbers, constants                   | `warning`                  |
| `title`     | Function names, class names          | `info`                     |
| `attribute` | Attributes, parameters, fields, keys | `warning`                  |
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
  and material switches per layer, motion curves and spring parameters, and the recommended style. cssVars cannot hold
  shadows, curves and materials, so they live here and are converted together when importing other formats.

One theme is one file: light and dark are the two sections of `cssVars`, and high contrast, touch and compact are in
`ui.modes`, so importing one file brings a complete look.

### Modes

| Mode              | Where it is written                                        | Who chooses it                                                                 |
| ----------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Light and dark    | `cssVars.light`, `cssVars.dark`; NSH switches between them | Follows the system; the user can pin one                                       |
| `contrast-high`   | `ui.modes.contrast-high`, split into `light` and `dark`    | The in-app contrast preference; NSH does not report the system setting         |
| `input-touch`     | `ui.modes.input-touch`, usually only `theme`               | The current primary input method; can change at runtime                        |
| `density-compact` | `ui.modes.density-compact`, usually only `theme`           | Turned on by regions such as toolbars, menus and tables; no effect under touch |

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
| `ui.style`                               | Recommended style                                                   | No, default `ink`                  |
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
    "style": "ink",
    "modes": {
      "contrast-high": { "light": { "border": "oklch(0.4 0 0)" }, "dark": { "border": "oklch(0.75 0 0)" } },
      "input-touch": { "theme": { "control-md": "44px", "text-body": "15px" } },
      "density-compact": {
        "theme": {
          "control-md": "24px",
          "space-control-x": "4px",
          "space-button-x": "8px",
          "space-button-icon-x": "6px"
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
    "theme": { "radius": "8px", "button-radius": "var(--radius-control)" },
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

1. **Choose theme and style:** the theme is the user's choice, else the app's, else the platform default. Platform
   defaults: Apple on macOS and iOS, WinUI on Windows, Material on Android, Shell UI on Linux, the Web and the
   terminal. The style defaults to the theme's `ui.style`, and the user can pick another; when rendering in a
   terminal the style is always `terminal`. The app can limit what the user may choose.
2. **Set modes:** light/dark and Increase Contrast come from system settings, unless the user pinned a value in the app;
   touch comes from the current primary input method. Compact is not set at the window level; each region turns it on
   itself.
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

- When the theme or style changes, the whole window fades into the new look over `duration-slower`; under Reduce Motion
  it switches instantly.
- When the system appearance, accent color or contrast changes, there is no transition, so the change stays in step with
  the system's own switch.
- A window has exactly one theme and one style at a time. A local region (for example a preview that is always dark) can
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

| Can change                                                                                                          | Cannot change                                                                                                             |
| ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Values of semantic colors, extended color groups and component overrides                                            | The token list: no new tokens; unknown names are ignored with a warning                                                   |
| Latin fonts, font weight, tracking                                                                                  | Font size and line height (shared by all themes); the Chinese font fallback table                                         |
| Corner radii, strokes, each layer's background, edge line and shadow, motion durations, curve and spring parameters | The kinds of modes; the layers and their stacking order; the corner curve; which actions use springs                      |
| Which named material `chrome`, `modal` and `float` take, and how it is tuned                                        | Which backend draws a material; whether system controls are used; a material on `base` or `content`; component look files |
| Control heights, spacing                                                                                            | Touch hit target no smaller than 44; control height no smaller than 20 for pointer and 32 for touch                       |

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

- Limit the themes and styles the user may choose, for example only built-in themes.
- Export the current theme to a file; the export holds what the author wrote, without values filled in at runtime or
  system values.
- Preview a theme in settings, using the same resolution flow applied only to the preview area.

## Built-in themes and styles

v0 has four built-in themes: three platform themes and Shell UI. Shell UI extends Ink, which holds the
neutral defaults and is not offered to users as a theme of its own. There are four styles on the
shared look, `apple`, `winui`, `material` and `ink`, plus the `terminal` style, used automatically in terminals. Every
theme gives every required item on this page, light and dark plus high contrast, pointer and touch sizing, and terminal
and code colors; any theme works on any platform and device. The corner radii and materials in the table are initial
values carried over from the matching shadcn-nsh themes. Platform themes borrow each platform's look, but the feel
follows ui's own standard everywhere: continuous corner curves, a touch hit target of 44, and motion by NSH's five
durations and usage. Feeling right to use comes before copying platform specs literally.

| Theme                                 | Style      | Default on                 | Accent color                                                                       | Look                                                                                                                                                                                             | Material                                                                                    |
| ------------------------------------- | ---------- | -------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| Apple                                 | `apple`    | macOS, iOS                 | System accent color                                                                | Control 8, container 12, modal 16; 0.5-point dividers                                                                                                                                            | `mist` bars, `frosted` modals, `glass` overlays; system glass from macOS 26 and iOS 26      |
| WinUI                                 | `winui`    | Windows                    | System accent color                                                                | Control 4, container and modal 8                                                                                                                                                                 | Window backdrop behind the app; `acrylic` overlays; bars and modals solid                   |
| Material                              | `material` | Android                    | Dynamic color from Android 12; the Material default seed color on earlier versions | Control 4, modal 28; Material curve and spring parameters                                                                                                                                        | No material; layers are told apart by background color                                      |
| Ink (base only)                       | `ink`      | None; not offered to users | Its own neutral accent color                                                       | Adapted from shadcn neutral; radii 8 / 12 / 14                                                                                                                                                   | No material; all solid                                                                      |
| Shell UI (`app.xshell.theme.shellui`) | `ink`      | Linux, Web, terminal       | The shell's product color; `ink` for apps without one                              | Extends Ink; neutrals from the App X Shell brand colors (`ink`, `ink-muted`, `paper`, `surface-raised`, `line`); radii and spacing from the brand's `radius-*` and `space-*` tokens; system type | `mist` bars, `frosted` modals, `glass` overlays, the same on every platform (decision 0010) |

The shadcn-nsh nsh-gallery theme is not carried over. Any future built-in theme or style meets the same completeness
bar and is registered in this table.

## Settled rules

- **The runtime uses NSH cssVars; other formats are converted only on import.** DTCG, shadcn and tweakcn can all be
  imported, and are stored in ui's own format after import.
- **The theme owns values; the style owns a few structural choices.** Each component has one shared look that reads
  values from tokens and structure from about 7 style switches; only the terminal has its own looks. Users can choose a
  style but cannot import one, and a theme cannot change the switches.
- **Shadows, motion curves, springs and material switches live in the `ui` section of the theme file**, because cssVars
  cannot hold these values.
- **Motion follows NSH:** durations 120 / 180 / 240 / 360 / 500 ms; overlays and Dialog use curves with a 0.97 scale,
  growing from the trigger; springs only for dragging, flinging, Sheets and drawers, and the bouncy spring only for
  small confirmations.
- **Apps pick components, not layers or materials.** The theme gives each layer its material (decision 0011).
- **Density is per region.** The default is the middle setting; regions such as toolbars, menus and tables use compact
  locally.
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
  colors, radii and spacing, uses the shell's product color as its accent and pairs with the `ink` style; it meets the
  same completeness and contrast bar as every built-in theme. Ink is only its base.
- **Shell UI's bars, modals and overlays keep one glass family on every platform** (decision 0010): the system's glass
  where NSH draws it, ui's glass shader elsewhere, a blur or solid only where neither draws.

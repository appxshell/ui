# Shell UI and the App X Shell Visual Language

Shell UI (`app.xshell.theme.shellui`) is the visual expression of the **App X Shell** brand across every surface the
organization ships: native apps built on `ui.xshell` (DSH Shell, Link Shell, and future shells), the `xshell.app`
websites and documentation, and shared brand assets.

Where platform themes (Apple, WinUI, Material) disappear into the host operating system, Shell UI gives the entire
App X Shell family one unmistakable identity without sacrificing native interaction or accessibility.

## 1. Brand temperament: Ink on Paper · Optical Glass · Product Seal

Three ideas hold the whole visual language together across apps, sites and tooling:

1. **Ink on Paper (warm neutral paper & ink, never harsh).**
   - The neutral foundation is never sterile `#ffffff` on `#000000` nor flat zero-chroma gray; it carries a subtle
     warm stone/paper hue (`h = 106` in OKLCH, low chroma `0.002–0.008`).
   - In light appearance, the canvas is warm paper (`oklch(0.9735 0.0028 106)`), elevated content cards sit in crisp
     white (`oklch(1 0 0)`), ink is deep charcoal (`oklch(0.215 0.004 106)`), and dividers are subtle warm hairlines
     (`oklch(0.922 0.005 106)`).
   - In dark appearance, the canvas anchors at deep ink (`oklch(0.155 0.002 106)`), elevated surfaces step upward in
     perceptually uniform OKLCH lightness rather than relying on heavy drop shadows, and foreground text returns to warm
     paper (`oklch(0.953 0.004 106)`).
2. **Optical Glass (one calm translucent plane on every platform).**
   - Structural chrome (`chrome`), modal sheets/dialogs (`modal`), and transient overlays (`float`) sit on a single
     optical glass material (decision 0008).
   - Unlike plain Gaussian blur, Shell UI's glass combines four parts: softened backdrop blur, a contrast-guaranteed
     paper/ink `glass-tint`, a 1-point specular rim (`glass-rim`) catching the edge, and gentle shadow separation on
     floating planes.
   - The window canvas (`base`) is a translucent fill over the window's own material. Content cards (`content`) are
     `mica`: nearly opaque, with a trace of the color behind them and never its shapes or text. A terminal or a diff
     paints `bg-background` under itself (decision 0019).
3. **One Product Seal (90% ink and paper, 10% solid product color).**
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
- **Websites and docs (`*.xshell.app`):** share the exact same paper/ink neutrals, concentric radii, and per-product
  seal color so moving from `xshell.app` to an installed desktop or mobile shell feels continuous.

## 3. Color architecture and 5-layer elevation

### Surface hierarchy

| Layer     | Role                                  | Light appearance (value & cue)                            | Dark appearance (value & cue)                                             | Material in Shell UI                                |
| --------- | ------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------- | --------------------------------------------------- |
| `base`    | Window canvas, workspace backdrop     | Warm paper `L=0.9735`                                     | Deep ink `L=0.155`                                                        | `sidebar` window backdrop; page 50% light, 75% dark |
| `chrome`  | Sidebars, title bars, bottom toolbars | Warm paper glass (`glass-tint` 58% card) + `line` edge    | Ink glass (`glass-tint` 62% card) + `line` edge; solid `L=0.180` (+0.025) | `mist`                                              |
| `content` | Cards, grouped lists, reading panes   | Warm white `L=0.990`, lighter than the page + soft shadow | Raised ink `L=0.243` + soft shadow; solid `L=0.205` (+0.025)              | `mica`                                              |
| `modal`   | Dialogs, sheets (above `scrim`)       | Paper glass + soft ink shadow + `glass-rim`               | Ink glass + deep shadow + `glass-rim`; solid `L=0.238` (+0.033)           | `frost`                                             |
| `float`   | Popovers, menus, toasts, tooltips     | Paper glass + crisp shadow + `glass-rim`                  | Ink glass + crisp shadow + `glass-rim`; solid `L=0.258` (+0.020)          | `frost`                                             |

### Dark neutral ramp & control elevation principle

Dark themes must avoid tonal compression (where borders, muted tracks and hover fills collapse into the card surface)
and **elevation inversion** (where reusing `card` as a thumb or gliding plate makes raised controls look darker than
their sunken tracks).

| Token                | Light (`h=106`) | Dark (`h=106`) | ΔL over `card` (Dark) | Role                                                          |
| -------------------- | --------------- | -------------- | --------------------- | ------------------------------------------------------------- |
| `background`         | `0.9735`        | `0.155`        | `-0.050`              | Window canvas                                                 |
| `chrome`             | `0.958`         | `0.180`        | `-0.025`              | Bars, navigation rails                                        |
| `card`               | `1.000`         | `0.205`        | `0.000`               | Primary content surface                                       |
| `layer-modal-bg`     | `1.000`         | `0.238`        | `+0.033`              | Modal solid fallback                                          |
| `popover` / `float`  | `1.000`         | `0.258`        | `+0.053`              | Floating panels, popovers, menus                              |
| `muted`, `secondary` | 6.5% ink        | 10% foreground | veil                  | Quiet buttons, neutral badges, read-only fields               |
| `field`              | 4.5% ink        | 6% foreground  | veil                  | Fields, select triggers, tracks                               |
| `groove`             | 18% ink         | 24% foreground | veil                  | Switch that is off, unfilled part of a slider or progress bar |
| `border`, `line`     | 12% ink         | 14% foreground | veil                  | Structural borders and hairlines                              |
| `line-strong`        | 18% ink         | 24% foreground | veil                  | Line around fields, select triggers and overlays              |
| `accent`             | `primary` 10%   | `primary` 16%  | veil                  | Hover in the product color                                    |
| `input`              | `0.665`         | `0.460`        | `+0.255`              | Choice borders; fields in high contrast                       |

**Physical lighting rule for controls (both light and dark):** a raised knob is **always lighter** than its sunken
track, never mapped blindly to `card`. The plate of a segmented control is not raised, so the rule leaves it out:

- **Switch, Slider, Progress:** one `groove`, a translucent gray without an edge, so the page tints it, and one knob for
  the first two (`controls.faces.knob`): white, with a soft shadow and in light a faint 16% ink line. A switch that is on
  is `primary` with a `primary-foreground` knob. High contrast and an invalid value draw the edge.
  The groove of a slider runs the full width, so its ends line up with the label above and with a Progress bar.
- **SegmentedControl, ToggleGroup:** the track is a pane of glass filled with `field` and edged with the hairline `line`,
  inside another material as well. The plate is a flat capsule on it without edge or shadow, in `selection`
  (`controls.faces.segmentedPlate`).

### Three rules for surfaces and controls

1. **All surfaces share one warmth.** Page and cards have the same hue; a card is only lighter, never whiter in tone or
   grayer. The layer's `tint` gives a material that hue.
2. **A control at rest is a veil of ink, not a color of its own.** Fields and tracks are 4.5% ink in light and 6% of the
   light foreground in dark, quiet buttons 6.5% and 10%. A veil takes the tone of whatever it lies on, so the same field sits
   well on the page, a card, a panel or a picture; a white or gray box fits only one of them.
3. **Light goes to what rises.** Only buttons and toggles have the bright edge of the glass. Fields and tracks are flat with
   a thin line.

**State has the product color, rest has none.** What is selected or under the pointer is a veil of `primary`:
`accent` for hover (10% light, 16% dark), `selection` for chosen and highlighted rows, segments and choice cards (14%, 24%),
`primary-subtle` for accent badges (20%, 30%), and `primary` itself for a chosen day, radio or checkbox. With `ink`, for apps
without a product color, these veils are gray.

**An action is filled, a container is outlined.** A quiet button is a fill without a line. What holds a value or other
things (a field, a track, an unchosen choice card, an unchecked box) is told by its line, and stays clear or nearly so.

### Semantic status, terminal and syntax tuning

Ink's generic status colors are tuned for zero-chroma neutral surfaces. Shell UI calibrates its own `destructive`,
`info`, `success`, `warning` and the terminal's magenta and cyan, from which the other terminal and code colors follow, to sit harmoniously beside warm paper
and cool indigo-ink while passing every contrast bar (4.5:1 body, 3:1 large/filled control labels, 7:1 high contrast):

- **`destructive-foreground`** is always an explicit semantic token separate from `primary-foreground`, guaranteeing
  legible labels on destructive buttons regardless of whether the shell's primary accent is light paper, dark ink, or a
  vivid product color.
- **`destructive-ink`** is the red of text and icons. In dark it is lighter (`L=0.72`) than the fill of a destructive
  button (`L=0.56`), whose white label needs a deep red; in light both are one color.
- **Statuses as text** (`destructive-ink`, `info`, `success`, `warning`) reach 4.5:1 on page, card and popover, and on the subtle
  fill of a soft badge.
- **`*-subtle`** backgrounds stay quiet (12% OKLCH mix in light, 20% in dark) so status badges, banners and approval
  callouts never overpower the primary seal color.

## 4. Optical Glass specification

Shell UI's glass runs through four deterministic paths chosen once per host by `resolveMaterialPath()` (decision 0010):

1. **`native`** (first wherever the system has it: iOS 26+, macOS 26+, Android 13+): NSH `glassEffect: "regular"` (or `"clear"`), untinted for `glass` /
   `glass-clear`, plus a subtle `glass-rim` edge where appropriate. A derived material draws the system material it copies
   (`macos.backdrop` or `ios.backdropMaterial`) and, where the platform has none, `glassEffect` under its `nativeTint` (in a macOS window: path 3, decision 0014).
   Interactive press response (`"regular interactive"` / `"clear interactive"`) activates on iOS 26+, **macOS 27+**, and
   Android 13+. One view never gets both `macos.backdrop` and `glassEffect`, because AppKit would drop the glass.
   On Windows a popup is the system's flyout blur under the material's fill.
2. **`shader`** (after `css`, because reading the backdrop is expensive (decision 0018): in a window where CSS cannot blur, such as on Linux and Android before 12, a theme with `preferShader: true`, or an explicit `backend`): ui's WGSL optical glass shader over `sample_backdrop(uv)`:
   - Dual-layer blur on `glass` / `glass-clear`: a sharp core keeps shapes readable while a wide layer diffuses color.
     On `glass` it reaches across the face, so a vivid shape behind it tints the whole surface instead of leaving it
     gray. Toward 0% the wide layer recedes and the face turns neutral and clear; at 100% only one wide blur remains
     under a nearly solid face, so shapes dissolve into a trace of color (decision 0017). Thin strokes behind `glass` fuse into thicker, softer marks that pick up the
     surrounding color. Derived materials use a single Gaussian from 50%
     up, with a sharp core below it; `glass-clear` keeps its core until 100%.
   - `glass` mutes backdrop luminance and keeps its color, so shapes behind it read as tints of the same hue (blue never
     drifts to cyan); `glass-clear` stays bright and transmissive on both the shader and CSS paths.
   - Quarter-circle edge lens: the perimeter samples inward along the rounded-box normal, up to `refract` points at the
     silhouette and easing to zero at `bevel` points, almost flat at 100%. The center stays at 1:1; `glass` bends its
     two long edges slightly further so they catch color from inside the face.
   - The face of the material: the light it adds, plus what it lets through of the backdrop's luminance and, separately,
     of its color. Every material sets its own values in both appearances. A `fill`, `tint` or `cover` goes over that face.
   - 1-point directional specular rim (`glass-rim`), strongest along the top edge and softer along the remaining sides,
     giving crisp optical thickness without heavy borders. Light `glass` draws it as a clean white hairline along the
     top and bottom edges, with no dark contour.
3. **`css`** (wherever the system has no glass and can blur, such as Windows, the web and older Apple and Android systems, and a derived material without a system material in a macOS window):
   - `glass` on macOS and iOS stacks a small blur over a translucent wide one, so text dissolves and color spreads while
     larger shapes keep their place. Toward 0% intensity the blur layers fade out, so the backdrop stays sharp; at 100%
     a single wide blur is left. CSS cannot refract or fuse strokes.
   - **iOS**: fixed `backdropFilter: "blur(30px)"` (30 pt = 100% `UIBlurEffect` intensity on NSH), with thickness driven
     exclusively by `ios.backdropMaterial` (`ultraThin`, `thin`, `regular`, `thick`, `chrome`).
   - **macOS**: semantic `NSVisualEffectMaterial` (`menu`, `popover`, `toolTip`, `sheet`, `headerView`, `sidebar`, `titlebar`,
     `hudWindow`, `underWindowBackground`); separate popup windows (`host: "popup"`) use
     `blending: "behindWindow", state: "active"`, while everything in a window uses `withinWindow`: the desktop shows
     through the window's own backdrop.
   - **Windows**: `windows.backdrop = { material: "blur" }` on popup hosts when the preset enables `windowsBlur`; in-window
     panels use `backdropFilter`, over window-level Mica where the window has it.
4. **`solid`** (in-app high contrast, the terminal, or a host that cannot even blur; never a look to choose): opaque `layer-<layer>-bg` +
   `layer-<layer>-border`, and under high contrast quiet fills made opaque so nothing behind shows through.

**Two tiers of material** (decisions 0012 and 0013, defined in [Layers and materials](tokens-and-themes.md#layers-and-materials)): `glass` and `glass-clear` are the
base materials. The derived ones are six backgrounds built on `glass` at 50%, from see-through to nearly opaque: `mist`, `frost`, `pearl`, `acrylic`, `linen`, `mica`. A `primary` or `destructive` button on any of them is filled with its color, solid under the label and thinner at the edge (decision 0015). Base and derived materials thin and thicken with the user's intensity. Shell UI has one for each layer, the same in both appearances (decision 0019): the window's `sidebar` backdrop behind the page, which on macOS is the system material of `linen`; `mist` bars, and `frost` modals and overlays. A floating toolbar takes the `mist` of the bars. Cards are `mica` and keep its density at any intensity, because they hold what people read. Shell UI's controls are `glass`. Its fields are a thin veil with a line of 18% ink in light and 24% of the light foreground in dark, where a fainter one gets lost; inside another material they keep both. A popup is a pane of its material. This is the one look of the theme (decision 0015): there is no flat or clearer form to switch to.

**Nesting rule (material is drawn once):** any `Panel` or glass control rendered inside an active translucent material—including inside built-in overlays (`Dialog`, `Sheet`, `Popover`, `Menu`, `Toast`)—automatically degrades to `solid`, preventing muddy double-blur stacks.

**Who draws which layer:**

- **Built-in overlays (`Dialog`, `Sheet`, `Popover`, `Menu`, `Select`, `Tooltip`, `Toast`)** own their `modal` / `float` material internally via the unified `resolveSurface()` pipeline; apps never wrap them in a `<Card>` or `<Panel>`.
- **Page regions** use `<Panel edge>` for window chrome and `<Card>` for content groups (never adding a 6th `layer`). The page takes `bg-layer-base-bg` over the window's backdrop, and `bg-background` where there is none. None of them names a material: the theme decides (decisions 0011 and 0019).
- **On pictures and video** use `<Panel>` without an `edge`, which takes a `material` by name, with `cover` for how much of the picture it hides (decision 0016).
- **Interactive atoms (`Button`, `TextField`, `Switch`, `ListRow`, …)** sit on them and draw no layer of their own.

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
| `radius`           | 12 pt   | 18 pt | 8 pt    | Menu rows, ListRows, days, Tooltips (`inset = 4 pt`)         |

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
  Material theme uses. The radio is 18 as well and the switch 32 × 18, so all three share one height and sit quietly beside a
  line of text. A chosen radio is filled with `primary` around a `primary-foreground` dot, as shadcn draws it and as a checked
  checkbox is filled; the others are a plain ring. Touch sizes are Shell UI's own.
- **Compact (the user's choice, pointer only)**: the whole app tightens (`control-md: 24 pt`, `space-control-x: 8 pt`,
  `space-field-x: 10 pt`, `space-button-x: 12 pt`, menu rows 24, list rows 28). Touch devices keep touch sizing to honor
  the 44 pt hit-target floor.

## 6. Interaction state matrix and precision motion

Every interactive atom shares one state vocabulary (P1-6 "One state, one drawing"):

| State           | Visual treatment                                                                                                                                                              | Accessibility               |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| Rest            | Semantic fill or transparent on quiet surface; a field and a select trigger have a thin line in every look; other controls have no outline, only the bright edge of the glass | Default role & name         |
| Hover           | `accent`, a veil of `primary`, on a quiet control; `selection` on menu and select rows; on glass a veil of the label's color, 5%, or 12% on a primary or destructive button   | —                           |
| Active / Press  | `accent-active`; a button or toggle on glass lights up and swells to 1.03, and a solid one sinks to `press-scale` (`0.97`); a field gets a denser veil and never scales       | —                           |
| Focus-visible   | 3 pt halo directly around the control at 50% (`ring`; fields `primary-ink`); solid ring under high contrast                                                                   | Keyboard focus              |
| Selected        | Quiet `selection` tint (`primary` mixed 14% light / 24% dark), which hover and press leave alone; never loud solid blocks                                                     | `selected: true`            |
| Invalid         | `destructive` border + `destructive` focus ring                                                                                                                               | `invalid: true` + described |
| Read-only       | Recessed `muted` fill, transparent border, no focus ring                                                                                                                      | `readonly`                  |
| Disabled / Busy | `opacity-50` (disabled) or `opacity-70` (busy), interactions suppressed                                                                                                       | `disabled` / `busy`         |

### Shell UI motion signature

Shell UI's motion feels crisp and mechanical — like precision stationery and hardware detents rather than playful
jelly:

- `enter`: `cubic-bezier(0.23, 1, 0.32, 1)` (swift initial response, calm settle)
- `exit`: `cubic-bezier(0.4, 0, 1, 1)` (clean departure, faster than enter)
- `standard`: `cubic-bezier(0.23, 1, 0.32, 1)`
- `press`: `cubic-bezier(0.22, 1, 0.36, 1)`
- Springs (`smooth [494, 40]`, `snappy [578, 42]`, `bouncy [625, 37]`): the first for overlays, the second for
  plates and thumbs that travel, the last only for tiny confirmations such as a check. Under Reduce Motion, movement becomes a `duration-instant` fade.

# ui.xshell Glossary

ui.xshell is the shared interface layer of App X Shell: the components and themes every App X Shell app builds its
interface from.

## Language

### Component tiers

**Tier**:
One of the five levels a piece of interface belongs to: NSH primitive, behavior, atom, overlay, kit component.
_Avoid_: level, layer (a layer is a stacking plane)

**NSH primitive**:
A building block NSH provides directly, such as View, Text, Image, List or Scroll; ui uses it without wrapping.

**Behavior**:
What a control does regardless of looks: press, state, focus, keys and what the screen reader reports. It comes from
nsh/base and NSH primitives.
_Avoid_: headless component, logic

**Atom**:
A component in ui's main entry that wraps one nsh/base component (or a primitive) and adds named parts and a look. ui
has 25.
_Avoid_: control, widget, primitive

**Overlay**:
A component that opens a new layer when it appears and manages focus, a scrim or dismissal. ui has 6.
_Avoid_: popup, modal (a modal is one kind of overlay)

**Kit component**:
A component apps need that ui does not admit, such as a data table or a diff view, built from ui's public entry and
nsh/base in the kit module.
_Avoid_: business component, app component

**Acceptance case**:
One of the six kit components (data table, editor, calendar, message, chart, diff view) that proves ui's public tiers
are enough to build real interfaces.

**Recipe**:
A composition of atoms and overlays kept in the gallery for apps to copy; never exported and never promised stable.
_Avoid_: pattern, template, snippet

**Showcase**:
The app of whole pages (a sample product's home and its website) that checks the design language on everything together; the
gallery checks one component at a time.
_Avoid_: demo, second gallery

**Part**:
A named piece of a component that its look can style and that reports its own states, such as Button's `container`,
`label` and `icon`.
_Avoid_: slot (a slot is where content goes)

**System variant**:
The form of an atom drawn by the operating system's own control, with the same props as ui's drawn form.

**Capability package**:
An nshm with native dependencies, such as nsh-system-controls, that an app installs to enable system variants.

### Looks

**Token**:
A named value a look reads, named by role, such as `primary` or `radius-container`.
_Avoid_: variable, design variable

**Theme**:
One `.theme.json` file that gives every token a value alongside `ui.layers`, `ui.motion`, `ui.window` and `ui.controls`;
switchable by the user.
_Avoid_: skin, palette

**Platform theme**:
A theme that is a platform's default: Apple, WinUI or Material.

**Built-in theme**:
A theme that ships with ui and users can choose: the platform themes and Shell UI.

**User theme**:
A theme written or imported by a user or an app.
_Avoid_: custom theme

**Ink**:
The neutral base theme adapted from shadcn neutral, which Shell UI and user themes build on and users do not choose
directly.

**Shell UI**:
App X Shell's own look, its brand theme: a built-in theme (id `app.xshell.theme.shellui`) that extends Ink with App X
Shell's brand colors and each shell's product color as its accent; the default on Linux, the Web and the terminal.
_Avoid_: X Shell theme, default theme, ui.xshell (the library)

**Controls (`ui.controls`)**:
The validated structural and surface-recipe data inside a theme (`material`, `fieldEdge`, `listSelectedMark`, `tabIndicator`,
`segmentedCapsule`, `focusStyle`, `cornerCurve`, `spinnerKind`, `progressSweep`, `menuHighlight`,
`switch`, `slider`, `choice`, `faces`, `finishes`, `glassFills`) that every look reads directly.
_Avoid_: style, style switch, variant

**Look**:
The pure function `(part, options, controls)` that gives a component's parts their classes from tokens and resolved
`controls`. One look is shared across all themes.
_Avoid_: skin, styles (for a component)

**Component override**:
A token on a fixed list that tunes one kind of component inside a theme, such as `button-radius`.

**Layer**:
One of the five stacking planes, bottom to top: base, content, chrome, modal, float. Each component belongs to one
layer, whose theme settings decide its background, border, shadow and material. Apps pick components, not layers.
_Avoid_: tier, z-index, elevation level, nesting depth

**Card**:
A content group on the content layer.
_Avoid_: surface, panel

**Panel**:
A pane of material that holds text and controls. With an `edge` it is window chrome: a title bar, sidebar or bottom bar in the
theme's chrome material. Without one it floats in the same material, and its caller may name another (decisions 0016 and 0019).
_Avoid_: bar (as a component name), glass card, card, surface

**Material**:
How a layer's or control's translucent backdrop is drawn: a base or derived material, routed across Native, CSS, WGSL,
or solid fallback. The theme picks it for the content, chrome, modal and float layers, and the caller for a `Panel`; controls name none:
the theme draws them in `glass` or with its own fill (`controls.material`, decision 0015). Distinct from desktop OS window-level `Window.backdrop`.

**Material scope**:
A region with an intensity or backend of its own, set by `MaterialScope`. Popups opened from it follow it; Dialog, Sheet, Toast and Tooltip follow the app.

**Cover**:
How much of what lies behind a control or panel is covered, 0 to 1 (`cover`). Left out, each part has its own default.
_Avoid_: opacity (which also fades the content), tint strength

**Tint**:
The color of what covers, when a `Panel` sets its own (`tint`). Cover is its opacity.
_Avoid_: accent (the product color), fill (of a control)

**Base material**:
`glass` or `glass-clear`: the calibrated optical foundation, moved by the user's intensity (decision 0012).
Only a `Panel` that names it uses `glass-clear`.
_Avoid_: clarity, glass mode

**Derived material**:
A named material built on `glass` at 50% intensity, thinner and thicker with the user's intensity. The six are
`mist`, `frost`, `pearl`, `acrylic`, `linen` and `mica`, from see-through to nearly opaque (decisions 0013, 0014 and 0019).
_Avoid_: fixed material, preset (for the tier), specialty material

**Filled control**:
A `primary` or `destructive` button, solid or on a material. On a material its color is solid under the label and thinner
at the edge, and the label keeps the foreground of its variant (decision 0015).
_Avoid_: tinted glass, contrast material, accent material

**Glass**:
The look of the two base materials and of everything derived from them. The system's own glass or
material draws it first; where the system has none for that tone, a CSS blur does, and ui's WGSL shader where CSS cannot blur (decision 0018). Shell UI uses it on bars, modals, overlays and controls (decisions 0010 and 0015).
_Avoid_: system glass (that is Apple's), frosted layer

**Preferences**:
Application-wide serializable user settings (`appearance`, `theme`, `accent`, `locale`, `contrast`, `motion`, `density`,
`haptics`, `material`) applied atomically via `applyPreferences()`.

**Sizing**:
The set of control sizes chosen by input: pointer sizing for mouse and trackpad, touch sizing for touch.
_Avoid_: platform size

**Density**:
Standard or compact, one choice for the whole app; compact tightens pointer sizing and leaves touch sizing alone.

**Native feel**:
Behaving by a platform's conventions and looking like its own visual language; what platform themes give by default.

## Relationships

- An **atom** or **overlay** wraps one nsh/base component and adds **parts** and a **look**; it never adds
  **behavior**.
- A **kit component** uses **atoms**, **overlays** and nsh/base, never ui's internals.
- A **theme** supplies both **tokens** and validated **controls**; a **look** is a pure function reading only both.
- A window has exactly one active **theme** at a time.
- A **user theme** may extend exactly one **built-in theme**.
- A **system variant** activates only under the host's matching **platform theme** and only when the host app registers
  its **capability package** adapter via `registerNativeControls()`.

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
has 22.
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
A named value a look reads, named by role, such as `primary` or `radius-control`.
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
The validated structural and surface-recipe data inside a theme (`fieldEdge`, `listSelectedMark`, `tabIndicator`,
`focusStyle`, `cornerCurve`, `spinnerKind`, `progressSweep`, `menuHighlight`, `switch`, `slider`, `choice`, `faces`,
`glassClarities`) that every look reads directly.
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
An opaque content group on the content layer, or a recessed well (`variant="inset"`) inside one.
_Avoid_: surface, panel

**Bar**:
Window chrome on the chrome layer, docked to an edge or floating, in the theme's chrome material.
_Avoid_: surface, toolbar (one use of a bar)

**Material**:
How a layer's or control's translucent backdrop is drawn: a base, derived or tinted material, routed across Native, WGSL, CSS,
or solid fallback. The theme picks it for the chrome, modal and float layers; `Button` and `IconButton` take it as a
`material` prop. Distinct from desktop OS window-level `Window.backdrop`.

**Base material**:
`glass` or `glass-clear`: the calibrated optical foundation, moved by the user's intensity (decision 0012). `glass` is
drawn as the base material the user prefers.
_Avoid_: clarity, glass mode

**Derived material**:
A named material built on `glass` at 50% intensity, thinner and thicker with the user's intensity. The six are
`mist`, `linen`, `frosted`, `pearl`, `acrylic` and `mica` (decisions 0013 and 0014).
On `glass-clear`, when the user prefers it, it keeps its color and lets more through.
_Avoid_: fixed material, preset (for the tier), specialty material

**Tinted glass**:
`glass-tinted`: glass stained with the control's whole color, or gray and opposite to the page without one, for the button
that has to stand out. Its text takes the color of the page (decision 0015). Never a layer's material.
_Avoid_: contrast material, accent material

**Glass style**:
How tinted glass looks throughout an app: `crystal`, `lens` (default) or `glaze`. Set in `Preferences.material.style`.
_Avoid_: glass variant, glass mode

**Form**:
Glass or Regular: whether the page shows through Shell UI's bars, overlays and controls, or everything is opaque. Regular is
what turning transparency off gives.
_Avoid_: theme, mode

**Glass**:
The look of the two base materials and of everything derived from them. The system's own glass or
material draws it first; where the system has none for that tone, ui's WGSL shader does, and then CSS blur. Shell UI uses it on bars, modals, overlays, and opt-in
material controls (decision 0010).
_Avoid_: system glass (that is Apple's), frosted layer

**Preferences**:
Application-wide serializable user settings (`appearance`, `theme`, `accent`, `locale`, `contrast`, `motion`, `density`,
`haptics`, `material`) applied atomically via `applyPreferences()`.

**Sizing**:
The set of control sizes chosen by input: pointer sizing for mouse and trackpad, touch sizing for touch.
_Avoid_: platform size

**Density**:
Standard or compact; compact is turned on per region (toolbars, menus, tables) and only under pointer sizing.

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

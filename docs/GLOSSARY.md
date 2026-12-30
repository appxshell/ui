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
The validated structural and surface-recipe data inside a theme (`fieldEdge`, `listSelectedMark`,
`segmentedCapsule`, `segmentedFit`, `focusStyle`, `cornerCurve`, `spinnerKind`, `progressSweep`, `menuHighlight`,
`switch`, `slider`, `choice`, `faces`) that every look reads directly.
_Avoid_: style, style switch, variant

**Paint (`ui.paints`)**:
A color that several faces and shadows of one theme share, under a name only that theme knows. A color that a component
or another theme needs is a token.
_Avoid_: token, variable

**Look**:
The pure function `(part, options, controls)` that gives a component's parts their classes from tokens and resolved
`controls`. One look is shared across all themes.
_Avoid_: skin, styles (for a component)

**Component override**:
A token on a fixed list that tunes one kind of component inside a theme, such as `button-radius`.

**Layer**:
One of the five stacking planes, bottom to top: base, content, chrome, modal, float. Each component belongs to one
layer, whose theme settings decide its background, border and shadow, and on window chrome and what floats the blur of what lies behind. Apps pick components, not layers.
_Avoid_: tier, z-index, elevation level, nesting depth

**Card**:
A content group. On the page it is on the content layer; above the page, or as `soft`, it is a flat tint of what it stands on.
_Avoid_: surface, panel

**Panel**:
A pane beside or over the page that holds text and controls. With an `edge` it is window chrome: a title bar, sidebar or bottom bar.
Without one it floats, on the layer and with the look of a popup.
_Avoid_: bar (as a component name), card, surface

**Glass**:
What a component is drawn with when the app asks for it with `glass`, in place of its own fill: the host's own glass where it has
one, else a blur under a translucent color (decision 0020). `"clear"` is the thinner one, for controls over a photo or a video.
_Avoid_: material, frosted layer

**Glass tint**:
The color of the glass of a component whose `variant` or `tone` has a colored fill. Apps never set it.
_Avoid_: accent (the product color)

**Preferences**:
Application-wide serializable user settings (`appearance`, `theme`, `accent`, `locale`, `contrast`, `motion`, `density`,
`haptics`) applied atomically via `applyPreferences()`.

**Built-in words**:
The texts a component brings itself, such as "Clear" or "Loading": translations of `nsh/i18n` under `xshell-ui.` keys.
_Avoid_: UI strings, string table

**System format**:
How the user's system writes a short date and a time, which is a setting apart from the language.
_Avoid_: locale format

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

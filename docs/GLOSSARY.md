# ui.xshell Glossary

ui.xshell is the shared interface layer of App X Shell: the components, themes and styles every App X Shell app builds
its interface from.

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
One file that gives every token a value, plus shadows, motion curves and material choices; switchable by the user.
_Avoid_: skin, palette

**Platform theme**:
A theme that is a platform's default: Apple, WinUI or Material.

**Built-in theme**:
A theme that ships with ui and users can choose: the platform themes and Shell UI.

**User theme**:
A theme written or imported by a user or an app.
_Avoid_: custom theme

**Ink**:
The neutral theme adapted from shadcn neutral, which Shell UI and user themes build on and users do not choose
directly; also the name of the style Shell UI uses.

**Shell UI**:
App X Shell's own look, its brand theme: a built-in theme (id `app.xshell.theme.shellui`) that extends Ink with App X
Shell's brand colors and each shell's product color as its accent; the default on Linux, the Web and the terminal.
_Avoid_: X Shell theme, default theme, ui.xshell (the library)

**Style**:
A small fixed set of structural choices ui ships, such as whether focus draws a ring or an underline; users can choose
one but cannot write one.
_Avoid_: variant, design language

**Style switch**:
One of the structural choices a style makes, such as `focus` or `selected-mark`.

**Look**:
The function that gives a component's parts their classes from tokens, component overrides and style switches. One
look is shared by every style except terminal.
_Avoid_: skin, styles (for a component)

**Component override**:
A token on a fixed list that changes one kind of component without changing the style, such as `button-radius`.

**Layer**:
One of the five stacking planes, bottom to top: base, content, chrome, modal, float. A component declares its layer;
the layer decides background, border, shadow and material.
_Avoid_: tier, z-index, elevation level

**Material**:
How a layer's background is drawn: a system material, glass, a drawn blur, or a solid fill.

**Glass**:
ui's one glass material, the same on every platform: NSH's `glassEffect` where NSH draws it, ui's glass shader
elsewhere. Shell UI uses it on bars, modals and overlays (decision 0008).
_Avoid_: system glass (that is Apple's), frosted layer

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
- A **theme** gives **tokens** their values; a **style** gives **style switches** their values; a **look** reads both.
- A window has exactly one **theme** and one **style** at a time; each **theme** names the **style** it suggests.
- A **user theme** may extend exactly one **built-in theme**.
- A **system variant** is used only under the platform's own **platform theme** and only when its **capability
  package** is installed.

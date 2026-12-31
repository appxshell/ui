# Component tiers

## What this page settles

This page expands the component tiers from the [Design overview](README.md): which tiers ui is made of, what each tier
takes in and keeps out, how the tiers depend on each other, and where each shadcn-nsh component goes. How component
looks are written into themes is covered in [Tokens and themes](tokens-and-themes.md); the concrete shape of each
overlay on phone and desktop is left to the future Overlays section of the spec.

The goal is to cover as much interface as possible with as few components as possible. ui makes only what every App X
Shell app needs and what has a counterpart on every platform; everything else is composed from the public behaviors,
atoms and tokens.

## The five tiers

| Tier          | Takes in                                                                                                                | Keeps out                                              | Look decided by                                                           | Where it lives                                         |
| ------------- | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------- | ------------------------------------------------------ |
| NSH primitive | View, Text, Image, List, Scroll, Overlay, drag and drop, keyboard, safe area, navigation stack                          | Not applicable                                         | NSH                                                                       | Used by ui directly, not wrapped                       |
| Behavior      | The unstyled components of nsh/base, which own press, state, focus, keys and screen reader information                  | Anything drawn; any token                              | No look                                                                   | NSH; ui does not write a second copy                   |
| Atom          | Wraps one nsh/base component and adds a set of named parts; built from NSH primitives only when there is no counterpart | Domain meaning; anything two atoms can compose         | The shared look file: values read tokens, structure follows `ui.controls` | ui's main entry                                        |
| Overlay       | Components that open a new layer when they appear and manage focus and dismissal                                        | Anything that expands in place or pushes content aside | The shared look file, plus layer tokens                                   | ui's main entry                                        |
| Kit           | Components with domain meaning, composed from the four tiers below                                                      | Not applicable                                         | Reuses ui's tokens; its looks are written in the kit module               | The kit module of this repository, not ui's main entry |

In code, an atom has exactly three things: the nsh/base component it wraps, its list of parts (with the states each part
reports), and its public props. It does not reimplement behavior, has no theme branches, and does not check the platform
or the theme. This matches NSH's own design guides: a ui component is a styling layer over an nsh/base component that
adds looks only and does not redo behavior.

## Dependency rules

- **Depend downward only.** Atoms and overlays wrap the nsh/base component with the same or the closest name; where
  there is none, they are built from NSH primitives. Kit components may use every public tier below them.
- **Within a tier, public interfaces only.** Atoms may compose other atoms and overlays other overlays, but only through
  each other's public props, the way an app would. For example, ListRow can hold a Checkbox, and Dialog's buttons are
  Buttons.
- **No private interfaces.** Anything ui's own components can use, apps can use too. Behavior that nsh/base lacks is
  requested from NSH first; if it cannot wait, it exists only as the internal implementation of one atom and is not
  exposed as a behavior.
- **ui does not change behavior.** States and screen reader information come from nsh/base. ui passes states to parts
  for styling and changes neither a component's role nor its keys.
- **Atoms do not read color values.** Each atom's look lives in one look file shared by all themes; values come only
  from tokens and structure only from `ui.controls`, as described in [Tokens and themes](tokens-and-themes.md).
- **Platform differences live in two places only:** the NSH primitives themselves, and the system variant chosen at
  startup. Component code has no per-platform branches.

## Props, data and parts

A component takes what it shows in one of three ways, and each thing in only one of them. The kind of the content decides:

| What it is                                      | How it is given     | Examples                                                                                                       |
| ----------------------------------------------- | ------------------- | -------------------------------------------------------------------------------------------------------------- |
| At most one, in a place the component decides   | A prop              | `trigger`, `title`, `header`, `footer`, `leading`                                                              |
| Any number of one kind                          | Data in `items`     | Select, Combobox, Command, Tree, CheckboxGroup, SegmentedControl                                               |
| Any number of several kinds, in the app's order | Parts as `children` | MenuItem, MenuLabel, MenuSeparator and Submenu in a Menu; ResizablePanel; FieldLabel and FieldError in a Field |

- **`title` or `header`.** A `title` is a string the component always draws itself, and names what opens (Dialog, Sheet, Popover). A
  `header` or `footer` is any element, above or below rows.
- **The `header` of a Menu, ContextMenu, Select or Combobox stays above the rows while they scroll,** in the popup and in the sheet,
  and above the search field. A string is drawn as the title, in line with the text of the rows. It holds no controls: the keys stay
  with the rows. A name for some of the rows is a MenuLabel or the `group` of an option, which scrolls with them. The `header` of a
  Tree scrolls with its rows.

See [ADR 0031](../decisions/0031-props-data-and-parts.md).

## Admission criteria

**Atoms are admitted only when all four of these hold.**

1. Every target platform has a native counterpart, or it is a basic piece every interface uses (such as Icon or
   Separator).
2. It has no domain meaning: you cannot say which domain it belongs to.
3. It cannot be composed from two existing atoms plus a behavior. Anything that can be composed that way is written as a
   recipe and not admitted.
4. At least two acceptance cases or two known App X Shell apps need it, or nsh/base has it ready and apps of any domain use it,
   so that no app writes its look a second time.

**Behaviors:** ui admits none. Behaviors come from nsh/base and the NSH primitives; the next section lists the mapping.

**Overlays are decided by whether a new layer opens.** A component that opens a new layer (the modal or float layer) and
manages focus, a scrim or dismissal is an overlay. Something that expands in place and pushes content aside (such as
Collapsible or Accordion) is not.

**Never admitted:**

- Another component with different defaults or one added button, such as a search field, which is Input with an icon and
  `clearable`. PasswordInput is the exception, in the group of Input: its button changes its name, gives the focus back and
  goes with what the system fills in, which each app would have to get right again (decision 0026). Textarea is no such copy: it has other props, another shape and
  its own height (decision 0027).
- Purely presentational compositions, such as Empty and Stat. Card and Panel are atoms for the reason in
  [Atoms v0](#atoms-v0).
- Page or block templates, such as a title bar or a settings page.

These are recipes: when an app needs one it goes into the gallery for apps to copy, and is not exported from ui.
They live in `gallery/recipes/`.

## Where behavior comes from

The behavior tier is nsh/base plus the NSH primitives; ui writes no behavior package. NSH already provides all 15
behaviors ui needs; only field association is wired by ui itself.

| Behavior                           | Provided in NSH by                                                                                                                                                                                                                           |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Press                              | nsh/base Button, Toggle and Link, and each control itself                                                                                                                                                                                    |
| On/off                             | Toggle, Checkbox, Switch                                                                                                                                                                                                                     |
| Focus                              | NSH keyboard focus; focus moving in and returning when Dialog, Sheet, Popover and Menu open and close                                                                                                                                        |
| Roving focus                       | Inside ToggleGroup, RadioGroup, Toolbar and Menu; grid roving focus inside Calendar and DataTable                                                                                                                                            |
| Selection, collections, type-ahead | Inside Select, Menu, Combobox and Command                                                                                                                                                                                                    |
| Virtualized list                   | NSH List                                                                                                                                                                                                                                     |
| Disclosure                         | Collapsible, Accordion; a button that opens a menu uses Button's `expanded`                                                                                                                                                                  |
| Popup                              | Built into Popover, Menu and Select; NSH Overlay underneath                                                                                                                                                                                  |
| Text input                         | Input, NumberInput, TimeField                                                                                                                                                                                                                |
| Drag                               | NSH drag and drop; inside Slider and Resizable; ListRow and Card draw what is dragged and where it lands                                                                                                                                     |
| Shortcuts                          | NSH keyboard                                                                                                                                                                                                                                 |
| Announcement                       | NSH `announce` and `accessibilityLiveRegion`                                                                                                                                                                                                 |
| Field association                  | No existing piece: ui's Field joins its parts: the control takes its name from FieldLabel and its description or error through `accessibilityDescribedBy`, and a press on the label focuses the only control or toggles a Checkbox or Switch |

Haptics and sound follow [their section](interaction-and-motion.md#9-haptics-and-sound); ui has no component for either.

## Atoms v0

There are 33 atoms (including ShortcutInput, Kbd, Badge, Skeleton and Link). The second column names the nsh/base component each atom
wraps; part names are where look files attach styles.

| Atom             | nsh/base component wrapped                                                                                               | Parts                                                                                                    | System variant                       |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| Text             | Primitive Text                                                                                                           | text                                                                                                     | None                                 |
| Icon             | None; ui's own SVG icon component                                                                                        | glyph                                                                                                    | None                                 |
| Button           | Button                                                                                                                   | container, label, icon                                                                                   | None                                 |
| Toggle           | Toggle; ToggleGroup when grouped                                                                                         | container, plate, label, icon                                                                            | None                                 |
| Link             | Link                                                                                                                     | label, icon                                                                                              | None                                 |
| Input            | Input; in the same group PasswordInput hides its text and Textarea has several lines                                     | container, input, placeholder, leading, trailing, button                                                 | None                                 |
| Checkbox         | Checkbox                                                                                                                 | box, mark; label and description on a card or in a group                                                 | None                                 |
| Radio            | Radio, RadioGroup                                                                                                        | ring, dot, label                                                                                         | None                                 |
| Switch           | Switch                                                                                                                   | track, thumb                                                                                             | Yes                                  |
| Slider           | Slider                                                                                                                   | track, fill, thumb, tick                                                                                 | None                                 |
| SegmentedControl | ToggleGroup, one pressed at a time                                                                                       | container, segment, indicator                                                                            | Yes                                  |
| Select           | Select, which manages its own popup; Combobox, in the same group, where the user types to find                           | trigger, value, chevron, popup, item; input, chips, chip                                                 | None                                 |
| DateTimeInput    | TimeField for time; DatePicker's trigger and popup for date and dateTime                                                 | container, trigger, segment, separator, leading, popup, calendar                                         | Yes, the system date and time picker |
| ShortcutInput    | ShortcutInput; the keys show as a Kbd                                                                                    | container, input, caps                                                                                   | None                                 |
| Kbd              | Primitive View and Text; `nsh/keymap` writes the keys                                                                    | container, key, label                                                                                    | None                                 |
| Field            | None; ui joins the parts through context                                                                                 | label, required, content, description, error, set, legend                                                | None                                 |
| ListRow          | Button when it takes a press, whose `selected` marks the current item; else a primitive View. `ListGroup` holds the rows | group, container, indicator, leading, content, title, subtitle, trailing, dragBox, dropLine, dragPreview | None                                 |
| Separator        | Primitive View with the separator role                                                                                   | line                                                                                                     | None                                 |
| Progress         | Progress                                                                                                                 | track, fill                                                                                              | None                                 |
| Spinner          | Primitive View                                                                                                           | indicator                                                                                                | None                                 |
| Badge            | Primitive View and Text                                                                                                  | container, label                                                                                         | None                                 |
| Skeleton         | Primitive View                                                                                                           | block                                                                                                    | None                                 |
| Card             | Primitive View                                                                                                           | container                                                                                                | None                                 |
| ScrollEdge       | Primitive View                                                                                                           | container, shade                                                                                         | None                                 |
| Panel            | Primitive View                                                                                                           | container                                                                                                | None                                 |
| Avatar           | Avatar, AvatarGroup                                                                                                      | container, image, fallback, group, member, overflow                                                      | None                                 |
| Toolbar          | Toolbar, ToolbarGroup, ToolbarSeparator                                                                                  | container, group, separator                                                                              | None                                 |
| Collapsible      | Collapsible                                                                                                              | container, content; its trigger is a ListRow                                                             | None                                 |
| Tree             | Tree                                                                                                                     | container, item, content, indicator, chevron, leading, label, trailing                                   | None                                 |
| Command          | Command                                                                                                                  | container, searchBar, search, list, heading, item, shortcut                                              | None                                 |
| Resizable        | ResizablePanelGroup, ResizablePanel                                                                                      | group, panel, handle                                                                                     | None                                 |
| Carousel         | Carousel                                                                                                                 | container, content, slide, controls, step, dot                                                           | None                                 |
| ColorPicker      | ColorPicker with ColorArea, ColorSlider, ColorField, ColorSwatch and ColorEyeDropper                                     | area, slider, track, thumb, preview, dropper, field, swatch                                              | None                                 |

Notes:

- **Why Text, Card and Panel are atoms:** they are the public way to the type scale, to the surfaces an app places itself.
  Text renders text by role (caption through display); Card draws a content group, raised on the page and flat (`soft`) above it; Panel
  draws window chrome when docked with an `edge`, and a pane that floats as a popup does without one (decision 0028). A kit component that needs a card or a passage of explanatory text uses these
  and does not read tokens directly. The other layers have no component to pick: `base` is the root view's background,
  `modal` belongs to the overlays, and `float` to them and to a floating Panel.
- **Button holds no on/off state:** each press performs the action once; it is only ever temporarily disabled or busy.
  Anything that stays on or off is a Toggle, which is a separate component in nsh/base and is announced as a toggle
  button. nsh/base Button also has `selected`, but it means "current item" (the selected folder in a sidebar), and ui
  uses it only in ListRow. The `expanded` of a button that opens a menu is set automatically by Menu and Popover.
- **A form is built from parts.** A Field is one item and holds FieldLabel, one control, FieldDescription and FieldError in the
  order they are shown. Names are parts and not props, so a control stands on either side of its name, and Checkbox and Switch have no
  text of their own. What is one of several options keeps its text: Radio, the items of a CheckboxGroup or a SegmentedControl, and a
  Checkbox drawn as a card. See [ADR 0023](../decisions/0023-field-parts.md).
- **What the user fills in is an Input,** as Input, DateTimeInput and ShortcutInput are; Field is only the item around it.
- **Keys have one notation:** every `shortcut` and every `keys` is written as `nsh/keymap` names it, `"mod+k"`, and shows as
  the platform writes it. They are key caps where they stand alone (Kbd, ShortcutInput, Tooltip) and plain text at the end of
  a row of a Menu or a Command, where a column of caps would outweigh the names.
- **FieldLabel is not a control:** it is no keyboard stop and no button for assistive tech. It names the control, and pressing it focuses
  the only one in the Field or toggles a Checkbox or Switch, unless the Field is disabled. An `accessibilityLabel` of the control wins. The
  required mark is hidden from assistive tech.
- **Beside its control a name is body text,** as an option of a radio group or a list row is; above it, it is a label.
- **DateTimeInput uses TimeField for time and DatePicker for date and dateTime:** time mode is segmented entry where
  Left and Right move between segments and Up and Down change the value. Date and dateTime modes use DatePicker's
  trigger and popup calendar (or the platform picker on touch and native hosts), not hand-made segments or a calendar.
  A full-page month calendar belongs to the calendar kit component.
- **Pass-through props and refs:** Button, IconButton, Toggle, ListRow and Link type their props as `Omit<BaseProps, keys they own, look-owned, or forbid> & OwnProps` and spread the remaining wrapped `nsh/base` props before their own, so their behavior always wins. Switch, Checkbox, Radio, Slider, Select and ShortcutInput accept only `ref` of the wrapped focusable element; Input exposes `inputRef`. `ref` takes what NSH's own `ref` takes: a variable, a signal or a callback.
- **SegmentedControl also switches content:** two to five views of one page are a SegmentedControl, and the app shows the
  content of the chosen one. A strip of many tabs that open and close belongs to the app, which builds it on nsh/base Tabs.
  A phone's bottom tab bar is navigation and is left to the NSH navigation stack.
- **ListGroup sets the distances, ListRow the row:** the rows of a group stand `space-popup` from its edge and
  `space-row-gap` apart, as those of a menu do, and their corners are concentric with the panel around them. A row's text
  lines up with the heading of the Card or Panel that holds it. The theme decides how the current row is marked, and the
  mark never moves the text.
- **A row grows by its slots, not by variants:** `leading` and `trailing` take any element, a control included, and
  `children` replaces the two lines of text. A contact, a file or a message is such a row in the app or the kit, never a
  new prop here. A sidebar with sections that fold is a kit component made of these rows.
- **A row without `onPress` is content:** it is not a button and does not answer the pointer, so a Switch at its end is the
  only thing to press.
- **Why Badge and Skeleton are atoms:** both are among the core components in NSH's design guides, and almost every
  interface uses them. Badge is only for short statuses, counts or categories, mostly in neutral colors; it uses
  semantic colors only when it really means success, warning, error or info. Skeleton appears only while content is
  really loading, pulses slowly, and fades out as the content fades in; under Reduce Motion it stays still.

## Overlays v0 and the boundary with atoms

There are 6 overlays, each wrapping the nsh/base component of the same name: Popover, Menu (including the context menu
ContextMenu and the submenu Submenu), Tooltip, Toast, Dialog and Sheet. Layer names are defined in
[Layers and glass](tokens-and-themes.md#layers-and-glass). Dialog has two
components, one for a task and one for a question; see [ADR 0024](../decisions/0024-alert-dialog.md).

| Overlay     | When to use                                                        | Layer   | Shape under touch sizing                                                                | Shape under pointer sizing    |
| ----------- | ------------------------------------------------------------------ | ------- | --------------------------------------------------------------------------------------- | ----------------------------- |
| Popover     | A small piece of content anchored to a trigger                     | `float` | Becomes a bottom Sheet on narrow screens                                                | Anchored to the trigger       |
| Menu        | A set of commands or options, including context menus              | `float` | Anchored menu or bottom action sheet, depending on the platform theme                   | Anchored menu                 |
| Tooltip     | A short explanation on pointer hover                               | `float` | Does not appear; any needed explanation goes in the long-press menu or in the interface | Appears after hover           |
| Toast       | Short feedback that does not interrupt                             | `float` | Top or bottom                                                                           | A corner of the window        |
| Dialog      | A focused task over the page, which the user may leave at any time | `modal` | Centered                                                                                | Centered                      |
| AlertDialog | A question before an action, which needs an answer                 | `modal` | Centered                                                                                | Centered                      |
| Sheet       | A piece of content with its own task                               | `modal` | Bottom drawer, dragged to dismiss                                                       | Side drawer or in-window form |

**The boundary depends on one thing: whether a new layer opens when it appears.** A component that opens a new layer and
manages a focus trap, a scrim or dismissal on outside click is an overlay; something that expands in place or pushes
content aside is an atom or a composition.

- Select is an atom: it wraps nsh/base Select, which manages its own popup (as wide as the trigger on desktop, a bottom
  Sheet on phones); it is not composed from Menu or Popover.
- The rows of every list one chooses from (Select, Combobox, Command, Tree) are `space-row-gap` apart, as those of a menu
  and a ListGroup are, so that chosen neighbors do not run together.
- A chosen row of a Tree keeps its color under the pointer and at the keys.
- The chips of a Combobox lie as far from the start of the field as from its top, so their corners share a center with
  the field's, and their text lines up with the list below. They lie on `selection` and are raised where the theme raises a
  quiet button, since each is a thing of its own that one removes. Removing one leaves the focus in the input.
- Combobox wraps nsh/base Combobox in the same way. It is never composed from Input and Popover, which NSH's design guides
  specifically warn against.
- Command opens no layer: it stands in a page, a Card, a Popover, or a Dialog as a command palette.
- Collapsible, Tree and Resizable change the page in place, so they are atoms.
- Overlay stacking is decided only by layer tokens; components do not set a stacking order.
- The difference in shape between touch sizing and pointer sizing is decided inside the overlay; its interface does not
  change. The details of each overlay are left to the future Overlays section.

## Behavior, screen reader and keyboard conventions

No single standard here is accepted by every platform. ui wraps nsh/base components, so it takes its conventions in this
order:

- **nsh/base first:** NSH's component docs define each component's role, states and keys, and these are already
  implemented on every platform. ui uses them as they are.
- **Where NSH is silent, UI SDK and APG:** for example, how a busy button is announced, or whether a disabled button
  stays focusable. UI SDK's component docs cover these in detail, and its roles and keys come from the WAI-ARIA APG.
- **Where the two disagree, follow NSH and record the difference on this page:** changing a role or keys would mean
  rewriting nsh/base behavior in ui, which is exactly what ui avoids.
- **Platform habits follow the platform:** NSH maps them to each platform's accessibility API; anything measured that
  differs from what is expected is reported to NSH.

### Five rules

1. **A component has exactly one role.** The role decides which states it can hold, how the screen reader announces it
   and which keys it responds to. A component does not change role with its props.
2. **Action-only components hold no state.** Button performs its action once per press. Anything that stays on or off is
   a Toggle, an on/off setting is a Switch, choosing one of several, or one view of a page, is a Radio or SegmentedControl,
   and marking the current item is ListRow. Both NSH and UI SDK keep Button and Toggle separate.
3. **State has one source.** The states nsh/base provides go both to parts for styling and to the screen reader. Every
   visible state must be announceable, and every announced state must be visible.
4. **Announce changes, not looks.** Announce only when state or content changes; never announce color, animation or
   position.
5. **Focus is visible and returns.** Everywhere the keyboard can reach shows focus; when an overlay closes, focus
   returns to what opened it.

### Atom roles, states and keys

| Atom                                           | Role                                                                                                          | States it can hold                                      | Keys (desktop and Web)                                                                                                                                                                | Screen reader announces                                                                                |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Button                                         | button                                                                                                        | Disabled, busy; expanded for a button that opens a menu | Reached with Tab; Return or Space activates                                                                                                                                           | Name, button; busy, expanded                                                                           |
| Toggle                                         | button with a pressed state; inside a toolbar when grouped                                                    | Pressed or not pressed, disabled                        | Single: Space or Return toggles. Grouped: one Tab stop; arrow keys, Home and End only move focus, Space or Return toggles                                                             | Name, toggle button, pressed                                                                           |
| Link                                           | link                                                                                                          | Disabled                                                | Reached with Tab; Return opens (Space also responds, following nsh/base Link); on desktop, hovering the pointer shows the destination                                                 | Name, link                                                                                             |
| Checkbox                                       | checkbox                                                                                                      | Checked, unchecked, mixed, disabled                     | Space or Return toggles                                                                                                                                                               | Name, checkbox, state                                                                                  |
| Switch                                         | switch                                                                                                        | On or off, disabled                                     | Space or Return toggles                                                                                                                                                               | Name, switch, on or off                                                                                |
| Radio                                          | radiogroup and radio                                                                                          | Selected, error, disabled                               | One Tab stop per group; arrow keys move and select                                                                                                                                    | Name, radio button, position (n of m)                                                                  |
| SegmentedControl                               | Follows NSH: toggle buttons in a toolbar (UI SDK's radiogroup is not adopted)                                 | Selected, disabled                                      | Follows NSH: arrow keys only move focus, Space or Return selects (UI SDK's select-on-arrow is not adopted)                                                                            | Name, toggle button, pressed                                                                           |
| Slider                                         | slider                                                                                                        | Value, range, step, disabled                            | Arrow keys move one step, Page Up and Page Down a large step, Home and End to either end                                                                                              | Name, slider, current value; the new value when it changes                                             |
| Input                                          | textbox                                                                                                       | Value, error, read-only, disabled                       | System editing keys; Return does not submit during IME composition                                                                                                                    | Name, text field, value, error description                                                             |
| Select                                         | Popup button; the popup is a listbox                                                                          | Expanded, current value                                 | Return, Space or Down opens; once open, type-ahead, optionally with a search field                                                                                                    | Name, popup button, current value                                                                      |
| Combobox                                       | combobox; the popup is a listbox                                                                              | Expanded, current value or values, error, disabled      | Typing filters; Up and Down move in the list, Return chooses, Esc closes                                                                                                              | Name, combobox, value; the highlighted option                                                          |
| Command                                        | combobox over a listbox that is always there                                                                  | Highlighted item, disabled items                        | Typing filters; Up and Down move, Return runs the item, Esc clears the text, then asks to close                                                                                       | Name, the highlighted item                                                                             |
| ColorPicker                                    | group of sliders, text fields and buttons                                                                     | Value, disabled                                         | Arrow keys change the area or the slider in focus; Return or Space chooses a swatch                                                                                                   | Name of each part and its value                                                                        |
| DateTimeInput                                  | Each time segment is adjustable; date modes use a popup calendar button                                       | The value of each segment or the selected date          | Time: Left and Right move between segments, Up and Down change the value, digits can be typed directly. Date modes: Return/Space opens the calendar and arrows move among days        | The name and value of each segment; date trigger name and current value; calendar day names            |
| ListRow                                        | button, announced as selected when it is the current item; plain content without a press. ListGroup is a list | Selected, disabled                                      | Reached with Tab; Return or Space presses it. A control inside the row is a Tab stop of its own                                                                                       | Title, subtitle, state                                                                                 |
| Tree                                           | tree of treeitems                                                                                             | Selected, expanded, disabled items                      | One Tab stop; Up and Down move, Right opens an item, Left closes it or goes to its parent, Home and End, type-ahead; Return acts on an item without children, else opens or closes it | Label, level, expanded or collapsed, selected                                                          |
| Collapsible                                    | button with an expanded state                                                                                 | Expanded, disabled                                      | Return or Space opens and closes                                                                                                                                                      | Title, button, expanded or collapsed                                                                   |
| Toolbar                                        | toolbar                                                                                                       | Disabled                                                | One Tab stop; arrow keys, Home and End move among the items                                                                                                                           | Name, toolbar                                                                                          |
| Resizable                                      | separator with a value, between two panels                                                                    | Position, limits                                        | Arrow keys move the focused line; on macOS Tab does not stop there, as at the system's own                                                                                            | Name, separator, position                                                                              |
| Carousel                                       | region of named slides                                                                                        | Current slide                                           | Arrow keys move one slide, Home and End to either end; its buttons are Tab stops                                                                                                      | Name; "slide n of m"                                                                                   |
| Avatar                                         | image, hidden beside the name it repeats                                                                      | None                                                    | Not focusable                                                                                                                                                                         | The name of the person                                                                                 |
| Progress                                       | progressbar                                                                                                   | Value, or indeterminate                                 | Not focusable                                                                                                                                                                         | Current value; announced once on completion                                                            |
| Spinner                                        | Status region                                                                                                 | None                                                    | Not focusable                                                                                                                                                                         | Announced once at start and once at end, never repeatedly                                              |
| Badge                                          | Static text belonging to its row or control                                                                   | None                                                    | Not focusable                                                                                                                                                                         | Read together with its content; count changes are not announced separately                             |
| Skeleton                                       | Hidden from the screen reader                                                                                 | None                                                    | Not focusable                                                                                                                                                                         | Not announced; the containing region is marked aria-busy, and the content is announced when it arrives |
| Field                                          | No role of its own                                                                                            | None                                                    | None                                                                                                                                                                                  | The description and error are attached to the control and announced with it                            |
| Text, Icon, Separator, Card, Panel, ScrollEdge | heading, image, separator, or none                                                                            | None                                                    | Not focusable                                                                                                                                                                         | Decorative icons are not announced; meaningful icons need a name                                       |

### Overlay roles and keys

| Overlay     | Role                                                                            | Focus                                                                                                                     | Keys                                                                                                       |
| ----------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Dialog      | dialog, modal                                                                   | Moves to the first control and is trapped on open; returns to the trigger on close                                        | Esc closes; Tab cycles inside                                                                              |
| AlertDialog | alertdialog, modal                                                              | Moves to Cancel and is trapped on open; returns to the trigger on close                                                   | Esc cancels, except while the action runs; Tab cycles inside                                               |
| Sheet       | dialog, modal                                                                   | Same as Dialog                                                                                                            | Same as Dialog; under touch sizing it can be dragged down to dismiss, but it must also have a close button |
| Popover     | dialog, non-modal                                                               | Stays where it was on open; the app moves it in from `onOpen`, without a trap, when the popover is used as a small dialog | Esc closes and focus returns to the trigger                                                                |
| Menu        | menu; items are menuitem, checkable items are menuitemcheckbox or menuitemradio | Moves to the first item on open                                                                                           | Up and Down move, Enter activates, Esc closes, Right enters a submenu and Left leaves it, type-ahead       |
| Tooltip     | tooltip                                                                         | Never takes focus                                                                                                         | Also appears when the trigger receives keyboard focus; Esc hides it                                        |
| Toast       | status; alert for errors                                                        | Never takes focus                                                                                                         | Action buttons must be reachable by keyboard; how is left to the future Overlays section                   |

### Platform key exceptions

- **macOS:** NSH makes a focused button respond to both Return and Space, unlike system buttons, which respond only to
  Space; ui follows NSH. Esc to cancel is handled by Dialog and AlertDialog. When the system's Full
  Keyboard Access is off, Tab moves only between text fields and lists; ui follows this setting. The line between two Resizable
  panels is no Tab stop there, so give the panel a button or a shortcut that hides it.
- **Windows:** Enter and Space both activate a button; F6 jumps between panes.
- **iOS and Android:** the system handles navigation with an external keyboard; ui only guarantees correct roles, focus
  order and grouping.
- **All platforms:** Esc closes only the topmost layer at a time; Return does not submit during IME composition; Tab
  stops only once in a roving-focus group; Cmd and Ctrl map to each other per platform.

### Announcements

- **Polite announcements:** save completed, the result count after filtering, Progress completion, ordinary Toasts.
- **Assertive announcements:** error Toasts, failed submission. An assertive announcement interrupts whatever the screen
  reader is saying, so it is used only for things that need immediate attention.
- **Form errors:** a field's error appears on blur or after submit. It is announced once as it appears (again only when
  its text changes), and stays attached to the field, so it is read again with it. macOS and the Web read a
  `role="alert"` by themselves; on the other platforms ui calls `announce`, and never adds a live region to the same
  text. The error of an AlertDialog follows the same rule. When a submission fails, announce once how many places need
  fixing and move focus to the first one.
- **No repeats:** the same event is announced at most once per second.
- **Built-in text is localized:** interface labels, placeholders and announcements are translations of `nsh/i18n`, as the
  app's own are, so both are always in the same language. ui brings English, Simplified Chinese and Traditional Chinese, and
  an app adds others with `addTranslations`. Explicit props win.

### Platform mapping and acceptance

NSH writes accessibility information with APG role names and states, then translates it into Accessibility on iOS and
macOS, AccessibilityNodeInfo on Android, UI Automation on Windows and AT-SPI on Linux. ui is responsible only for
choosing the right role and reporting the right states. Every atom and overlay has native accessibility tests in the
gallery that check the roles, states and keys each platform reports; any cell that differs from what is expected is
recorded in the tests and reported to NSH, not patched per platform inside the component.

## Kit acceptance cases

These six cases are not atoms or overlays; they live in the kit module of this repository, above ui. App X Shell apps do
not write such components themselves; a missing one is added to the kit module. nsh/base already has unstyled versions
of five of them (DataTable, Editor, Calendar, Plot, DiffView). The kit components wrap these, take their looks only from
ui's tokens, and use ui's atoms and overlays for the buttons, menus and inputs inside them; only the message component
is built from NSH List and ui's atoms. Anything found missing while building them is added to ui or the kit module, or
requested from NSH, and this table is updated to match.

| Case       | nsh/base component wrapped                                               | ui atoms and overlays used                                 | Tokens                                                    | Degradation when something cannot be done                                                           |
| ---------- | ------------------------------------------------------------------------ | ---------------------------------------------------------- | --------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Data table | DataTable; Table for simple tables                                       | Checkbox, Input (inline editing), Menu (column menu), Text | `content`                                                 | Under touch sizing, column widths cannot be dragged; they are adjusted from the column menu instead |
| Editor     | Editor; RichEditor for rich text                                         | Popover (completion), Menu, Text                           | Code highlight color group                                | Large files highlight only the visible part                                                         |
| Calendar   | Calendar (full-page); DatePicker's trigger and popup serve DateTimeInput | Button, SegmentedControl (month and week switch), Popover  | Accent color, `muted`                                     | Under platform themes, may be replaced with the system date picker                                  |
| Message    | No existing piece: NSH List (reversed, variable row height) plus Input   | Input, Menu (long press), Toast, Card                      | `content`                                                 | None                                                                                                |
| Chart      | Plot                                                                     | Text, Card, Tooltip                                        | The 5 chart colors                                        | For screen readers, a data table replaces the graphic                                               |
| Diff view  | DiffView                                                                 | Text (monospace), Separator                                | The added and removed colors in the extended color groups | Very long lines wrap; no synchronized horizontal scrolling                                          |

**How acceptance works:** none of the six is built yet. Each imports only from ui's public entry, and the gate checks
that it references no internal ui path. The tiers are sufficient only when each case runs on every
target platform and works with the keyboard and the screen reader.

## Where shadcn-nsh components go

shadcn-nsh's packages/ui has more than 80 components. By the criteria above they sort into the following groups.

| Destination                                                                      | Components                                                                                                                                                                                                                                                                                                                                                                                                                      |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Atom (kept, some renamed)                                                        | button, input, checkbox, radio-group → Radio, switch, slider, segmented-control, select, time-field → DateTimeInput, field (label becomes FieldLabel), item → ListRow, separator, progress, spinner, badge, skeleton; toggle → Toggle; link → Link; card → Card; avatar, toolbar, collapsible, combobox (in the Select group), command, tree, resizable, carousel, color-picker                                                 |
| Overlay                                                                          | popover, menu, context-menu merged into Menu, tooltip, toast, dialog, alert-dialog in the same group as Dialog, sheet; hover-card becomes Popover's open-on-hover mode                                                                                                                                                                                                                                                          |
| System variant (capability package)                                              | system-switch, system-segmented-control, system-date-time-picker                                                                                                                                                                                                                                                                                                                                                                |
| Handed to nsh/base, not kept in ui                                               | pressable, lib/collection, lib/selection, lib/disclosure, lib/reorder, lib/popup and lib/list-popup are replaced by nsh/base and NSH primitives; lib/field-state merges into Field. listbox is not admitted: a single-select current item uses ListRow in a ListGroup, or in an NSH List when it is long; a multi-select list is first requested from NSH for nsh/base and, if that cannot wait, written inside a kit component |
| Recipe (not admitted, kept in the gallery)                                       | accordion, alert, breadcrumb, button-group, empty, input-group, file-input, pagination, rating, stat, status, tabs, title-bar                                                                                                                                                                                                                                                                                                   |
| Added to ui later when needed (wrapping the nsh/base component of the same name) | number-input                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Kit component (moved to the kit module)                                          | calendar, date-picker, data-table, table, editor, rich-editor, code-block, terminal, diff-view, plot, message, message-scroller, bubble, attachment, emoji-picker, image-viewer, otp-input, trace, text-view                                                                                                                                                                                                                    |
| Handed to NSH primitives; styled shells go to the kit module when needed         | nav-stack, split-view, dock-area, collapsing-header, menubar; scrollbar, whose look on the desktop the theme sets (`scrollbar` in `ui.controls`); layout uses View with class names, and there are no layout components such as Stack or Grid                                                                                                                                                                                   |

Three components are not placed yet; see [Open questions](#open-questions).

## Settled boundaries

- **Menu and Tooltip are overlays.** Every component is judged by whether it opens a new layer, so there are 6 overlays.
- **Tabs is not in ui.** SegmentedControl covers switching between a few views, and two components that differ only in their
  mark left apps to guess. A strip of tabs is a recipe on nsh/base Tabs; see
  [ADR 0021](../decisions/0021-no-tabs-and-list-group.md).
- **Date and time are split.** The atom DateTimeInput wraps TimeField for segmented time entry and DatePicker's trigger
  and popup for date and dateTime entry. A full-page month calendar stays a kit component wrapping nsh/base Calendar.
  Under platform themes the system date picker is used.
- **What nsh/base has and any app may need is an atom.** Combobox, Command, Tree, Toolbar, Collapsible, Resizable, Carousel,
  Avatar and ColorPicker carry no meaning of a domain, so ui gives them its look and the kit holds what does; see
  [ADR 0025](../decisions/0025-looks-for-general-base-components.md).
- **Selecting has one component for each case:** Select for one of a known list, Combobox where the user types to find it or
  chooses several, Command to find an action and run it.
- **What opens in place:** Collapsible for one section, Tree for items that hold items. Several Collapsibles are an
  accordion; there is no component for that.
- **Toolbar has no surface.** Panel draws it, so a bar and a floating toolbar hold the same Toolbar.
- **Toolbar arranges, ToggleGroup chooses.** A Toolbar mixes actions, toggles and menus and holds no value; a ToggleGroup is one
  control with one value. In a Toolbar every button and toggle is bare by default, a ToggleGroup leaves out its track, and the main color
  is only for a toggle that is on. What opens from a Toolbar is outside it.
- **Recipes live in the gallery,** in `gallery/recipes/`. As with shadcn, apps copy the source in and adapt it; recipes are not exported from
  ui and carry no interface stability promise.
- **The behavior tier is nsh/base.** nsh/base already handles press, state, focus, keys and screen reader information
  for every component, and NSH's design guides require ui to wrap it without redoing behavior. ui writes no behavior
  package of its own and requests missing behavior from NSH first. There are still five tiers; the behavior tier is
  provided by NSH.
- **SegmentedControl follows NSH.** It is built on ToggleGroup: the screen reader announces toggle buttons in a toolbar,
  arrow keys only move focus, and Space selects. It does not become UI SDK's radio group, because that would mean
  rewriting behavior in ui.
- **Kit components wrap existing nsh/base components and live in the kit module.** The data table, editor, calendar,
  chart and diff view wrap nsh/base's unstyled versions; only the message component is built from atoms. They test
  whether the theme tokens and atoms are sufficient, not whether behavior can be built from scratch. The kit module sits
  above ui in this repository and uses only ui's public entry. When an app lacks a behavior or needs to extend a
  component, it does not write its own; the work goes into this repository.
- **Badge and Skeleton are atoms**, following the core components in NSH's design guides.
- **Listbox and layout components are not in ui, apart from Resizable.** nsh/base has no standalone listbox, and its keys and selection are
  behavior, which ui does not write; a multi-select list is first requested from NSH and, if that cannot wait, written
  inside a kit component. Layout uses View with class names, and navigation and split panes use NSH's NavStack,
  SplitView, Dock, Scroll and TitleBar. Resizable is in ui because the line between two panes is
  drawn by the theme. Styled shells such as a sidebar or a title bar go into the kit module when an app needs them.
- **Link is an atom.** It wraps nsh/base Link, adds only looks, and is announced as a link. It stays separate from
  Button: Link goes somewhere (a web page, another app, a screen within the app), Button performs an action.
- **Pull to refresh is the system's.** `refreshing` and `onRefresh` of NSH `Scroll` and `List` show the indicator of each platform, so
  there is no refresh-indicator.
- **Swipe actions wait for NSH.** They are behavior, which ui does not write; until NSH has them, a row offers the same
  actions in a menu. See [Touch and gestures](interaction-and-motion.md#8-touch-and-gestures).

## Open questions

- marker: its placement waits until its purpose in shadcn-nsh is clear.

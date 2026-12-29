# ui.xshell design overview

ui.xshell has one aim: the same app code feels, on every platform, like that platform's own app. This overview sets
the design goals, the principles, the trade-offs on each platform, and the spec catalogue; concrete values live in each
section's own page.

## Design goals

The seven goals are listed in priority order. Every principle below, and every section of the spec, traces back to one
of them.

| Goal                     | What it looks like                                                                                                                                                     | How it is checked                                                                                                                              |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| G1 Feels native          | Under the default theme, users on Mac, iPhone, Windows and Android each feel this is an app for their platform and cannot tell it is cross-platform                    | On each platform, people who know that platform try it; every "does not feel like this platform" spot is recorded                              |
| G2 One codebase          | Component names, props, parts and behavior are the same on every platform; app code has no platform branches                                                           | Static check: component and app code do not read `platform.os`                                                                                 |
| G3 Few and solid         | 25 atoms and 6 overlays; everything else is composed from them; each control is done thoroughly on every platform                                                      | A new control must pass the tier admission criteria below                                                                                      |
| G4 Usable by everyone    | Keyboard, screen reader, touch and pointer are equally complete; the system's text size, dark appearance, Reduce Motion and Increase Contrast settings all take effect | Native behavior tests cover each item                                                                                                          |
| G5 Verifiable            | Every rule has a test or check; no rule relies on memory alone                                                                                                         | Spec items map one-to-one to tests                                                                                                             |
| G6 Themes of your choice | Users can switch built-in themes or import user themes, like VS Code; switching a theme changes only looks, never behavior                                             | The same behavior tests pass under every built-in theme; user themes are contrast-checked on load                                              |
| G7 One family            | Under Shell UI, App X Shell apps look like one family and like App X Shell's own design language, while still behaving natively                                        | People shown two App X Shell apps under Shell UI recognise them as the same family; Shell UI passes every check the other built-in themes pass |

## Design principles

The principles come in two levels. P0 settles conflicts, and an earlier one wins over a later one; P1 sets the
standard of craft.

### P0: deciding principles

1. **Native by default.** With no theme chosen, each platform uses its own platform theme. When a platform convention
   conflicts with ui.xshell's own preference, the platform wins. Under a platform theme the interface carries no App X
   Shell brand color. App X Shell's own look is Shell UI, the default on Linux and the Web, where no platform
   look exists, and a choice everywhere else (see [Shell UI](#shell-ui)).
   - Check: under a platform theme, cover the App X Shell logo. Can you still tell which design system the interface
     comes from? If so, it does too much.
2. **Behavior is unified; looks are switchable.** States, key bindings, accessibility reporting and component APIs are
   the same on every platform and under every theme. Color, type, corner radius, material, duration and size come
   from the theme, which defaults to the platform theme.
   - Check: the same app code, under any theme and on any platform, is operated the same way.
3. **No platform branches in components.** Platform differences live only in token values or in nsh/base behavior;
   component code never branches on platform.
   - Check: a search of component source finds no `platform.os`.
4. **If it need not be built, do not build it.** Anything a native control or two atoms can compose stays out of the
   atom tier.
   - Check: if this component were removed, how much more code would an app need? Less than one screen: do not add
     it.
5. **Content leads.** There is one visual focus at a time. Grouping comes from whitespace and hierarchy, not from more
   borders and containers.

### P1: craft requirements

6. **One state, one drawing.** A given state is drawn by the same shared helper in every component.
7. **What is drawn is reported.** Every drawn state also appears in the accessibility state.
8. **Preferences are honored.** Text scale, dark appearance and Reduce Motion follow the system. NSH reports neither
   Reduce Transparency nor Increase Contrast, so those two are in-app preferences until it does.
9. **Containers grow with text.** A container that can grow has no cap; truncation is used only when the full text is
   available elsewhere.
10. **Motion is interruptible.** Exits are faster than entrances; under Reduce Motion, motion becomes instant.
11. **States are complete.** Every interactive control draws the three abnormal states: disabled, loading and error.
12. **Fidelity has a cost ceiling.** An effect that is costly to reproduce may degrade: system glass falls back to a
    solid fill of the same color, springs fall back to easing curves, and controls that only the system has fall back
    to ui's own controls. Behavior and the baseline do not change after degrading; every degradation is written into
    that theme's notes and covered by a test.

## What native feel means on each platform

"Native feel" means two things: behavior follows the platform's conventions, and the look uses the platform's own
visual language. This is the default when no theme is chosen; users and apps can switch to any built-in or user theme.
The platform list comes from the NSH build targets and device idioms used in the shadcn-nsh repository.

| Platform    | NSH target and idiom     | Reference spec                               | What native feel means here                                                                                 | Default theme                                                                                   |
| ----------- | ------------------------ | -------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| macOS       | macos, catalyst; desktop | Apple HIG (macOS)                            | System font and accent color, title-case menu items, toolbar and sidebar materials, hover and focus rings   | apple (shared with iOS); Catalyst uses it too                                                   |
| iOS, iPadOS | ios; phone, pad          | Apple HIG (iOS, iPadOS)                      | Dynamic Type, 44pt hit targets, bottom sheets, edge-swipe back, haptics                                     | apple; an iPad with a keyboard and trackpad switches to pointer sizing and adds hover and focus |
| Windows     | windows; desktop         | Fluent 2 and WinUI 3                         | 4px small corners, two-tone focus rings, glass materials for windows and overlays, critically damped motion | winui                                                                                           |
| Android     | android; phone, pad      | Material 3                                   | Dynamic color, press feedback, predictive back, bottom sheets                                               | material; follows the system's dynamic color                                                    |
| Linux       | linux; desktop           | No single spec (GNOME and KDE each have one) | Follows the desktop's light/dark appearance and system font                                                 | Shell UI                                                                                        |
| Web         | web                      | No platform spec                             | The browser's focus, scrolling and system font                                                              | Shell UI                                                                                        |
| Terminal    | tui; terminal            | None                                         | None                                                                                                        | Shell UI once supported; not supported in v0                                                    |

**Themes are independent of device form.** Every theme works on every device, for example the WinUI theme on a phone
or the Material 3 theme on a desktop, as in shadcn-nsh:

- **Size follows the device.** Every theme provides two size tiers, pointer sizing and touch sizing (control height,
  icons, padding, hit targets). At runtime the tier is chosen by whether the device uses a pointer or touch. Touch
  sizing is never smaller than pointer sizing, and hit targets are at least 44.
- **Material follows the theme, not the platform.** Shell UI's controls are glass, and the other themes' have the fill of
  their own system (decision 0015). The system draws a material where it can, and a blur or ui's shader draws it elsewhere;
  only a host that can do none of these is opaque.
- **The theme handles only looks.** Color, corner radius, shadow and motion curves are set by the theme and are the
  same on every device.

So macOS and iOS share one Apple theme, and the differences between them are handled by pointer and touch sizing.

### What the theme sets and what stays the same

| Dimension          | Set by the theme (defaults to the platform theme)           | Unified across platforms (set by the spec)                                        |
| ------------------ | ----------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Component API      | Nothing                                                     | Names, props, parts, controlled values                                            |
| States             | Each state's color and shape change                         | Eight states, their priority, accessibility reporting                             |
| Color              | Concrete values for accent, background and separators       | Semantic color roles, contrast minimums                                           |
| Type               | Font family, type scale values                              | Type scale role names, scaling with system text size                              |
| Shape and material | Corner radius, border width, glass, shadow                  | Stacking order, conditions for degrading to solid                                 |
| Size               | Control height, padding                                     | Hit targets at least 44, 4px grid                                                 |
| Motion             | Duration, curve, springs                                    | Exit faster than entrance, interruptible, fallback under Reduce Motion            |
| Interaction        | How focus rings are drawn, hover and press feedback         | Keyboard reachability, Esc closes one level at a time, IME composition protection |
| Overlays           | Form: Sheet on phones, Popover or window on desktop         | Selection rules: adjust in place, keep context, require a user decision           |
| Copy               | Platform's established terms and capitalization conventions | Wording and punctuation rules                                                     |

## System structure

**Tiers put composability first.** Following Vercel's UI SDK, interaction behavior, component parts and styling are
kept separate. Behavior comes directly from NSH's nsh/base; ui does not write its own. Kit components are composed from
the lower tiers in this repository's kit module; ui's main entry holds none. Overlays are a tier of their own.

| Tier          | What it holds                                                                                                                    | Examples                                                                                                                                                                                                                                | Who sets the look             | Where it lives                         |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- | -------------------------------------- |
| NSH primitive | Layout, text, images, lists, scrolling, drag and drop, keyboard, navigation                                                      | View, Text, Image, List, Scroll, navigation stack                                                                                                                                                                                       | NSH, not wrapped              | NSH                                    |
| Behavior      | nsh/base's unstyled components: press, state, focus, key bindings and screen reader information; ui does not write its own       | nsh/base's Button, Toggle, Select, Menu, Dialog and so on                                                                                                                                                                               | No look                       | NSH                                    |
| Atom          | Wraps one nsh/base component; the look comes from one look file shared by every theme, which reads only tokens and `ui.controls` | Text, Icon, Button, Toggle, Link, TextField, Checkbox, Radio, Switch, Slider, SegmentedControl, Select, DateTimeField, Field, ListRow, Separator, Progress, Spinner, Badge, Skeleton, ShortcutInput, Card, Panel, ProgressiveBlur, Tabs | Theme                         | ui's main entry                        |
| Overlay       | Appears temporarily; the tier with the largest platform differences                                                              | Popover, Menu, Tooltip, Dialog, Sheet, Toast                                                                                                                                                                                            | Theme                         | ui's main entry                        |
| Kit component | Wraps nsh/base's ready-made components, with atoms and overlays; only message is built from atoms. Uses only ui's public entry   | Data table, editor, calendar, message, chart, diff view                                                                                                                                                                                 | Reuses ui's themes and tokens | This repository's kit module, above ui |

**Composition acceptance.** The six kit components above are ui's acceptance cases: each must be buildable from only
public behavior, atoms, overlays and tokens, with no private ui interface. They live in this repository's kit module,
above ui, and use only ui's public entry. Apps never write their own components: anything missing goes into ui, into
the kit module, or is asked of NSH. If a kit component cannot be built, a lower tier is missing something: add it to
ui's atoms, or ask NSH for the missing behavior, rather than moving the kit component into ui's main entry. For
example, the data table wraps nsh/base's DataTable, uses Checkbox in its rows, and takes all its styling from tokens;
the calendar wraps Calendar, and its date cells reuse Button's parts; the diff view wraps DiffView, and its added and
removed colors come from an extended color group; message has no ready-made component and is built from ListRow, Text
and Card.

Styling has three levels; themes are switchable and user-buildable:

1. **Semantic tokens**: role names, the same on every platform. Look files and the few component overrides reference
   only this level; component code never reads color values directly.
2. **Themes**: a file that assigns a value to every token, in three kinds. Platform themes (apple, winui, material) are
   the automatic default on their platform; Shell UI, built on Ink, ships with ui; user themes are
   written by users or apps in the theme file format, like VS Code themes. At runtime a theme is NSH cssVars; DTCG,
   shadcn and tweakcn files are converted on import.
3. **Theme selection**: by default chosen per platform; users can switch it in app settings, and an app can limit the
   choices.

A theme can change looks: color, type, corner radius, material, shadow, motion duration and curve, control size and
density. A theme cannot change behavior or the baseline: state priority, focus visibility, the hit target minimum, the
contrast minimum. Contrast is checked when a theme loads; a theme that falls short is flagged or refused.

**Themes are data; looks are shared.** In shadcn-nsh each component has its own look function that puts theme checks and
class concatenation in the component code, so user themes cannot reach the component level. ui.xshell separates the two.
The theme file gives token values (color, corner radius, type, motion and so on), which are NSH cssVars at runtime, and
a few structural choices in `ui.controls`, such as whether focus is a ring or an underline (decision 0009). Each
component has a single look file shared by every theme: values come from tokens, structure from `ui.controls`, and the
look is applied through the part classes, styles and state styles that nsh/base exposes. To tune one kind of component, a
theme can write component overrides from a fixed list, such as `button-radius` and `input-radius`; any it leaves out take
the role token.

**Built-in extended color groups.** Terminal colors (background, text, cursor, selection, the 8 standard and 8 bright
ANSI colors) and code highlighting syntax colors are built-in token groups. Every built-in theme gives them values; for
a user theme that leaves them out, they are derived from the base colors.

## System capabilities: materials and system controls

Using the system capabilities that NSH exposes directly is what most sets ui apart from an ordinary cross-platform
component library, so it has its own set of rules. The principle: the theme says what effect it wants; where the
platform can provide it, the system's version is used, otherwise it degrades step by step. Component code never checks
the platform.

### Materials

- **The theme picks, the host draws:** a theme gives bars, modals and overlays one of ui's named materials; ui
  draws it with the best backend the host has, down to a solid fill. The layers, the materials and the order of backends
  are in "Layers and materials" in [Tokens and themes](tokens-and-themes.md#layers-and-materials).
- **Apps pick components:** `Card` for content and `Panel` with an `edge` for window chrome; neither names a material. A
  `Panel` on a picture or video may (decision 0016). The page never blurs. Cards are nearly opaque `mica` under Shell UI
  and solid elsewhere (decision 0019).
- **Window materials need both sides:** the macOS sidebar material and Windows' Mica are enabled only when the app
  declares them in `nsh.json` and the current theme requests the same one; if either side does not, the window is
  opaque.
- **System glass is used wherever the platform offers it:** iOS 26, macOS 26 and Android 13 and later. Elsewhere a
  CSS blur, or ui's shader where CSS cannot blur, draws the same glass family, so Shell UI looks alike on every platform
  (decisions 0010 and 0018).
- **Material is drawn once:** a material nested inside a material is opaque; there is no second layer of blur.
- **Legibility is checked against the solid fill:** text reaches 4.5:1 against the layer's solid fill. Text on system
  materials uses the platform's own label colors; the fill is not thickened automatically at runtime.
- **One look per theme:** in Shell UI the window shows through the page, a trace of the page through its `mica` cards, and more of it through bars, overlays and controls. Under Apple, WinUI and Material
  each surface has the material or the solid tone, and each control the fill, that its system gives it. Nothing switches this: products differ by
  their product color, and an app that wants another look takes another theme. A popup looks like the region that opened it.
  `MaterialScope` sets the intensity of one region, and `cover` how much one part hides. The parts are in
  [One look per theme](tokens-and-themes.md#one-look-per-theme).
- **Two tiers of material:** `glass` and `glass-clear` are the base materials. Derived materials such as `mist` and
  `frost` are backgrounds built on `glass` at 50% intensity, for places where the design decides (decision 0013).
- **The variant chooses a control's color, the theme how it is drawn:** on glass a `primary` button is filled with the
  product color, solid under its label and thinner at the edge (decision 0015).
- **Preferences adjust the material, not the choice:** the intensity moves every material except a system material, which
  keeps its own thickness. It does not change which material the theme gives a layer; a theme may give one for light and
  another for dark appearance (decision 0014).

### System controls and capability packages

- **Apps opt in to capability packages:** packages with native dependencies, such as nsh-system-controls, come in only
  when the app installs them. Apps that do not install them do not carry the dependency, and ui's main entry does not
  export it.
- **One interface:** each atom that has a system version (currently Switch, SegmentedControl and date-time picking)
  has a system variant. When the capability package is installed and the platform has a system control, the system
  control is used; otherwise ui's own drawn control is. Both take the same props and value conventions. The choice is
  made once at startup per platform, not at render time.
- **System-branch limits are documented:** system controls do not read look files, `ui.controls` or component
  overrides; they read only a few tokens such as the accent color. The docs state which props have no effect in the
  system branch.
- **New capability packages connect the same way:** when NSH or a third party exposes more system capabilities, only a
  system variant and its degradation path are added; the atom itself does not change.
- **Test doubles ship with the package:** platforms without system controls, and test environments, use doubles, which
  ship to apps together with the system variant.

**System controls are not used under a non-native theme.** System controls are enabled only under the platform's own
theme, for example the Apple theme on iOS. When the user switches to another theme (for example Shell UI on an
iPhone), ui's own drawn control of the same name is used, with the same interface and values. The choice is made once at
startup and once on each theme switch; component code never checks the theme.

## Shell UI

Shell UI (theme id `app.xshell.theme.shellui`) is App X Shell's own look, its brand theme: a built-in theme built on
Ink and carrying App X Shell's design language. It
is the default on Linux, the Web and the terminal, and users and apps can choose it on any platform. Like every theme it
changes only looks; behavior, the baseline and the components stay the same.

The design language comes from the brand rules in `brand/` of
[appxshell/xshell.app](https://github.com/appxshell/xshell.app/tree/main/brand), which stay the one source for brand
values:

- **Black, white and gray first.** The parent brand is ink on paper: `ink` for text and strong marks, `ink-muted` for
  secondary text, `paper` and `surface-raised` for backgrounds, `line` for hairlines, `neutral` gray. Shell UI's
  neutrals come from these tokens (light and dark), not from shadcn's neutral ramp.
- **One solid color per shell.** Each shell has one product color, with no gradients, and only one product color
  appears in a view. Product colors are graphic colors: in light mode none reaches 4.5:1 on `paper`, so they never set
  small text.
- **System type.** The brand has no custom typeface; it uses the system sans stack, as ui.xshell does.
- **Quiet surfaces.** The brand's cards are `surface-raised` with a `line` edge; color is kept for the one thing that
  needs attention.

How Shell UI applies that language:

- **Accent is the shell's product color.** Each App X Shell app gives its product color (light and dark values from
  `brand/products.json`) as Shell UI's `primary`: filled buttons, switches, selection and focus. An app with no
  product color uses `ink`. `primary` gets as deep as the label on it needs (decision 0015). Where the accent would set text, the contrast steps in
  [Tokens and themes](tokens-and-themes.md#runtime-resolution) adjust it, so the product color itself never sets small
  text. Under platform themes the accent still follows the system.
- **Radii and spacing from the brand tokens.** Corner radii and spacing take the brand's `radius-*` and `space-*`
  values; the initial mapping is control `radius-sm`, container `radius-md`, modal `radius-lg`.
- **Ink is only its base.** Ink holds the neutral defaults Shell UI and user themes build on; it is not offered
  to users as a theme of its own.

Shell UI still meets every rule of [Tokens and themes](tokens-and-themes.md): all required tokens, light and
dark, high contrast at 7:1, pointer and touch sizing, terminal and code colors. Where a brand value would fail a
contrast check, the check wins and the brand rule is applied to graphics only.

The complete Shell UI visual language — 5-layer elevation, optical glass shader and rim spec, concentric radii, CJK
typography harmony, state matrix, motion signature, and how first-party App X Shell products adopt Shell UI alongside
system native themes — is specified in [Shell UI](shell-ui.md).

## Spec catalogue

Adapted from Tone UI's five catalogue groups and regrouped into six for a cross-platform, atom-based library. The
status column says which sections are written.

| Group                     | Section                                                  | Status                                                          | Key questions to settle                                                                                  |
| ------------------------- | -------------------------------------------------------- | --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Goals and principles      | Design goals                                             | v0                                                              | What the cross-platform experience must achieve, and how to tell it does                                 |
| Goals and principles      | Design principles                                        | v0                                                              | What wins in a conflict, and how each principle is checked                                               |
| Goals and principles      | Platform feel                                            | v0                                                              | What each platform follows and what is unified; which default theme platforms without a single spec use  |
| Goals and principles      | Quality bar and acceptance                               | v0                                                              | Which rules need native behavior tests or static checks; the baseline before release                     |
| System structure          | Component tiers                                          | Written: [components.md](components.md)                         | Admission criteria for the five tiers; the boundary between atoms and overlays                           |
| System structure          | Tokens and themes                                        | Written: [tokens-and-themes.md](tokens-and-themes.md)           | Which semantic tokens exist; how platform themes become the default; how themes follow system light/dark |
| System structure          | Themes and user themes                                   | Written: [tokens-and-themes.md](tokens-and-themes.md)           | Theme file format; which values can change; contrast checks; how users choose and import                 |
| System structure          | Shell UI and brand visual language                       | Written: [shell-ui.md](shell-ui.md)                             | Paper-and-ink neutrals, optical glass, single product seal, concentric geometry, and cross-org alignment |
| Visual foundations        | Color, contrast, type, layout, elevation, icons, copy    | Written: [foundations.md](foundations.md)                       | Semantic roles, 7-step type scale, CJK fallbacks, 4 pt grid, concentric radii, 5 layers, copy            |
| Input and interaction     | States, focus, keyboard, motion, overlays, accessibility | Written: [interaction-and-motion.md](interaction-and-motion.md) | 8-state matrix, IME/Esc/Tab rules, motion choreography, overlay decision tree, destructive tiers         |
| Accessibility and devices | Languages and reading direction                          | Later                                                           | Right-to-left mirroring; content that stays left-to-right                                                |
| Accessibility and devices | Device forms and safe areas                              | Later                                                           | Layout differences across phone, tablet and desktop; foldables and display cutouts                       |
| Accessibility and devices | Privacy and permissions                                  | Not written                                                     | Belongs to NSH and apps                                                                                  |
| Accessibility and devices | Brand and logo                                           | Not written                                                     | Already on the xshell.app brand page                                                                     |

## Visual foundations direction

These are directions, not final values.

| Section                      | Direction                                                                                                                                                                               | Decision                                                                                                                                                      |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Color                        | Start from shadcn-nsh's 19 palette keys and trim; neutrals come from the platform                                                                                                       | Platform themes follow the system accent color; Shell UI takes its neutrals from the App X Shell brand colors; Shell UI's accent is the shell's product color |
| Dark appearance and contrast | Follow the system's light/dark appearance; under the in-app high contrast, borders and focus rings get heavier                                                                          | Body text contrast minimum 4.5:1 (WCAG AA), checked when a theme is imported                                                                                  |
| Type and type scale          | Each platform's system font; type scale in 7 roles (caption to display)                                                                                                                 | One CJK fallback table, listing each platform's system CJK fonts                                                                                              |
| Layout, spacing and density  | 4px grid; two size sets, pointer and touch, with touch never smaller than pointer                                                                                                       | Two density tiers, standard and compact; compact is the user's choice for the whole app; touch devices keep touch sizing                                      |
| Elevation and stacking       | Five layers in fixed order, bottom to top: `base`, `content`, `chrome`, `modal`, `float` (see "Layers and materials" in [Tokens and themes](tokens-and-themes.md#layers-and-materials)) | Light appearance shows height with borders and shadows; dark appearance mainly with background lightness. Themes do not choose                                |
| Icons                        | One shared icon set keeps the API consistent                                                                                                                                            | v0 uses only the shared icon set and does not map to system icons                                                                                             |
| Motion                       | Components state only semantics such as enter, exit and switch; duration and curve come entirely from the theme                                                                         | Following the NSH design guide: five durations from 120 to 500 ms; curves for color, opacity and presses; springs for whatever moves, overlays included       |

## What comes over from shadcn-nsh

| Treatment                 | Content                                                                                                                                                                                                                                                                                                                                                                      |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Brought over as is        | The interaction baseline (state priority, focus, keyboard and IME, overlay order, text, environment, copy style) as the draft for the input and interaction sections; the gallery's native behavior tests; multilingual interface copy                                                                                                                                       |
| Brought over after rework | The four-level theme architecture and 8 authoring axes become "semantic tokens + switchable themes"; apple, material and winui become platform themes, each with pointer and touch sizing; shadcn neutral becomes the built-in Ink theme, the base of Shell UI; the approach of `lib/`'s surface, field-state, motion and typography is handed to nsh/base and theme recipes |
| Not brought over          | The NSH Gallery showcase themes, the full set of 80-plus components, the per-component look functions, the documentation site demos                                                                                                                                                                                                                                          |

## Sources

- [Tone UI design system catalogue](https://tonenote.chendahuang.com/zh/system)
- [Tone UI design principles](https://tonenote.chendahuang.com/zh/system/principles)
- [Tone UI multi-platform adaptation](https://tonenote.chendahuang.com/zh/system/platforms)
- [shadcn-nsh interaction baseline](https://github.com/aningdev/shadcn-nsh/blob/main/docs/baseline.md)
- [shadcn-nsh theme contract](https://github.com/aningdev/shadcn-nsh/blob/main/docs/theme.md)
- [shadcn-nsh architecture](https://github.com/aningdev/shadcn-nsh/blob/main/docs/ARCHITECTURE.md)
- [shadcn-nsh nativeTheme](https://github.com/aningdev/shadcn-nsh/blob/main/packages/theme/themes/native/index.ts)
- [Vercel UI SDK introduction (InfoQ)](https://infoq.com/news/2026/11/vercel-ui-sdk)

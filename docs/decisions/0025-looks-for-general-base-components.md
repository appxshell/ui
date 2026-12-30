# 0025 The general components of nsh/base get their look here

2026-12-30. Accepted.

## Context

`components/` was capped at 24 atoms, and Avatar, Carousel, Collapsible, ColorPicker, Combobox, Command, Resizable, Toolbar and
Tree were left to recipes, to the kit, or for later. nsh/base has all of them, without a look. An app that needed one had to
write its look, which apps should not do, and no kit component for them was built.

## Decision

1. **All nine are in the main entry.** None has the meaning of a domain, and each wraps the nsh/base component of the same
   name, which owns its behavior.
2. **The cap is 32 atoms.** Combobox shares the folder, the options and the field look of Select, so eight groups are new.
3. **They reuse the looks there are.** The trigger of a Collapsible and the rows of a Tree look like list rows, the items of a
   Command like those of a menu, and the field of a Combobox and a ColorPicker like Input.
4. **They take data where the arrangement is always the same** (Command, Tree, Carousel, Combobox, ColorPicker) and children where
   it is the app's (Toolbar, Collapsible, Resizable).
5. **The kit keeps what has a domain:** data tables, editors, calendars, messages, charts, diffs.

## Turned down

- A second entry for the larger ones: the app would have to know where each is, and unused components cost it nothing.
- An accordion: several Collapsibles do it.
- A command palette with its own window: a `Command` in a `Dialog` is one.
- A multiple `Select`: choosing several is `Combobox` with `multiple`.

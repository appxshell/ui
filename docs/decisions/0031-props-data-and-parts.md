# 0031 Fixed places are props, rows are data, mixed content is parts

2026-12-30. Accepted.

## Context

NSH 0.12 gave its Menu, ContextMenu, Select and Combobox a `header` that stays above the rows. UI SDK and shadcn-nsh build such
components from parts: `Select`, `SelectTrigger`, `SelectContent`, `SelectItem`, and in shadcn-nsh `SelectHeader`. ui had both props and
parts, without a written rule for which to use.

## Decision

1. **At most one, in a place the component decides: a prop.** So the header is `header`, not a `MenuHeader` part.
2. **Any number of one kind: `items`.**
3. **Any number of several kinds, in the app's order: parts as `children`.** A Menu holds items, labels, separators and submenus. A
   Field is one of these too, since the order of its parts is the layout ([ADR 0023](0023-field-parts.md)).

## Why

`nsh/base` takes `trigger`, `header` and `items` as props. Parts for them draw nothing: they put themselves in a context, from which the
content reads them back into the props. Props need no such step, and the types allow no part in the wrong place and no second one.

## The cost

An app cannot rearrange the inside of a popup or style each piece of it. One that has to builds on `nsh/base` itself.

## Turned down

- Four header parts, as in shadcn-nsh: Select and Combobox have no children to put them in.
- `title` for a string and `header` for an element: two ways to fill one place.

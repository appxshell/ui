# 0001 Behavior comes from nsh/base

2026-12-18. Accepted.

## Context

shadcn-nsh grew its own behavior helpers (collections, selection, disclosure, popups) beside nsh/base, and every
component took on press, focus and key handling of its own. NSH's design guides say a ui component is a styled layer
over an nsh/base component.

## Decision

ui writes no behavior. Press, state, focus, keys and screen reader information come from nsh/base and NSH primitives.
An atom or overlay wraps one nsh/base component and adds parts and a look. A missing behavior is asked of NSH; if it
cannot wait, it lives inside one component in this repository and is not exported as a behavior.

## Why

Behavior written twice drifts, and nsh/base already implements it on every platform. Roles and keys follow nsh/base
first, then Vercel's UI SDK and the WAI-ARIA APG where NSH says nothing; where they differ, ui follows NSH.

## Turned down

- A behavior package of our own, modelled on UI SDK: duplicates nsh/base.
- Switching SegmentedControl to UI SDK's radio-group keys: would mean rewriting nsh/base's behavior in ui.

# 0005 App extensions live in the kit module

2026-12-18. Accepted.

## Context

ui admits only atoms and overlays, under strict criteria. Apps still need components ui does not admit, such as a data
table, and components extended toward the app. The first plan put these in each app or in separate packages.

## Decision

Apps write no components of their own. Whatever an app needs that ui does not admit, including missing behavior and
components extended for the app, goes into the kit module of this repository, above ui. kit uses only ui's export
names, follows the same growth rules, and is exported as `xshell-ui/kit/<component>`.

## Why

One place for every component keeps App X Shell apps consistent, and kit, using ui exactly as an app would, keeps
testing whether ui's public tiers are enough. ui itself stays at 22 atoms and 6 overlays.

## Turned down

- Kit components in each app or in their own packages: copies drift and nobody sees what ui lacks.
- Admitting them into ui: ui would grow back into shadcn-nsh's shape.

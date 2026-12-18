# 0004 Distribute as one TSX nshm

2026-12-18. Accepted.

## Context

shadcn-nsh ships as npm packages plus a registry and CLI that copy component source into apps, and also as a TSX nshm.

## Decision

The whole repository is one TSX nshm. `nsh.json` at the root holds the package name `xshell-ui`, the version, the NSH
versions and the export table; a tag equal to the version is a release. Apps install it with
`nsh add github:appxshell/ui`, and it ships inside the app and with hot updates.

## Why

Apps cannot edit library source, so every change comes back to this repository, which is what "apps write no
components" needs. The export table is the single public surface, and `nsh check` checks app code against it. Apps
need no Rust.

## Turned down

- Copying source into apps (shadcn style): apps fork components and drift.
- `ui.xshell` as the package name: NSH's examples use lowercase with hyphens and do not say a dot is allowed.

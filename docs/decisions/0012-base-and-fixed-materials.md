# 0012 Base materials and fixed materials

2026-12-24. Superseded by [0020](0020-layers-and-glass.md).
Amends [0010](0010-unified-material-registry.md). Amended by
[0013](0013-derived-material-scale.md): the fixed materials became ten derived ones that follow the intensity.

## Context

Decision 0010 put seven named materials side by side and ran all of them through the same preferences. Three problems
followed:

1. A name did not say how a thing looks. The user's glass intensity also changed `mist`, `frosted`, `acrylic`,
   `smoked` and `mica`, so no design could count on them, least of all where text has to stay readable.
2. The intensity curves were fitted on native captures of `glass` and `glass-clear` only. For the other five they were
   an extrapolation, and the faces of `mist` and `frosted` were offsets from the `glass` formula, so tuning one moved
   the others.
3. `clarity: "clear"` and the name `glass-clear` were two ways to say one thing.

## Decision

1. **Base materials** are `glass` and `glass-clear`: the calibrated optical foundation. They alone follow
   `intensity`. The set is closed.
2. **Fixed materials** are `mist`, `frosted`, `acrylic`, `smoked` and `mica`. Each is one entry in
   `FIXED_MATERIAL_RECIPES`: the `base` it starts from, the `spec` values it pins, an optional light and dark glass
   `face`, and an optional `nativeTint`. Intensity and the user's base material leave them alone. The set is open.
3. **`Preferences.material`** is `{ enabled, base, intensity, backend }`. `base` replaces `clarity` and decides what
   `glass` is drawn as. `enabled: false` still makes every material solid.
4. **`MaterialOptions`** takes `intensity` on a base material only, and the types reject it on a fixed one.
5. **`material={true}`** takes the theme's float material, and stays solid when the theme has none.
6. **Nesting covers controls and edge fades:** a material `Button` or `IconButton` inside a translucent material draws
   solid, and `ProgressiveBlur` drops its blur when transparency is off.
7. **The split changes no value.** At default preferences every material draws as before.

On iOS 26 and macOS 26, `mist` and `frosted` are the system's glass with a tint added, so the system's own glass
setting still moves them. ui cannot read or pin that setting, and native glass is worth more there than a pinned look.

## Why

The two tiers answer different questions. A base material says what the glass does, and the user may adjust it. A fixed
material says what a place needs, and the design decides it. With one recipe per name, a fixed material can be tuned or
added without touching the glass it is built on, and a component can be checked for readability against one set of values.

## Turned down

- Keeping intensity on fixed materials within a narrow range: the look would still depend on a slider, and every
  readability check would need the whole range.
- Fixed materials as named intensities of `glass`, such as `frosted` = 80%: `acrylic`, `smoked` and `mica` differ in
  grain, dimming and lens, which no point on the slider gives.
- A readability guarantee per material: it depends on the text, its size and what lies behind. It is settled with each
  component that adopts a material.

// The settings around a part: whether a translucent material already lies behind it, and what its `MaterialScope` sets.

import { context } from "nsh";

import { type MaterialPreferences, preferredMaterialBackend, preferredMaterialIntensity } from "./theme";

/**
 * Reactive accessor propagated by active translucent layers; nested surfaces read it inside `computed` and degrade to
 * solid.
 */
export const InsideTranslucent = context<() => boolean>(() => false);

/** What a `MaterialScope` sets for the parts inside it; what it leaves out follows `Preferences.material`. */
export type ScopedMaterial = Partial<MaterialPreferences>;

/** The settings of the nearest `MaterialScope`, read in the component body. Empty outside one and inside overlays. */
export const MaterialScopeContext = context<() => ScopedMaterial>(() => ({}));

/** The settings a part is drawn with: those of its scope, then the app's. */
export function materialSettings(scope: ScopedMaterial | undefined): MaterialPreferences {
  return {
    intensity: scope?.intensity ?? preferredMaterialIntensity(),
    backend: scope?.backend ?? preferredMaterialBackend(),
  };
}

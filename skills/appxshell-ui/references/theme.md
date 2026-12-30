<!-- Generated from docs/reference/theme.md by `bun run fix`. Do not edit by hand. -->

# Theme

Runtime theme application, unified application `Preferences` (`appearance`, `theme`, `accent`, `locale`, `contrast`, `motion`, `density`, `haptics`), native mobile control registration, and pure theme resolution/validation (`xshell-ui`, `xshell-ui/theme`, `xshell-ui/themes/*`).

## Usage

Configure all user-facing display & accessibility preferences atomically via `applyPreferences()`, or apply a `.theme.json` directly via `applyTheme()`, or validate and resolve themes.

Search terms: applyPreferences, resetPreferences, currentPreferences, applyTheme, dark mode, accent, locale, motion, haptics, density, high contrast, preset, shellui, apple, winui, material, registerNativeControls, validateTheme, resolveTheme.

## When not to use

| Need                                     | Use instead                                        |
| ---------------------------------------- | -------------------------------------------------- |
| Grouping content or building window bars | `Card`, or `Panel` with an `edge`                  |
| Glass on one component                   | The `glass` prop of that component                 |
| Reading component visual styles directly | Let `xshell-ui` components resolve their own looks |

## API

### Functions (`xshell-ui`)

| Name                     | Type                                                                           | Default                     | Description                                                                                                                                                                                                                                               |
| ------------------------ | ------------------------------------------------------------------------------ | --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `applyPreferences`       | `(patch?: PreferencesPatch, options?: ApplyPreferencesOptions) => Preferences` | `DEFAULT_PREFERENCES`       | Atomically applies appearance (`setColorScheme`), theme & accent (`applyTheme`), locale, contrast, motion strength, density, and haptics in one `batch()`.                                                                                                |
| `resetPreferences`       | `(options?: ApplyPreferencesOptions) => Preferences`                           | `DEFAULT_PREFERENCES`       | Resets every preference domain back to `DEFAULT_PREFERENCES`.                                                                                                                                                                                             |
| `currentPreferences`     | `() => Preferences`                                                            | `DEFAULT_PREFERENCES`       | Reactive serializable snapshot of the active `Preferences` (safe to persist in `nsh/storage`).                                                                                                                                                            |
| `shortDate`              | `(iso: string) => string`                                                      | —                           | A date (`"YYYY-MM-DD"`) in the system's short format. See [Dates and times](#dates-and-times).                                                                                                                                                            |
| `shortTime`              | `(time: string) => string`                                                     | —                           | A time of day (`"HH:mm"` or `"HH:mm:ss"`) in the system's hour cycle, to the minute.                                                                                                                                                                      |
| `shortDateTime`          | `(iso: string, options?: ShortDateTimeOptions) => string`                      | —                           | A date and time (`"YYYY-MM-DDTHH:mm"`) in both. `hourCycle` (`"h12" \| "h23"`) overrides the system's, `seconds` shows them.                                                                                                                              |
| `effectiveMotionMode`    | `() => "full" \| "reduced" \| "none"`                                          | `"full"`                    | Effective motion strength honoring `Preferences.motion` and OS `reduceMotion()`.                                                                                                                                                                          |
| `isHapticsEnabled`       | `() => boolean`                                                                | `true`                      | Whether mobile haptic feedback is active under `Preferences.haptics`.                                                                                                                                                                                     |
| `currentDensity`         | `() => DensityPreference`                                                      | `"auto"`                    | Active density preference (`"auto" \| "compact" \| "comfortable" \| "touch"`).                                                                                                                                                                            |
| `applyTheme`             | `(file?: ThemeFile, options?: ApplyOptions) => ResolvedTheme`                  | `defaultTheme(platform.os)` | Low-level theme applier updating NSH `setTheme` and fine-grained reactive theme signals in one `batch()`.                                                                                                                                                 |
| `registerNativeControls` | `(adapter: NativeControlsAdapter \| null) => void`                             | `null`                      | Registers an optional native mobile controls adapter (e.g. `import("nsh-system-controls")`) so `Switch`, `SegmentedControl`, and `DateTimeInput` delegate to OS controls on matching platform themes.                                                     |
| `hasNativeControlHost`   | `() => boolean`                                                                | —                           | Returns `true` on non-terminal iOS and Android hosts capable of hosting native mobile controls.                                                                                                                                                           |
| `supportsNativeControls` | `() => boolean`                                                                | —                           | Whether the active theme draws with this host's native controls: the host has some and the theme is its own (Apple on iOS, Material on Android). Stays `true` while `ApplyOptions.nativeControls` turns them off, so a settings page can show the switch. |

### `Preferences`

| Name         | Type                                                     | Default    | Description                                                                                                                                                                                                                                                                                                                            |
| ------------ | -------------------------------------------------------- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `appearance` | `"system" \| "light" \| "dark"`                          | `"system"` | Light/dark color scheme synced to NSH `setColorScheme()`.                                                                                                                                                                                                                                                                              |
| `theme`      | `string`                                                 | `"system"` | Theme key (`"system"`, `"shellui"`, `"apple"`, `"winui"`, `"material"`, or a user theme `ui.id`/`ui.name`).                                                                                                                                                                                                                            |
| `accent`     | `"theme" \| "system" \| { light: string; dark: string }` | `"theme"`  | Accent color source (`"theme"` keeps preset accent, `"system"` follows OS accent, or custom OKLCH pair).                                                                                                                                                                                                                               |
| `locale`     | `"system" \| string`                                     | `"system"` | The language of the whole app: `"system"` follows the device, a BCP-47 tag goes to NSH `setLocale`, so `t`, `locale()`, `Intl`, the reading direction and built-in component words change together. A tag that is not BCP 47 throws a `RangeError`. An app lists its languages in `nsh.json` (`locales`) so NSH bundles their formats. |
| `contrast`   | `"normal" \| "high"`                                     | `"normal"` | In-app high contrast (`"high"` enables high-contrast tokens and makes every translucent surface and all glass solid). NSH exposes neither Increase Contrast nor Reduce Transparency, so no value follows the system.                                                                                                                   |
| `motion`     | `"system" \| "full" \| "reduced" \| "none"`              | `"system"` | Motion strength (`"full"` springs, `"reduced"` short `duration-instant` fades without bounce, `"none"` instant 0ms).                                                                                                                                                                                                                   |
| `density`    | `"auto" \| "compact" \| "comfortable" \| "touch"`        | `"auto"`   | How large controls are: `"auto"` follows the device, `"comfortable"` is standard pointer sizing, `"compact"` lowers controls and rows and tightens padding (a phone or tablet keeps touch sizing), `"touch"` is touch sizing.                                                                                                          |
| `haptics`    | `boolean`                                                | `true`     | Enables or suppresses mobile `haptic()` feedback.                                                                                                                                                                                                                                                                                      |

### Built-in words

Built-in component words ("Clear", "Loading", …) are translations of `nsh/i18n` under keys that begin with `xshell-ui.`, so they
are in the language the app's own `t` is in. ui has English (`en`), Simplified Chinese (`zh`) and Traditional Chinese (`zh-Hant`,
`zh-TW`, `zh-HK`, `zh-MO`).

- **An app with `locales/`** gets ui's words in the languages it has itself, and English in one ui does not have.
- **Another language, or other words,** come from `addTranslations`, called after `xshell-ui` is imported. Words of ui in the app's `locales/`
  files do not work: ui's own replace them. The keys and their `%{…}` values are in
  [`components/core/locales/en.json`](https://github.com/appxshell/ui/blob/main/components/core/locales/en.json).
- **Traditional Chinese in an app:** `t` does not look for `zh-TW`, `zh-HK` or `zh-MO` under `zh-Hant`. An app with a `zh-Hant` file adds
  its words under those tags too.
- Switch the language with `applyPreferences({ locale })`, which saves with the other preferences.

### Dates and times

A short date is written in the format the user set in the system (`localeSettings().shortDatePattern`), and a time in the system's
12- or 24-hour clock. `Intl` knows only the format of a region, not that setting. The names in them are in the language of `locale()`.
For a date in words, such as "Thursday, December 24", use `Intl.DateTimeFormat(locale(), …)`. All three update when the settings change.

### `ApplyOptions`

| Name             | Type                              | Default        | Description                                                                                                                          |
| ---------------- | --------------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `accent`         | `{ light: string; dark: string }` | theme default  | Overrides `primary` with the shell's product accent in light and dark appearances (OKLCH). It gets as deep as the label on it needs. |
| `exactAccent`    | `boolean`                         | `false`        | Draws `accent` exactly as given. `applyPreferences({ accent: "system" })` sets it.                                                   |
| `contrastHigh`   | `boolean`                         | `false`        | Enables high-contrast token overrides and makes translucent layers and glass solid.                                                  |
| `touch`          | `boolean`                         | `phone \| pad` | Overrides pointer vs touch control sizing.                                                                                           |
| `compact`        | `boolean`                         | `false`        | Compact density: lower controls and rows, less padding. Touch sizing wins over it.                                                   |
| `nativeControls` | `boolean`                         | `true`         | Allows registered native mobile controls when the active theme matches the host OS (`Apple` on iOS, `Material` on Android).          |

### Constants & Registry (`xshell-ui`)

| Name                  | Type          | Default | Description                                                                                 |
| --------------------- | ------------- | ------- | ------------------------------------------------------------------------------------------- |
| `DEFAULT_PREFERENCES` | `Preferences` | —       | Default application preferences snapshot (`appearance: "system"`, `theme: "system"`, etc.). |

### `Glass`

`type Glass = boolean | "clear"`: the type of the `glass` prop that components with a surface of their own take. `true` is
glass, `"clear"` lets more through and is for pictures and video only. The host draws its own glass on iOS 26, macOS 26
and Android 13 and later; elsewhere it is a tint over a blur. `variant` and `tone` keep deciding the color, and high
contrast turns glass solid. Keep to a dozen blurs on one screen: on Android each one more doubles the work of drawing them.

### Presets (`xshell-ui/themes/*`)

| Specifier                   | Theme                                                  | Default host         |
| --------------------------- | ------------------------------------------------------ | -------------------- |
| `xshell-ui/themes/shellui`  | Shell UI (App X Shell brand theme extending Ink)       | Linux, Web, terminal |
| `xshell-ui/themes/apple`    | Apple (macOS / iOS system colors and translucent bars) | macOS, iOS           |
| `xshell-ui/themes/winui`    | WinUI 3 (Windows 11 fills & beveled strokes)           | Windows              |
| `xshell-ui/themes/material` | Material 3 (dynamic tonal surfaces from primary hue)   | Android              |

### Pure Theme Engine (`xshell-ui/theme`)

| Name            | Type                                                                                  | Description                                                                                                                                                           |
| --------------- | ------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `resolveTheme`  | `(file: ThemeFile, options?: ResolveOptions) => ResolvedTheme`                        | Resolves inheritance, modes, dynamic surfaces, relative OKLCH expressions, and legibility guarantees. `contrastHigh: true` also makes see-through quiet fills opaque. |
| `validateTheme` | `(text: string, options?: ResolveOptions) => ValidationResult & { file?: ThemeFile }` | Validates format, safety, OKLCH compliance, token references, `ui.controls` enums/ranges, and WCAG contrast.                                                          |
| `defaultTheme`  | `(os: OS) => ThemeFile`                                                               | Returns the default built-in theme for a target OS.                                                                                                                   |

## Examples

```tsx
import { View } from "nsh";
import { Window } from "nsh/desktop";
import { applyPreferences, Button } from "xshell-ui";

applyPreferences({
  appearance: "dark",
  theme: "shellui",
  accent: {
    light: "oklch(0.5915 0.2202 269.602)",
    dark: "oklch(0.6938 0.1604 272.175)",
  },
  motion: "full",
});

export function Root() {
  return (
    <Window id="main">
      <View class="bg-background flex-1 p-4">
        <Button variant="primary" label="Launch" />
      </View>
    </Window>
  );
}
```

Words in a language ui does not have, and a date as the system writes it:

```tsx
import { addTranslations } from "nsh/i18n";
import { shortDate, shortTime, Text } from "xshell-ui";

addTranslations({ ja: { "xshell-ui.clear": "消去", "xshell-ui.loading": "読み込み中" } });

<Text>{shortDate("2026-12-24")}</Text>;
<Text>{shortTime("14:30")}</Text>;
```

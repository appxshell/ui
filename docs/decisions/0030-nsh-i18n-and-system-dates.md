# 0030 Words are in nsh/i18n, dates in the system's format

2026-12-30. Accepted.

## Context

ui kept its own table of words, with its own rules for choosing the language, beside NSH's `t`. The two could choose differently, so
an app could show its text in one language and ui's in another, and `setLocale` did not reach ui's. The gallery was in English
only, and the showcase wrote Chinese and English side by side in its code.

Dates came from `Intl` with the language of the app. That is the format of a region: it misses what the user set in the system, and an
app in English on a German system wrote dates in the American way.

## Decision

1. **ui's words are translations of `nsh/i18n`**, in `components/core/locales/`, under `xshell-ui.` keys. `addUiStrings` and `UiStrings` are
   gone; an app calls `addTranslations`.
2. **ui adds words only in the languages the app has.** `t` takes the first of the user's languages that has any words, so more of ui's
   would take an app to a language it has no text in. An app without translations gets all of ui's.
3. **Short dates and times are the system's**, by `shortDatePattern` and `hourCycle` of `localeSettings()`. `shortDate`, `shortTime` and
   `shortDateTime` are public, so an app's own dates agree with those in a DateTimeInput.
4. **The gallery and the showcase have `locales/` of their own**, as an app does, and start in the system's language.

## Turned down

- A wrapper around `t` that keeps `addUiStrings`: two ways to do one thing, and two choices of language again.
- `dateStyle: "short"` of `Intl`: it is the region's format, not the one the user set.
- Four digits for the year where the system's format has two: it is the user's setting to change.

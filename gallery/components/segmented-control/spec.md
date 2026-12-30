# SegmentedControl

Wraps `nsh/base` `ToggleGroup` + `Toggle` so exactly one option is selected at a time.

## Parts

`container`, `frame`, `plate`, `segment`, `label`.

## Acceptance

1. Renders every segment and marks the active one pressed.
2. Pressing another segment updates the selected value.
3. Every theme draws a plate in a track. With `glass` the track is glass.
4. Under Material the plate is as tall as the track.
5. Right to left, the plate lies under the chosen segment (`language` tests).

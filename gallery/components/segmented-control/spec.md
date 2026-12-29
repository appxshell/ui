# SegmentedControl

Wraps `nsh/base` `ToggleGroup` + `Toggle` so exactly one option is selected at a time.

## Parts

`container`, `face`, `frame`, `plate`, `segment`, `label`.

## Acceptance

1. Renders every segment and marks the active one pressed.
2. Pressing another segment updates the selected value.
3. Every theme draws a plate in a track. Under Shell UI the track is glass with a hairline and the plate a flat veil on it.

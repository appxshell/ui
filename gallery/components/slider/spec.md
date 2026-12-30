# Slider

Wraps `nsh/base` `Slider` with Pointer/Touch track and thumb geometry, spring thumb feedback and optional readout.

## Parts

`container`, `rail`, `groove`, `slider`, `track`, `indicator`, `range`, `thumb`, `value`.

## Acceptance

1. Reported as a slider with value and range.
2. Disabled slider refuses interaction.
3. Optional `valueVisible` displays formatted numeric readout.
4. A step keeps the fraction of a large value, such as a Unix time.
5. Each thumb of a range has its own name.
6. On Android it is 48 points high, the least hit target there.

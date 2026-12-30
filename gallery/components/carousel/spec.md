# Carousel

The spec summary for Carousel, as growth rule 3 asks. The design spec's row is in
[components.md](../../../docs/design/components.md) ("Atoms v0").

## Wraps

nsh/base `Carousel` and its parts, which move the slides, follow a swipe and keep the place.

## Parts

| Part        | What it is                                   |
| ----------- | -------------------------------------------- |
| `container` | The slides and the controls; shows the focus |
| `content`   | The view the slides move in                  |
| `slide`     | One slide, as wide as the carousel           |
| `controls`  | The buttons and the dots, under the slides   |
| `step`      | The button to the previous or the next slide |
| `dots`      | The row of dots                              |
| `dotItem`   | The part of a dot that takes the press       |
| `dot`       | A dot; the current one in `primary`          |

## Props

The props are in [carousel.md](../../../docs/reference/carousel.md).

## Looks

- It never moves on its own.
- The view and each slide have the corners of a container and cut off what is outside them, so a picture keeps its round
  corners while two slides share the view during a swipe. The app rounds nothing itself.
- The controls are under the slides, never over a picture.
- With one slide there are no controls. At an end without `loop` its button is disabled.

## Acceptance

1. The buttons move by one slide and stop at the ends.
2. A dot goes to its slide.
3. A loop has no ends, and one slide has no controls.
4. Slides are named with their place.
5. The slides and the view they move in keep round corners during a swipe.

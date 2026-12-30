<!-- Generated from docs/reference/carousel.md by `bun run fix`. Do not edit by hand. -->

# Carousel

Slides of one set, seen one at a time (`Carousel`) (`xshell-ui`).

## Usage

Show pictures or cards of equal weight where there is room for one: the photos of a product, the pages of an introduction. The user swipes, presses the buttons, or picks a dot. It never moves on its own.

What is on the second slide is seen less than what is on the first, so don't hide in it what everyone needs. Give every slide a short `itemLabel`: a screen reader says it with the place of the slide. Keep to about seven slides, because each has a dot. With one slide the controls are hidden.

Search terms: carousel, slider, slideshow, gallery, pager, swipe, onboarding.

## When not to use

| Need                          | Use instead                                |
| ----------------------------- | ------------------------------------------ |
| Items to compare or search    | a list of `ListRow`s, or a grid of `Card`s |
| Switching between named views | `SegmentedControl`                         |
| Choosing a number on a track  | `Slider`                                   |

## API

### `CarouselProps<T>`

| Name                       | Type                                 | Default  | Description                                                                                                      |
| -------------------------- | ------------------------------------ | -------- | ---------------------------------------------------------------------------------------------------------------- |
| `accessibilityLabel`       | `string`                             | required | What the slides are: "Product photos".                                                                           |
| `items`                    | `readonly T[]`                       | required | What the slides show.                                                                                            |
| `itemLabel`                | `(item: T) => string`                | required | What a slide shows, for a screen reader: "Front view".                                                           |
| `renderItem`               | `(item: T) => JSX.Element`           | required | Draws a slide.                                                                                                   |
| `index`                    | `number`                             | —        | The slide shown, from 0, when the app keeps it.                                                                  |
| `defaultIndex`             | `number`                             | `0`      | The slide shown at first.                                                                                        |
| `onChange`                 | `(event: { index: number }) => void` | —        | Another slide shows.                                                                                             |
| `loop`                     | `boolean`                            | `false`  | The first slide follows the last.                                                                                |
| `class`, `style`, `testID` | —                                    | —        | Styling and test hooks. The slides take `<testID>-content`, the buttons `<testID>-previous` and `<testID>-next`. |

## Examples

```tsx
import { Image } from "nsh";
import { Carousel } from "xshell-ui";

<Carousel
  accessibilityLabel="Product photos"
  items={photos()}
  itemLabel={(photo) => photo.caption}
  renderItem={(photo) => <Image src={photo.src} style={{ width: "100%", height: 240 }} />}
/>;
```

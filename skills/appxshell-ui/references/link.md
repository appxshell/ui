<!-- Generated from docs/reference/link.md by `bun run fix`. Do not edit by hand. -->

# Link

Navigation link wrapping `nsh/base` `Link` (`xshell-ui`).

## Usage

Take the user somewhere: another page, a website. The label says where it goes, also when read by itself. It has an animated hover underline and optional trailing external arrow.

Search terms: anchor, hyperlink, url, navigation link.

## When not to use

| Need                                    | Use instead                                    |
| --------------------------------------- | ---------------------------------------------- |
| Triggering a command or form submission | `Button` (`variant="ghost"` for quiet actions) |

## API

### `LinkProps`

| Name                                             | Type                   | Default     | Description                                                      |
| ------------------------------------------------ | ---------------------- | ----------- | ---------------------------------------------------------------- |
| `label`                                          | `string`               | required    | Visible link text and default accessible name.                   |
| `href`                                           | `string`               | —           | Destination URL.                                                 |
| `onPress`                                        | `() => void`           | —           | Custom press handler.                                            |
| `variant`                                        | `"default" \| "muted"` | `"default"` | Accent ink or quiet secondary/footer ink.                        |
| `external`                                       | `boolean`              | `false`     | Appends an external-link arrow icon.                             |
| `icon`                                           | `JSX.Element`          | —           | Custom trailing icon (overrides `external`).                     |
| `disabled`                                       | `boolean`              | `false`     | Disables activation and dims to 50%.                             |
| `accessibilityLabel`, `class`, `style`, `testID` | —                      | —           | Accessibility and styling props.                                 |
| `ref`                                            | `BaseLinkProps["ref"]` | —           | Focuses the underlying `nsh/base` link (callback ref or signal). |

Other `nsh/base` `Link` props pass through before `Link`'s own props; `disabled`, look, and press behavior still win.

## Examples

```tsx
import { Link } from "xshell-ui";

<Link label="Documentation" href="https://xshell.app" external />
<Link label="Privacy policy" variant="muted" onPress={openPrivacy} />
```

<!-- Generated from docs/reference/password-input.md by `bun run fix`. Do not edit by hand. -->

# PasswordInput

[Input](input.md) with its text hidden and a button that shows it (`xshell-ui`).

## Usage

Ask for a password, a passphrase or a secret key.

- **Say which password it is.** `autoComplete` is `"current-password"`; use `"new-password"` where the user makes one, so
  that the system offers a strong one instead of a saved one.
- **Do not ask to type it twice.** The user can look at it.
- The rules of a new password go in a `FieldDescription`, before the user types.
- Showing the text gives the focus back to the field. A disabled field cannot be shown; a read-only one can.

Search terms: password, passphrase, secret, show password, reveal, masked.

## When not to use

| Need                                   | Use instead           |
| -------------------------------------- | --------------------- |
| Text that is not secret                | `Input`               |
| Hidden text that must never be visible | `Input` with `masked` |

## API

### `PasswordInputProps`

Every prop of [`InputProps`](https://github.com/appxshell/ui/blob/main/docs/reference/input.md#api) except `masked`, `clearable` and `trailing`. These have other
defaults:

| Name             | Type       | Default              | Description                                          |
| ---------------- | ---------- | -------------------- | ---------------------------------------------------- |
| `autoComplete`   | as `Input` | `"current-password"` | What the system offers to fill in.                   |
| `autoCapitalize` | as `Input` | `"none"`             | A password is typed as it is.                        |
| `autoCorrect`    | `boolean`  | `false`              | A password is not corrected.                         |
| `testID`         | `string`   | —                    | Names the input; the button takes `<testID>-reveal`. |

## Examples

```tsx
import { Field, FieldLabel, PasswordInput } from "xshell-ui";

<Field>
  <FieldLabel>Password</FieldLabel>
  <PasswordInput value={password()} onChange={({ value }) => password.set(value)} onSubmit={signIn} />
</Field>;
```

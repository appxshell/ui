// Textarea: a text field of several lines, which grows with its text.

import { type MultilineProps, TextField, type TextFieldProps } from "./text-field";

export type TextareaProps = TextFieldProps & MultilineProps;

export function Textarea(props: TextareaProps) {
  return <TextField {...props} multiline />;
}

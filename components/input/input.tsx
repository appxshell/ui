// Input: a text field of one line, with an optional clear button and slots on both sides.

import { type SingleLineProps, TextField, type TextFieldProps } from "./text-field";

export type InputProps = TextFieldProps & SingleLineProps;

export function Input(props: InputProps) {
  return <TextField {...props} />;
}

// Field & FieldSet: associates label, description and error with form controls via FieldContext
// (propagating `invalid`, `disabled` and `accessibilityDescribedBy`), with vertical/horizontal/responsive layouts.

import { fontScale, type JSX, signal, type StyleProp, Text, View, type ViewRef, type ViewStyle, windowSize } from "nsh";

import { cx, FieldContext, type FieldTarget, fontWeightFor, look } from "../core";
import { fieldLook, type FieldOrientation, type FieldPart } from "./look";

export type FieldProps = {
  /** Visible field label. */
  label: string;
  /** Optional help text shown when there is no error. */
  description?: string;
  /** Validation error shown in `destructive` color; also marks the field invalid. */
  error?: string;
  /** Explicit invalid state (also true when `error` is set). */
  invalid?: boolean;
  /** Disables the field and propagates disabled state to child controls. */
  disabled?: boolean;
  /** Marks the field as required with a subtle indicator. */
  required?: boolean;
  /** Layout direction: `"vertical"` (default), `"horizontal"`, or `"responsive"` (horizontal on wide viewports). */
  orientation?: FieldOrientation;
  /** Control element, or a render function receiving the description/error ViewRef. */
  children?: JSX.Element | ((describedBy: () => ViewRef | null) => JSX.Element);
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function Field(props: FieldProps) {
  const noteRef = signal<ViewRef | null>(null);
  const isInvalid = () => Boolean(props.invalid || props.error);
  const isDisabled = () => Boolean(props.disabled);
  const isHorizontal = () => {
    const o = props.orientation ?? "vertical";
    if (o === "horizontal") return true;
    if (o === "responsive") return windowSize().width >= 640 && fontScale() < 1.3;
    return false;
  };
  const part = (name: FieldPart) =>
    look(fieldLook, name, {
      horizontal: isHorizontal(),
      invalid: isInvalid(),
      disabled: isDisabled(),
    });
  const targets: FieldTarget[] = [];
  const register = (target: FieldTarget) => {
    targets.push(target);
    return () => {
      const index = targets.indexOf(target);
      if (index >= 0) targets.splice(index, 1);
    };
  };
  const activateLabel = () => {
    const [target] = targets;
    if (isDisabled() || !target || targets.length > 1) return;
    if ("press" in target) target.press();
    else target.element()?.focus();
  };

  return (
    <FieldContext.Provider
      value={{
        invalid: isInvalid,
        disabled: isDisabled,
        describedBy: noteRef,
        label: () => props.label,
        register,
      }}
    >
      <View
        testID={props.testID}
        disabled={isDisabled()}
        class={cx(part("container"), props.class)}
        style={props.style}
      >
        <View class={part("header")}>
          <View
            onPress={activateLabel}
            class={part("labelRow")}
            role="none"
            focusable={false}
            testID={props.testID === undefined ? undefined : props.testID + "-label"}
          >
            <Text class={part("label")} style={{ fontWeight: fontWeightFor("label") }}>
              {props.label}
            </Text>
            <If when={props.required}>
              <Text
                class={part("required")}
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
              >
                *
              </Text>
            </If>
          </View>
          <If when={isHorizontal() && !props.error && props.description}>
            <Text
              ref={noteRef}
              testID={props.testID === undefined ? undefined : props.testID + "-description"}
              class={part("description")}
            >
              {props.description}
            </Text>
          </If>
        </View>

        <View class={part("control")}>
          {(() => {
            const child = props.children;
            return typeof child === "function" ? child(noteRef) : child;
          })()}
          <If when={props.error}>
            <Text
              ref={noteRef}
              role="alert"
              accessibilityLiveRegion="assertive"
              testID={props.testID === undefined ? undefined : props.testID + "-error"}
              class={part("error")}
            >
              {props.error}
            </Text>
          </If>
          <If when={!isHorizontal() && !props.error && props.description}>
            <Text
              ref={noteRef}
              testID={props.testID === undefined ? undefined : props.testID + "-description"}
              class={part("description")}
            >
              {props.description}
            </Text>
          </If>
        </View>
      </View>
    </FieldContext.Provider>
  );
}

export type FieldSetProps = {
  /** Group heading displayed above related fields. */
  legend?: string;
  /** Optional explanatory copy below the legend. */
  description?: string;
  children?: JSX.Element;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function FieldSet(props: FieldSetProps) {
  const part = (name: FieldPart) => look(fieldLook, name, { horizontal: false, invalid: false, disabled: false });
  return (
    <View
      role="group"
      accessibilityLabel={props.legend}
      testID={props.testID}
      class={cx(part("set"), props.class)}
      style={props.style}
    >
      <If when={Boolean(props.legend) || Boolean(props.description)}>
        <View class={part("control")}>
          <If when={props.legend}>
            <Text class={part("legend")} style={{ fontWeight: fontWeightFor("title") }}>
              {props.legend}
            </Text>
          </If>
          <If when={props.description}>
            <Text class={part("description")}>{props.description}</Text>
          </If>
        </View>
      </If>
      {props.children}
    </View>
  );
}

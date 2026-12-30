// Field and its parts: a control with its name, description and error. The parts find each other through context, and the
// control takes its name, description, invalid and disabled state from FieldContext.

import {
  cleanup,
  context,
  fontScale,
  type JSX,
  type Signal,
  signal,
  type StyleProp,
  Text,
  View,
  type ViewRef,
  type ViewStyle,
} from "nsh";

import { announceAlert, createWindowSize, cx, FieldContext, type FieldTarget, fontWeightFor, look } from "../core";
import { fieldLook, type FieldOrientation, type FieldPart } from "./look";

/** Read through a function, so that the part's own text stays live. */
type PartText = { text: () => string | undefined };

type FieldParts = {
  horizontal: () => boolean;
  beside: () => boolean;
  required: () => boolean;
  invalid: () => boolean;
  disabled: () => boolean;
  failed: () => boolean;
  label: Signal<PartText | null>;
  error: Signal<PartText | null>;
  descriptionRef: Signal<ViewRef | null>;
  errorRef: Signal<ViewRef | null>;
  activate: () => void;
};

const FieldPartsContext = context<FieldParts | null>(null);

function partsOf(name: string): FieldParts {
  const parts = FieldPartsContext();
  if (!parts) throw new Error(name + " belongs inside a Field");
  return parts;
}

const partLook = (name: FieldPart, parts: FieldParts | null) =>
  look(fieldLook, name, {
    horizontal: Boolean(parts?.horizontal()),
    beside: Boolean(parts?.beside()),
    invalid: Boolean(parts?.invalid()),
    disabled: Boolean(parts?.disabled()),
  });

export type FieldProps = {
  /** Marks the control as failing validation; a `FieldError` with text does so by itself. */
  invalid?: boolean;
  /** Disables the control and dims the texts. */
  disabled?: boolean;
  /** Shows a star after the name. */
  required?: boolean;
  /** `"vertical"` (default), `"horizontal"`, or `"responsive"`: horizontal where the window is wide enough. */
  orientation?: FieldOrientation;
  /** A `FieldLabel`, one control, and a `FieldDescription` or `FieldError`, in the order they are shown. */
  children?: JSX.Element;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function Field(props: FieldProps) {
  const label = signal<PartText | null>(null);
  const error = signal<PartText | null>(null);
  const descriptionRef = signal<ViewRef | null>(null);
  const errorRef = signal<ViewRef | null>(null);
  const failed = () => Boolean(error()?.text());
  const invalid = () => props.invalid === true || failed();
  const disabled = () => Boolean(props.disabled);
  const windowSize = createWindowSize();
  const horizontal = () => {
    const orientation = props.orientation ?? "vertical";
    if (orientation === "responsive") return windowSize().width >= 640 && fontScale() < 1.3;
    return orientation === "horizontal";
  };
  const targets: FieldTarget[] = [];
  const register = (target: FieldTarget) => {
    targets.push(target);
    return () => {
      const index = targets.indexOf(target);
      if (index >= 0) targets.splice(index, 1);
    };
  };
  const activate = () => {
    const [target] = targets;
    if (disabled() || !target || targets.length > 1) return;
    if ("press" in target) target.press();
    else target.element()?.focus();
  };
  const parts: FieldParts = {
    horizontal,
    beside: horizontal,
    required: () => Boolean(props.required),
    invalid,
    disabled,
    failed,
    label,
    error,
    descriptionRef,
    errorRef,
    activate,
  };

  return (
    <FieldContext.Provider
      value={{
        invalid,
        disabled,
        describedBy: () => (failed() ? errorRef() : descriptionRef()),
        label: () => label()?.text(),
        register,
      }}
    >
      <FieldPartsContext.Provider value={parts}>
        <View
          testID={props.testID}
          disabled={disabled()}
          class={cx(partLook("container", parts), props.class)}
          style={props.style}
        >
          {props.children}
        </View>
      </FieldPartsContext.Provider>
    </FieldContext.Provider>
  );
}

export type FieldLabelProps = {
  /** The name of the control, also for screen readers, which is why it is text only. */
  children: string;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

/** The name of the control. Pressing it toggles the control or focuses it. */
export function FieldLabel(props: FieldLabelProps) {
  const parts = partsOf("FieldLabel");
  parts.label.set({ text: () => props.children });
  cleanup(() => parts.label.set(null));
  return (
    <View
      onPress={parts.activate}
      class={cx(partLook("labelRow", parts), props.class)}
      style={props.style}
      role="none"
      focusable={false}
      testID={props.testID}
    >
      <Text class={partLook("label", parts)} style={{ fontWeight: fontWeightFor("label") }}>
        {props.children}
      </Text>
      <If when={parts.required()}>
        <Text
          class={partLook("required", parts)}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          *
        </Text>
      </If>
    </View>
  );
}

export type FieldContentProps = {
  /** A `FieldLabel` with its `FieldDescription` or `FieldError`. */
  children?: JSX.Element;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

/** The texts of a horizontal `Field`, one under the other beside the control. */
export function FieldContent(props: FieldContentProps) {
  const parts = partsOf("FieldContent");
  return (
    <FieldPartsContext.Provider value={{ ...parts, horizontal: () => false }}>
      <View class={cx(partLook("content", parts), props.class)} style={props.style} testID={props.testID}>
        {props.children}
      </View>
    </FieldPartsContext.Provider>
  );
}

export type FieldDescriptionProps = {
  children: string;
  class?: string;
  testID?: string;
};

/** Help for the control, read with it. A `FieldError` with text takes its place. */
export function FieldDescription(props: FieldDescriptionProps) {
  const parts = partsOf("FieldDescription");
  return (
    <If when={!parts.failed()}>
      <Text ref={parts.descriptionRef} testID={props.testID} class={cx(partLook("description", parts), props.class)}>
        {props.children}
      </Text>
    </If>
  );
}

export type FieldErrorProps = {
  /** What is wrong. Without text nothing is shown and the field is valid. */
  children?: string;
  class?: string;
  testID?: string;
};

/** What is wrong with the value, announced as it appears. */
export function FieldError(props: FieldErrorProps) {
  const parts = partsOf("FieldError");
  parts.error.set({ text: () => props.children });
  cleanup(() => parts.error.set(null));
  announceAlert(() => props.children);
  return (
    <If when={props.children}>
      <Text ref={parts.errorRef} role="alert" testID={props.testID} class={cx(partLook("error", parts), props.class)}>
        {props.children}
      </Text>
    </If>
  );
}

export type FieldSetProps = {
  /** Heading above related fields. */
  legend?: string;
  /** Copy below the legend. */
  description?: string;
  children?: JSX.Element;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function FieldSet(props: FieldSetProps) {
  return (
    <View
      role="group"
      accessibilityLabel={props.legend}
      testID={props.testID}
      class={cx(partLook("set", null), props.class)}
      style={props.style}
    >
      <If when={Boolean(props.legend) || Boolean(props.description)}>
        <View class={partLook("content", null)}>
          <If when={props.legend}>
            <Text class={partLook("legend", null)} style={{ fontWeight: fontWeightFor("title") }}>
              {props.legend}
            </Text>
          </If>
          <If when={props.description}>
            <Text class={partLook("description", null)}>{props.description}</Text>
          </If>
        </View>
      </If>
      {props.children}
    </View>
  );
}

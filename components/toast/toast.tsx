// Toast, ToastViewport & imperative `toast` controller:
// wraps nsh/base Toast + ToastStack + ToastManager inside an Overlay, with semantic tones,
// action button, swipe-to-dismiss, hover pause, and polite/assertive screen-reader announcements.

import {
  cleanup,
  computed,
  effect,
  keyboardFrame,
  Overlay,
  safeAreaInsets,
  signal,
  type StyleProp,
  Text,
  View,
  type ViewStyle,
} from "nsh";
import {
  Toast as BaseToast,
  type ToastEntry,
  ToastManager,
  type ToastProps as BaseToastProps,
  ToastStack,
  type ToastStackProps,
  type ToastTransitionStatus,
} from "nsh/base";

import { Button, IconButton } from "../button";
import {
  besideHeading,
  bindPress,
  containerPadding,
  cx,
  fontWeightFor,
  type Glass,
  haptic,
  iconSize,
  look,
  titleBarInset,
  toastChromeProps,
  uiString,
} from "../core";
import { Icon, type IconName } from "../icon";
import { toastLook, type ToastPart, type ToastTone } from "./look";

export type ToastAction = {
  label: string;
  onPress: () => void;
};

export type ToastOptions = {
  id?: string;
  title: string;
  description?: string;
  tone?: ToastTone;
  /** Auto-hide duration in milliseconds (default 4000; pass 0 to keep until dismissed). */
  duration?: number;
  action?: ToastAction;
};

export type ToastProps = {
  title: string;
  description?: string;
  tone?: ToastTone;
  action?: ToastAction;
  transitionStatus?: ToastTransitionStatus;
  onDismiss?: () => void;
  /** The direction a swipe dismisses it in (default `"right"`). A `ToastViewport` sets it to its nearest edge. */
  swipeDirection?: BaseToastProps["swipeDirection"];
  /** Draws the toast as glass. */
  glass?: Glass;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

const TONE_ICON: Record<ToastTone, IconName> = {
  neutral: "sparkles",
  info: "info",
  success: "check",
  warning: "alert",
  destructive: "alert",
};

const TONE_ICON_COLOR: Record<ToastTone, "muted" | "info" | "success" | "warning" | "destructive"> = {
  neutral: "muted",
  info: "info",
  success: "success",
  warning: "warning",
  destructive: "destructive",
};

export function Toast(props: ToastProps) {
  const tone = (): ToastTone => props.tone ?? "neutral";
  const chrome = computed(() => toastChromeProps(props.glass));
  const part = (name: ToastPart) => look(toastLook, name, {});
  const isError = () => tone() === "destructive";
  const a11yLabel = () => (props.description ? `${props.title}. ${props.description}` : props.title);

  return (
    <BaseToast
      transitionStatus={props.transitionStatus}
      startingClass={part("starting")}
      endingClass={part("ending")}
      swipingClass={part("swiping")}
      swipeDirection={props.swipeDirection ?? "right"}
      role={isError() ? "alert" : "status"}
      accessibilityLabel={a11yLabel()}
      onDismissRequest={props.onDismiss}
      testID={props.testID}
      class={cx(part("card"), props.class)}
      style={[chrome(), props.style ?? null]}
    >
      <View class={part("icon")}>
        <Icon name={TONE_ICON[tone()]} size={iconSize("sm")} tone={TONE_ICON_COLOR[tone()]} />
      </View>
      <View class={part("content")}>
        <Text class={part("title")} style={{ fontWeight: fontWeightFor("label") }}>
          {props.title}
        </Text>
        <If when={props.description}>
          <Text class={part("description")}>{props.description}</Text>
        </If>
      </View>
      <View class={part("actions")} style={besideHeading("text-label")}>
        <If when={props.action}>
          <Button
            variant="ghost"
            label={props.action!.label}
            {...bindPress(() => {
              props.action?.onPress();
              props.onDismiss?.();
            })}
          />
        </If>
        <If when={props.onDismiss}>
          <IconButton
            variant="ghost"
            class={part("close")}
            accessibilityLabel={uiString("dismiss")}
            icon={<Icon name="x" size={iconSize("sm")} tone="muted" />}
            {...bindPress(props.onDismiss)}
          />
        </If>
      </View>
    </BaseToast>
  );
}

// Module-level toast queue backed by nsh/base ToastManager.
type StoredToast = {
  title: string;
  description?: string;
  tone: ToastTone;
  action?: ToastAction;
};

let seq = 0;
const manager = new ToastManager();
const store = new Map<string, StoredToast>();
const revision = signal(0);
const bump = () => revision.update((n) => n + 1);

let activeViewports = 0;
let pausedViewports = 0;
let sharedTimer: ReturnType<typeof setInterval> | null = null;

function stopSharedTimer() {
  if (sharedTimer !== null) {
    clearInterval(sharedTimer);
    sharedTimer = null;
  }
}

function syncSharedTimer() {
  if (activeViewports <= 0 || manager.isEmpty()) {
    stopSharedTimer();
    if (manager.isEmpty()) store.clear();
    return;
  }
  sharedTimer ??= setInterval(() => {
    const res = manager.advance(pausedViewports > 0);
    if (res.changed) {
      for (const removed of res.removed) store.delete(removed.id);
      bump();
    }
    if (manager.isEmpty() || activeViewports <= 0) {
      stopSharedTimer();
      if (manager.isEmpty()) store.clear();
    }
  }, 100);
}

function push(options: ToastOptions): string {
  const id = options.id ?? `toast-${++seq}`;
  const tone: ToastTone = options.tone ?? "neutral";
  store.set(id, {
    title: options.title,
    description: options.description,
    tone,
    action: options.action,
  });
  if (tone === "destructive") haptic("error");
  else if (tone === "success") haptic("success");
  else if (tone === "warning") haptic("warning");
  else haptic("selection");

  const duration = options.duration ?? 4000;
  manager.push(id, { id }, duration > 0 ? { timeout: duration } : { timeout: 0 });
  bump();
  return id;
}

function dismiss(id: string): void {
  if (manager.dismiss(id)) bump();
}

function dismissAll(): void {
  if (manager.dismissAll().length > 0) bump();
}

/** Imperative toast notifications controller paired with `<ToastViewport />`. */
export const toast = {
  show: (options: ToastOptions) => push(options),
  info: (title: string, description?: string, action?: ToastAction) =>
    push({ title, description, tone: "info", action }),
  success: (title: string, description?: string, action?: ToastAction) =>
    push({ title, description, tone: "success", action }),
  warning: (title: string, description?: string, action?: ToastAction) =>
    push({ title, description, tone: "warning", action }),
  error: (title: string, description?: string, action?: ToastAction) =>
    push({ title, description, tone: "destructive", action }),
  dismiss,
  dismissAll,
};

export type ToastViewportProps = {
  /** Corner or edge anchor (default `"bottomRight"`). */
  placement?: ToastStackProps["placement"];
  /** Maximum simultaneous visible toasts (default 3). */
  limit?: number;
  /** Maximum card stack width in points (default 340). */
  maxWidth?: number;
  /** Draws every toast as glass. */
  glass?: Glass;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

/** Renders the active `<Toast>` stack inside an `<Overlay>` anchored to the safe area. */
export function ToastViewport(props: ToastViewportProps) {
  const placement = () => props.placement ?? "bottomRight";
  const limit = () => props.limit ?? 3;
  const swipeDirection = () => {
    const p = placement();
    if (p.endsWith("Left")) return "left";
    if (p.endsWith("Right")) return "right";
    return p.startsWith("top") ? "up" : "down";
  };

  activeViewports++;
  cleanup(() => {
    activeViewports = Math.max(0, activeViewports - 1);
    syncSharedTimer();
  });

  const entries = (): ToastEntry[] => {
    revision();
    return manager.visible(limit());
  };

  effect(() => {
    revision();
    syncSharedTimer();
  });

  const insets = safeAreaInsets();

  const anchorStyle = (): ViewStyle => {
    const p = placement();
    const area = insets();
    const kb = keyboardFrame();
    const pad = containerPadding();
    const top = p.startsWith("top");
    const alignItems = p.endsWith("Left") ? "flex-start" : p.endsWith("Right") ? "flex-end" : "center";
    return {
      pointerEvents: "box-none",
      left: 0,
      right: 0,
      ...(top
        ? { top: 0, paddingTop: area.top + pad + titleBarInset("top") }
        : {
            bottom: 0,
            paddingBottom: kb.height > 0 ? pad : area.bottom + pad,
            marginBottom: "env(keyboard-inset-height)",
          }),
      paddingHorizontal: pad,
      alignItems,
    };
  };

  const allEnding = () => {
    const list = entries();
    return list.length > 0 && list.every((e) => e.status === "ending");
  };

  const onCancel = () => {
    const list = entries();
    for (let i = list.length - 1; i >= 0; i--) {
      if (list[i]!.status !== "ending") {
        dismiss(list[i]!.id);
        return;
      }
    }
  };

  return (
    <If when={entries().length > 0}>
      <Overlay
        closing={allEnding()}
        class={props.class}
        style={[anchorStyle(), props.style ?? null]}
        testID={props.testID}
      >
        <ToastViewportStack
          entries={entries}
          placement={placement}
          swipeDirection={swipeDirection}
          maxWidth={() => props.maxWidth}
          glass={() => props.glass}
          testID={() => props.testID}
          onCancel={onCancel}
        />
      </Overlay>
    </If>
  );
}

function ToastViewportStack(props: {
  entries: () => ToastEntry[];
  placement: () => NonNullable<ToastViewportProps["placement"]>;
  swipeDirection: () => ToastProps["swipeDirection"];
  maxWidth: () => number | undefined;
  glass: () => Glass | undefined;
  testID: () => string | undefined;
  onCancel: () => void;
}) {
  let thisPaused = false;
  cleanup(() => {
    if (thisPaused) {
      thisPaused = false;
      pausedViewports = Math.max(0, pausedViewports - 1);
    }
  });

  const setExpanded = (expanded: boolean) => {
    if (expanded === thisPaused) return;
    thisPaused = expanded;
    pausedViewports = Math.max(0, pausedViewports + (expanded ? 1 : -1));
  };

  return (
    <ToastStack
      role="region"
      accessibilityLabel={uiString("notifications")}
      placement={props.placement()}
      onExpandedChange={(e) => setExpanded(e.expanded)}
      onCancel={props.onCancel}
      style={{ width: props.maxWidth() ?? 340, maxWidth: "100%" }}
    >
      <Each of={props.entries()} key={(entry) => entry.id}>
        {(entry) => {
          const data = computed(() => store.get(entry().id));
          return (
            <If when={data()}>
              {(item) => (
                <Toast
                  title={item().title}
                  description={item().description}
                  tone={item().tone}
                  action={item().action}
                  glass={props.glass()}
                  transitionStatus={entry().status}
                  onDismiss={() => dismiss(entry().id)}
                  swipeDirection={props.swipeDirection()}
                  testID={props.testID() === undefined ? undefined : props.testID() + "-" + entry().id}
                />
              )}
            </If>
          );
        }}
      </Each>
    </ToastStack>
  );
}

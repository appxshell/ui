// The window's own frame: a page draws the title bar and the sidebar itself, up to the window's top edge.

import { Animated, createAnimatedValue, Easing, effect, type JSX, signal, untracked, View } from "nsh";
import { TitleBar } from "nsh/base";
import { Bar, effectiveMotionMode } from "xshell-ui";

/** The height of a title bar row; `nsh.json` gives the window's title bar the same, which centers its buttons in it. */
export const BAR = 52;
export const SIDEBAR = 240;

/** What a page gets when it is the window, and not a picture of the app inside another page. */
export type WindowFrame = {
  /** The settings button, on whichever material the page puts it. */
  settings: (place: "sidebar" | "field") => JSX.Element;
  /** Whether the system draws a material behind the window, which the docked sidebar then shows instead of its own. */
  seeThrough: boolean;
  /** Opens the other page. */
  onLeave: () => void;
};

/** A row at the top of a page. As part of the window it drags it, and keeps clear of the window's buttons. */
export function BarRow(props: { framed: boolean; class?: string; children: JSX.Element }) {
  return (
    <If
      when={props.framed}
      else={
        <View class={props.class} style={{ height: BAR }}>
          {props.children}
        </View>
      }
    >
      <TitleBar class={props.class} style={{ height: BAR }}>
        {props.children}
      </TitleBar>
    </If>
  );
}

/** The sidebar's place beside the content. The place opens and closes at once; the panel slides over the content. */
export function Dock(props: { open: boolean; seeThrough: boolean; children: JSX.Element }) {
  const initial = untracked(() => props.open);
  const slide = createAnimatedValue(initial ? 0 : -SIDEBAR);
  // Closed, the panel takes no focus and is not read out.
  const present = signal(initial);
  let last = initial;
  effect(() => {
    const open = props.open;
    if (open === last) return;
    last = open;
    const target = open ? 0 : -SIDEBAR;
    if (open) present.set(true);
    const settle = () => {
      if (!last) present.set(false);
    };
    if (untracked(effectiveMotionMode) !== "full") {
      slide.set(target);
      settle();
      return;
    }
    void Animated.timing(slide, { toValue: target, duration: 240, easing: Easing.out(Easing.cubic) }).start(settle);
  });
  return (
    <View class="z-1 shrink-0" style={{ width: props.open ? SIDEBAR : 0 }}>
      <View
        class="absolute inset-y-0 left-0"
        style={{ width: SIDEBAR, translate: [slide, 0], display: present() ? undefined : "none" }}
      >
        {/* The material is its own layer: changing what draws it must not rebuild the content, and close its popover. */}
        <View class="absolute inset-0">
          <If when={props.seeThrough} else={<Bar placement="left" class="flex-1" />}>
            <View class="border-line flex-1 border-r-(length:--stroke-hairline)" />
          </If>
        </View>
        <View class="min-h-0 flex-1">{props.children}</View>
      </View>
    </View>
  );
}

// The focus timer: the one place in the app where the accent fills a picture, with its controls on a frosted block.

import { batch, cleanup, signal, View } from "nsh";
import { Button, Icon, Panel, Progress, SegmentedControl, Slider, Text } from "xshell-ui";

import { t } from "../lib/locale";
import { type AccentPicture, ON_FIELD, ON_FIELD_MUTED } from "../lib/picture";

type FocusKind = "focus" | "break";
const MINUTES: Record<FocusKind, number> = { focus: 25, break: 5 };

/** The timer's state, made by the page so that a shortcut can start it. */
export function createFocus(onDone: (kind: FocusKind) => void) {
  const kind = signal<FocusKind>("focus");
  const minutes = signal(MINUTES.focus);
  const left = signal(MINUTES.focus * 60);
  const running = signal(false);
  let ticking: ReturnType<typeof setInterval> | undefined;

  const pause = () => {
    clearInterval(ticking);
    running.set(false);
  };
  const setLength = (length: number) =>
    batch(() => {
      pause();
      minutes.set(length);
      left.set(length * 60);
    });
  cleanup(() => clearInterval(ticking));

  return {
    kind,
    minutes,
    left,
    running,
    setLength,
    choose: (next: FocusKind) =>
      batch(() => {
        kind.set(next);
        setLength(MINUTES[next]);
      }),
    reset: () => setLength(minutes()),
    toggle: () => {
      if (running()) {
        pause();
        return;
      }
      running.set(true);
      ticking = setInterval(() => {
        left.set(left() - 1);
        if (left() > 0) return;
        setLength(minutes());
        onDone(kind());
      }, 1000);
    },
  };
}

export type Focus = ReturnType<typeof createFocus>;

const two = (value: number) => String(value).padStart(2, "0");

export function FocusPanel(props: {
  focus: Focus;
  picture: AccentPicture;
  /** What the time is spent on. */
  subject: string;
  /** A card among others in the app, or a picture on the website, whose corners are larger. */
  form: "card" | "picture";
  testID?: string;
}) {
  const width = signal(0);
  const stacked = () => width() < 440;
  /** Wide enough to be a picture on the website and not a card in the app. */
  const large = () => width() >= 900;
  const clockSize = () => {
    if (large()) return 160;
    return stacked() || width() >= 560 ? 72 : 56;
  };
  const total = () => props.focus.minutes() * 60;
  const clock = () => `${two(Math.floor(props.focus.left() / 60))}:${two(props.focus.left() % 60)}`;
  const picture = () => props.form === "picture";
  // The block lies as far from the edge as its corners are smaller than the frame's, so that the two run parallel.
  return (
    <View
      testID={props.testID}
      class={
        picture()
          ? "relative w-full overflow-hidden rounded-[calc(var(--radius-container)+8px)] p-2"
          : "relative w-full overflow-hidden rounded-(--radius-container) p-(--space-popup)"
      }
      style={props.picture.field}
      onLayout={({ bounds }) => width.set(bounds.size.width)}
    >
      <View
        class="absolute rounded-full"
        style={{ right: -40, top: -70, width: large() ? 480 : 320, height: large() ? 480 : 320, ...props.picture.glow }}
      />
      <View class={stacked() ? "gap-2" : "flex-row gap-2"}>
        <View
          class={stacked() ? "gap-3 p-4" : "min-w-0 flex-1 justify-center gap-3 p-5"}
          style={large() ? { paddingVertical: 56, paddingHorizontal: 48 } : undefined}
        >
          <Text role="label" numberOfLines={1} style={{ color: ON_FIELD_MUTED }}>
            {props.subject}
          </Text>
          <Text
            testID="focus-clock"
            role="display"
            tabular
            style={{
              color: ON_FIELD,
              fontSize: clockSize(),
              lineHeight: clockSize() + 4,
              fontWeight: 600,
              letterSpacing: -2,
            }}
          >
            {clock()}
          </Text>
          <View class="flex-row flex-wrap items-center gap-2">
            <Button
              testID="focus-toggle"
              variant="primary"
              label={props.focus.running() ? t("暂停", "Pause") : t("开始", "Start")}
              icon={<Icon name="clock" size={14} />}
              onPress={props.focus.toggle}
            />
            <Button
              testID="focus-reset"
              label={t("重来", "Reset")}
              disabled={props.focus.left() === total()}
              onPress={props.focus.reset}
            />
          </View>
        </View>
        <Panel
          testID={props.testID === undefined ? undefined : `${props.testID}-block`}
          material="frost"
          radius={picture() ? "container" : "control"}
          style={stacked() ? undefined : { width: 264 }}
        >
          <View class="flex-1 justify-center gap-4 p-4">
            <SegmentedControl
              testID="focus-kind"
              native={false}
              fill
              accessibilityLabel={t("计时方式", "Timer")}
              items={[
                { value: "focus", label: t("专注", "Focus") },
                { value: "break", label: t("休息", "Break") },
              ]}
              value={props.focus.kind()}
              onChange={({ value }) => props.focus.choose(value)}
            />
            <Slider
              testID="focus-minutes"
              accessibilityLabel={t("时长", "Length")}
              min={5}
              max={60}
              step={5}
              value={props.focus.minutes()}
              disabled={props.focus.running()}
              valueVisible
              formatValue={(value) => t(`${value} 分钟`, `${value} min`)}
              onChange={({ value }) => props.focus.setLength(value)}
            />
            <Progress
              accessibilityLabel={t("已过去的时间", "Time passed")}
              value={((total() - props.focus.left()) / total()) * 100}
            />
          </View>
        </Panel>
      </View>
    </View>
  );
}

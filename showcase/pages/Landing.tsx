// Showcase page 2: Daybook's home page on the web, at display intensity. The accent may fill a whole picture and every
// material may be a large block, but the ink, the corner ratio, the light from above and the motion curves stay those of
// page 1. Daybook is a made-up product, and the page says so.

import { type JSX, Scroll, type ScrollRef, signal, View } from "nsh";
import { Button as BaseButton } from "nsh/base";
import { isAvailable as desktopAvailable, titleBar } from "nsh/desktop";
import {
  Bar,
  Button,
  Card,
  effectiveMotionMode,
  MATERIAL_PRESETS,
  type MaterialPreset,
  motion,
  Text,
  toast,
  Toggle,
} from "xshell-ui";

import { type Copy, isChinese, say, t } from "../lib/locale";
import { MaterialPanel } from "../lib/MaterialPanel";
import { type AccentPicture, ON_FIELD, ON_FIELD_MUTED } from "../lib/picture";
import { NoteCard, ScheduleCard } from "../parts/DayCards";
import { createFocus, FocusPanel } from "../parts/FocusPanel";
import { BAR, BarRow, type WindowFrame } from "../parts/Frame";
import { Home } from "./Home";

const PAGE = 1120;
const NARROW = 760;

/** A heading between 28 and 96 points that scales with the page. English is tracked in; Chinese stays at 0. */
function Heading(props: { children: string; size: number; level: 1 | 2; color?: string; class?: string }) {
  return (
    <Text
      role="display"
      headingLevel={props.level}
      class={props.class}
      style={{
        fontSize: props.size,
        lineHeight: Math.round(props.size * (isChinese() ? 1.2 : 1.06)),
        fontWeight: 600,
        letterSpacing: isChinese() ? 0 : -props.size * 0.025,
        ...(props.color ? { color: props.color } : {}),
      }}
    >
      {props.children}
    </Text>
  );
}

function Paragraph(props: { children: string; color?: string }) {
  return (
    <Text
      role="title"
      tone="muted"
      style={{ fontWeight: 400, lineHeight: 28, maxWidth: 520, ...(props.color ? { color: props.color } : {}) }}
    >
      {props.children}
    </Text>
  );
}

/** A page-wide band with the page's column inside it. */
function Section(props: { narrow: boolean; children: JSX.Element; onTop?: (y: number) => void; testID: string }) {
  return (
    <View
      testID={props.testID}
      class="w-full items-center"
      style={{ paddingTop: props.narrow ? 96 : 144, paddingHorizontal: props.narrow ? 16 : 24 }}
      onLayout={({ bounds }) => props.onTop?.(bounds.origin.y)}
    >
      <View class="w-full" style={{ maxWidth: PAGE, gap: props.narrow ? 32 : 48 }}>
        {props.children}
      </View>
    </View>
  );
}

function Slab(props: {
  material: MaterialPreset;
  text: string;
  detail: string;
  left: number;
  width: number;
  shift: number;
}) {
  return (
    <View style={{ marginLeft: props.left, width: props.width, transform: [{ translateY: props.shift }] }}>
      <MaterialPanel
        material={props.material}
        radius={20}
        style={{ boxShadow: "0 24px 48px oklch(0.15 0.005 106 / 0.28)" }}
      >
        <View class="flex-row items-center gap-3 px-5 py-4">
          <Text role="title" numberOfLines={1} class="min-w-0 flex-1">
            {props.text}
          </Text>
          <Text role="label" tabular>
            {props.detail}
          </Text>
        </View>
      </MaterialPanel>
    </View>
  );
}

/** The product's picture: one day, each part of it a block of material standing in the accent's light. */
function Day(props: { picture: AccentPicture; narrow: boolean; width: number; offset: number }) {
  const unit = () => (props.narrow ? props.width : Math.min(props.width, 560));
  const shift = (depth: number) => (effectiveMotionMode() === "full" ? -Math.min(props.offset, 900) * depth : 0);
  const block = () => unit() * 0.78;
  return (
    <View class="relative justify-center" style={{ width: unit(), height: props.narrow ? 360 : 520 }}>
      <View
        class="absolute rounded-full"
        style={{
          left: unit() * 0.2,
          top: props.narrow ? 40 : 50,
          width: unit() * 0.68,
          height: unit() * 0.68,
          ...props.picture.glow,
          transform: [{ translateY: shift(0.04) }],
        }}
      />
      <View class={props.narrow ? "gap-3" : "gap-5"}>
        <Slab
          material="frosted"
          text={t("团队晨会", "Team stand-up")}
          detail="10:00"
          left={unit() * 0.22}
          width={block()}
          shift={shift(0.16)}
        />
        <Slab
          material="glass"
          text={t("写完季度总结", "Quarterly review")}
          detail={t("专注 25 分钟", "25 min focus")}
          left={0}
          width={block()}
          shift={shift(0.12)}
        />
        <Slab
          material="acrylic"
          text={t("设计评审", "Design review")}
          detail="14:30"
          left={unit() * 0.12}
          width={block()}
          shift={shift(0.08)}
        />
        <Slab
          material="linen"
          text={t("和朋友吃饭", "Dinner with friends")}
          detail="19:00"
          left={unit() * 0.04}
          width={block()}
          shift={shift(0.04)}
        />
      </View>
    </View>
  );
}

/**
 * The covers a daybook can have. `wordless` ones carry no words: they pass too much of the picture through, or have the
 * brightness of the text.
 */
const COVERS: Record<MaterialPreset, { look: Copy; wordless?: true }> = {
  "glass-clear": {
    look: ["最通透，后面的光看得清清楚楚。", "The clearest. The light behind stays sharp."],
    wordless: true,
  },
  glass: { look: ["磨砂玻璃，光变得柔和。", "Frosted glass that softens the light."] },
  pearl: { look: ["最亮，像珍珠一样干净。", "The brightest, clean as a pearl."] },
  acrylic: { look: ["清爽轻薄，透一点颜色。", "Light and thin, with a hint of color."] },
  frosted: { look: ["细腻的霜面，字最好读。", "A fine frost that is easy to read on."] },
  mica: { look: ["沉稳平整，颜色很淡。", "Steady and even, with very little color."] },
  mist: { look: ["像隔着一层薄雾。", "Like looking through a thin mist."] },
  linen: { look: ["柔和的中灰，像亚麻布。", "A soft mid gray, like linen."] },
  "glass-tinted": {
    look: ["厚实的彩色玻璃，边缘聚着光。", "Thick colored glass that gathers light at its edge."],
    wordless: true,
  },
};

function Cover(props: { picture: AccentPicture; material: MaterialPreset; narrow: boolean }) {
  return (
    <View class="gap-5">
      <View
        class="relative w-full items-center justify-center overflow-hidden"
        style={{ height: props.narrow ? 320 : 460, borderRadius: 24, ...props.picture.field }}
      >
        <View class="absolute inset-0 flex-row items-center justify-center" style={{ gap: props.narrow ? 0 : 60 }}>
          <View
            class="rounded-full"
            style={{ width: props.narrow ? 180 : 300, height: props.narrow ? 180 : 300, ...props.picture.glow }}
          />
          <View
            class="rounded-full"
            style={{ width: props.narrow ? 120 : 200, height: props.narrow ? 120 : 200, backgroundColor: ON_FIELD }}
          />
        </View>
        <MaterialPanel
          testID="page-cover"
          material={props.material}
          radius={20}
          style={{ width: "72%", maxWidth: 560 }}
        >
          <View class="justify-between p-6" style={{ height: props.narrow ? 160 : 240 }}>
            <If when={!COVERS[props.material].wordless}>
              <Text role="display">{t("六月", "June")}</Text>
              <Text role="label">Daybook</Text>
            </If>
          </View>
        </MaterialPanel>
      </View>
      <View class="gap-1">
        <Text role="headline" headingLevel={3}>
          {props.material}
        </Text>
        <Text role="title" tone="muted" testID="page-cover-look" style={{ fontWeight: 400 }}>
          {say(COVERS[props.material].look)}
        </Text>
      </View>
    </View>
  );
}

function Tile(props: { title: string; text: string; children: JSX.Element; class: string }) {
  return (
    <Card class={props.class} style={{ borderRadius: 24, minHeight: 320 }}>
      <View class="min-h-0 flex-1 justify-between gap-8 p-6">
        <View class="gap-1.5">
          <Text role="headline" headingLevel={3}>
            {props.title}
          </Text>
          <Text role="label" tone="muted" style={{ maxWidth: 400, fontWeight: 400 }}>
            {props.text}
          </Text>
        </View>
        {props.children}
      </View>
    </Card>
  );
}

export function Landing(props: { picture: AccentPicture; frame: WindowFrame }) {
  const size = signal({ width: 0, height: 0 });
  const offset = signal(0);
  const demoTop = signal(0);
  const material = signal<MaterialPreset>("frosted");
  const focus = createFocus(() => toast.success(t("时间到，歇一会儿", "Time's up, take a break")));
  let page: ScrollRef | null = null;

  const width = () => size().width;
  const narrow = () => width() < NARROW;
  const column = () => Math.max(0, Math.min(PAGE, width() - (narrow() ? 32 : 48)));
  /** The column and the padding of the links at its ends, so their text lines up with the page's. */
  const navWidth = () => Math.min(width(), column() + 24);
  const windowButtons = () => (desktopAvailable ? titleBar().left : 0);
  const settled = () => offset() > 8;
  const pictureWidth = () => (narrow() ? column() : column() * 0.42);
  /** The longest line of the title, in ems, so the title never breaks inside it. */
  const titleEms = () => (isChinese() ? 7.2 : 7.6);
  const titleSize = () => Math.floor(Math.min(88, (narrow() ? column() : column() - pictureWidth() - 32) / titleEms()));
  const sectionSize = () => Math.round(Math.min(56, Math.max(30, width() * 0.042)));
  const scrollTo = (y: number) => page?.scrollTo({ y, animated: effectiveMotionMode() === "full" });
  const toDemo = () => scrollTo(demoTop() + 40);

  const NavLink = (item: { testID?: string; label: string; onPress: () => void }) => (
    <BaseButton
      testID={item.testID}
      accessibilityLabel={item.label}
      onPress={item.onPress}
      class="rounded-(--button-radius) px-3 py-2"
      focusVisibleStyle={{ outlineWidth: 2, outlineColor: settled() ? "var(--ring)" : ON_FIELD }}
    >
      <Text role="label" style={{ ...(settled() ? {} : { color: ON_FIELD }), ...motion("fast", "enter", "color") }}>
        {item.label}
      </Text>
    </BaseButton>
  );

  return (
    <View
      testID="landing"
      class="bg-background relative min-h-0 min-w-0 flex-1"
      onLayout={({ bounds }) => size.set({ width: bounds.size.width, height: bounds.size.height })}
    >
      <Scroll
        ref={(el) => {
          page = el;
        }}
        testID="page-scroll"
        class="flex-1"
        scrollEventThrottle={16}
        onScroll={(event) => offset.set(event.offset.y)}
      >
        {/* 1 · Hero: the accent fills the picture */}
        <View
          testID="page-hero"
          class="w-full items-center overflow-hidden"
          style={{
            ...props.picture.field,
            paddingTop: BAR + (narrow() ? 40 : 24),
            paddingBottom: narrow() ? 32 : 24,
            paddingHorizontal: narrow() ? 16 : 24,
            minHeight: narrow() ? undefined : Math.min(860, Math.max(600, size().height * 0.92)),
            justifyContent: "center",
          }}
        >
          <View
            class={narrow() ? "w-full gap-8" : "w-full flex-row items-center justify-between gap-8"}
            style={{ maxWidth: PAGE }}
          >
            <View class={narrow() ? "gap-5" : "min-w-0 flex-1 gap-6"}>
              <Heading level={1} size={titleSize()} color={ON_FIELD}>
                {t("一天的事，\n一眼看完。", "Your whole day,\nat a glance.")}
              </Heading>
              <Paragraph color={ON_FIELD_MUTED}>
                {t(
                  "Daybook 把待办、日程和专注时间放在同一页。打开就知道，现在该做哪一件。",
                  "Daybook keeps tasks, schedule and focus time on one page. Open it and you know what to do now.",
                )}
              </Paragraph>
              <View class="flex-row">
                <Button testID="page-try" material="glass" label={t("现在试试", "Try it now")} onPress={toDemo} />
              </View>
            </View>
            <Day picture={props.picture} narrow={narrow()} width={pictureWidth()} offset={offset()} />
          </View>
        </View>

        {/* 2 · The real app, usable, on a block of the accent */}
        <Section testID="page-demo" narrow={narrow()} onTop={(y) => demoTop.set(y)}>
          <Heading level={2} size={sectionSize()}>
            {t("这就是它，直接用。", "This is it. Go ahead.")}
          </Heading>
          <View class="relative w-full overflow-hidden" style={{ borderRadius: 24, ...props.picture.field }}>
            <View style={{ padding: narrow() ? 8 : 32 }}>
              <View
                class="overflow-hidden"
                style={{
                  height: narrow() ? 620 : 680,
                  borderRadius: 16,
                  boxShadow: "0 24px 64px oklch(0.15 0.005 106 / 0.4)",
                }}
              >
                <Home picture={props.picture} />
              </View>
            </View>
          </View>
        </Section>

        {/* 3 · One thing: focus */}
        <Section testID="page-focus" narrow={narrow()}>
          <View class="gap-4">
            <Heading level={2} size={sectionSize()}>
              {t("一次只做一件事。", "One thing at a time.")}
            </Heading>
            <Paragraph>
              {t(
                "挑一件待办，定好时间，按开始。剩下的等会儿再说。",
                "Pick a task, set the time and press start. The rest can wait.",
              )}
            </Paragraph>
          </View>
          <FocusPanel
            testID="page-focus-panel"
            focus={focus}
            picture={props.picture}
            subject={t("写完季度总结", "Finish the quarterly review")}
            radius={24}
          />
        </Section>

        {/* 4 · Covers: the twelve materials, large */}
        <Section testID="page-covers" narrow={narrow()}>
          <View class="gap-4">
            <Heading level={2} size={sectionSize()}>
              {t("挑一个喜欢的封面。", "Pick a cover you like.")}
            </Heading>
            <View class="flex-row flex-wrap gap-2">
              <Each of={MATERIAL_PRESETS} key={(name) => name}>
                {(name) => (
                  <Toggle
                    testID={`page-cover-${name()}`}
                    label={name()}
                    pressed={material() === name()}
                    onChange={() => material.set(name())}
                  />
                )}
              </Each>
            </View>
          </View>
          <Cover picture={props.picture} material={material()} narrow={narrow()} />
        </Section>

        {/* 5 · Smaller features, each shown by the app's own part */}
        <Section testID="page-features" narrow={narrow()}>
          <View class={narrow() ? "gap-4" : "flex-row gap-4"}>
            <Tile
              class={narrow() ? "" : "min-w-0 flex-1"}
              title={t("日程就在旁边", "The schedule sits alongside")}
              text={t("今天和明天，切一下就能看。", "Switch between today and tomorrow.")}
            >
              <ScheduleCard loading={false} />
            </Tile>
            <Tile
              class={narrow() ? "" : "min-w-0 flex-1"}
              title={t("睡前写两句", "A line before bed")}
              text={t("记下今天的感觉，只给自己看。", "Note how the day felt, just for you.")}
            >
              <NoteCard />
            </Tile>
          </View>
        </Section>

        {/* 6 · Close */}
        <View style={{ height: narrow() ? 96 : 144 }} />
        <View
          testID="page-close"
          class="w-full items-center gap-6"
          style={{ ...props.picture.field, paddingVertical: narrow() ? 72 : 112, paddingHorizontal: 24 }}
        >
          <Heading level={2} size={sectionSize()} color={ON_FIELD} class="text-center">
            {t("从今天的第一件事开始。", "Start with one thing today.")}
          </Heading>
          <Button material="glass" label={t("回去试试", "Give it a try")} onPress={toDemo} />
          <Text role="detail" class="text-center" style={{ color: ON_FIELD_MUTED }}>
            {t(
              "Daybook 是示例产品，用来检验 App X Shell 的设计语言。",
              "Daybook is a sample product that checks the App X Shell design language.",
            )}
          </Text>
        </View>
      </Scroll>

      {/* Clear over the hero, chrome once the page scrolls under it */}
      <View
        class="pointer-events-none absolute inset-x-0 top-0"
        style={{ height: BAR, opacity: settled() ? 1 : 0, ...motion("fast", "enter", "opacity") }}
      >
        <Bar class="flex-1" />
      </View>
      <BarRow framed class="absolute inset-x-0 top-0">
        {/* Laid over the row, so the column stays centered and only a narrow window moves it past the window's buttons */}
        <View class="absolute inset-0 flex-row justify-center">
          <View
            class="h-full flex-row items-center gap-1"
            style={{ width: navWidth(), paddingLeft: Math.max(0, windowButtons() - (width() - navWidth()) / 2) }}
          >
            <NavLink label="Daybook" onPress={() => scrollTo(0)} />
            <View class="flex-1" />
            <NavLink testID="open-app" label={t("打开应用", "Open the app")} onPress={props.frame.onLeave} />
            {props.frame.settings("field")}
          </View>
        </View>
      </BarRow>
    </View>
  );
}

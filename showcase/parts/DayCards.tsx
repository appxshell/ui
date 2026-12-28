// The day's smaller cards: progress, schedule, reminders and the evening note.

import { signal, View } from "nsh";
import {
  Button,
  Card,
  CheckboxGroup,
  DateTimeField,
  Field,
  FieldSet,
  ListRow,
  Progress,
  SegmentedControl,
  Separator,
  ShortcutInput,
  Skeleton,
  Switch,
  Text,
  TextField,
  toast,
  ToggleGroup,
} from "xshell-ui";

import { type Daybook, EVENTS, TODAY, TOMORROW } from "../lib/daybook";
import { say, t } from "../lib/locale";

function CardTitle(props: { children: string }) {
  return (
    <Text role="title" headingLevel={2}>
      {props.children}
    </Text>
  );
}

export function ProgressCard(props: { book: Daybook }) {
  const today = () => props.book.tasks().filter((item) => item.due <= TODAY);
  const done = () => today().filter((item) => item.done).length;
  const share = (project: string) => {
    const own = today().filter((item) => item.project === project);
    return own.length === 0 ? 0 : (own.filter((item) => item.done).length / own.length) * 100;
  };
  return (
    <Card testID="progress-card">
      <View class="gap-4 p-4">
        <View class="flex-row items-baseline gap-2">
          <Text role="display" tabular testID="progress-count">
            {`${done()}/${today().length}`}
          </Text>
          <Text role="label" tone="muted">
            {t("今天已完成", "done today")}
          </Text>
        </View>
        <Each of={props.book.projects().slice(0, 3)} key={(project) => project.id}>
          {(project) => <Progress label={say(project().name)} value={share(project().id)} valueVisible tone="accent" />}
        </Each>
      </View>
    </Card>
  );
}

export function ScheduleCard(props: { loading: boolean }) {
  const day = signal(TODAY);
  const events = () => EVENTS.filter((event) => event.day === day());
  return (
    <Card testID="schedule-card">
      <View class="gap-2 pt-4 pb-2">
        <View class="flex-row items-center justify-between gap-2 px-4">
          <CardTitle>{t("日程", "Schedule")}</CardTitle>
          <SegmentedControl
            testID="schedule-day"
            native={false}
            accessibilityLabel={t("哪一天", "Day")}
            items={[
              { value: TODAY, label: t("今天", "Today") },
              { value: TOMORROW, label: t("明天", "Tomorrow") },
            ]}
            value={day()}
            onChange={({ value }) => day.set(value)}
          />
        </View>
        <If
          when={!props.loading}
          else={
            <View testID="schedule-loading" class="gap-4 px-4 py-3">
              <Skeleton lines={2} />
              <Skeleton lines={2} />
            </View>
          }
        >
          <View class="px-0.5">
            <Each of={events()} key={(event) => event.id}>
              {(event) => (
                <ListRow
                  leading={
                    <Text role="label" tone="muted" tabular style={{ width: 44 }}>
                      {event().time}
                    </Text>
                  }
                  title={say(event().title)}
                  subtitle={say(event().detail)}
                />
              )}
            </Each>
          </View>
        </If>
      </View>
    </Card>
  );
}

const DAYS = ["mon", "tue", "wed", "thu", "fri"] as const;
type Weekday = (typeof DAYS)[number];

export function RemindersCard(props: { shortcut: string; onShortcut: (keys: string) => void }) {
  const on = signal(true);
  const time = signal("08:30");
  const days = signal<Weekday[]>([...DAYS]);
  const names = (): Record<Weekday, string> => ({
    mon: t("周一", "Mon"),
    tue: t("周二", "Tue"),
    wed: t("周三", "Wed"),
    thu: t("周四", "Thu"),
    fri: t("周五", "Fri"),
  });
  return (
    <Card testID="reminders-card">
      <View class="gap-4 p-4">
        <View class="flex-row items-center justify-between gap-3">
          <CardTitle>{t("每日提醒", "Daily reminder")}</CardTitle>
          <Switch
            testID="reminder-switch"
            native={false}
            accessibilityLabel={t("每日提醒", "Daily reminder")}
            checked={on()}
            onChange={({ checked }) => on.set(checked)}
          />
        </View>
        <Field label={t("时间", "Time")} disabled={!on()}>
          <DateTimeField
            testID="reminder-time"
            mode="time"
            native={false}
            hourCycle="h23"
            accessibilityLabel={t("提醒时间", "Reminder time")}
            disabled={!on()}
            value={time()}
            onChange={({ value }) => time.set(value)}
          />
        </Field>
        <CheckboxGroup
          testID="reminder-days"
          orientation="horizontal"
          accessibilityLabel={t("提醒的日子", "Reminder days")}
          disabled={!on()}
          items={DAYS.map((value) => ({ value, label: names()[value] }))}
          value={days()}
          onChange={({ value }) => days.set(value)}
        />
        <Separator />
        <FieldSet legend={t("快捷键", "Shortcut")}>
          <Field label={t("开始或暂停专注", "Start or pause the timer")}>
            <ShortcutInput
              testID="focus-shortcut"
              accessibilityLabel={t("开始或暂停专注", "Start or pause the timer")}
              value={props.shortcut}
              onChange={({ value }) => props.onShortcut(value)}
            />
          </Field>
        </FieldSet>
      </View>
    </Card>
  );
}

type Mood = "good" | "fine" | "tired";

export function NoteCard() {
  const mood = signal<readonly Mood[]>(["good"]);
  const draft = signal("");
  const saved = signal("");
  const save = () => {
    saved.set(draft().trim());
    draft.set("");
    toast.success(t("已记下", "Saved"));
  };
  return (
    <Card testID="note-card">
      <View class="gap-3 p-4">
        <View class="flex-row flex-wrap items-center justify-between gap-2">
          <CardTitle>{t("今天过得怎么样", "How was today")}</CardTitle>
          <ToggleGroup
            testID="note-mood"
            accessibilityLabel={t("今天的感觉", "Mood")}
            items={[
              { value: "good", label: t("顺利", "Good") },
              { value: "fine", label: t("一般", "Fine") },
              { value: "tired", label: t("有点累", "Tired") },
            ]}
            value={mood()}
            onChange={({ value }) => mood.set(value)}
          />
        </View>
        <If when={saved() !== ""}>
          <Card variant="inset" radius="control" bordered={false} class="px-3 py-2">
            <Text role="label" testID="note-saved">
              {saved()}
            </Text>
          </Card>
        </If>
        <TextField
          testID="note-draft"
          multiline
          grow={6}
          accessibilityLabel={t("今天的记录", "Today's note")}
          placeholder={t("写两句，只给自己看", "A line or two, just for you")}
          value={draft()}
          onChange={({ value }) => draft.set(value)}
        />
        <View class="flex-row justify-end">
          <Button
            testID="note-save"
            variant="secondary"
            label={t("记下", "Save")}
            disabled={draft().trim() === ""}
            onPress={save}
          />
        </View>
      </View>
    </Card>
  );
}

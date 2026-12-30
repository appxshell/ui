// The day's smaller cards: progress, schedule, reminders and the evening note.

import { locale, signal, View } from "nsh";
import { t } from "nsh/i18n";
import {
  Button,
  Card,
  CheckboxGroup,
  DateTimeInput,
  Field,
  FieldLabel,
  FieldSet,
  ListGroup,
  ListRow,
  Progress,
  SegmentedControl,
  Separator,
  ShortcutInput,
  shortTime,
  Skeleton,
  Switch,
  Text,
  Textarea,
  toast,
} from "xshell-ui";

import { type Daybook, EVENTS, say, TODAY, TOMORROW } from "../lib/daybook";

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
            {t("doneToday")}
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
      <View class="gap-2 pt-4">
        <View class="flex-row items-center justify-between gap-2 px-4">
          <CardTitle>{t("schedule")}</CardTitle>
          <SegmentedControl
            testID="schedule-day"
            native={false}
            accessibilityLabel={t("day")}
            items={[
              { value: TODAY, label: t("today") },
              { value: TOMORROW, label: t("tomorrow") },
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
          <ListGroup accessibilityLabel={t("schedule")}>
            <Each of={events()} key={(event) => event.id}>
              {(event) => (
                <ListRow
                  leading={
                    <Text role="label" tone="muted" tabular numberOfLines={1} style={{ width: 72 }}>
                      {shortTime(event().time)}
                    </Text>
                  }
                  title={say(event().title)}
                  subtitle={say(event().detail)}
                />
              )}
            </Each>
          </ListGroup>
        </If>
      </View>
    </Card>
  );
}

/** Working days, each by a date that falls on it. */
const DAYS = ["2026-06-08", "2026-06-09", "2026-06-10", "2026-06-11", "2026-06-12"];

export function RemindersCard(props: { shortcut: string; onShortcut: (keys: string) => void }) {
  const on = signal(true);
  const time = signal("08:30");
  const days = signal(DAYS);
  const names = () => new Intl.DateTimeFormat(locale(), { weekday: "short", timeZone: "UTC" });
  return (
    <Card testID="reminders-card">
      <View class="gap-4 p-4">
        <View class="flex-row items-center justify-between gap-3">
          <CardTitle>{t("dailyReminder")}</CardTitle>
          <Switch
            testID="reminder-switch"
            native={false}
            accessibilityLabel={t("dailyReminder")}
            checked={on()}
            onChange={({ checked }) => on.set(checked)}
          />
        </View>
        <Field disabled={!on()}>
          <FieldLabel>{t("time")}</FieldLabel>
          <DateTimeInput
            testID="reminder-time"
            mode="time"
            native={false}
            value={time()}
            onChange={({ value }) => time.set(value)}
          />
        </Field>
        <CheckboxGroup
          testID="reminder-days"
          orientation="horizontal"
          accessibilityLabel={t("reminderDays")}
          disabled={!on()}
          items={DAYS.map((value) => ({ value, label: names().format(new Date(value)) }))}
          value={days()}
          onChange={({ value }) => days.set(value)}
        />
        <Separator />
        <FieldSet legend={t("shortcut")}>
          <Field>
            <FieldLabel>{t("toggleTimer")}</FieldLabel>
            <ShortcutInput
              testID="focus-shortcut"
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
  const mood = signal<Mood>("good");
  const draft = signal("");
  const saved = signal("");
  const save = () => {
    saved.set(draft().trim());
    draft.set("");
    toast.success(t("saved"));
  };
  return (
    <Card testID="note-card">
      <View class="gap-3 p-4">
        <View class="flex-row flex-wrap items-center justify-between gap-2">
          <CardTitle>{t("howWasToday")}</CardTitle>
          <SegmentedControl
            testID="note-mood"
            accessibilityLabel={t("mood")}
            items={[
              { value: "good", label: t("good") },
              { value: "fine", label: t("fine") },
              { value: "tired", label: t("tired") },
            ]}
            value={mood()}
            onChange={({ value }) => mood.set(value)}
          />
        </View>
        <If when={saved() !== ""}>
          <Text role="label" testID="note-saved">
            {saved()}
          </Text>
        </If>
        <Textarea
          testID="note-draft"
          maxRows={6}
          accessibilityLabel={t("todayNote")}
          placeholder={t("noteHint")}
          value={draft()}
          onChange={({ value }) => draft.set(value)}
        />
        <View class="flex-row justify-end">
          <Button
            testID="note-save"
            variant="secondary"
            label={t("save")}
            disabled={draft().trim() === ""}
            onPress={save}
          />
        </View>
      </View>
    </Card>
  );
}

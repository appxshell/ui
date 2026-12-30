// Recipes: whole pieces of an app, made of the library's components, for an app to copy and adapt.

import { computed, type JSX, signal, View } from "nsh";
import { t } from "nsh/i18n";
import { Button, Text } from "xshell-ui";

import { type ChatMessage, ChatPage } from "../recipes/ChatPage";
import { FormPage } from "../recipes/FormPage";
import { GroupedList, type Host } from "../recipes/GroupedList";
import { LoadingPage, type Message } from "../recipes/LoadingPage";
import { ReorderList } from "../recipes/ReorderList";
import { StackPage } from "../recipes/StackPage";
import { COLUMN, Columns, Part, Section } from "./Section";

// What the recipes show is made up here, and made anew when the language changes: only what the user did to it is kept.

const GROUPS = ["work", "lab", "home"] as const;

const allHosts = (): Host[] =>
  GROUPS.flatMap((group, g) =>
    Array.from({ length: 20 }, (_, i) => {
      const number = g * 20 + i + 1;
      return {
        id: String(number - 1),
        name: t("hostNumber", { number }),
        address: "10.0.0." + String(number),
        group: t(group),
      };
    }),
  );

const messages = (): Message[] => [
  { id: "1", from: "Ada Moreau", text: t("buildIsGreen") },
  { id: "2", from: "Lin Zhao", text: t("seeYouAtTen") },
  { id: "3", from: "Sam Okafor", text: t("notesAreShared") },
];

const TASKS = ["writeTheNotes", "checkTheBuild", "sendTheRelease", "thankTheTesters"] as const;

const LINES = ["didBuildPass", "buildPassed", "canSendRelease", "willWriteNotes"] as const;
const conversation = (): ChatMessage[] =>
  Array.from({ length: 6 }, () => LINES)
    .flat()
    .map((line, i) => ({
      id: String(i),
      from: i % 2 ? t("you") : "Ada Moreau",
      text: t(line),
      mine: i % 2 === 1,
    }));

/** The window a recipe would fill. */
function Frame(props: { children: JSX.Element }) {
  return <View class="border-border h-100 overflow-hidden rounded-(--radius-container) border">{props.children}</View>;
}

export function RecipesSection() {
  const removed = signal<readonly string[]>([]);
  const hosts = computed(() => allHosts().filter((host) => !removed().includes(host.id)));
  const selected = signal("0");
  const saved = signal("");
  const visit = signal(1);
  /** The tasks in the order the user gave them; a key of the translations is the id of each. */
  const order = signal<readonly string[]>(TASKS);
  const tasks = computed(() =>
    TASKS.map((key) => ({ id: key, title: t(key) })).toSorted((x, y) => order().indexOf(x.id) - order().indexOf(y.id)),
  );
  const sent = signal<readonly string[]>([]);
  const chat = computed(() => [
    ...conversation(),
    ...sent().map((text, i) => ({ id: "sent-" + String(i), from: t("you"), text, mine: true })),
  ]);
  /** The first load of each visit fails, so the way to try again shows too. */
  const loader = () => {
    let tries = 0;
    return () =>
      new Promise<readonly Message[]>((resolve, reject) => {
        const first = tries++ === 0;
        setTimeout(() => (first ? reject(new Error("offline")) : resolve(messages())), 1500);
      });
  };
  return (
    <Section title={t("sectionRecipes")}>
      <Columns>
        <Part class={COLUMN} title="GroupedList" detail={t("groupedListDetail")}>
          <Frame>
            <GroupedList
              hosts={hosts()}
              selected={selected()}
              onSelect={(id) => selected.set(id)}
              onRemove={(id) => removed.set([...removed(), id])}
            />
          </Frame>
        </Part>
        <Part class={COLUMN} title="FormPage" detail={t("formPageDetail")}>
          <Frame>
            <FormPage onSave={(draft) => saved.set(draft.name)} />
          </Frame>
          <If when={saved()}>
            <Text role="caption" tone="muted">
              {t("savedHost", { name: saved() })}
            </Text>
          </If>
        </Part>
        <Part class={COLUMN} title="StackPage" detail={t("stackPageDetail")}>
          <Frame>
            <StackPage />
          </Frame>
        </Part>
        <Part class={COLUMN} title="LoadingPage" detail={t("loadingPageDetail")}>
          <Frame>
            <Each of={[visit()]} key={(id) => id}>
              {() => {
                // Made once per visit: read from the prop it would be a new one, which fails, at every try
                const load = loader();
                return <LoadingPage load={load} />;
              }}
            </Each>
          </Frame>
          <Button label={t("loadAgain")} onPress={() => visit.update((n) => n + 1)} />
        </Part>
        <Part class={COLUMN} title="ReorderList" detail={t("reorderListDetail")}>
          <ReorderList
            accessibilityLabel={t("tasks")}
            tasks={tasks()}
            onReorder={(next) => order.set(next.map((task) => task.id))}
          />
        </Part>
        <Part class={COLUMN} title="ChatPage" detail={t("chatPageDetail")}>
          <Frame>
            <ChatPage messages={chat()} onSend={(text) => sent.set([...sent(), text])} />
          </Frame>
        </Part>
      </Columns>
    </Section>
  );
}

// Recipes: whole pieces of an app, made of the library's components, for an app to copy and adapt.

import { type JSX, signal, View } from "nsh";
import { Button, Text } from "xshell-ui";

import { type ChatMessage, ChatPage } from "../recipes/ChatPage";
import { FormPage } from "../recipes/FormPage";
import { GroupedList, type Host } from "../recipes/GroupedList";
import { LoadingPage, type Message } from "../recipes/LoadingPage";
import { ReorderList, type Task } from "../recipes/ReorderList";
import { StackPage } from "../recipes/StackPage";
import { COLUMN, Columns, Part, Section } from "./Section";

const HOSTS: readonly Host[] = Array.from({ length: 60 }, (_, i) => ({
  id: String(i),
  name: "Host " + String(i + 1),
  address: "10.0.0." + String(i + 1),
  group: ["Work", "Lab", "Home"][Math.floor(i / 20)] ?? "Home",
}));

const MESSAGES: readonly Message[] = [
  { id: "1", from: "Ada Moreau", text: "The build is green." },
  { id: "2", from: "Lin Zhao", text: "See you at ten." },
  { id: "3", from: "Sam Okafor", text: "The notes are in the shared folder." },
];

const TASKS: readonly Task[] = ["Write the notes", "Check the build", "Send the release", "Thank the testers"].map(
  (title, i) => ({ id: String(i), title }),
);

const CHAT: readonly ChatMessage[] = Array.from({ length: 24 }, (_, i) => ({
  id: String(i),
  from: i % 2 ? "You" : "Ada Moreau",
  text:
    ["Did the build pass?", "It did, on every platform.", "Then we can send the release.", "I will write the notes."][
      i % 4
    ] ?? "",
  mine: i % 2 === 1,
}));

/** The window a recipe would fill. */
function Frame(props: { children: JSX.Element }) {
  return <View class="border-border h-100 overflow-hidden rounded-(--radius-container) border">{props.children}</View>;
}

export function RecipesSection() {
  const hosts = signal(HOSTS);
  const selected = signal("0");
  const saved = signal("");
  const visit = signal(1);
  const tasks = signal(TASKS);
  const chat = signal(CHAT);
  /** The first load of each visit fails, so the way to try again shows too. */
  const loader = () => {
    let tries = 0;
    return () =>
      new Promise<readonly Message[]>((resolve, reject) => {
        const first = tries++ === 0;
        setTimeout(() => (first ? reject(new Error("offline")) : resolve(MESSAGES)), 1500);
      });
  };
  return (
    <Section title="Recipes: GroupedList · FormPage · StackPage · LoadingPage · ReorderList · ChatPage">
      <Columns>
        <Part class={COLUMN} title="GroupedList" detail="A long list in groups. Press a row for longer for its menu.">
          <Frame>
            <GroupedList
              hosts={hosts()}
              selected={selected()}
              onSelect={(id) => selected.set(id)}
              onRemove={(id) => hosts.set(hosts().filter((host) => host.id !== id))}
            />
          </Frame>
        </Part>
        <Part class={COLUMN} title="FormPage" detail="The button stays over the keyboard.">
          <Frame>
            <FormPage onSave={(draft) => saved.set(draft.name)} />
          </Frame>
          <If when={saved()}>
            <Text role="caption" tone="muted">
              {"Saved " + saved()}
            </Text>
          </If>
        </Part>
        <Part class={COLUMN} title="StackPage" detail="Leaving a changed note asks first.">
          <Frame>
            <StackPage />
          </Frame>
        </Part>
        <Part class={COLUMN} title="LoadingPage" detail="Placeholders give way to the rows. The first load fails.">
          <Frame>
            <Each of={[visit()]} key={(id) => id}>
              {() => {
                // Made once per visit: read from the prop it would be a new one, which fails, at every try
                const load = loader();
                return <LoadingPage load={load} />;
              }}
            </Each>
          </Frame>
          <Button label="Load again" onPress={() => visit.update((n) => n + 1)} />
        </Part>
        <Part class={COLUMN} title="ReorderList" detail="Drag a row, or move it from its menu.">
          <ReorderList accessibilityLabel="Tasks" tasks={tasks()} onReorder={(next) => tasks.set(next)} />
        </Part>
        <Part class={COLUMN} title="ChatPage" detail="Select some of the conversation to quote or copy it.">
          <Frame>
            <ChatPage
              messages={chat()}
              onSend={(text) => chat.set([...chat(), { id: String(chat().length), from: "You", text, mine: true }])}
            />
          </Frame>
        </Part>
      </Columns>
    </Section>
  );
}

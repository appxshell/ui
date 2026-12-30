// Recipes: whole pieces of an app, made of the library's components, for an app to copy and adapt.

import { type JSX, signal, View } from "nsh";
import { Text } from "xshell-ui";

import { FormPage } from "../recipes/FormPage";
import { GroupedList, type Host } from "../recipes/GroupedList";
import { StackPage } from "../recipes/StackPage";
import { COLUMN, Columns, Part, Section } from "./Section";

const HOSTS: readonly Host[] = Array.from({ length: 60 }, (_, i) => ({
  id: String(i),
  name: "Host " + String(i + 1),
  address: "10.0.0." + String(i + 1),
  group: ["Work", "Lab", "Home"][Math.floor(i / 20)] ?? "Home",
}));

/** The window a recipe would fill. */
function Frame(props: { children: JSX.Element }) {
  return <View class="border-border h-100 overflow-hidden rounded-(--radius-container) border">{props.children}</View>;
}

export function RecipesSection() {
  const hosts = signal(HOSTS);
  const selected = signal("0");
  const saved = signal("");
  return (
    <Section title="Recipes: GroupedList · FormPage · StackPage">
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
      </Columns>
    </Section>
  );
}

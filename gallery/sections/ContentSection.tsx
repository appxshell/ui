// Content: Avatar, Collapsible, Tree, Command, Carousel and ResizablePanelGroup.

import { signal, View } from "nsh";
import { t } from "nsh/i18n";
import {
  Avatar,
  AvatarGroup,
  Badge,
  Card,
  Carousel,
  Collapsible,
  Command,
  Field,
  FieldLabel,
  Icon,
  Input,
  ResizablePanel,
  ResizablePanelGroup,
  Text,
  Tree,
} from "xshell-ui";

import { Scene } from "./Scene";
import { COLUMN, Columns, Part, Row, Section } from "./Section";

const PEOPLE = ["Ada Lovelace", "Lin Chen", "Omar Haddad", "Mia Berg", "Kofi Mensah"].map((name) => ({ name }));

const FILES = [
  {
    id: "src",
    label: "src",
    children: [
      { id: "components", label: "components", children: [{ id: "button", label: "button.tsx" }] },
      { id: "main", label: "main.tsx" },
    ],
  },
  { id: "docs", label: "docs", children: [{ id: "guide", label: "guide.md" }] },
  { id: "readme", label: "README.md" },
];

const slides = () =>
  [
    { label: t("meadow"), ground: "meadow" },
    { label: t("sunset"), ground: "sunset" },
    { label: t("dusk"), ground: "dusk" },
  ] as const;

const commands = () => [
  { id: "new", label: t("newFile"), group: t("file"), shortcut: "mod+n", icon: () => <Icon name="plus" size={14} /> },
  {
    id: "find",
    label: t("findInFiles"),
    group: t("file"),
    shortcut: "mod+shift+f",
    icon: () => <Icon name="search" size={14} />,
  },
  { id: "light", label: t("lightTheme"), group: t("view"), icon: () => <Icon name="sun" size={14} />, checked: true },
  { id: "dark", label: t("darkTheme"), group: t("view"), icon: () => <Icon name="moon" size={14} /> },
];

function Avatars() {
  return (
    <Row>
      <Avatar name="Ada Lovelace" />
      <Avatar name={t("designTeam")} fallback={<Icon name="monitor" size={14} />} />
      <Avatar name="Lin Chen" size={48} accessibilityLabel={t("personOnline", { name: "Lin Chen" })}>
        <View class="bg-success border-background absolute right-0 bottom-0 size-3 rounded-full border-2" />
      </Avatar>
      <AvatarGroup testID="demo-avatars" accessibilityLabel={t("members")} people={PEOPLE} />
    </Row>
  );
}

function Files() {
  const file = signal<string | null>("main");
  return (
    <Card>
      <Tree
        testID="demo-tree"
        accessibilityLabel={t("files")}
        items={FILES}
        defaultExpanded={["src", "components"]}
        selected={file()}
        onSelectedChange={({ selected }) => file.set(selected)}
        trailing={(entry) => (
          <If when={entry.id === "main"}>
            <Badge label="M" tone="warning" />
          </If>
        )}
        style={{ height: 260 }}
      />
    </Card>
  );
}

export function ContentSection() {
  return (
    <Section title={t("sectionContent")}>
      <Columns>
        <View class={[COLUMN, "gap-6"].join(" ")}>
          <Part title="Avatar">
            <Avatars />
          </Part>
          <Part title="Collapsible" detail={t("collapsibleDetail")}>
            <Card>
              <Collapsible testID="demo-collapsible" title={t("advanced")} subtitle={t("portAndProxy")} defaultOpen>
                <Field>
                  <FieldLabel>{t("port")}</FieldLabel>
                  <Input defaultValue="8443" />
                </Field>
              </Collapsible>
            </Card>
          </Part>
        </View>
        <Part class={COLUMN} title="Tree">
          <Files />
        </Part>
        <Part class={COLUMN} title="Command" detail={t("commandDetail")}>
          <Card>
            <Command
              testID="demo-command"
              accessibilityLabel={t("commands")}
              items={commands()}
              class="p-(--space-popup)"
            />
          </Card>
        </Part>
      </Columns>
      <Columns>
        <Part class={COLUMN} title="Carousel">
          <Carousel
            testID="demo-carousel"
            accessibilityLabel={t("grounds")}
            items={slides()}
            itemLabel={(slide) => slide.label}
            renderItem={(slide) => (
              <Scene ground={slide.ground} class="h-40 items-center justify-center">
                <Text role="title">{slide.label}</Text>
              </Scene>
            )}
          />
        </Part>
        <Part class={COLUMN} title="Resizable" detail={t("resizableDetail")}>
          <Card>
            <ResizablePanelGroup testID="demo-resizable" style={{ height: 180 }}>
              <ResizablePanel size={120} minSize={80} fixed class="p-3">
                <Text role="detail">{t("sidebar")}</Text>
              </ResizablePanel>
              <ResizablePanel class="p-3">
                <Text role="detail">{t("content")}</Text>
              </ResizablePanel>
            </ResizablePanelGroup>
          </Card>
        </Part>
      </Columns>
    </Section>
  );
}

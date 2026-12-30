// Recipe: pages on a stack, each with the system's header on a phone and ui's own on the desktop and the Web, and a bar of
// actions at the bottom. Copy it and put the app's own pages in.

import { type JSX, keyboardFrame, safeAreaInsets, Scroll, signal, View } from "nsh";
import { createNavStack, NavPage, NavStack, type NavStackState } from "nsh/base";
import { t } from "nsh/i18n";
import { AlertDialog, Button, Icon, IconButton, ListGroup, ListRow, Panel, Text, Textarea } from "xshell-ui";

type Note = { id: string; title: string; text: string };
type Route = { name: "notes" } | { name: "note"; id: string };

const sampleNotes = (): readonly Note[] => [
  { id: "plan", title: t("plan"), text: t("planText") },
  { id: "ideas", title: t("ideas"), text: t("ideasText") },
];

/** One page. `onBack` is there on any page but the first. */
function Page(props: {
  title: string;
  onBack?: () => void;
  /** Whether leaving is allowed now; `onBlocked` runs when the user tries while it is not. */
  canLeave?: boolean;
  onBlocked?: () => void;
  bar?: JSX.Element;
  children: JSX.Element;
}) {
  const insets = safeAreaInsets();
  const canLeave = () => props.canLeave ?? true;
  const back = () => (canLeave() ? props.onBack?.() : props.onBlocked?.());
  return (
    <NavPage
      title={props.title}
      popOnBack={canLeave()}
      onBackPress={() => {
        if (!canLeave()) props.onBlocked?.();
      }}
      header={
        <Panel edge="top">
          <View class="min-h-12 flex-row items-center gap-2 px-3">
            <If when={props.onBack}>
              <IconButton
                variant="ghost"
                testID="page-back"
                accessibilityLabel={t("back")}
                icon={<Icon name="chevron-left" size={16} />}
                onPress={back}
              />
            </If>
            <Text role="headline" headingLevel={1}>
              {props.title}
            </Text>
          </View>
        </Panel>
      }
    >
      <View class="bg-background flex-1" style={{ paddingBottom: "env(keyboard-inset-height)" }}>
        <Scroll class="flex-1" keyboardShouldPersistTaps="handled">
          {props.children}
        </Scroll>
        <If when={props.bar}>
          <Panel edge="bottom">
            <View
              class="flex-row justify-end gap-2 px-3 pt-2"
              style={{ paddingBottom: 8 + (keyboardFrame().height > 0 ? 0 : insets().bottom) }}
            >
              {props.bar}
            </View>
          </Panel>
        </If>
      </View>
    </NavPage>
  );
}

function NotePage(props: { note: Note; nav: NavStackState<Route>; onSave: (text: string) => void }) {
  const draft = signal(props.note.text);
  const asking = signal(false);
  const changed = () => draft() !== props.note.text;
  return (
    <Page
      title={props.note.title}
      onBack={() => props.nav.pop()}
      canLeave={!changed()}
      onBlocked={() => asking.set(true)}
      bar={
        <Button
          variant="primary"
          testID="note-save"
          label={t("save")}
          disabled={!changed()}
          onPress={() => props.onSave(draft())}
        />
      }
    >
      <View class="p-4">
        <Textarea
          testID="note-text"
          accessibilityLabel={t("text")}
          value={draft()}
          onChange={({ value }) => draft.set(value)}
        />
      </View>
      <AlertDialog
        open={asking()}
        onOpenChange={({ open }) => asking.set(open)}
        title={t("discardChanges")}
        description={t("discardDetail")}
        confirmLabel={t("discard")}
        destructive
        onConfirm={() => props.nav.pop()}
      />
    </Page>
  );
}

export function StackPage(props: { testID?: string }) {
  const nav = createNavStack<Route>([{ name: "notes" }]);
  const notes = signal(sampleNotes());
  return (
    <View testID={props.testID} class="flex-1">
      <NavStack state={nav} class="flex-1">
        {(route) => {
          if (route.name === "notes") {
            return (
              <Page title={t("notes")}>
                <ListGroup accessibilityLabel={t("notes")}>
                  <Each of={notes()} key={(note) => note.id}>
                    {(note) => (
                      <ListRow
                        testID={"note-" + note().id}
                        title={note().title}
                        subtitle={note().text}
                        onPress={() => nav.push({ name: "note", id: note().id })}
                      />
                    )}
                  </Each>
                </ListGroup>
              </Page>
            );
          }
          const note = () => notes().find((item) => item.id === route.id);
          return (
            <If when={note()}>
              {(now) => (
                <NotePage
                  note={now()}
                  nav={nav}
                  onSave={(text) => notes.set(notes().with(notes().indexOf(now()), { ...now(), text }))}
                />
              )}
            </If>
          );
        }}
      </NavStack>
    </View>
  );
}

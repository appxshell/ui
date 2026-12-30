// Recipe: a conversation with a box to write in. Copy it and put the app's own messages in.
// The whole conversation is one `selectable` View, so a selection can run from one message into the next. What is
// selected can be quoted, from a bar over it where the platform says where it is, and from the selection's menu everywhere.

import {
  type Bounds,
  Clipboard,
  computed,
  type InputRef,
  keyboardFrame,
  List,
  Overlay,
  safeAreaInsets,
  signal,
  View,
  type ViewRef,
} from "nsh";
import { t } from "nsh/i18n";
import { Button, Panel, Text, Textarea } from "xshell-ui";

export type ChatMessage = { id: string; from: string; text: string; mine?: boolean };

export type ChatPageProps = {
  /** The messages, oldest first. */
  messages: readonly ChatMessage[];
  onSend: (text: string) => void;
  testID?: string;
};

/** `text` as lines the answer can stand under. */
const quoted = (text: string) => text.replaceAll(/^/gm, "> ") + "\n";

export function ChatPage(props: ChatPageProps) {
  const insets = safeAreaInsets();
  const draft = signal("");
  const selected = signal<{ text: string; at?: Bounds; dragging: boolean }>({ text: "", dragging: false });
  /** Where the bar of actions goes, once the selection is made. */
  const barAt = computed(() => (selected().text && !selected().dragging ? selected().at : undefined));
  let conversation: ViewRef | undefined;
  let box: InputRef | undefined;

  const done = () => conversation?.clearSelection();
  const quote = () => {
    const { text } = selected();
    if (!text) return;
    draft.set(draft() + (draft() ? "\n" : "") + quoted(text));
    done();
    box?.focus();
  };
  const copy = () => {
    void Clipboard.writeText(selected().text);
    done();
  };
  const send = () => {
    const text = draft().trim();
    if (!text) return;
    props.onSend(text);
    draft.set("");
  };

  return (
    <View testID={props.testID} class="bg-background flex-1" style={{ paddingBottom: "env(keyboard-inset-height)" }}>
      <View
        ref={(el) => (conversation = el)}
        class="flex-1"
        selectable
        // In place of the system's menu, so it names what it keeps of that one
        contextMenu={[
          { role: "copy" },
          { role: "selectAll" },
          { type: "separator" },
          { label: t("quote"), onSelect: quote },
        ]}
        onSelectionChange={({ text, pageBounds, dragging }) => selected.set({ text, at: pageBounds, dragging })}
      >
        {/* "bottom" opens at the newest message and stays there until the user scrolls up */}
        <List
          class="flex-1"
          contentClass="gap-2 p-4"
          each={props.messages}
          keyExtractor={(message) => message.id}
          estimatedItemSize={56}
          alignment="bottom"
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
        >
          {(message) => (
            <View
              testID={"message-" + message().id}
              accessibilityLabel={message().from + ": " + message().text}
              class={
                "max-w-4/5 gap-1 rounded-(--radius-container) px-(--space-container) py-2 " +
                (message().mine ? "bg-selection self-end" : "bg-muted self-start")
              }
            >
              <If when={!message().mine}>
                {/* Not part of what is said, so a copy leaves it out */}
                <Text role="caption" tone="muted" style={{ userSelect: "none" }}>
                  {message().from}
                </Text>
              </If>
              <Text>{message().text}</Text>
            </View>
          )}
        </List>
      </View>
      <If when={barAt()}>
        {(at) => (
          <Overlay anchor={at()} placement="top" offset={8} margin={8} onCancel={done}>
            <Panel accessibilityLabel={t("selectedText")}>
              <View class="flex-row gap-1 p-1">
                <Button testID="chat-quote" variant="ghost" label={t("quote")} onPress={quote} />
                <Button testID="chat-copy" variant="ghost" label={t("copy")} onPress={copy} />
              </View>
            </Panel>
          </Overlay>
        )}
      </If>
      <Panel edge="bottom">
        <View
          class="flex-row items-end gap-2 px-4 pt-3"
          // Clear of the home indicator, unless the keyboard covers it
          style={{ paddingBottom: 12 + (keyboardFrame().height > 0 ? 0 : insets().bottom) }}
        >
          <Textarea
            testID="chat-box"
            class="flex-1"
            accessibilityLabel={t("message")}
            placeholder={t("message")}
            inputRef={(el) => (box = el)}
            submitBehavior="submit"
            returnKeyType="send"
            value={draft()}
            onChange={({ value }) => draft.set(value)}
            onSubmit={send}
          />
          <Button testID="chat-send" variant="primary" label={t("send")} disabled={!draft().trim()} onPress={send} />
        </View>
      </Panel>
    </View>
  );
}

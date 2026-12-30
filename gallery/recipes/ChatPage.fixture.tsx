// A conversation longer than its window.

import { mount, signal } from "nsh";
import { Window } from "nsh/desktop";
import { applyPreferences } from "xshell-ui";

import { type ChatMessage, ChatPage } from "./ChatPage";

const MESSAGES: readonly ChatMessage[] = Array.from({ length: 40 }, (_, i) => ({
  id: String(i),
  from: i % 2 ? "You" : "Ada",
  text: "Message " + String(i),
  mine: i % 2 === 1,
}));

function Fixture() {
  applyPreferences({ theme: "shellui" });
  const messages = signal(MESSAGES);
  return (
    <ChatPage
      testID="chat"
      messages={messages()}
      onSend={(text) => messages.set([...messages(), { id: String(messages().length), from: "You", text, mine: true }])}
    />
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

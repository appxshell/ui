// The loading page; the test decides when a load ends, and how.

import { mount, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyPreferences, Button } from "xshell-ui";

import { LoadingPage, type Message } from "./LoadingPage";

const MESSAGES: readonly Message[] = [
  { id: "1", from: "Ada", text: "The build is green." },
  { id: "2", from: "Lin", text: "See you at ten." },
];

function Fixture() {
  applyPreferences({ theme: "shellui" });
  let answer = (_: readonly Message[]) => {};
  let fail = (_: Error) => {};
  return (
    <View class="flex-1">
      <View class="flex-row gap-2 p-2">
        <Button testID="answer" label="Answer" onPress={() => answer(MESSAGES)} />
        <Button testID="fail" label="Fail" onPress={() => fail(new Error("offline"))} />
      </View>
      <LoadingPage
        testID="page"
        load={() =>
          new Promise((resolve, reject) => {
            answer = resolve;
            fail = reject;
          })
        }
      />
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);

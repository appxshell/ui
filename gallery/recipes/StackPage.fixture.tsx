// The stack of pages, filling the window.

import { mount } from "nsh";
import { Window } from "nsh/desktop";
import { applyPreferences } from "xshell-ui";

import { StackPage } from "./StackPage";

function Fixture() {
  applyPreferences({ theme: "shellui" });
  return <StackPage testID="stack" />;
}

mount(() => <Window id="main">{Fixture}</Window>);

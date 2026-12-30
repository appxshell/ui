// Command's look: a search row under a hairline, and rows as in a menu.

import type { ResolvedControls } from "../../theme";
import { cx, POPUP_HEADING, TYPE } from "../core";

export type CommandPart = "container" | "searchBar" | "search" | "list" | "separator" | "heading" | "shortcut";

export function commandLook(part: CommandPart, _o: Record<string, never>, c: ResolvedControls): string {
  const primary = c.menuHighlight === "primary";
  switch (part) {
    case "container":
      return "w-full";
    case "searchBar":
      return cx(
        "min-h-(--control-lg) flex-row items-center gap-(--space-control-gap) px-(--space-menu-x)",
        "border-line mb-(--space-popup) border-b-(length:--stroke-hairline)",
      );
    case "search":
      return cx("text-foreground placeholder:text-muted-foreground flex-1 self-stretch", TYPE.body);
    case "list":
      return "gap-(--space-row-gap)";
    case "separator":
      return "my-(--space-part-gap) h-(--stroke-hairline) bg-line";
    case "heading":
      return POPUP_HEADING;
    case "shortcut":
      return cx(
        "text-muted-foreground font-mono select-none",
        TYPE.caption,
        primary && "group-focus:text-primary-foreground/80",
      );
  }
}

// Collapsible's look: the content under the row that opens it, in line with the row's text.

export type CollapsiblePart = "container" | "content";

export function collapsibleLook(part: CollapsiblePart): string {
  return part === "container" ? "w-full" : "gap-(--space-control-gap) px-(--space-item-x) py-(--space-control-gap)";
}

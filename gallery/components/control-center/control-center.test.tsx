// What lies in the middle of a small control has as many pixels on one side as on the other, at every scale a desktop
// offers and in every theme (docs/design/foundations.md, section 3).

import { type App, expect, type LayoutTreeNode, open, test } from "nsh/test";

type Frame = LayoutTreeNode["frame"];

/** The frame of a control, then those of the first part in it, and in that, down to the last. */
function frames(app: App, testID: string): Frame[] {
  const find = (nodes: readonly LayoutTreeNode[]): LayoutTreeNode | undefined => {
    for (const node of nodes) {
      const found = node.testID === testID ? node : find(node.children);
      if (found) return found;
    }
    return undefined;
  };
  const out: Frame[] = [];
  for (let node = find(app.layoutTree()); node; node = node.children[0]) out.push(node.frame);
  return out;
}

for (const theme of ["shellui", "apple", "winui", "material"]) {
  for (const sizing of ["pointer", "touch"]) {
    for (const uiScale of [1, 1.25, 1.5, 1.75, 2]) {
      test(`${theme}, ${sizing}, ${uiScale * 100}%: dot, mark and knob are in the middle`, async () => {
        const app = await open("./control-center.fixture.tsx", {
          storage: { theme, sizing },
          platform: "macos",
          width: 900,
          uiScale,
        });
        await app.waitFor("id:slider");
        for (const id of ["radio", "checkbox", "switch"]) {
          // A radio is a row, with its ring before its label.
          const all = id === "radio" ? frames(app, id).slice(1) : frames(app, id);
          const outer = all[0]!;
          const inner = all.find((f) => f.height < outer.height)!;
          expect(outer.y + outer.height - inner.y - inner.height).toBeCloseTo(inner.y - outer.y, 3);
          if (id !== "switch") expect(outer.x + outer.width - inner.x - inner.width).toBeCloseTo(inner.x - outer.x, 3);
        }
      });
    }
  }
}

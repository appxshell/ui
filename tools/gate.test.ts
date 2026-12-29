import { afterEach, describe, expect, test } from "bun:test";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { runGate } from "./gate";

const repo = join(import.meta.dir, "..");
let dirs: string[] = [];

/** A copy of the repository to break one rule in. */
function copy(): string {
  const dir = mkdtempSync(join(tmpdir(), "gate-"));
  cpSync(repo, dir, {
    recursive: true,
    filter: (src) => !/[\\/](\.git|node_modules|\.nsh)$/.test(src),
  });
  dirs.push(dir);
  return dir;
}

function write(root: string, path: string, text: string) {
  mkdirSync(join(root, path, ".."), { recursive: true });
  writeFileSync(join(root, path), text);
}

/** A component that passes admission, so a test breaks exactly one rule. */
function component(root: string, name: string, wiring: string, look = 'export const look = () => "bg-primary";\n') {
  write(root, `components/${name}/${name}.tsx`, wiring);
  write(root, `components/${name}/look.ts`, look);
  write(root, `components/${name}/index.ts`, `export * from "./${name}";\n`);
  write(root, `gallery/components/${name}/spec.md`, "# spec\n");
  write(root, `gallery/components/${name}/${name}.test.tsx`, "\n");
  write(root, `docs/reference/${name}.md`, `# ${name}\n\nBadge PasswordInput\n`);
  write(root, "gallery/COMPARISON.md", `| ${name} | 1 | 1 | 0 | 1 | 1 | 0 | |\n`);
  write(root, "components/index.ts", `export * from "./${name}";\n`);
}

const checks = (root: string) => runGate(root).map((f) => f.check);

afterEach(() => {
  for (const d of dirs) rmSync(d, { recursive: true, force: true });
  dirs = [];
});

describe("gate", () => {
  test("the repository passes", () => {
    expect(runGate(repo)).toEqual([]);
  });

  test("a component that reads a theme name is blocked (including material theme), while optical material prop is allowed", () => {
    const root = copy();
    component(root, "badge", 'export function Badge() { return theme === "apple" ? 1 : 0; }\n');
    expect(checks(root)).toContain("unaware");

    const rootMatTheme = copy();
    component(rootMatTheme, "badge", 'export function Badge() { return theme === "material" ? 1 : 0; }\n');
    expect(checks(rootMatTheme)).toContain("unaware");

    const rootMatProp = copy();
    component(rootMatProp, "badge", "export function Badge(props: { material?: string }) { return props.material; }\n");
    expect(checks(rootMatProp)).not.toContain("unaware");
  });

  test("a component that checks the platform is blocked", () => {
    const root = copy();
    component(root, "badge", "export function Badge() { return platform.os; }\n");
    expect(checks(root)).toContain("unaware");
  });

  test("a literal color in a look is blocked", () => {
    const root = copy();
    component(root, "badge", "export function Badge() { return 1; }\n", 'export const look = () => "bg-[#ff0000]";\n');
    expect(checks(root)).toContain("tokens");
  });

  test("a spacing written as a number in a look is blocked", () => {
    for (const spacing of ["gap-1", "px-2", "-mt-0.5", "p-3"]) {
      const root = copy();
      component(root, "badge", "export function Badge() { return 1; }\n", `export const look = () => "${spacing}";\n`);
      expect(checks(root)).toContain("tokens");
    }
    const root = copy();
    const look = 'export const look = () => "gap-(--space-row-gap) p-0 py-px";\n';
    component(root, "badge", "export function Badge() { return 1; }\n", look);
    expect(checks(root)).not.toContain("tokens");
  });

  test("motion without motion-safe is blocked", () => {
    const root = copy();
    component(
      root,
      "badge",
      "export function Badge() { return 1; }\n",
      'export const look = () => "transition active:scale-95";\n',
    );
    expect(checks(root)).toContain("conventions");
  });

  test("destructured props are blocked", () => {
    const root = copy();
    component(root, "badge", "export function Badge({ label }: { label: string }) { return label; }\n");
    expect(checks(root)).toContain("conventions");
  });

  test("a class written in a wiring file is blocked", () => {
    const root = copy();
    component(root, "badge", 'export function Badge() { return <View class="p-2" />; }\n');
    expect(checks(root)).toContain("conventions");
  });

  test("key handling in a component is blocked", () => {
    const root = copy();
    component(root, "badge", "export function Badge() { return <View onKeyPress={() => 1} />; }\n");
    expect(checks(root)).toContain("behavior");
  });

  test("a press may only be passed on, to the caller or to the parent part", () => {
    const passedOn = copy();
    component(passedOn, "badge", "export function Badge() { return <View onPress={() => group.onSelect(1)} />; }\n");
    expect(checks(passedOn)).not.toContain("behavior");

    const handled = copy();
    component(handled, "badge", "export function Badge() { return <View onPress={() => open.set(true)} />; }\n");
    expect(checks(handled)).toContain("behavior");
  });

  test("theme importing components is blocked", () => {
    const root = copy();
    write(root, "theme/leak.ts", 'import { applyTheme } from "../components";\nexport const x = applyTheme;\n');
    expect(checks(root)).toContain("dependencies");
  });

  test("the gallery reaching into components by path is blocked", () => {
    const root = copy();
    write(root, "gallery/leak.tsx", 'import { cx } from "../components/core";\nexport const x = cx;\n');
    expect(checks(root)).toContain("dependencies");
  });

  test("the showcase follows the gallery's rules, with drawn-by its one file on components/core", () => {
    const source = 'import { cx } from "../../components/core";\nexport const x = cx;\n';
    const allowed = copy();
    write(allowed, "showcase/lib/drawn-by.ts", source);
    expect(checks(allowed)).not.toContain("dependencies");

    const otherFile = copy();
    write(otherFile, "showcase/pages/Page.tsx", source);
    expect(checks(otherFile)).toContain("dependencies");

    const imported = copy();
    write(imported, "gallery/leak.tsx", 'import { t } from "../showcase/lib/locale";\nexport const x = t;\n');
    expect(checks(imported)).toContain("dependencies");
  });

  test("only the materials section and the MaterialView fixture may import components/core, and nothing else by path", () => {
    const allowed = copy();
    const source = 'import { cx } from "../../components/core";\nexport const x = cx;\n';
    write(allowed, "gallery/sections/MaterialsSection.tsx", source);
    expect(checks(allowed)).not.toContain("dependencies");

    const otherFile = copy();
    write(otherFile, "gallery/sections/OtherSection.tsx", source);
    expect(checks(otherFile)).toContain("dependencies");

    const otherPath = copy();
    write(otherPath, "gallery/sections/MaterialsSection.tsx", source.replace("components/core", "components/panel"));
    expect(checks(otherPath)).toContain("dependencies");
  });

  test("a component the spec does not list is blocked", () => {
    const root = copy();
    component(root, "password-input", "export function PasswordInput() { return 1; }\n");
    expect(checks(root)).toContain("caps");
  });

  test("a new core helper file needs approval", () => {
    const root = copy();
    write(root, "components/core/utils.ts", "export const x = 1;\n");
    expect(checks(root)).toContain("caps");
  });

  test("a component without its spec summary or tests is blocked", () => {
    const root = copy();
    write(root, "kit/sample/sample.tsx", "export function Sample() { return 1; }\n");
    expect(checks(root)).toContain("admission");
  });

  test("a top-level folder the architecture does not list is blocked", () => {
    const root = copy();
    write(root, "lib/x.ts", "export const x = 1;\n");
    expect(checks(root)).toContain("layout");
  });

  test("an export that is no module entry is blocked", () => {
    const root = copy();
    write(
      root,
      "nsh.json",
      JSON.stringify({
        name: "xshell-ui",
        version: "0.0.0",
        nsh: ">=0.10.1",
        exports: {
          "xshell-ui": "components/index.ts",
          "xshell-ui/internal": "components/core/index.ts",
        },
      }),
    );
    expect(checks(root)).toContain("exports");
  });

  test("a built-in theme that fails contrast is blocked", () => {
    const root = copy();
    const ink = JSON.parse(readFileSync(join(root, "theme/presets/ink.theme.json"), "utf8")) as {
      cssVars: { light: Record<string, string> };
    };
    ink.cssVars.light["muted-foreground"] = "oklch(0.8 0 0)";
    write(root, "theme/presets/ink.theme.json", JSON.stringify(ink));
    expect(checks(root)).toContain("themes");
  });

  test("importing nsh-system-controls inside ui is blocked (M0)", () => {
    const root = copy();
    write(root, "components/core/faces.ts", 'import "nsh-system-controls";\nexport const x = 1;\n');
    expect(checks(root)).toContain("dependencies");
  });

  test("hardcoded corner-squircle in a look file is blocked", () => {
    const root = copy();
    component(
      root,
      "badge",
      "export function Badge() { return 1; }\n",
      'export const look = () => "rounded-(--radius) corner-squircle";\n',
    );
    expect(checks(root)).toContain("tokens");
  });

  test("multiline and arrow-component destructured props are blocked", () => {
    const root = copy();
    component(root, "badge", "export const Badge = ({\n  label,\n}: { label: string }) => label;\n");
    expect(checks(root)).toContain("conventions");
  });

  test("size enum variants, Button.selected, and Switch.invalid are blocked", () => {
    const root1 = copy();
    component(
      root1,
      "badge",
      'export type BadgeProps = { size?: "sm" | "md" | "lg" }; export function Badge() { return 1; }\n',
    );
    expect(checks(root1)).toContain("conventions");

    const root2 = copy();
    write(
      root2,
      "components/button/button.tsx",
      "export type ButtonProps = { selected?: boolean }; export function Button() { return 1; }\n",
    );
    expect(checks(root2)).toContain("conventions");

    const root3 = copy();
    write(
      root3,
      "components/switch/switch.tsx",
      "export type SwitchProps = { invalid?: boolean }; export function Switch() { return 1; }\n",
    );
    expect(checks(root3)).toContain("conventions");
  });
});

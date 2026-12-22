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
  cpSync(repo, dir, { recursive: true, filter: (src) => !/[\\/](\.git|node_modules|\.nsh)$/.test(src) });
  dirs.push(dir);
  return dir;
}

function write(root: string, path: string, text: string) {
  mkdirSync(join(root, path, ".."), { recursive: true });
  writeFileSync(join(root, path), text);
}

/** A component that passes admission, so a test breaks exactly one rule. */
function component(root: string, name: string, wiring: string, look = 'export const look = () => "bg-primary";\n') {
  write(root, `ui/${name}/${name}.tsx`, wiring);
  write(root, `ui/${name}/look.ts`, look);
  write(root, `ui/${name}/index.ts`, `export * from "./${name}";\n`);
  write(root, `gallery/${name}/spec.md`, "# spec\n");
  write(root, `gallery/${name}/${name}.test.tsx`, "\n");
  write(root, "gallery/COMPARISON.md", `| ${name} | 1 | 1 | 0 | 1 | 1 | 0 | |\n`);
  write(root, "ui/index.ts", `export * from "./${name}";\n`);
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

  test("a component that reads a theme name is blocked", () => {
    const root = copy();
    component(root, "badge", 'export function Badge() { return theme === "apple" ? 1 : 0; }\n');
    expect(checks(root)).toContain("unaware");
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

  test("theme importing ui is blocked", () => {
    const root = copy();
    write(root, "theme/leak.ts", 'import { applyTheme } from "../ui";\nexport const x = applyTheme;\n');
    expect(checks(root)).toContain("dependencies");
  });

  test("the gallery reaching into ui by path is blocked", () => {
    const root = copy();
    write(root, "gallery/leak.tsx", 'import { cx } from "../ui/core";\nexport const x = cx;\n');
    expect(checks(root)).toContain("dependencies");
  });

  test("a component the spec does not list is blocked", () => {
    const root = copy();
    component(root, "password-input", "export function PasswordInput() { return 1; }\n");
    expect(checks(root)).toContain("caps");
  });

  test("a new core helper file needs approval", () => {
    const root = copy();
    write(root, "ui/core/utils.ts", "export const x = 1;\n");
    expect(checks(root)).toContain("caps");
  });

  test("a component without its spec summary or tests is blocked", () => {
    const root = copy();
    write(root, "ui/badge/badge.tsx", "export function Badge() { return 1; }\n");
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
        exports: { "xshell-ui": "ui/index.ts", "xshell-ui/internal": "ui/core/index.ts" },
      }),
    );
    expect(checks(root)).toContain("exports");
  });

  test("a built-in theme that fails contrast is blocked", () => {
    const root = copy();
    const ink = JSON.parse(readFileSync(join(root, "theme/themes/ink.theme.json"), "utf8")) as {
      cssVars: { light: Record<string, string> };
    };
    ink.cssVars.light["muted-foreground"] = "oklch(0.8 0 0)";
    write(root, "theme/themes/ink.theme.json", JSON.stringify(ink));
    expect(checks(root)).toContain("themes");
  });
});

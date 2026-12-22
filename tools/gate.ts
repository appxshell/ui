// The gate: the rules of docs/ARCHITECTURE.md ("Gate") that a script can judge, run by `check` on every
// pull request. Each check returns findings; any finding fails. Run: `bun tools/gate.ts [root]`.

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";

import { BUILT_INS } from "../theme/builtins";
import { validateTheme } from "../theme/validate";

export type GateFinding = { check: string; file: string; message: string };

/** Modules in dependency order: each imports only those before it. */
const MODULES = ["theme", "styles", "ui", "kit"] as const;

/** The design spec's atoms and overlays (docs/design/components.md), in kebab case. */
export const ATOMS = [
  "text",
  "icon",
  "button",
  "toggle",
  "link",
  "text-field",
  "checkbox",
  "radio",
  "switch",
  "slider",
  "segmented-control",
  "select",
  "date-time-field",
  "field",
  "list-row",
  "separator",
  "progress",
  "spinner",
  "badge",
  "skeleton",
  "surface",
  "tabs",
] as const;
export const OVERLAYS = ["popover", "menu", "tooltip", "toast", "dialog", "sheet"] as const;
const CAPS = { atoms: 22, overlays: 6 };

/** The style switches the design spec allows (docs/design/tokens-and-themes.md, "Style switches"). */
const SPEC_SWITCHES = [
  "field-trigger",
  "field-edge",
  "focus",
  "control-inset",
  "thumb-stroke",
  "selected-mark",
  "tab-indicator",
];

/** The files of `ui/core`. Adding one is a reviewed change to this list. */
const CORE_FILES = new Set(["classes.ts", "index.ts", "look.ts", "metrics.ts", "motion.ts", "theme.ts"]);

/** Components allowed to handle keys, focus or presses themselves. Empty: behavior is nsh/base's. */
const BEHAVIOR_ALLOW = new Set<string>();

/** Files at the root besides the folders `## Layout` lists. */
const ROOT_FILES = new Set([
  "AGENTS.md",
  "CLAUDE.md",
  "LICENSE",
  "NOTICE",
  "README.md",
  "README.zh.md",
  "nsh.json",
  "nsh.lock",
  "package.json",
  "bun.lock",
  "tsconfig.json",
  "bunfig.toml",
  ".gitignore",
  ".gitattributes",
]);
const IGNORED = new Set([".git", ".github", ".githooks", "node_modules", ".nsh", ".DS_Store"]);

// Whole words only: a token such as `primary-ink` or `terminal-bg` is a role, not a theme's name.
const NAME_WORDS =
  /(?<![\w-])(ink|shell-?ui|apple|winui|material|terminal|ios|android|macos|windows|linux|web)(?![\w-])|platform\.(os|idiom)|currentTheme/i;

function walk(dir: string, out: string[] = []): string[] {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    if (IGNORED.has(name)) continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else out.push(path);
  }
  return out;
}

const code = (files: string[]) => files.filter((f) => /\.(ts|tsx)$/.test(f));
const read = (path: string) => readFileSync(path, "utf8");

/** The source with comments blanked, so rules judge code and strings only. */
function stripComments(src: string): string {
  return src
    .replaceAll(/\/\*[\s\S]*?\*\//g, (m) => m.replaceAll(/[^\n]/g, " "))
    .replaceAll(/(^|[^:"'`])\/\/.*$/gm, "$1");
}

function imports(src: string): string[] {
  const out: string[] = [];
  for (const m of src.matchAll(/(?:from\s+|import\s*\(\s*|import\s+)["']([^"']+)["']/g)) out.push(m[1]!);
  return out;
}

/** Which module a path belongs to, by its first folder. */
function moduleOf(root: string, path: string): string {
  return relative(root, path).split(sep)[0] ?? "";
}

/** The top-level folders the architecture's `## Layout` block lists. */
function layoutFolders(root: string): Set<string> {
  const arch = read(join(root, "docs/ARCHITECTURE.md"));
  const block = /## Layout\s+```\n([\s\S]*?)```/.exec(arch)?.[1] ?? "";
  const out = new Set<string>(["docs"]);
  for (const line of block.split("\n")) {
    const m = /^([a-z][a-z0-9-]*)\//.exec(line);
    if (m) out.add(m[1]!);
  }
  return out;
}

export function checkLayout(root: string): GateFinding[] {
  const folders = layoutFolders(root);
  const out: GateFinding[] = [];
  for (const name of readdirSync(root)) {
    if (IGNORED.has(name)) continue;
    const isDir = statSync(join(root, name)).isDirectory();
    if (isDir && !folders.has(name)) {
      out.push({
        check: "layout",
        file: name,
        message: "a top-level folder that docs/ARCHITECTURE.md, Layout, does not list",
      });
    }
    if (!isDir && !ROOT_FILES.has(name)) {
      out.push({ check: "layout", file: name, message: "a file at the root that the gate does not know" });
    }
  }
  return out;
}

export function checkDependencies(root: string, exportNames: Set<string>): GateFinding[] {
  const out: GateFinding[] = [];
  for (const file of code(walk(root).filter((f) => !relative(root, f).startsWith("tools")))) {
    const from = moduleOf(root, file);
    const rank = (MODULES as readonly string[]).indexOf(from);
    for (const spec of imports(stripComments(read(file)))) {
      const rel = relative(root, file);
      if (spec.startsWith(".")) {
        const target = moduleOf(root, resolve(dirname(file), spec));
        if (target === from) continue;
        if (target === "gallery" || target === "tools") {
          out.push({ check: "dependencies", file: rel, message: `imports ${spec}: nothing imports ${target}/` });
        } else if (from === "kit" || from === "gallery") {
          out.push({
            check: "dependencies",
            file: rel,
            message: `imports ${spec}: ${from} uses ui only through its export names`,
          });
        } else if ((MODULES as readonly string[]).indexOf(target) > rank) {
          out.push({
            check: "dependencies",
            file: rel,
            message: `imports ${spec}: ${from} may import only modules to its left`,
          });
        }
      } else if (spec === "xshell-ui" || spec.startsWith("xshell-ui/")) {
        if (from !== "kit" && from !== "gallery") {
          out.push({
            check: "dependencies",
            file: rel,
            message: `imports ${spec}: inside the library, import by path`,
          });
        } else if (!exportNames.has(spec)) {
          out.push({ check: "dependencies", file: rel, message: `imports ${spec}, which nsh.json does not export` });
        }
      }
    }
  }
  return out;
}

/** Component and look files: ui/<component>/ and kit/<component>/, not ui/core. */
function componentFiles(root: string): string[] {
  return code([...walk(join(root, "ui")), ...walk(join(root, "kit"))]).filter(
    (f) => !relative(root, f).startsWith(join("ui", "core")) && !/ui[\\/]index\.ts$/.test(f),
  );
}

export function checkUnaware(root: string): GateFinding[] {
  const out: GateFinding[] = [];
  for (const file of componentFiles(root)) {
    const src = stripComments(read(file));
    src.split("\n").forEach((line, i) => {
      if (/^\s*import\b/.test(line) && !/themes?\//.test(line)) return;
      const m = NAME_WORDS.exec(line) ?? /from\s+["'][^"']*theme[s]?\//.exec(line);
      if (m) {
        out.push({
          check: "unaware",
          file: `${relative(root, file)}:${i + 1}`,
          message: `names "${m[0]}": components know no theme, style or platform`,
        });
      }
    });
  }
  return out;
}

const PALETTE =
  /\b(bg|text|border|ring|outline|fill|stroke|from|to|via|shadow|caret|placeholder|decoration|accent|tint)-(red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|slate|gray|zinc|neutral|stone|white|black)\b/;
const LITERALS: [RegExp, string][] = [
  [/#[0-9a-fA-F]{3,8}\b/, "a literal color"],
  [/\b(rgb|rgba|hsl|hsla|oklch|oklab|color-mix)\(/, "a literal color"],
  [PALETTE, "a palette color"],
  [/\[[^\]]*\d(px|pt|ms|s|%|rem|em)\b[^\]]*\]/, "a literal size or time"],
  [/\b(duration|delay)-\d/, "a literal duration"],
  [/\b(h|w|size|min-h|min-w|max-h|max-w)-\d/, "a literal size; sizes come from tokens"],
  [/\btext-(xs|sm|base|lg|[2-9]?xl)\b/, "a literal type size; use the type scale tokens"],
  [/\brounded-(none|xs|sm|md|lg|[2-4]?xl|\d)\b/, "a literal radius; use the radius tokens"],
];

export function checkTokens(root: string): GateFinding[] {
  const out: GateFinding[] = [];
  for (const file of componentFiles(root).filter((f) => f.endsWith("look.ts"))) {
    stripComments(read(file))
      .split("\n")
      .forEach((line, i) => {
        for (const [re, what] of LITERALS) {
          const m = re.exec(line);
          if (m) out.push({ check: "tokens", file: `${relative(root, file)}:${i + 1}`, message: `${what} (${m[0]})` });
        }
      });
  }
  return out;
}

export function checkBehavior(root: string): GateFinding[] {
  const out: GateFinding[] = [];
  for (const file of componentFiles(root).filter((f) => f.endsWith(".tsx"))) {
    const name = relative(root, file).split(sep)[1] ?? "";
    if (BEHAVIOR_ALLOW.has(name)) continue;
    stripComments(read(file))
      .split("\n")
      .forEach((line, i) => {
        const m =
          /\b(onKey\w*|keymap|onFocus|onBlur|onPressDown|onPressUp|PanResponder)\b|\.focus\(/.exec(line) ??
          /\bonPress=\{(?!props\.onPress\})/.exec(line);
        if (m)
          out.push({
            check: "behavior",
            file: `${relative(root, file)}:${i + 1}`,
            message: `handles ${m[0]}: behavior comes from nsh/base`,
          });
      });
  }
  return out;
}

export function checkConventions(root: string): GateFinding[] {
  const out: GateFinding[] = [];
  const files = code([...walk(join(root, "ui")), ...walk(join(root, "kit")), ...walk(join(root, "gallery"))]);
  for (const file of files) {
    const rel = relative(root, file);
    const src = stripComments(read(file));
    const componentFile = /^(ui|kit)[\\/][^\\/]+[\\/][^\\/]+\.tsx$/.test(rel) && !rel.startsWith(join("ui", "core"));
    src.split("\n").forEach((line, i) => {
      const at = `${rel}:${i + 1}`;
      if (/function\s+[A-Z]\w*\s*\(\s*\{/.test(line) || /const\s*\{[^}]*\}\s*=\s*props\b/.test(line)) {
        out.push({
          check: "conventions",
          file: at,
          message: "destructured props: read props in JSX, as NSH's guides say",
        });
      }
      if (/\b\w*[cC]lass="/.test(line) && componentFile) {
        out.push({ check: "conventions", file: at, message: "a class in a wiring file: classes come from the look" });
      }
      if (/\b\w*[cC]lass=\{`/.test(line)) {
        out.push({ check: "conventions", file: at, message: "a template class name: join classes with cx()" });
      }
    });
    if (file.endsWith("look.ts")) {
      for (const m of src.matchAll(/["'`]([^"'`]*)["'`]/g)) {
        for (const cls of m[1]!.split(/\s+/)) {
          if (/(^|:)(transition|scale-|translate-|animate-)/.test(cls) && !cls.startsWith("motion-safe:")) {
            out.push({
              check: "conventions",
              file: rel,
              message: `${cls}: motion goes behind motion-safe: for Reduce Motion`,
            });
          }
        }
      }
    }
  }
  return out;
}

type Manifest = { name?: string; version?: string; nsh?: string; exports?: Record<string, string> };

export function checkExports(root: string): GateFinding[] {
  const out: GateFinding[] = [];
  const manifest = JSON.parse(read(join(root, "nsh.json"))) as Manifest;
  const exp = manifest.exports ?? {};
  if (manifest.name !== "xshell-ui")
    out.push({ check: "exports", file: "nsh.json", message: "name must be xshell-ui" });
  if (!/^\d+\.\d+\.\d+(-[0-9a-z.]+)?$/.test(manifest.version ?? "")) {
    out.push({ check: "exports", file: "nsh.json", message: "version must be semver" });
  }
  if (!manifest.nsh) out.push({ check: "exports", file: "nsh.json", message: "nsh (the NSH versions) is required" });
  const want: Record<string, string> = {
    "xshell-ui": "ui/index.ts",
    "xshell-ui/theme": "theme/index.ts",
    "xshell-ui/styles": "styles/index.ts",
  };
  for (const f of readdirSync(join(root, "theme/themes")).filter((n) => n.endsWith(".theme.json"))) {
    const id = f.replace(/\.theme\.json$/, "");
    if (id !== "ink") want[`xshell-ui/themes/${id}`] = `theme/themes/${id}.ts`;
  }
  for (const c of existsSync(join(root, "kit")) ? readdirSync(join(root, "kit")) : []) {
    want[`xshell-ui/kit/${c}`] = `kit/${c}/index.ts`;
  }
  for (const [name, path] of Object.entries(want)) {
    if (exp[name] !== path)
      out.push({ check: "exports", file: "nsh.json", message: `exports must map ${name} to ${path}` });
  }
  for (const [name, path] of Object.entries(exp)) {
    if (!(name in want))
      out.push({ check: "exports", file: "nsh.json", message: `${name} is exported but is no module entry` });
    if (!existsSync(join(root, path)))
      out.push({ check: "exports", file: "nsh.json", message: `${name}: ${path} does not exist` });
  }
  const entry = existsSync(join(root, "ui/index.ts")) ? read(join(root, "ui/index.ts")) : "";
  for (const c of components(root, "ui")) {
    if (!entry.includes(`"./${c}"`))
      out.push({ check: "exports", file: "ui/index.ts", message: `does not export ${c}` });
  }
  return out;
}

/** The component folders of a module, core aside. */
function components(root: string, mod: "ui" | "kit"): string[] {
  const dir = join(root, mod);
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((n) => n !== "core" && statSync(join(dir, n)).isDirectory());
}

export function checkAdmission(root: string): GateFinding[] {
  const out: GateFinding[] = [];
  const comparison = existsSync(join(root, "gallery/COMPARISON.md")) ? read(join(root, "gallery/COMPARISON.md")) : "";
  for (const mod of ["ui", "kit"] as const) {
    for (const c of components(root, mod)) {
      for (const f of [`${c}.tsx`, "look.ts", "index.ts"]) {
        if (!existsSync(join(root, mod, c, f)))
          out.push({ check: "admission", file: `${mod}/${c}`, message: `has no ${f}` });
      }
      for (const f of ["spec.md", `${c}.test.tsx`]) {
        if (!existsSync(join(root, "gallery", c, f)))
          out.push({ check: "admission", file: `${mod}/${c}`, message: `has no gallery/${c}/${f}` });
      }
      if (!new RegExp(`^\\|\\s*${c}\\s*\\|`, "m").test(comparison)) {
        out.push({ check: "admission", file: `${mod}/${c}`, message: "has no row in gallery/COMPARISON.md" });
      }
    }
  }
  return out;
}

export function checkCaps(root: string): GateFinding[] {
  const out: GateFinding[] = [];
  const ui = components(root, "ui");
  const atoms = ui.filter((c) => (ATOMS as readonly string[]).includes(c));
  const overlays = ui.filter((c) => (OVERLAYS as readonly string[]).includes(c));
  for (const c of ui) {
    if (!atoms.includes(c) && !overlays.includes(c)) {
      out.push({
        check: "caps",
        file: `ui/${c}`,
        message: "is no atom or overlay of the design spec; that starts with a spec change",
      });
    }
  }
  if (atoms.length > CAPS.atoms)
    out.push({ check: "caps", file: "ui", message: `${atoms.length} atoms, cap ${CAPS.atoms}` });
  if (overlays.length > CAPS.overlays)
    out.push({ check: "caps", file: "ui", message: `${overlays.length} overlays, cap ${CAPS.overlays}` });
  const switches = read(join(root, "styles/switches.ts"));
  const declared = [
    ...(/SWITCHES = \{([\s\S]*?)\} as const/.exec(switches)?.[1] ?? "").matchAll(/^\s*"?([a-z-]+)"?:/gm),
  ].map((m) => m[1]!);
  if (declared.join() !== SPEC_SWITCHES.join()) {
    out.push({
      check: "caps",
      file: "styles/switches.ts",
      message: `switches ${declared.join(", ")} differ from the spec's list`,
    });
  }
  const core = existsSync(join(root, "ui/core")) ? readdirSync(join(root, "ui/core")).toSorted() : [];
  for (const f of core) {
    if (!CORE_FILES.has(f))
      out.push({
        check: "caps",
        file: `ui/core/${f}`,
        message: "a new core helper file needs a reviewer's approval (CORE_FILES in tools/gate.ts)",
      });
  }
  return out;
}

export function checkThemes(root: string): GateFinding[] {
  const out: GateFinding[] = [];
  const dir = join(root, "theme/themes");
  for (const f of readdirSync(dir).filter((n) => n.endsWith(".theme.json"))) {
    const result = validateTheme(read(join(dir, f)), { builtins: BUILT_INS });
    for (const e of result.errors)
      out.push({ check: "themes", file: `theme/themes/${f}`, message: `${e.check}: ${e.message}` });
    for (const w of result.warnings.filter((warning) => warning.check !== "contrast")) {
      out.push({
        check: "themes",
        file: `theme/themes/${f}`,
        message: `built-in themes carry no unknown tokens: ${w.message}`,
      });
    }
  }
  return out;
}

export function runGate(root: string): GateFinding[] {
  const manifest = JSON.parse(read(join(root, "nsh.json"))) as Manifest;
  const exportNames = new Set(Object.keys(manifest.exports ?? {}));
  return [
    ...checkLayout(root),
    ...checkDependencies(root, exportNames),
    ...checkUnaware(root),
    ...checkTokens(root),
    ...checkBehavior(root),
    ...checkConventions(root),
    ...checkExports(root),
    ...checkAdmission(root),
    ...checkCaps(root),
    ...checkThemes(root),
  ];
}

if (import.meta.main) {
  const root = resolve(process.argv[2] ?? join(import.meta.dir, ".."));
  const findings = runGate(root);
  for (const f of findings) console.error(`${f.file}: [${f.check}] ${f.message}`);
  console.log(findings.length === 0 ? "gate: every check passed" : `gate: ${findings.length} finding(s)`);
  // The public interface check starts with the first release tag: there is nothing to compare yet.
  process.exit(findings.length === 0 ? 0 : 1);
}

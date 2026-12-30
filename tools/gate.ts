// The gate: the rules of docs/ARCHITECTURE.md ("Gate") that a script can judge, run by `check` on every
// pull request. Each check returns findings; any finding fails. Run: `bun tools/gate.ts [root]`.

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";

import { BUILT_INS } from "../theme/builtins";
import { validateTheme } from "../theme/validate";

export type GateFinding = { check: string; file: string; message: string };

/** Modules in dependency order: each imports only those before it. */
const MODULES = ["theme", "components", "kit"] as const;

/** The design spec's atoms and overlays (docs/design/components.md), in kebab case. */
export const ATOMS = [
  "text",
  "icon",
  "button",
  "toggle",
  "link",
  "input",
  "checkbox",
  "radio",
  "switch",
  "slider",
  "segmented-control",
  "select",
  "date-time-input",
  "shortcut-input",
  "kbd",
  "field",
  "list-row",
  "separator",
  "progress",
  "scroll-edge",
  "spinner",
  "badge",
  "skeleton",
  "card",
  "panel",
  "avatar",
  "carousel",
  "collapsible",
  "color-picker",
  "command",
  "resizable",
  "toolbar",
  "tree",
] as const;
export const OVERLAYS = ["popover", "menu", "tooltip", "toast", "dialog", "sheet"] as const;
const CAPS = { atoms: 33, overlays: 6 };

/** Components/core's files. Adding one is a reviewed change to this list. */
const CORE_FILES = new Set([
  "classes.ts",
  "date-pattern.ts",
  "dates.ts",
  "faces.ts",
  "glass.ts",
  "index.ts",
  "layers.ts",
  "locales",
  "look.ts",
  "metrics.ts",
  "motion.ts",
  "overlay-chrome.ts",
  "scroll-shade.ts",
  "strings.ts",
  "theme.ts",
]);

/**
 * Components allowed to handle keys, focus or presses themselves: behavior is nsh/base's, which has no field label and
 * no clear button, or button that removes a chosen value, that gives the focus back to its input.
 */
const BEHAVIOR_ALLOW = new Set<string>(["field", "input", "select"]);

/** Components with a button of their own, such as one that closes them, whose press `bindPress` handles. */
const OWN_BUTTON_ALLOW = new Set<string>(["collapsible", "dialog", "sheet", "toast"]);

/** Apps in this repository that use ui as any app does: by its export names, imported by nothing. */
const APPS = ["gallery", "showcase"];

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
  "bunfig.toml",
  "tsconfig.json",
  ".gitignore",
  ".gitattributes",
]);
const IGNORED = new Set([".git", ".githooks", ".github", "node_modules", ".nsh", ".DS_Store"]);

// Whole words only: a token such as `primary-ink` or `terminal-bg` is a role, not a theme's name.
// `material` alone is an ordinary word, so only references to the Material theme
// (`"material"`, `MATERIAL`, `material3`/`material-3`, or `themes/material`) are blocked.
const NAME_WORDS =
  /(?<![\w-])(ink|shell-?ui|apple|winui|material-?3|terminal|ios|android|macos|windows|linux|web)(?![\w-])|["']material["']|platform\.(os|idiom)|currentTheme/i;
const MATERIAL_THEME_CONST = /(?<![\w-])MATERIAL(?![\w-])/;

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
      out.push({
        check: "layout",
        file: name,
        message: "a file at the root that the gate does not know",
      });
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
        const path = resolve(dirname(file), spec);
        const target = moduleOf(root, path);
        if (target === from) continue;
        if (APPS.includes(target) || target === "tools") {
          out.push({
            check: "dependencies",
            file: rel,
            message: `imports ${spec}: nothing imports ${target}/`,
          });
        } else if (from === "kit" || APPS.includes(from)) {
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
      } else if (spec === "nsh-system-controls" && (from === "theme" || from === "components")) {
        out.push({
          check: "dependencies",
          file: rel,
          message: `imports ${spec}: ui keeps no native dependency (M0); apps register adapters via registerNativeControls()`,
        });
      } else if (spec === "xshell-ui" || spec.startsWith("xshell-ui/")) {
        if (from !== "kit" && !APPS.includes(from)) {
          out.push({
            check: "dependencies",
            file: rel,
            message: `imports ${spec}: inside the library, import by path`,
          });
        } else if (!exportNames.has(spec)) {
          out.push({
            check: "dependencies",
            file: rel,
            message: `imports ${spec}, which nsh.json does not export`,
          });
        }
      }
    }
  }
  return out;
}

/** Component and look files: components/<component>/ and kit/<component>/, not components/core. */
function componentFiles(root: string): string[] {
  return code([...walk(join(root, "components")), ...walk(join(root, "kit"))]).filter(
    (f) => !relative(root, f).startsWith(join("components", "core")) && !/components[\\/]index\.ts$/.test(f),
  );
}

export function checkUnaware(root: string): GateFinding[] {
  const out: GateFinding[] = [];
  for (const file of componentFiles(root)) {
    const src = stripComments(read(file));
    src.split("\n").forEach((line, i) => {
      if (/^\s*import\b/.test(line) && !/themes?\//.test(line)) return;
      const m = NAME_WORDS.exec(line) ?? MATERIAL_THEME_CONST.exec(line) ?? /from\s+["'][^"']*theme[s]?\//.exec(line);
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
  [
    /(?<![\w-])-?(?:gap|gap-[xy]|space-[xy]|[pm][xytblrse]?)-(?:0\.5|[1-9][\d.]*)(?![\w-])/,
    "a literal spacing; use the spacing tokens",
  ],
  [/\btext-(xs|sm|base|lg|[2-9]?xl)\b/, "a literal type size; use the type scale tokens"],
  [/\brounded-(none|xs|sm|md|lg|[2-4]?xl|\d)\b/, "a literal radius; use the radius tokens"],
  [/\bcorner-squircle\b/, "hardcoded corner-squircle; use cornerClass(s) so themes control cornerCurve"],
];

export function checkTokens(root: string): GateFinding[] {
  const out: GateFinding[] = [];
  for (const file of componentFiles(root).filter((f) => f.endsWith("look.ts"))) {
    stripComments(read(file))
      .split("\n")
      .forEach((line, i) => {
        for (const [re, what] of LITERALS) {
          const m = re.exec(line);
          if (m)
            out.push({
              check: "tokens",
              file: `${relative(root, file)}:${i + 1}`,
              message: `${what} (${m[0]})`,
            });
        }
      });
  }
  return out;
}

/**
 * A press may only be passed on: to the caller's `onPress` or `onChange`, or to the `onSelect` of the parent part. A
 * few components have a button of their own.
 */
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
          /\bonPress=\{(?!props\.onPress\}|\(\)\s*=>\s*(?:props\.onChange\?\.|\w+\.onSelect)\()/.exec(line) ??
          (OWN_BUTTON_ALLOW.has(name) ? null : /\bbindPress\(/.exec(line));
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
  const files = code(["components", "kit", ...APPS].flatMap((dir) => walk(join(root, dir))));
  for (const file of files) {
    const rel = relative(root, file);
    const src = stripComments(read(file));
    const componentFile =
      /^(components|kit)[\\/][^\\/]+[\\/][^\\/]+\.tsx$/.test(rel) && !rel.startsWith(join("components", "core"));
    const destructured =
      /(?:function\s+[A-Z]\w*|const\s+[A-Z]\w*\s*=\s*(?:<[^>]+>\s*)?)\(\s*\{/.exec(src) ??
      /\bconst\s*\{[\s\S]*?\}\s*=\s*props\b/.exec(src);
    if (destructured) {
      const lineNo = src.slice(0, destructured.index).split("\n").length;
      out.push({
        check: "conventions",
        file: `${rel}:${lineNo}`,
        message: "destructured props: read props in JSX, as NSH's guides say",
      });
    }
    src.split("\n").forEach((line, i) => {
      const at = `${rel}:${i + 1}`;
      if (/\b\w*[cC]lass="/.test(line) && componentFile) {
        out.push({
          check: "conventions",
          file: at,
          message: "a class in a wiring file: classes come from the look",
        });
      }
      if (/\b\w*[cC]lass=\{`/.test(line)) {
        out.push({
          check: "conventions",
          file: at,
          message: "a template class name: join classes with cx()",
        });
      }
      if (/\bicon=\{[^}]*<Icon\b[^>]*\btone="inverse"/.test(line)) {
        out.push({
          check: "conventions",
          file: at,
          message:
            'hardcoded tone="inverse" on a button icon: omit tone so Icon inherits the button foreground (primary-foreground vs destructive-foreground)',
        });
      }
      if (componentFile && /\bsize\??\s*:\s*["'](?:sm|md|lg)["']/.test(line)) {
        out.push({
          check: "conventions",
          file: at,
          message: "size enum variant on control: controls follow theme pointer/touch sizing, not sm/md/lg enums",
        });
      }
    });
    if (/^components[\\/]button[\\/]button\.tsx$/.test(rel) && /\bselected\??\s*:\s*boolean\b/.test(src)) {
      out.push({
        check: "conventions",
        file: rel,
        message:
          "Button/IconButton must not expose a `selected` prop; stateful selection belongs to Toggle/SegmentedControl/ListRow",
      });
    }
    if (/^components[\\/](switch|checkbox)[\\/]\1\.tsx$/.test(rel) && /\binvalid\??\s*:\s*boolean\b/.test(src)) {
      out.push({
        check: "conventions",
        file: rel,
        message:
          "Switch and Checkbox must not expose an `invalid` prop; validation belongs to entry fields and Field messages",
      });
    }
    if (file.endsWith("look.ts") || rel === join("components", "core", "classes.ts")) {
      for (const m of src.matchAll(/["'`]([^"'`]*)["'`]/g)) {
        for (const cls of m[1]!.split(/\s+/)) {
          if (/focus-visible:(ring|shadow)-/.test(cls)) {
            out.push({
              check: "conventions",
              file: rel,
              message: `${cls}: focus is drawn with focusClasses() or an outline, since the shadow of a raised or sunk surface replaces a ring`,
            });
          }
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
    "xshell-ui": "components/index.ts",
    "xshell-ui/theme": "theme/index.ts",
  };
  for (const f of readdirSync(join(root, "theme/presets")).filter((n) => n.endsWith(".theme.json"))) {
    const id = f.replace(/\.theme\.json$/, "");
    if (id !== "ink") want[`xshell-ui/themes/${id}`] = `theme/presets/${id}.ts`;
  }
  for (const c of existsSync(join(root, "kit")) ? readdirSync(join(root, "kit")) : []) {
    want[`xshell-ui/kit/${c}`] = `kit/${c}/index.ts`;
  }
  for (const [name, path] of Object.entries(want)) {
    if (exp[name] !== path)
      out.push({
        check: "exports",
        file: "nsh.json",
        message: `exports must map ${name} to ${path}`,
      });
  }
  for (const [name, path] of Object.entries(exp)) {
    if (!(name in want))
      out.push({
        check: "exports",
        file: "nsh.json",
        message: `${name} is exported but is no module entry`,
      });
    if (!existsSync(join(root, path)))
      out.push({ check: "exports", file: "nsh.json", message: `${name}: ${path} does not exist` });
  }
  const entry = existsSync(join(root, "components/index.ts")) ? read(join(root, "components/index.ts")) : "";
  for (const c of components(root, "components")) {
    if (!entry.includes(`"./${c}"`))
      out.push({ check: "exports", file: "components/index.ts", message: `does not export ${c}` });
  }
  return out;
}

/** The component folders of a module, core aside. */
function components(root: string, mod: "components" | "kit"): string[] {
  const dir = join(root, mod);
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((n) => n !== "core" && statSync(join(dir, n)).isDirectory());
}

export function checkAdmission(root: string): GateFinding[] {
  const out: GateFinding[] = [];
  const comparison = existsSync(join(root, "gallery/COMPARISON.md")) ? read(join(root, "gallery/COMPARISON.md")) : "";
  for (const mod of ["components", "kit"] as const) {
    for (const c of components(root, mod)) {
      for (const f of [`${c}.tsx`, "look.ts", "index.ts"]) {
        if (!existsSync(join(root, mod, c, f)))
          out.push({ check: "admission", file: `${mod}/${c}`, message: `has no ${f}` });
      }
      for (const f of ["spec.md", `${c}.test.tsx`]) {
        if (!existsSync(join(root, "gallery", "components", c, f)))
          out.push({
            check: "admission",
            file: `${mod}/${c}`,
            message: `has no gallery/components/${c}/${f}`,
          });
      }
      if (mod === "components") {
        const refPath = join(root, "docs", "reference", `${c}.md`);
        if (!existsSync(refPath)) {
          out.push({
            check: "admission",
            file: `${mod}/${c}`,
            message: `has no docs/reference/${c}.md`,
          });
        } else {
          const refText = read(refPath);
          const wiring = existsSync(join(root, mod, c, `${c}.tsx`)) ? read(join(root, mod, c, `${c}.tsx`)) : "";
          for (const m of wiring.matchAll(/^export\s+(?:function|const)\s+([A-Za-z]\w*)/gm)) {
            const sym = m[1]!;
            if (!refText.includes(sym)) {
              out.push({
                check: "admission",
                file: `docs/reference/${c}.md`,
                message: `exported symbol ${sym} is not documented in docs/reference/${c}.md`,
              });
            }
          }
        }
      }
      if (!new RegExp(`^\\|\\s*${c}\\s*\\|`, "m").test(comparison)) {
        out.push({
          check: "admission",
          file: `${mod}/${c}`,
          message: "has no row in gallery/COMPARISON.md",
        });
      }
    }
  }
  return out;
}

export function checkCaps(root: string): GateFinding[] {
  const out: GateFinding[] = [];
  const ui = components(root, "components");
  const atoms = ui.filter((c) => (ATOMS as readonly string[]).includes(c));
  const overlays = ui.filter((c) => (OVERLAYS as readonly string[]).includes(c));
  for (const c of ui) {
    if (!atoms.includes(c) && !overlays.includes(c)) {
      out.push({
        check: "caps",
        file: `components/${c}`,
        message: "is no atom or overlay of the design spec; that starts with a spec change",
      });
    }
  }
  if (atoms.length > CAPS.atoms)
    out.push({
      check: "caps",
      file: "components",
      message: `${atoms.length} atoms, cap ${CAPS.atoms}`,
    });
  if (overlays.length > CAPS.overlays)
    out.push({
      check: "caps",
      file: "components",
      message: `${overlays.length} overlays, cap ${CAPS.overlays}`,
    });
  const core = existsSync(join(root, "components/core")) ? readdirSync(join(root, "components/core")).toSorted() : [];
  for (const f of core) {
    if (!CORE_FILES.has(f))
      out.push({
        check: "caps",
        file: `components/core/${f}`,
        message: "a new core helper file needs a reviewer's approval (CORE_FILES in tools/gate.ts)",
      });
  }
  return out;
}

export function checkThemes(root: string): GateFinding[] {
  const out: GateFinding[] = [];
  const dir = join(root, "theme/presets");
  for (const f of readdirSync(dir).filter((n) => n.endsWith(".theme.json"))) {
    const raw = read(join(dir, f));
    const nonOklch = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?)\(/.exec(raw);
    if (nonOklch) {
      out.push({
        check: "themes",
        file: `theme/presets/${f}`,
        message: `all theme colors must use OKLCH (found ${nonOklch[0]})`,
      });
    }
    const result = validateTheme(raw, { builtins: BUILT_INS });
    for (const e of result.errors)
      out.push({
        check: "themes",
        file: `theme/presets/${f}`,
        message: `${e.check}: ${e.message}`,
      });
    for (const w of result.warnings.filter((item) => item.check !== "contrast")) {
      out.push({
        check: "themes",
        file: `theme/presets/${f}`,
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

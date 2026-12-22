// Generates `skills/appxshell-ui/references/` from `docs/reference/` (first four sections of each unit:
// Usage, When not to use, API, Examples) and `components.md` from `docs/reference/README.md`.
// Run: `bun tools/docs-build.ts` (in `fix`) or `bun tools/docs-build.ts --check` (in `check`).

import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, posix } from "node:path";

const REPO_BLOB = "https://github.com/appxshell/ui/blob/main";
const PUBLIC_SECTIONS = new Set(["Usage", "When not to use", "API", "Examples"]);

/** Rewrites relative Markdown links so sibling reference files resolve locally and repo docs link to GitHub. */
function rewriteLinks(md: string): string {
  return md.replaceAll(/\[([^\]]+)\]\(([^)]+)\)/g, (full, label: string, href: string) => {
    if (/^(?:https?:|mailto:|#)/.test(href)) return full;
    if (!href.includes("/") && href.endsWith(".md")) {
      return `[${label}](${href === "README.md" ? "components.md" : href})`;
    }
    const resolved = posix.normalize(posix.join("docs/reference", href));
    return `[${label}](${REPO_BLOB}/${resolved})`;
  });
}

/** Keeps the title/intro plus only the four public usage sections (Usage, When not to use, API, Examples). */
function extractPublicSections(md: string): string {
  const lines = md.replaceAll("\r\n", "\n").split("\n");
  const out: string[] = [];
  let keep = true;
  let seenH2 = false;
  for (const line of lines) {
    const h2 = /^##\s+(.+?)\s*$/.exec(line);
    if (h2) {
      seenH2 = true;
      keep = PUBLIC_SECTIONS.has(h2[1]!);
    }
    if (!seenH2 || keep) out.push(line);
  }
  return `${out.join("\n").trimEnd()}\n`;
}

function header(sourceRel: string): string {
  return `<!-- Generated from ${sourceRel} by \`bun run fix\`. Do not edit by hand. -->\n\n`;
}

export function buildSkillReferences(root: string): Map<string, string> {
  const refDir = join(root, "docs/reference");
  const files = new Map<string, string>();
  if (!existsSync(refDir)) return files;

  for (const name of readdirSync(refDir)
    .filter((f) => f.endsWith(".md"))
    .toSorted()) {
    const src = readFileSync(join(refDir, name), "utf8");
    const rel = `docs/reference/${name}`;
    if (name === "README.md") {
      files.set("components.md", header(rel) + rewriteLinks(src.replaceAll("\r\n", "\n").trimEnd()) + "\n");
    } else {
      files.set(name, header(rel) + rewriteLinks(extractPublicSections(src)));
    }
  }
  return files;
}

export function syncSkillReferences(root: string, checkOnly: boolean): string[] {
  const outDir = join(root, "skills/appxshell-ui/references");
  const expected = buildSkillReferences(root);
  const drifts: string[] = [];

  if (!checkOnly) mkdirSync(outDir, { recursive: true });

  const existing = existsSync(outDir) ? readdirSync(outDir).filter((f) => f.endsWith(".md")) : [];

  for (const name of existing) {
    if (!expected.has(name)) {
      drifts.push(`extra generated file skills/appxshell-ui/references/${name}`);
      if (!checkOnly) rmSync(join(outDir, name));
    }
  }

  for (const [name, content] of expected) {
    const dest = join(outDir, name);
    const current = existsSync(dest) ? readFileSync(dest, "utf8") : null;
    if (current !== content) {
      drifts.push(`out of date: skills/appxshell-ui/references/${name}`);
      if (!checkOnly) writeFileSync(dest, content);
    }
  }
  return drifts;
}

if (import.meta.main) {
  const root = join(import.meta.dir, "..");
  const checkOnly = process.argv.includes("--check");
  const drifts = syncSkillReferences(root, checkOnly);
  if (checkOnly && drifts.length > 0) {
    for (const d of drifts) console.error(d);
    console.error("skill references are out of date: run `bun run fix`");
    process.exit(1);
  }
}

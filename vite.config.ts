import { defineConfig } from "vite-plus";

// Format and lint for everything in the repository. NSH's TSX (ui/, kit/, gallery/) is type checked by
// `nsh check`, which knows NSH's types; tsconfig.json covers the plain TypeScript in theme/, styles/ and
// tools/.
export default defineConfig({
  fmt: {
    printWidth: 120,
    sortPackageJson: true,
    sortImports: true,
    sortTailwindcss: true,
    ignorePatterns: ["theme/app-theme.json"],
  },
  lint: {
    // NSH's JSX runtime provides exactly two globals, `<If>` and `<Each>`; they are never imported.
    globals: { If: "readonly", Each: "readonly" },
    plugins: ["eslint", "typescript", "import", "promise"],
    options: { typeAware: true, typeCheck: true },
  },
});

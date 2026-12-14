import { readdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import ts from "typescript";

const root = process.cwd();
const ignored = new Set(["node_modules", ".git", "dist", "coverage", "playwright-report", "test-results"]);

async function collectTypeScript(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (!ignored.has(entry.name)) files.push(...(await collectTypeScript(path.join(directory, entry.name))));
    } else if (entry.isFile() && entry.name.endsWith(".ts")) {
      files.push(path.join(directory, entry.name));
    }
  }
  return files;
}

const files = [
  ...(await collectTypeScript(path.join(root, "src"))),
  ...(await collectTypeScript(path.join(root, "tests"))),
  ...["vite.config.ts", "playwright.config.ts", "capacitor.config.ts"].map((file) => path.join(root, file)),
];

for (const file of files) {
  const source = await readFile(file, "utf8");
  const result = ts.transpileModule(source, {
    fileName: file,
    reportDiagnostics: true,
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
      useDefineForClassFields: true,
      verbatimModuleSyntax: true,
    },
  });
  const errors = (result.diagnostics ?? []).filter((diagnostic) => diagnostic.category === ts.DiagnosticCategory.Error);
  if (errors.length > 0) {
    const message = ts.formatDiagnosticsWithColorAndContext(errors, {
      getCurrentDirectory: () => root,
      getCanonicalFileName: (name) => name,
      getNewLine: () => "\n",
    });
    throw new Error(message);
  }
  await writeFile(file.slice(0, -3) + ".js", result.outputText, "utf8");
  await unlink(file);
}

await unlink(path.join(root, "tsconfig.json"));
const packagePath = path.join(root, "package.json");
const packageJson = JSON.parse(await readFile(packagePath, "utf8"));
delete packageJson.scripts.typecheck;
packageJson.scripts.build = "vite build";
packageJson.scripts["build:pages"] = "vite build --base=/Island-Survival-Coop/";
delete packageJson.devDependencies.typescript;
delete packageJson.devDependencies["typescript-eslint"];
await writeFile(packagePath, JSON.stringify(packageJson, null, 2) + "\n");

const vitePath = path.join(root, "vite.config.js");
let viteConfig = await readFile(vitePath, "utf8");
viteConfig = viteConfig.replaceAll("tests/unit/**/*.test.ts", "tests/unit/**/*.test.js");
await writeFile(vitePath, viteConfig);

const htmlPath = path.join(root, "index.html");
let html = await readFile(htmlPath, "utf8");
html = html.replace("/src/client/main.ts", "/src/client/main.js");
await writeFile(htmlPath, html);

const eslintConfig = [
  "export default [",
  "  {",
  "    ignores: [",
  '      "dist/**",',
  '      "node_modules/**",',
  '      "coverage/**",',
  '      "playwright-report/**",',
  '      "test-results/**",',
  "    ],",
  "  },",
  "  {",
  '    files: ["**/*.js"],',
  "    languageOptions: {",
  '      ecmaVersion: "latest",',
  '      sourceType: "module",',
  "    },",
  "    rules: {",
  '      "no-unused-vars": [',
  '        "error",',
  "        {",
  '          args: "none",',
  '          caughtErrors: "none",',
  '          varsIgnorePattern: "^_",',
  "        },",
  "      ],",
  "    },",
  "  },",
  "];",
  "",
].join("\n");
await writeFile(path.join(root, "eslint.config.js"), eslintConfig);

const workflowPath = path.join(root, ".github/workflows/quality.yml");
let workflow = await readFile(workflowPath, "utf8");
workflow = workflow.replace("          npx tsc --version\n", "");
workflow = workflow.replace("      - name: Type-check\n        run: npm run typecheck\n\n", "");
workflow = workflow.replace("    if: " + "$" + "{{ hashFiles('scripts/migrate-to-javascript.mjs') == '' }}\n", "");
await writeFile(workflowPath, workflow);

await unlink(path.join(root, ".github/workflows/migrate-to-javascript.yml"));
await unlink(path.join(root, "scripts/migrate-to-javascript.mjs"));
console.log("Converted " + files.length + " TypeScript files to JavaScript and removed TypeScript configuration.");

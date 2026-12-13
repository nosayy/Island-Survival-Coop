import tseslint from "typescript-eslint";

const restrictedImports = (group, message) => [
  "error",
  {
    patterns: [{ group, message }],
  },
];

const restrictedBrowserGlobals = [
  "error",
  { name: "window", message: "This layer must not depend on browser globals." },
  { name: "document", message: "This layer must not depend on browser globals." },
  { name: "localStorage", message: "This layer must not depend on browser storage." },
  { name: "navigator", message: "This layer must not depend on browser globals." },
];

export default tseslint.config(
  {
    ignores: [
      "dist/**",
      "node_modules/**",
      "coverage/**",
      "playwright-report/**",
      "test-results/**",
    ],
  },
  ...tseslint.configs.recommended,
  {
    files: ["src/client/**/*.ts"],
    rules: {
      "no-restricted-imports": restrictedImports(
        ["../server/**", "../../server/**"],
        "Client presentation must use shared contracts, not server internals.",
      ),
    },
  },
  {
    files: ["src/shared/**/*.ts"],
    rules: {
      "no-restricted-imports": restrictedImports(
        [
          "../client/**",
          "../../client/**",
          "../server/**",
          "../../server/**",
          "phaser",
          "@capacitor/*",
        ],
        "Shared code must remain platform-independent and cannot import client or server modules.",
      ),
      "no-restricted-globals": restrictedBrowserGlobals,
    },
  },
  {
    files: ["src/server/**/*.ts"],
    rules: {
      "no-restricted-imports": restrictedImports(
        ["../client/**", "../../client/**", "phaser", "@capacitor/*"],
        "Authoritative server code cannot depend on client rendering or device APIs.",
      ),
      "no-restricted-globals": restrictedBrowserGlobals,
    },
  },
);

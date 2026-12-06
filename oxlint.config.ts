import cloudflare from "@cloudflare/oxlint-config";
import { defineConfig } from "oxlint";
import antiSlopEffect from "./tools/oxlint/anti-slop/effect/index.ts";

// The preset's nkzw `quality` plugin carries most anti-slop rules. These are
// the vendored ones it leaves out.
const antiSlopExtras = [
  "no-module-mocking",
  "no-runtime-typeof",
  "no-shape-in-symbol-names",
  "no-unknown-parameters",
  "require-readable-spacing",
  "require-safety-comment-for-type-assertion",
];

export default defineConfig({
  ...cloudflare,
  ignorePatterns: [
    ...(cloudflare.ignorePatterns ?? []),
    "tools/oxlint/anti-slop/**",
    "**/dist/**",
    "**/generated/**",
    ".agents/**",
    ".codex/**",
  ],
  jsPlugins: [
    ...(cloudflare.jsPlugins ?? []),
    {
      name: "anti-slop-effect",
      specifier: "./tools/oxlint/anti-slop/effect/index.ts",
    },
    { name: "anti-slop", specifier: "./tools/oxlint/anti-slop/index.ts" },
  ],
  rules: {
    ...cloudflare.rules,
    "oxc/no-accumulating-spread": "error",
    ...Object.fromEntries(
      antiSlopExtras.map((name) => [`anti-slop/${name}`, "error"]),
    ),
    ...Object.fromEntries(
      Object.keys(antiSlopEffect.rules).map((name) => [
        `anti-slop-effect/${name}`,
        "error",
      ]),
    ),
    "anti-slop/no-runtime-typeof": ["error", { allowInTypeGuards: true }],
    // Effect is imported one module at a time (`import * as Effect from
    // "effect/Effect"`). Its `effect` barrel defeats tree shaking and would add
    // most of the library to the panel bundle.
    "import/no-namespace": ["error", { ignore: ["effect/*"] }],
    // ESLint runs Unicorn's version; this port also reports closures over
    // Svelte component state.
    "unicorn/consistent-function-scoping": "off",
    "@typescript-eslint/array-type": "off", // Temporary during migration
    "typescript/no-unsafe-type-assertion": "off", // Temporary during migration
    "typescript/no-unnecessary-type-assertion": "off", // Temporary during migration
    "typescript/no-non-null-assertion": "off", // Temporary during migration
    "typescript/consistent-type-imports": "off", // Temporary during migration
    "import/consistent-type-specifier-style": "off", // Temporary during migration
    eqeqeq: "off", // Temporary during migration
    "unicorn/prefer-number-properties": "off", // Temporary during migration
    "no-promise-executor-return": "off", // Temporary during migration
    "prefer-promise-reject-errors": "off", // Temporary during migration
    "typescript/no-unsafe-assignment": "off", // Temporary during migration
    "typescript/no-unsafe-return": "off", // Temporary during migration
    "unicorn/catch-error-name": "off", // Temporary during migration
    "@nkzw/no-instanceof": "off", // Temporary during migration
  },
  overrides: [
    ...(cloudflare.overrides ?? []),
    {
      // Helpers under tests/ are test code too, so they get the preset's test
      // relaxations.
      files: ["tests/**"],
      rules: {
        "typescript/no-explicit-any": "off",
        "typescript/no-non-null-assertion": "off",
        "typescript/no-unsafe-argument": "off",
        "typescript/no-unsafe-assignment": "off",
        "typescript/no-unsafe-member-access": "off",
        "typescript/only-throw-error": "off",
        "typescript/unbound-method": "off",
      },
    },
    {
      // Build scripts print what they did.
      files: ["scripts/**"],
      rules: { "no-console": "off" },
    },
    {
      // Svelte compiles runes and store subscriptions such as $updates away,
      // so they are not imported.
      files: ["**/*.svelte"],
      globals: {
        $bindable: "readonly",
        $derived: "readonly",
        $effect: "readonly",
        $host: "readonly",
        $inspect: "readonly",
        $props: "readonly",
        $state: "readonly",
        $updates: "readonly",
      },
    },
  ],
});

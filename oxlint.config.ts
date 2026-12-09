import cloudflare from "@cloudflare/oxlint-config";
import { defineConfig } from "oxlint";
import antiSlopEffect from "./tools/oxlint/anti-slop/effect/index.ts";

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
    "no-empty": ["error", { allowEmptyCatch: true }],
    "unicorn/prefer-number-properties": ["error", { checkNaN: false }],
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
    "import/no-namespace": ["error", { ignore: ["effect/*"] }],
    "unicorn/consistent-function-scoping": "off",
  },
  overrides: [
    ...(cloudflare.overrides ?? []),
    {
      files: ["tests/**"],
      rules: {
        "typescript/no-explicit-any": "off",
        "typescript/no-non-null-assertion": "off",
        "typescript/no-unsafe-argument": "off",
        "typescript/no-unsafe-assignment": "off",
        "typescript/no-unsafe-member-access": "off",
        "typescript/only-throw-error": "off",
        "prefer-promise-reject-errors": "off",
        "typescript/unbound-method": "off",
      },
    },
    {
      files: ["scripts/**"],
      rules: { "no-console": "off" },
    },
    {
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

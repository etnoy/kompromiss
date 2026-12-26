import js from "@eslint/js";
import antiSlop from "./tools/oxlint/anti-slop/index.ts";
import antiSlopEffect from "./tools/oxlint/anti-slop/effect/index.ts";
import stylistic from "@stylistic/eslint-plugin";
import prettier from "eslint-config-prettier/flat";
import svelte from "eslint-plugin-svelte";
import eslintPluginUnicorn from "eslint-plugin-unicorn";
import globals from "globals";
import typescriptEslint from "typescript-eslint";
import oxlintConfig from "./oxlint.config.ts";
import noComments from "./scripts/eslint-no-comments.mjs";

const typescriptFiles = [
  "custom_components/kompromiss/frontend/src/**/*.ts",
  "tests/frontend/src/**/*.ts",
  "scripts/*.ts",
];
const svelteFiles = ["custom_components/kompromiss/frontend/src/**/*.svelte"];
const sourceFiles = [...typescriptFiles, ...svelteFiles];

export default typescriptEslint.config([
  eslintPluginUnicorn.configs.recommended,
  js.configs.recommended,
  typescriptEslint.configs.recommended,
  svelte.configs.recommended,
  svelte.configs.prettier,
  prettier,
  {
    ignores: [
      "eslint.config.mjs",
      "custom_components/kompromiss/frontend/dist/**",
    ],
  },
  {
    files: sourceFiles,
    plugins: { "@stylistic": stylistic },
    languageOptions: {
      parserOptions: {
        project: "tsconfig.json",
        tsconfigRootDir: import.meta.dirname,
        extraFileExtensions: [".svelte"],
      },
    },
    rules: {
      "@stylistic/lines-between-class-members": [
        "error",
        {
          enforce: [
            { blankLine: "always", prev: "method", next: "*" },
            { blankLine: "always", prev: "*", next: "method" },
          ],
        },
      ],
      "no-restricted-syntax": [
        "error",
        {
          selector:
            ":matches(Program, SvelteScriptElement) > :not(ImportDeclaration) ~ ImportDeclaration",
          message: "Keep imports at the top of the script.",
        },
      ],
      "@typescript-eslint/await-thenable": "error",
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/no-misused-promises": "error",
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
        },
      ],
      "@typescript-eslint/require-array-sort-compare": "error",
      "@typescript-eslint/require-await": "error",
      "@typescript-eslint/switch-exhaustiveness-check": [
        "error",
        { considerDefaultExhaustiveForUnions: true },
      ],
      curly: ["error", "all"],
      "no-else-return": "error",
      "no-empty": ["error", { allowEmptyCatch: true }],
      "no-unneeded-ternary": "error",
      "object-shorthand": ["error", "always"],
      "unicorn/class-reference-in-static-methods": [
        "error",
        { preferThis: false, preferSuper: false },
      ],
      "unicorn/catch-error-name": ["error", { ignore: ["^cause$"] }],
      "unicorn/consistent-boolean-name": "off",
      "unicorn/consistent-class-member-order": "off",
      "unicorn/filename-case": "off",
      "unicorn/import-style": "off",
      "unicorn/max-nested-calls": "off",
      "unicorn/name-replacements": "off",
      "unicorn/no-array-sort": "off",
      "unicorn/no-break-in-nested-loop": "off",
      "unicorn/no-computed-property-existence-check": "off",
      "unicorn/no-declarations-before-early-exit": "off",
      "unicorn/no-for-loop": "off",
      "unicorn/no-non-function-verb-prefix": "off",
      "unicorn/no-null": "off",
      "unicorn/no-unnecessary-global-this": "off",
      "unicorn/no-thenable": "off",
      "unicorn/no-top-level-assignment-in-function": "off",
      "unicorn/no-unsafe-property-key": "off",
      "unicorn/no-unreadable-for-of-expression": "off",
      "unicorn/no-unreadable-object-destructuring": "off",
      "unicorn/prefer-await": "off",
      "unicorn/prefer-event-target": "off",
      "unicorn/prefer-iterator-helpers": "off",
      "unicorn/prefer-iterator-to-array": "off",
      "unicorn/prefer-module": "off",
      "unicorn/prefer-private-class-fields": "off",
      "unicorn/prefer-promise-with-resolvers": "off",
      "unicorn/prefer-query-selector": "off",
      "unicorn/prefer-scoped-selector": "off",
      "unicorn/prefer-simple-condition-first": "off",
      "unicorn/prefer-structured-clone": "off",
      "unicorn/prefer-top-level-await": "off",
      "unicorn/require-array-sort-compare": "off",
    },
  },
  {
    files: [...sourceFiles, "tests/frontend/**/*.ts", "scripts/*.mjs"],
    plugins: {
      "anti-slop": antiSlop,
      "anti-slop-effect": antiSlopEffect,
      kompromiss: noComments,
    },
    rules: {
      ...Object.fromEntries(
        Object.keys(antiSlop.rules).map((name) => [
          `anti-slop/${name}`,
          "error",
        ]),
      ),
      ...Object.fromEntries(
        Object.keys(antiSlopEffect.rules).map((name) => [
          `anti-slop-effect/${name}`,
          "error",
        ]),
      ),
      "anti-slop/no-runtime-typeof": ["error", { allowInTypeGuards: true }],
      "kompromiss/no-comments": "error",
      "unicorn/no-nested-ternary": "error",
    },
  },
  {
    files: svelteFiles,
    languageOptions: {
      parserOptions: { parser: typescriptEslint.parser },
    },
    rules: {
      "@stylistic/padding-line-between-statements":
        oxlintConfig.rules["@stylistic/padding-line-between-statements"],
    },
  },
  {
    files: ["custom_components/kompromiss/frontend/src/**/*.{ts,svelte}"],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ["tests/frontend/src/**/*.ts", "scripts/*.{ts,mjs}"],
    languageOptions: { globals: globals.node },
  },
]);

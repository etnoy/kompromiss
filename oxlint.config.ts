import cloudflare from "@cloudflare/oxlint-config";
import { defineConfig } from "oxlint";

const structure = ["function", "class", "interface", "type", "export"];
const multilineBindings = [
  "multiline-const",
  "multiline-let",
  "multiline-var",
  "multiline-using",
];
const moduleStatement = { selector: "Program > :not(ImportDeclaration)" };
const singlelineBinding = {
  selector: "VariableDeclaration",
  lineMode: "singleline",
};
const rune = (name: string) => ({
  selector: `Program > VariableDeclaration:matches([declarations.0.init.callee.name="${name}"], [declarations.0.init.callee.object.name="${name}"])`,
});

const statementSpacing = [
  { blankLine: "always", prev: "import", next: "*" },
  { blankLine: "always", prev: "*", next: moduleStatement },
  { blankLine: "always", prev: moduleStatement, next: "*" },
  { blankLine: "always", prev: "*", next: structure },
  { blankLine: "always", prev: structure, next: "*" },
  { blankLine: "always", prev: "*", next: multilineBindings },
  { blankLine: "always", prev: multilineBindings, next: "*" },
  {
    blankLine: "always",
    prev: "*",
    next: ["return", "if", "switch", "try", "for", "while", "do"],
  },
  { blankLine: "always", prev: "block-like", next: "*" },
  { blankLine: "any", prev: "import", next: "import" },
  { blankLine: "any", prev: singlelineBinding, next: singlelineBinding },
  { blankLine: "any", prev: "function-overload", next: "function-overload" },
  { blankLine: "always", prev: rune("$props"), next: "*" },
  {
    blankLine: "always",
    prev: rune("$state"),
    next: [rune("$props"), rune("$derived")],
  },
  {
    blankLine: "always",
    prev: rune("$derived"),
    next: [rune("$props"), rune("$state")],
  },
];

export default defineConfig({
  ...cloudflare,
  jsPlugins: [
    ...(cloudflare.jsPlugins ?? []),
    { name: "@stylistic", specifier: "@stylistic/eslint-plugin" },
  ],
  rules: {
    ...cloudflare.rules,
    "@stylistic/padding-line-between-statements": [
      "error",
      ...statementSpacing,
    ],
    "no-empty": ["error", { allowEmptyCatch: true }],
    "unicorn/prefer-number-properties": ["error", { checkNaN: false }],
    "import/no-namespace": ["error", { ignore: ["effect/*"] }],
    "unicorn/consistent-function-scoping": "off",
  },
  overrides: [
    ...(cloudflare.overrides ?? []),
    {
      files: ["tests/**"],
      rules: { "prefer-promise-reject-errors": "off" },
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
      },
    },
  ],
});

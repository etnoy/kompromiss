import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import * as Schema from "effect/Schema";

const packageRoot = new URL("../node_modules/kumo-svelte/", import.meta.url);

const { version } = Schema.decodeUnknownSync(
  Schema.Struct({ version: Schema.String }),
)(JSON.parse(await readFile(new URL("package.json", packageRoot), "utf8")));

const source = await readFile(
  new URL("src/lib/styles.css", packageRoot),
  "utf8",
);

const tailwindImport = '@import "tailwindcss";\n';

const docsStart =
  "/* ==========================================================================\n   Kumo Docs Global Styles";

const lightTokens = ':root,\n  [data-theme="kumo"] {';

for (const marker of [tailwindImport, docsStart, lightTokens]) {
  if (!source.includes(marker)) {
    throw new Error(
      `kumo-svelte ${version} changed its styles; update scripts/sync-kumo-styles.ts.`,
    );
  }
}

const trimmed = source
  .slice(0, source.indexOf(docsStart))
  .replace(tailwindImport, "")
  .replace(lightTokens, ':root,\n  :host,\n  [data-theme="kumo"] {')
  .trimEnd();

await writeFile(
  fileURLToPath(
    new URL(
      "../custom_components/kompromiss/frontend/src/lib/styles/kumo.css",
      import.meta.url,
    ),
  ),
  `/* Generated from kumo-svelte@${version} by scripts/sync-kumo-styles.ts. Do not edit. */\n${trimmed}\n`,
);

console.log(`Synced Kumo styles from kumo-svelte@${version}`);

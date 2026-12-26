import { realpathSync } from "node:fs";
import { readFile, readdir, writeFile, mkdir, rm } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { format, resolveConfig } from "prettier";
import { build } from "esbuild";
import type { Plugin } from "esbuild";
import { compile, compileModule } from "svelte/compiler";
import { compile as compileTailwind, optimize } from "@tailwindcss/node";
import { Scanner } from "@tailwindcss/oxide";

const root = fileURLToPath(new URL("../", import.meta.url));

const kumoRoot = realpathSync(
  fileURLToPath(new URL("../node_modules/kumo-svelte/", import.meta.url)),
);

async function tailwindStylesheet(path: string) {
  const base = dirname(path);

  const compiler = await compileTailwind(await readFile(path, "utf8"), {
    base,
    from: path,
    onDependency: () => {},
  });

  const sources =
    compiler.root === "none" || compiler.root === null
      ? []
      : [{ ...compiler.root, negated: false }];

  const scanner = new Scanner({ sources: [...sources, ...compiler.sources] });

  return optimize(compiler.build(scanner.scan()), { minify: false }).code;
}

const sveltePlugin: Plugin = {
  name: "svelte",
  setup(builder) {
    builder.onResolve(
      { filter: /^(?:\.\.\/)+dist\// },
      ({ path, importer }) => {
        if (!importer.includes("/kumo-svelte/")) {
          return;
        }

        return path.endsWith("/dist/components/tooltip/index.js")
          ? { path: "tooltip", namespace: "kumo-tooltip" }
          : { path: resolve(kumoRoot, path.replace(/^(?:\.\.\/)+/, "")) };
      },
    );

    builder.onLoad({ filter: /.*/, namespace: "kumo-tooltip" }, () => ({
      contents: [
        'export { default as Tooltip } from "./Tooltip.svelte";',
        'export { default as TooltipProvider } from "./TooltipProvider.svelte";',
      ].join("\n"),
      resolveDir: resolve(
        root,
        "custom_components/kompromiss/frontend/src/lib/components/kumo",
      ),
      loader: "js",
    }));

    builder.onLoad({ filter: /\.svelte$/ }, async ({ path }) => {
      const source = await readFile(path, "utf8");

      const compiled = compile(source, {
        filename: path,
        generate: "client",
        css: "injected",
      });

      return { contents: compiled.js.code, loader: "js" };
    });

    builder.onLoad({ filter: /\.svelte\.js$/ }, async ({ path }) => {
      const compiled = compileModule(await readFile(path, "utf8"), {
        filename: path,
        generate: "client",
      });

      return { contents: compiled.js.code, loader: "js" };
    });

    builder.onLoad({ filter: /[/\\]app\.css$/ }, async ({ path }) => ({
      contents: await tailwindStylesheet(path),
      loader: "text",
    }));
  },
};

const bundles = new Map<string, Array<string>>([
  ["kompromiss-panel.ts", []],
  ["kompromiss-card.ts", ["./card-view.js"]],
  ["card-view.ts", []],
]);

const check = process.argv.includes("--check");
const frontend = "custom_components/kompromiss/frontend";
const dist = resolve(root, frontend, "dist");
const stale: Array<string> = [];

if (check) {
  const expected = new Set(
    [...bundles.keys()].map((name) => name.replace(/\.ts$/, ".js")),
  );

  for (const entry of await readdir(dist).catch(() => [])) {
    if (!expected.has(entry)) {
      stale.push(`Unexpected asset: ${frontend}/dist/${entry}`);
    }
  }
} else {
  await rm(dist, { recursive: true, force: true });
  await mkdir(dist, { recursive: true });
}

for (const [name, external] of bundles) {
  const relative = `${frontend}/dist/${name.replace(/\.ts$/, ".js")}`;

  const bundle = await build({
    entryPoints: [resolve(root, frontend, "src", name)],
    bundle: true,
    format: "esm",
    target: "es2023",
    write: false,
    legalComments: "inline",
    conditions: ["svelte", "browser"],
    external,
    loader: { ".css": "text" },
    plugins: [sveltePlugin],
  });

  const banner = `// Generated from ${frontend}/src/${name} by pnpm run build. Do not edit.\n`;
  const options = await resolveConfig(resolve(root, relative));

  const content = await format(banner + bundle.outputFiles[0].text, {
    ...options,
    filepath: relative,
  });

  if (check) {
    const current = await readFile(resolve(root, relative), "utf8").catch(
      () => "",
    );

    if (current !== content) {
      stale.push(relative);
    }
  } else {
    await writeFile(resolve(root, relative), content);
  }
}

if (stale.length > 0) {
  throw new Error(
    `Committed frontend assets are missing, stale or unexpected. Run pnpm run build and commit frontend/dist alongside the TypeScript sources:\n${stale.join("\n")}`,
  );
}

console.log(
  check
    ? "Committed frontend assets match their TypeScript sources."
    : "Built the frontend bundles.",
);

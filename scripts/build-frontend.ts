import { execFileSync } from "node:child_process";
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
const testsOnly = process.argv.includes("--tests-only");

if (check && testsOnly) {
  throw new Error("Use either --check or --tests-only");
}

execFileSync(
  process.execPath,
  [
    resolve(root, "node_modules/typescript/bin/tsc"),
    "--project",
    resolve(root, "tsconfig.json"),
  ],
  { cwd: root, stdio: "inherit" },
);

execFileSync(
  process.execPath,
  [
    resolve(root, "node_modules/svelte-check/bin/svelte-check"),
    "--tsconfig",
    resolve(root, "tsconfig.json"),
    "--fail-on-warnings",
  ],
  { cwd: root, stdio: "inherit" },
);

const stale: Array<string> = [];

for (const directory of [
  "custom_components/kompromiss/frontend/src",
  "tests/frontend/src",
]) {
  const tests = directory === "tests/frontend/src";

  if ((check && tests) || (testsOnly && !tests)) {
    continue;
  }

  const destination = tests
    ? "tests/frontend/generated"
    : "custom_components/kompromiss/frontend/dist";

  const filenames = await readdir(resolve(root, directory), {
    recursive: true,
  });

  const sources = filenames
    .filter(
      (name) =>
        (name.endsWith(".ts") && !name.endsWith(".d.ts")) ||
        name.endsWith(".json"),
    )
    .sort();

  if (check) {
    const expected = new Set(
      sources.map((name) => name.replace(/\.ts$/, ".js")),
    );

    for (const name of sources) {
      for (
        let parent = dirname(name);
        parent !== ".";
        parent = dirname(parent)
      ) {
        expected.add(parent);
      }
    }

    const existing = await readdir(resolve(root, destination), {
      recursive: true,
    }).catch(() => []);

    for (const entry of existing) {
      if (!expected.has(entry)) {
        stale.push(`Unexpected asset: ${destination}/${entry}`);
      }
    }
  } else {
    await rm(resolve(root, destination), { recursive: true, force: true });
  }

  for (const name of sources) {
    const source = `${directory}/${name.replace(/\.ts$/, ".js")}`;
    const relative = `${destination}/${name.replace(/\.ts$/, ".js")}`;

    let emitted = await readFile(
      name.endsWith(".json")
        ? resolve(root, directory, name)
        : resolve(root, "build/typescript", source),
      "utf8",
    );

    if (!tests && bundles.has(name)) {
      const bundle = await build({
        entryPoints: [resolve(root, directory, name)],
        bundle: true,
        format: "esm",
        target: "es2023",
        write: false,
        legalComments: "inline",
        conditions: ["svelte", "browser"],
        external: bundles.get(name),
        loader: { ".css": "text" },
        plugins: [sveltePlugin],
      });

      emitted = bundle.outputFiles[0].text;
    }

    if (tests) {
      emitted = emitted.replaceAll(
        '"@kompromiss/',
        '"../../../custom_components/kompromiss/frontend/dist/',
      );
    }

    const banner = name.endsWith(".json")
      ? ""
      : `// Generated from ${directory}/${name} by pnpm run build. Do not edit.\n`;

    const options = await resolveConfig(resolve(root, relative));

    const content = await format(banner + emitted, {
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
      await mkdir(dirname(resolve(root, relative)), { recursive: true });
      await writeFile(resolve(root, relative), content);
    }
  }
}

if (stale.length > 0) {
  throw new Error(
    `Committed frontend assets are missing, stale or unexpected. Run pnpm run build and commit frontend/dist alongside the TypeScript sources:\n${stale.join("\n")}`,
  );
}

let message = "Built frontend and test JavaScript from strict TypeScript.";

if (check) {
  message = "Committed frontend assets match their TypeScript sources.";
} else if (testsOnly) {
  message = "Built test JavaScript without changing committed frontend assets.";
}

console.log(message);

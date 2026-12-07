// Compile strict TypeScript and refresh or verify the assets shipped to HA/HACS.
import { execFileSync } from "node:child_process";
import { realpathSync } from "node:fs";
import { readFile, readdir, writeFile, mkdir, rm } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { format, resolveConfig } from "prettier";
import { build, type Plugin } from "esbuild";
import { compile, compileModule } from "svelte/compiler";
import { compile as compileTailwind, optimize } from "@tailwindcss/node";
import { Scanner } from "@tailwindcss/oxide";

const root = fileURLToPath(new URL("../", import.meta.url));

// pnpm links packages; resolve the real directory so Kumo's own dependencies
// resolve from its node_modules.
const kumoRoot = realpathSync(
  fileURLToPath(new URL("../node_modules/kumo-svelte/", import.meta.url)),
);

// Compiles the panel stylesheet with Tailwind. The result is injected into the
// panel's shadow root as text.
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
    // kumo-svelte publishes components that import `../../../../dist/...`,
    // which only resolves inside its own repository. Map them into the package.
    builder.onResolve(
      { filter: /^(?:\.\.\/)+dist\// },
      ({ path, importer }) => {
        if (!importer.includes("/kumo-svelte/")) {
          return;
        }

        // Kumo's tooltip portals to document.body, outside the panel's shadow
        // root, so it could never be styled there. A passthrough replaces it
        // and keeps bits-ui and floating-ui out of the bundle.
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

    // Dependencies such as bits-ui ship runes in `.svelte.js` modules.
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

// Entry points Home Assistant loads, and the modules each one leaves to load
// at runtime. The card loader is fetched on every page, so it imports the
// card's contents, with Svelte and Effect, only when a dashboard shows it.
const bundles = new Map<string, string[]>([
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

// Svelte templates participate in the same strict checks as TypeScript modules.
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

const stale: string[] = [];

for (const directory of [
  "custom_components/kompromiss/frontend/src",
  "tests/frontend/src",
]) {
  const tests = directory === "tests/frontend/src";

  // Ignored test output is generated separately. A clean checkout check compares
  // only the committed runtime assets and never rewrites them.
  if ((check && tests) || (testsOnly && !tests)) {
    continue;
  }

  const destination = tests
    ? "tests/frontend/generated"
    : "custom_components/kompromiss/frontend/dist";

  const filenames = await readdir(resolve(root, directory), {
    recursive: true,
  });

  // TypeScript modules compile to .js; JSON modules (the panel text) ship as-is
  // so the compiled modules can import them.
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
        // Stylesheets are injected into the element's shadow root as text.
        loader: { ".css": "text" },
        plugins: [sveltePlugin],
      });

      emitted = bundle.outputFiles![0].text;
    }

    // Tests import the exact committed modules installed by HA.
    if (tests) {
      emitted = emitted.replaceAll(
        '"@kompromiss/',
        '"../../../custom_components/kompromiss/frontend/dist/',
      );
    }

    // JSON has no comments, so copied JSON modules carry no banner.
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

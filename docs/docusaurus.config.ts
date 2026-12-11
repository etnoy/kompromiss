import type { Config, LoadContext, Plugin } from "@docusaurus/types";
import type * as Preset from "@docusaurus/preset-classic";
import type { PrismTheme } from "prism-react-renderer";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";

// Where the site is served. Change it together with `domains` in
// cloudflare.config.ts when the docs get a custom domain.
const siteUrl =
  process.env.DOCS_SITE_URL ?? "https://kompromiss-docs.jogenfors.workers.dev";

// One dark code theme for both color modes, in the site's warm palette.
const codeTheme: PrismTheme = {
  plain: { color: "#f5f2ed", backgroundColor: "#2b2724" },
  styles: [
    {
      types: ["comment", "prolog", "doctype", "cdata"],
      style: { color: "#aaa198" },
    },
    { types: ["punctuation", "operator"], style: { color: "#d8d2cb" } },
    {
      types: ["property", "tag", "boolean", "number", "constant", "symbol"],
      style: { color: "#ffab7a" },
    },
    {
      types: ["selector", "attr-name", "string", "char", "builtin", "inserted"],
      style: { color: "#f2cf86" },
    },
    {
      types: ["atrule", "attr-value", "keyword"],
      style: { color: "#ff8a5c" },
    },
    { types: ["function", "class-name"], style: { color: "#f6c28b" } },
  ],
};

// The site is an ES module package, so webpack would parse the generated
// `.docusaurus/*.js` files as strict ESM and leave their
// `require.resolveWeak` calls unresolved. Let webpack detect their format.
function generatedFilesAsAutoModules({
  generatedFilesDir,
}: LoadContext): Plugin {
  return {
    name: "generated-files-as-auto-modules",
    configureWebpack() {
      return {
        module: {
          rules: [
            {
              test: /\.js$/,
              include: generatedFilesDir,
              type: "javascript/auto",
            },
          ],
        },
      };
    },
  };
}

const config: Config = {
  title: "Kompromiss",
  tagline: "Heat pump planning for Home Assistant",
  favicon: "img/icon-256.png",
  url: siteUrl,
  baseUrl: "/",
  organizationName: "etnoy",
  projectName: "kompromiss",
  trailingSlash: false,
  onBrokenLinks: "throw",
  onBrokenAnchors: "throw",
  markdown: { hooks: { onBrokenMarkdownLinks: "throw" } },
  i18n: { defaultLocale: "en", locales: ["en"] },
  plugins: [generatedFilesAsAutoModules],
  presets: [
    [
      "@docusaurus/preset-classic",
      {
        docs: {
          sidebarPath: "./sidebars.ts",
          routeBasePath: "/",
          showLastUpdateTime: true,
          editUrl: "https://github.com/etnoy/kompromiss/tree/main/docs/",
          remarkPlugins: [remarkMath],
          rehypePlugins: [rehypeKatex],
        },
        blog: false,
        theme: {
          customCss: [
            "./node_modules/katex/dist/katex.min.css",
            "./src/css/custom.css",
          ],
        },
      } satisfies Preset.Options,
    ],
  ],
  themeConfig: {
    image: "img/icon-256.png",
    colorMode: {
      defaultMode: "light",
      disableSwitch: false,
      respectPrefersColorScheme: true,
    },
    navbar: {
      title: "Kompromiss",
      logo: { alt: "", src: "img/icon.svg" },
      items: [
        {
          href: "https://github.com/etnoy/kompromiss",
          label: "GitHub",
          position: "right",
        },
      ],
    },
    footer: {
      copyright:
        "Kompromiss is free software under the GNU Affero General Public License v3.0.",
    },
    prism: {
      additionalLanguages: ["bash", "yaml"],
      theme: codeTheme,
      darkTheme: codeTheme,
    },
  } satisfies Preset.ThemeConfig,
};

export default config;

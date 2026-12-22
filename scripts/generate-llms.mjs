// Generates build/client/llms.txt (https://llmstxt.org): the site summarized for language
// models, each page linked with its title and description in its own language.
// Run as part of `npm run build` (after `react-router build` and flattening), since it reads
// the titles and descriptions from the prerendered pages.

import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { SITE_URL, routes } from "../site.config.mjs";

const CLIENT_DIR = fileURLToPath(new URL("../build/client/", import.meta.url));
const ZDESK_REPO = "https://github.com/andrewtheguy/zdesk";
const WLSHARE_REPO = "https://github.com/andrewtheguy/wlshare";

const LOCALES = [
  { prefix: "", heading: "English" },
  { prefix: "/zh-CN", heading: "简体中文 (Simplified Chinese)" },
  { prefix: "/zh-TW", heading: "繁體中文 (Traditional Chinese)" },
];

function decode(text) {
  return text
    .replace(/&#x([0-9a-f]+);/gi, (_, h) =>
      String.fromCodePoint(parseInt(h, 16)),
    )
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

// The prerendered page's title and description; `/` is `index.html`, `/a/b` is `a/b.html`.
async function page(path) {
  const file = path.endsWith("/") ? `${path}index.html` : `${path}.html`;
  const html = await readFile(`${CLIENT_DIR}${file.slice(1)}`, "utf8");
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
  const description = html.match(
    /<meta name="description" content="([^"]*)"/,
  )?.[1];
  if (!title || !description) {
    throw new Error(`${file} has no title or description`);
  }
  return {
    url: `${SITE_URL}${path}`,
    title: decode(title),
    description: decode(description),
  };
}

const pages = await Promise.all(routes.map(({ path }) => page(path)));
// A locale's pages are its home (`/zh-CN`) and the pages under it (`/zh-CN/demo`); English has the rest.
const localeOf = (url) =>
  LOCALES.findLast(
    ({ prefix }) =>
      url === `${SITE_URL}${prefix}` || url.startsWith(`${SITE_URL}${prefix}/`),
  );
const home = pages[0];

const sections = LOCALES.map((locale) => {
  const links = pages
    .filter((p) => localeOf(p.url) === locale)
    .map((p) => `- [${p.title}](${p.url}): ${p.description}`);
  return `## ${locale.heading}\n\n${links.join("\n")}`;
});

const text = `# zDesk

> ${home.description}

zDesk and wlshare are open source under the MIT license. Every page of this site is in English, Simplified Chinese and Traditional Chinese.

${sections.join("\n\n")}

## Full text

- [llms-full.txt](${SITE_URL}/llms-full.txt): every page of this site in all three languages, as Markdown in one file.

## Source code

- [zDesk on GitHub](${ZDESK_REPO}): the gateway's source, releases and issues.
- [wlshare on GitHub](${WLSHARE_REPO}): the VNC server's source, releases and issues.
`;

await writeFile(`${CLIENT_DIR}llms.txt`, text);
console.log(
  `Generated llms.txt with ${pages.length} pages -> ${CLIENT_DIR}llms.txt`,
);

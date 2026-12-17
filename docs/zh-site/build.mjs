#!/usr/bin/env node
// Builds the Chinese documentation site that GitHub Pages serves for this
// fork: README.zh-CN.md rendered to one styled page, with relative file links
// rewritten to the repository, so the site needs no copy of the sources.
//
//   npm ci --prefix docs/zh-site
//   node docs/zh-site/build.mjs          # writes _site/index.html
//
// FREEFALL_SITE_OUT overrides the output folder (tests, local previews).
import MarkdownIt from "markdown-it";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..", "..");
const OUT = process.env.FREEFALL_SITE_OUT
  ? resolve(process.env.FREEFALL_SITE_OUT)
  : join(ROOT, "_site");

const REPO = "gztcode/freefall";
const REPO_URL = `https://github.com/${REPO}`;
const BLOB = `${REPO_URL}/blob/main`;
const RAW = `https://raw.githubusercontent.com/${REPO}/main`;
const WIKI = `${REPO_URL}/wiki`;
const EN_README = `${REPO_URL}/blob/main/README.md`;

// GitHub-flavoured heading ids, close enough for in-page links: lowercase,
// punctuation dropped, spaces to dashes, CJK kept.
function slug(text) {
  return text
    .trim()
    .toLowerCase()
    .replace(/[`*_~[\]()]/g, "")
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-");
}

function headingIds(md) {
  md.core.ruler.push("heading_ids", (state) => {
    const used = new Map();
    for (let i = 0; i < state.tokens.length; i += 1) {
      const token = state.tokens[i];
      if (token.type !== "heading_open") continue;
      const inline = state.tokens[i + 1];
      const base = slug(inline?.content ?? "");
      if (!base) continue;
      const seen = used.get(base) ?? 0;
      used.set(base, seen + 1);
      token.attrSet("id", seen === 0 ? base : `${base}-${seen}`);
    }
  });
  return md;
}

const md = headingIds(
  new MarkdownIt({ html: true, linkify: true, typographer: false, breaks: false }),
);

// Relative paths mean "a file in this repository" once the README becomes a
// web page: images come from the raw host so they render without a clone,
// documents and folders link to the GitHub blob view.
function rewriteLinks(html) {
  return html
    .replace(/(src|href)="assets\//g, `$1="${RAW}/assets/`)
    // <picture><source srcset="assets/..."> has one or more URLs in one attribute.
    .replace(/(srcset|data-srcset)="([^"]*)"/g, (whole, attr, value) => {
      const urls = value
        .split(",")
        .map((part) => part.replace(/^(\s*)assets\//, `$1${RAW}/assets/`))
        .join(",");
      return `${attr}="${urls}"`;
    })
    .replace(/href="(README\.md)"/g, `href="${REPO_URL}"`)
    .replace(/href="README\.zh-CN\.md"/g, `href="${REPO_URL}"`)
    .replace(/href="(?!https?:|#|mailto:)([^"]+\.(?:md|toml|sh|py|swift|rs|json|yml|yaml))"/g, `href="${BLOB}/$1"`)
    .replace(/href="(?!https?:|#|mailto:)(LICENSE)"/g, `href="${BLOB}/$1"`);
}

const STYLE = `
:root{color-scheme:light dark;--bg:#fff;--fg:#1f2328;--muted:#59636e;--line:#d1d9e0;--code:#f6f8fa;--link:#0969da;--card:#f6f8fa}
@media (prefers-color-scheme:dark){:root{--bg:#0d1117;--fg:#e6edf3;--muted:#9198a1;--line:#3d444d;--code:#151b23;--link:#4493f8;--card:#151b23}}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.75 -apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans CJK SC",sans-serif}
a{color:var(--link);text-decoration:none}
a:hover{text-decoration:underline}
header{border-bottom:1px solid var(--line);background:var(--card);position:sticky;top:0;z-index:2;backdrop-filter:saturate(180%) blur(8px)}
nav{max-width:920px;margin:0 auto;padding:12px 24px;display:flex;flex-wrap:wrap;gap:16px;align-items:center;font-size:14px}
nav .brand{font-weight:700;margin-right:auto;color:var(--fg)}
main{max-width:920px;margin:0 auto;padding:16px 24px 64px}
h1,h2,h3,h4{line-height:1.3;margin:1.8em 0 .6em}
h1:first-of-type{margin-top:.4em}
h1{font-size:1.9em;padding-bottom:.3em;border-bottom:1px solid var(--line)}
h2{font-size:1.45em;padding-bottom:.25em;border-bottom:1px solid var(--line)}
h3{font-size:1.2em}
img{max-width:100%;height:auto}
p{margin:0 0 1em}
code{font-family:ui-monospace,SFMono-Regular,SF Mono,Menlo,Consolas,monospace;font-size:85%;background:var(--code);padding:.2em .4em;border-radius:6px}
pre{background:var(--code);padding:14px 16px;border-radius:8px;overflow-x:auto;border:1px solid var(--line)}
pre code{background:none;padding:0;font-size:85%}
blockquote{margin:0 0 1em;padding:0 1em;color:var(--muted);border-left:4px solid var(--line)}
table{border-collapse:collapse;width:100%;margin:0 0 1em;display:block;overflow-x:auto}
th,td{border:1px solid var(--line);padding:6px 12px;text-align:left}
th{background:var(--card)}
hr{border:0;border-top:1px solid var(--line);margin:2em 0}
ul,ol{padding-left:1.6em;margin:0 0 1em}
li{margin:.25em 0}
footer{max-width:920px;margin:0 auto;padding:24px;border-top:1px solid var(--line);color:var(--muted);font-size:13px}
p[align=center]{text-align:center}
`;

const NAV = `<header><nav>
<a class="brand" href="./">Freefall 中文文档</a>
<a href="${REPO_URL}">仓库</a>
<a href="${WIKI}">Wiki</a>
<a href="${EN_README}">English README</a>
</nav></header>`;

const FOOTER = `<footer>本页由
<a href="${REPO_URL}/blob/main/README.zh-CN.md">README.zh-CN.md</a> 生成，
源码与问题反馈见 <a href="${REPO_URL}">${REPO}</a> · <a href="${WIKI}">Wiki</a>。</footer>`;

function page(title, body) {
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="Freefall 简体中文文档：适用于 macOS 的语音与屏幕智能体，支持任意模型。">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<style>${STYLE}</style>
</head>
<body>
${NAV}
<main>
${body}
</main>
${FOOTER}
</body>
</html>
`;
}

const NOT_FOUND = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="refresh" content="3; url=./">
<title>页面不存在 · Freefall 中文文档</title>
<style>${STYLE}</style>
</head>
<body>
${NAV}
<main><h1>页面不存在</h1>
<p>这个地址没有内容。3 秒后回到<a href="./">中文文档首页</a>，或直接去
<a href="${REPO_URL}">GitHub 仓库</a> / <a href="${WIKI}">Wiki</a>。</p></main>
${FOOTER}
</body>
</html>
`;

const source = await readFile(join(ROOT, "README.zh-CN.md"), "utf8");
const body = rewriteLinks(md.render(source));
await mkdir(OUT, { recursive: true });
await writeFile(join(OUT, "index.html"), page("Freefall 中文文档", body), "utf8");
await writeFile(join(OUT, "404.html"), NOT_FOUND, "utf8");
await copyFile(join(ROOT, "docs", "favicon.svg"), join(OUT, "favicon.svg"));
console.log(`wrote ${join(OUT, "index.html")}`);

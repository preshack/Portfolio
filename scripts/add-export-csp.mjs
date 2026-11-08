import { createHash } from "node:crypto";
import { readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { parse } from "parse5";

function collectInlineHashes(node, hashes) {
  const isInlineScript = node.tagName === "script" && !node.attrs.some(({ name }) => name === "src");
  const directive = isInlineScript ? "script" : node.tagName === "style" ? "style" : null;

  if (directive) {
    const content = node.childNodes.map(({ value }) => value).join("");
    const hash = createHash("sha256").update(content).digest("base64");
    hashes[directive].add(`'sha256-${hash}'`);
  }

  for (const child of node.childNodes ?? []) {
    collectInlineHashes(child, hashes);
  }
}

const outputDirectory = "out";
const entries = await readdir(outputDirectory, { recursive: true, withFileTypes: true });
const pages = entries.filter((entry) => entry.isFile() && entry.name.endsWith(".html"));

if (!pages.some((page) => page.parentPath === outputDirectory && page.name === "index.html")) {
  throw new Error("The static export is missing out/index.html.");
}

for (const page of pages) {
  const path = join(page.parentPath, page.name);
  const html = await readFile(path, "utf8");
  const document = parse(html, { sourceCodeLocationInfo: true });
  const head = document.childNodes.find(({ nodeName }) => nodeName === "html")
    ?.childNodes.find(({ nodeName }) => nodeName === "head");
  const headStart = head?.sourceCodeLocation?.startTag.endOffset;
  if (headStart === undefined) {
    throw new Error(`Cannot add the Content Security Policy to ${path}: missing <head>.`);
  }
  const firstTag = head.childNodes[0];
  const insertAt = firstTag?.tagName === "meta" && firstTag.attrs.some(({ name }) => name === "charset")
    ? firstTag.sourceCodeLocation.endOffset
    : headStart;

  const hashes = { script: new Set(), style: new Set() };
  collectInlineHashes(document, hashes);
  // Hash the browser-parsed text and insert the policy before any scripts or preloads.
  const policy = [
    "default-src 'none'",
    ["script-src 'self'", ...hashes.script].join(" "),
    ["style-src 'self'", ...hashes.style].join(" "),
    "style-src-attr 'unsafe-inline'",
    "img-src 'self'",
    "font-src 'self'",
    // Keep the counter host in sync with app/visits.ts.
    "connect-src 'self' https://abacus.jasoncameron.dev",
    "base-uri 'none'",
    "form-action 'none'",
  ].join("; ");

  const meta = `<meta http-equiv="Content-Security-Policy" content="${policy}">`;
  await writeFile(path, html.slice(0, insertAt) + meta + html.slice(insertAt));
}

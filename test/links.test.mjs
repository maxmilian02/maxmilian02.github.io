// Links internos e âncoras do site gerado. Rodar depois de `npm run build`.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const out = fileURLToPath(new URL("../out", import.meta.url));
const pages = () => {
  assert.ok(existsSync(out), "out/ não existe: rode `npm run build` antes");
  return readdirSync(out, { recursive: true })
    .filter((f) => f.endsWith(".html"))
    .map((f) => join(out, f));
};
const isFile = (p) => existsSync(p) && statSync(p).isFile();

test("todo link interno aponta para um arquivo gerado", () => {
  const broken = [];
  for (const page of pages()) {
    for (const [, url] of readFileSync(page, "utf8").matchAll(/(?:href|src)="(\/(?!\/)[^"#?]*)/g)) {
      const p = join(out, decodeURI(url));
      if (![p, `${p}.html`, join(p, "index.html")].some(isFile)) broken.push(`${relative(out, page)} → ${url}`);
    }
  }
  assert.deepEqual(broken, []);
});

test("toda âncora da página existe nela", () => {
  const missing = [];
  for (const page of pages()) {
    const html = readFileSync(page, "utf8");
    const ids = new Set([...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
    for (const [, id] of html.matchAll(/href="#([^"]+)"/g))
      if (!ids.has(id)) missing.push(`${relative(out, page)} → #${id}`);
  }
  assert.deepEqual(missing, []);
});

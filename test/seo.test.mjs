// Metadados de busca do site gerado. Rodar depois de `npm run build`.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

test("a descrição de toda página cabe no resultado de busca (até 160 caracteres)", () => {
  // As páginas de erro 404 não têm descrição.
  const pages = readdirSync(new URL("../out/", import.meta.url), { recursive: true })
    .map((f) => f.replaceAll("\\", "/"))
    .filter((f) => f.endsWith(".html") && !/(^|\/)(404|_not-found)(\.html|\/)/.test(f));
  assert.ok(pages.includes("index.html") && pages.includes("en/index.html"), "faltam as homes em out/");
  const long = [];
  for (const page of pages) {
    const html = readFileSync(new URL(`../out/${page}`, import.meta.url), "utf8");
    for (const attr of ['name="description"', 'property="og:description"']) {
      const text = html.match(new RegExp(`${attr} content="([^"]*)"`))?.[1];
      assert.ok(text, `${page}: falta ${attr}`);
      const { length } = text.replace(/&(?:#x?[0-9a-f]+|\w+);/gi, "_"); // entidade conta como 1
      if (length > 160) long.push(`${page}: ${attr} tem ${length} caracteres`);
    }
  }
  assert.deepEqual(long, []);
});

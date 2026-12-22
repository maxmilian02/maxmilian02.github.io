// Metadados de busca do site gerado. Rodar depois de `npm run build`.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

test("a descrição da home cabe no resultado de busca (até 160 caracteres)", () => {
  for (const page of ["index.html", "en/index.html"]) {
    const html = readFileSync(new URL(`../out/${page}`, import.meta.url), "utf8");
    for (const attr of ['name="description"', 'property="og:description"']) {
      const text = html.match(new RegExp(`${attr} content="([^"]*)"`))?.[1];
      assert.ok(text, `${page}: falta ${attr}`);
      assert.ok(text.length <= 160, `${page}: ${attr} tem ${text.length} caracteres`);
    }
  }
});

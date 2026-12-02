import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { compileExample, diagramId } from "../scripts/build-example-lesson.mjs";
import { parseMarkdown } from "@omnilient/contracts";

function flatten(tokens) { return tokens.flatMap(token => [token, ...flatten(token.children || [])]); }

test("the published example is standalone, around 2000 words, and has one diagram and one person card", async () => {
  const expected = await compileExample();
  const saved = JSON.parse(await readFile(new URL("../apps/mobile/src/content/example-lesson.json", import.meta.url), "utf8"));
  assert.deepEqual(saved, expected, "Rebuild the generated lesson when editing its sources");
  assert.equal(saved.scope, "standalone");
  assert.equal(saved.document.title, "Acids, bases, pH, and biological buffers");
  assert.ok(saved.wordCount >= 1900 && saved.wordCount <= 2100, saved.wordCount);
  assert.equal("topicId" in saved.document, false);
  assert.equal(saved.document.blocks.filter(b => b.type === "image").length, 1);
  assert.equal(saved.document.blocks.filter(b => b.type === "contextual-card").length, 1);
  assert.equal(saved.document.blocks.find(b => b.type === "image").imageId, diagramId);
  assert.equal(saved.document.blocks.find(b => b.type === "contextual-card").name, "Søren P. L. Sørensen");
  const png = await readFile(new URL("../apps/mobile/assets/bicarbonate-buffer.png", import.meta.url));
  assert.equal(png.subarray(1, 4).toString(), "PNG");
  assert.equal(png.readUInt32BE(16) / png.readUInt32BE(20), 5 / 4);
  assert.ok(png.readUInt32BE(16) >= 1000 && png.readUInt32BE(20) >= 1000);
});

test("the article uses selective scientific formatting without strikethrough or learning-process commentary", async () => {
  const { document } = await compileExample();
  const markdown = document.blocks.filter(b => b.type === "markdown").map(b => b.markdown).join("\n\n");
  const tokens = flatten(parseMarkdown(markdown));
  assert.equal(tokens.filter(t => t.type === "heading_open" && t.tag === "h1").length, 0, "The route supplies the single title");
  for (const type of ["s_open", "fence", "image"]) assert.equal(tokens.some(t => t.type === type), false, type);
  assert.doesNotMatch(JSON.stringify(document), /imaginary|invented|teaching values|you (?:do not|don't) need|learning objective|in this lesson|writing guide|strikethrough/i);
  assert.match(markdown, /24 mmol\/L/);
  assert.match(markdown, /40 mmHg/);
  assert.match(markdown, /partial pressure/);
  assert.match(markdown, /apparent pKₐ/);
  assert.ok(tokens.some(t => t.type === "math_block"));
  assert.equal(tokens.some(t => t.type === "footnote_ref" || t.type === "footnote_block_open"), false, "References belong to the bottom Sources list");
  assert.ok(document.sources.some(source => source.url === "https://www.ncbi.nlm.nih.gov/books/NBK371/"));
  assert.equal(new Set(document.sources.map(source => source.url)).size, document.sources.length, "Sources must not be duplicated");
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { compileExample, diagramId } from "../scripts/build-example-lesson.mjs";
import { parseMarkdown, scientificCallouts } from "@omnilient/contracts";

function flatten(tokens) { return tokens.flatMap(token => [token, ...flatten(token.children || [])]); }

test("the published example is standalone, around 2000 words, and has exactly one diagram and one person card", async () => {
  const expected = await compileExample();
  const saved = JSON.parse(await readFile(new URL("../apps/mobile/src/content/example-lesson.json", import.meta.url), "utf8"));
  assert.deepEqual(saved, expected, "Rebuild the generated lesson when editing its sources");
  assert.equal(saved.scope, "standalone");
  assert.equal(saved.document.title, "How does motion warm water?");
  assert.ok(saved.wordCount >= 1900 && saved.wordCount <= 2100, saved.wordCount);
  assert.equal("topicId" in saved.document, false);
  assert.equal(saved.document.blocks.filter(b => b.type === "image").length, 1);
  assert.equal(saved.document.blocks.filter(b => b.type === "contextual-card").length, 1);
  assert.equal(saved.document.blocks.find(b => b.type === "image").imageId, diagramId);
  assert.equal(saved.document.blocks.find(b => b.type === "contextual-card").name, "James Prescott Joule");
  const png = await readFile(new URL("../apps/mobile/assets/joule-energy-budget.png", import.meta.url));
  assert.equal(png.subarray(1, 4).toString(), "PNG");
  assert.ok(png.readUInt32BE(16) >= 1000 && png.readUInt32BE(20) >= 1000);
});

test("the example exercises every writing-guide element and all supported code languages", async () => {
  const { document } = await compileExample();
  const markdown = document.blocks.filter(b => b.type === "markdown").map(b => b.markdown).join("\n\n");
  const tokens = flatten(parseMarkdown(markdown));
  for (const kind of scientificCallouts) assert.ok(tokens.some(t => t.type === `container_${kind}_open`), kind);
  for (const type of ["strong_open", "em_open", "s_open", "ins_open", "mark_open", "sup_open", "sub_open", "u_open", "small_open", "kbd_open", "bullet_list_open", "ordered_list_open", "blockquote_open", "link_open", "code_inline", "hr", "table_open", "dl_open", "abbr_open", "footnote_ref", "math_inline", "math_block"])
    assert.ok(tokens.some(t => t.type === type), type);
  for (const language of ["python", "r", "matlab", "julia", "javascript", "typescript", "c", "cpp", "sql", "json", "bash", "text", "math", "latex", "tex"])
    assert.ok(tokens.some(t => t.type === "fence" && t.info === language), language);
  for (let level = 2; level <= 6; level++) assert.ok(tokens.some(t => t.type === "heading_open" && t.tag === `h${level}`));
  for (const literal of ["- [x]", "- [ ]", "\\(", "\\[", "\\begin{pmatrix}", "\\begin{bmatrix}", "\\begin{matrix}", "\\begin{vmatrix}", "\\begin{array}", "\\begin{cases}", "\\begin{aligned}", "\\begin{gathered}", "\\newcommand", "\\braket", "\\cancel", "\\color", "\\ce", "\\pu", "\\tag{", "\\tag*{"])
    assert.ok(markdown.includes(literal), literal);
  assert.equal(tokens.filter(t => t.type === "image").length, 0, "The diagram is a separate, single image block");
});

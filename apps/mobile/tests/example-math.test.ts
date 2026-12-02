/// <reference types="node" />
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseMarkdown, type MarkdownToken } from "@omnilient/contracts";
import { renderMath } from "../src/lib/math";
import example from "../src/content/example-lesson.json";

function flatten(tokens: MarkdownToken[]): MarkdownToken[] { return tokens.flatMap(token => [token, ...flatten(token.children || [])]); }
test("every equation in the actual example lesson renders without fallback or missing glyphs", () => {
  let count = 0;
  for (const block of example.document.blocks) {
    if (block.type !== "markdown") continue;
    for (const token of flatten(parseMarkdown(block.markdown!))) {
      const display = token.type === "math_block" || token.type === "fence" && ["math", "latex", "tex"].includes(token.info);
      if (token.type !== "math_inline" && !display) continue;
      const result = renderMath(token.content, display);
      assert.match(result.svg, /<path/, token.content);
      assert.doesNotMatch(result.svg, /<text/, token.content);
      count++;
    }
  }
  assert.ok(count >= 30, `Expected a full scientific specimen; found ${count} equations`);
});

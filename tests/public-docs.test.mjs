import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { renderPublicDocumentation, writePublicDocumentation } from "../scripts/public-docs.mjs";

test("the public reference preserves syntax examples without executing authored HTML", () => {
  const { reference, index } = renderPublicDocumentation("# Scientific writing\n\n`$\\frac{1}{2}$` and `<sup>2</sup>`\n\n<script>alert(1)</script>");
  assert.match(reference, /<code>\$\\frac\{1\}\{2\}\$<\/code>/);
  assert.match(reference, /&lt;sup&gt;2&lt;\/sup&gt;/);
  assert.doesNotMatch(reference, /<script/);
  assert.match(reference, /data-reference-sha="[a-f0-9]{64}"/);
  for (const html of [reference, index]) {
    assert.match(html, /https:\/\/api\.omnilient\.com\/api\/docs/);
    assert.match(html, /href="\/formatting-guide\/"/);
    assert.match(html, /https:\/\/omnilient\.com\/docs\/scientific-writing\//);
  }
});

test("Pages receives independent reference HTML, a docs index and the exact Markdown source", async () => {
  const output = await mkdtemp(resolve(tmpdir(), "omnilient-docs-"));
  try {
    await writePublicDocumentation(output);
    const markdown = await readFile(new URL("../docs/scientific-writing.md", import.meta.url), "utf8");
    assert.equal(await readFile(resolve(output, "docs/scientific-writing.md"), "utf8"), markdown);
    const reference = await readFile(resolve(output, "docs/scientific-writing/index.html"), "utf8");
    assert.match(reference, /<h1>Scientific writing in Omnilient<\/h1>/);
    assert.match(reference, /Chemistry/);
    assert.doesNotMatch(reference, /_expo\/static/);
    assert.match(await readFile(resolve(output, "docs/index.html"), "utf8"), /Open Swagger API documentation/);
  } finally { await rm(output, { recursive: true, force: true }); }
});

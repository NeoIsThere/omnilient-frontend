import { readFile, mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { LessonContentSchema, parseMarkdown } from "@omnilient/contracts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const diagramId = "joule-energy-budget";

function prose(tokens) {
  return tokens.map(token => {
    if (["math_inline", "math_block", "fence", "code_block", "footnote_anchor", "footnote_ref"].includes(token.type)) return "";
    if (token.children) return prose(token.children);
    return token.type === "text" || token.type === "code_inline" ? token.content : "";
  }).join(" ");
}
function cardText(card) {
  return [card.categoryLabel, card.name, card.subtitle, card.overview, card.relevanceLabel, card.relevance,
    ...card.facts.flatMap(fact => [fact.label, fact.value, fact.detail || ""])].join(" ");
}
export async function compileExample() {
  const markdown = await readFile(resolve(root, "docs/examples/energy-notebook.md"), "utf8");
  const card = JSON.parse(await readFile(resolve(root, "docs/examples/joule-card.json"), "utf8"));
  const title = /^# (.+)$/m.exec(markdown)?.[1];
  if (!title) throw new Error("The example needs one clear title.");
  const body = markdown.replace(/^# .+\r?\n/, "").trim();
  const sections = body.split(/\n<!-- (energy-diagram|joule-card) -->\n/);
  const blocks = sections.flatMap((section, index) => {
    if (index % 2 === 0) return section.trim() ? [{ type: "markdown", markdown: section.trim() }] : [];
    return section === "joule-card" ? [card] : [{ type: "image", imageId: diagramId,
      alt: "A falling weight turns a paddle in a water cup. Twenty falls supply 98 joules: 84 joules increase the water's internal energy and 14 joules go to the apparatus and surroundings.",
      caption: "One energy budget for a simplified Joule experiment. All values are illustrative; the apparatus is not drawn to scale." }];
  });
  const document = LessonContentSchema.parse({ schemaVersion: 1, lessonId: "standalone-joule-example", language: "en", version: 1,
    title, summary: "Follow one simplified Joule paddle-wheel experiment: calculate how work from a falling weight warms water, then assess the measurements behind that calculation.",
    minutes: 12, blocks, sources: [
      { title: "Science Museum Group — Joule's mechanical equivalent of heat apparatus", url: "https://collection.sciencemuseumgroup.org.uk/objects/co2526/mechanical-equivalent-of-heat-apparatus", locator: "Object 1876-492: experimental principle" },
      { title: "Science Museum Group — James Prescott Joule", url: "https://collection.sciencemuseumgroup.org.uk/people/cp37475", locator: "Biographical details" },
      { title: "BIPM — The International System of Units", url: "https://www.bipm.org/en/publications/si-brochure", locator: "Ninth edition: temperature and named derived units" },
      { title: "NIST Technical Note 1297 — Measurement uncertainty", url: "https://www.nist.gov/pml/nist-technical-note-1297", locator: "Uncertainty contributions and reporting" },
      { title: "OpenStax — Heat Transfer, Specific Heat, and Calorimetry", url: "https://openstax.org/books/university-physics-volume-2/pages/1-4-heat-transfer-specific-heat-and-calorimetry", locator: "Background on calorimetry; the numerical scenario here is original" },
    ] });
  const text = document.blocks.map(block => block.type === "markdown" ? prose(parseMarkdown(block.markdown))
    : block.type === "contextual-card" ? cardText(block) : block.type === "image" ? block.caption || "" : "").join(" ");
  const wordCount = text.match(/[\p{L}\p{N}]+(?:['’−–-][\p{L}\p{N}]+)*/gu)?.length || 0;
  return { scope: "standalone", wordCount, document };
}

export async function writeExample() {
  const value = await compileExample();
  const destination = resolve(root, "apps/mobile/src/content/example-lesson.json");
  await mkdir(dirname(destination), { recursive: true });
  await writeFile(destination, JSON.stringify(value, null, 2) + "\n");
  console.log(`Compiled standalone example: ${value.wordCount} prose words, ${value.document.blocks.length} blocks.`);
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await writeExample();

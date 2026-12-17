import { readFile, mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { LessonContentSchema, parseMarkdown } from "@omnilient/contracts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const diagramId = "bicarbonate-buffer";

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
  const markdown = (await readFile(resolve(root, "docs/examples/acids-bases-buffers.md"), "utf8")).replace(/\r\n/g, "\n");
  const card = JSON.parse(await readFile(resolve(root, "docs/examples/sorensen-card.json"), "utf8"));
  const title = /^# (.+)$/m.exec(markdown)?.[1];
  if (!title) throw new Error("The example needs one clear title.");
  const body = markdown.replace(/^# .+\r?\n/, "").trim();
  const sections = body.split(/\n<!-- (bicarbonate-diagram|sorensen-card) -->\n/);
  const blocks = sections.flatMap((section, index) => {
    if (index % 2 === 0) return section.trim() ? [{ type: "markdown", markdown: section.trim() }] : [];
    return section === "sorensen-card" ? [card] : [{ type: "image", imageId: diagramId,
      alt: "The reversible blood buffer reaction: carbon dioxide and water form carbonic acid, which exchanges a proton to become bicarbonate. In tissues the reaction proceeds toward bicarbonate; in lungs it proceeds toward carbon dioxide. Lungs remove carbon dioxide, while kidneys conserve bicarbonate and excrete acid.",
      caption: "The bicarbonate buffer connects reversible proton exchange with carbon dioxide removal by the lungs and acid excretion by the kidneys." }];
  });
  const document = LessonContentSchema.parse({ schemaVersion: 1, lessonId: "standalone-buffer-example", language: "en", version: 3,
    title, summary: "Acids and bases exchange protons. The pH scale describes acidity, while bicarbonate, phosphate, and proteins help maintain the chemical conditions of living systems.",
    minutes: 12, blocks, sources: [
      { title: "Arterial Blood Gases — Clinical Methods, NCBI Bookshelf", url: "https://www.ncbi.nlm.nih.gov/books/NBK371/", locator: "Normal arterial pH." },
      { title: "IUPAC Gold Book — pH", url: "https://goldbook.iupac.org/terms/view/P04524", locator: "The definition of pH in terms of hydrogen-ion activity." },
      { title: "OpenStax Chemistry 2e — Acids, bases, and buffers", url: "https://openstax.org/books/chemistry-2e/pages/14-introduction", locator: "Sections 14.1–14.3 and 14.6: proton transfer, pH, acid strength, and buffer capacity." },
      { title: "OpenStax Anatomy and Physiology 2e — Acid–Base Balance", url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/26-4-acid-base-balance", locator: "Bicarbonate, phosphate, and protein buffers; respiratory and renal regulation." },
      { title: "OpenStax Anatomy and Physiology 2e — Transport of Gases", url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-5-transport-of-gases", locator: "Carbon dioxide transport, carbonic anhydrase, and bicarbonate–chloride exchange." },
      { title: "Sathe and Bhalkar — Bicarbonate in arterial blood gas analysis", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3919401/", locator: "The bicarbonate–carbon dioxide form of the Henderson–Hasselbalch equation." },
      { title: "NIDDK — Your Kidneys & How They Work", url: "https://www.niddk.nih.gov/health-information/kidney-disease/kidneys-how-they-work", locator: "Kidney filtration, return of needed substances, and acid removal." },
      { title: "Carlsberg — Søren P. L. Sørensen", url: "https://www.carlsberg.com/da-dk/pionerer/soeren-pl-soerensen/", locator: "The introduction of pH in 1909 and research on proteins and enzymes." },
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

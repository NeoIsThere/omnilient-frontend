import MarkdownIt from "markdown-it";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const syntaxReferenceUrl = "https://omnilient.com/docs/scientific-writing/";
const swaggerUrl = "https://api.omnilient.com/api/docs";
const parser = new MarkdownIt({ html: false, linkify: true });
const styles = `:root{color-scheme:light}*{box-sizing:border-box}body{margin:0;background:#f6f6f1;color:#253a32;font:17px/1.75 system-ui,sans-serif}main{max-width:980px;margin:auto;padding:32px 24px 80px}nav{display:flex;flex-wrap:wrap;gap:12px 24px;padding-bottom:24px;border-bottom:1px solid #d5dccf;margin-bottom:32px}a{color:#294d3d;text-underline-offset:3px}a:focus-visible{outline:3px solid #8da969;outline-offset:4px}h1,h2,h3{line-height:1.25;scroll-margin-top:24px}h1{font-size:clamp(2rem,5vw,3rem);margin-bottom:20px}h2{font-size:1.6rem;margin-top:48px}h3{margin-top:32px}p,li{overflow-wrap:anywhere}pre{overflow:auto;padding:20px;border-radius:12px;background:#e9ede4;line-height:1.6}code{font:0.88em/1.6 ui-monospace,monospace;background:#e9ede4;padding:2px 4px;border-radius:3px}pre code{padding:0}table{display:block;width:100%;overflow:auto;border-collapse:collapse;font-size:.95em}th,td{border:1px solid #ced8c8;padding:12px;text-align:left;min-width:140px}th{background:#e5ebdd}blockquote{margin:24px 0;padding-left:20px;border-left:3px solid #647c55}footer{margin-top:48px;padding-top:20px;border-top:1px solid #d5dccf;font-size:.9em;color:#566453}.card{padding:24px;border:1px solid #ced8c8;border-radius:12px;margin:20px 0;background:#fff}.card h2{margin-top:0}`;

function page(title, body, fingerprint = "") {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="Omnilient API documentation and scientific writing syntax for lessons and quizzes."><title>${title} · Omnilient</title><style>${styles}</style></head><body><main${fingerprint ? ` data-reference-sha="${fingerprint}"` : ""}><nav aria-label="Documentation"><a href="/">Omnilient</a><a href="/docs/">Documentation</a><a href="${syntaxReferenceUrl}">Scientific syntax</a><a href="${swaggerUrl}">Swagger API</a><a href="/formatting-guide/">Rendered examples</a><a href="/example-lesson/">Example lesson</a></nav>${body}<footer>Omnilient · <a href="${swaggerUrl}">Swagger API</a> · <a href="https://api.omnilient.com/api/openapi.json">OpenAPI JSON</a> · <a href="/docs/scientific-writing.md" download>Download the syntax reference</a></footer></main></body></html>\n`;
}

export function renderPublicDocumentation(markdown) {
  const fingerprint = createHash("sha256").update(markdown).digest("hex");
  return {
    reference: page("Scientific writing reference", parser.render(markdown), fingerprint),
    index: page("Documentation", `<h1>Omnilient documentation</h1><p>Write scientific lessons and quizzes, or work with the authoring API.</p><section class="card"><h2>Example lesson</h2><p>How does motion warm water? Follow one simplified Joule experiment in a complete scientific lesson, with an original diagram and a green card about James Prescott Joule.</p><a href="/example-lesson/">Read the standalone example lesson</a></section><section class="card"><h2>Scientific writing syntax</h2><p>Equations, chemistry, superscripts and subscripts, text styles, footnotes, tables, code and diagrams.</p><a href="${syntaxReferenceUrl}">Read the complete syntax reference</a> · <a href="/formatting-guide/">See rendered examples</a></section><section class="card"><h2>API reference</h2><p>Explore endpoints, request schemas, authentication and publication in Swagger.</p><a href="${swaggerUrl}">Open Swagger API documentation</a> · <a href="https://api.omnilient.com/api/openapi.json">Download OpenAPI JSON</a></section>`),
  };
}

export async function writePublicDocumentation(outputDirectory) {
  const source = resolve(dirname(fileURLToPath(import.meta.url)), "../docs/scientific-writing.md");
  const markdown = await readFile(source, "utf8");
  const { reference, index } = renderPublicDocumentation(markdown);
  const directory = resolve(outputDirectory, "docs");
  await mkdir(resolve(directory, "scientific-writing"), { recursive: true });
  await writeFile(resolve(directory, "scientific-writing/index.html"), reference);
  await writeFile(resolve(directory, "index.html"), index);
  await writeFile(resolve(directory, "scientific-writing.md"), markdown);
}

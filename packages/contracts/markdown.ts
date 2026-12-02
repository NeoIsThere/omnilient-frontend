import MarkdownIt from "markdown-it";
import sub from "markdown-it-sub";
import sup from "markdown-it-sup";
import mark from "markdown-it-mark";
import ins from "markdown-it-ins";
import footnote from "markdown-it-footnote";
import deflist from "markdown-it-deflist";
import abbr from "markdown-it-abbr";
import container from "markdown-it-container";

// No HTML execution, arbitrary embedded URLs, or remote image dependencies.
const parser = new MarkdownIt({ html: false, linkify: true, breaks: false });
parser.use(sub).use(sup).use(mark).use(ins).use(footnote).use(deflist).use(abbr);
export const scientificCallouts = ["note", "tip", "warning", "important", "definition", "theorem", "proof", "example", "experiment", "exercise", "solution"] as const;
for (const name of scientificCallouts) parser.use(container, name);
type InlineRule = Parameters<typeof parser.inline.ruler.before>[2];
type BlockRule = Parameters<typeof parser.block.ruler.before>[2];

// Capture TeX before Markdown interprets backslashes, subscripts or emphasis.
const mathInline: InlineRule = (state, silent) => {
  const start = state.pos;
  const source = state.src;
  const slash = source.slice(start, start + 2) === "\\(";
  if (!slash && source[start] !== "$") return false;
  if (!slash && (source[start + 1] === "$" || /\s/.test(source[start + 1] || " "))) return false;
  const open = slash ? "\\(" : "$", close = slash ? "\\)" : "$";
  let end = start + open.length;
  for (;;) {
    end = source.indexOf(close, end);
    if (end < 0) return false;
    let escapes = 0;
    for (let i = end - 1; i >= 0 && source[i] === "\\"; i--) escapes++;
    if (escapes % 2 === 0 && (slash || (!/\s/.test(source[end - 1]) && !/\d/.test(source[end + 1] || "")))) break;
    end += close.length;
  }
  const content = source.slice(start + open.length, end);
  if (!content.trim() || content.includes("\n\n")) return false;
  if (!silent) state.push("math_inline", "math", 0).content = content;
  state.pos = end + close.length;
  return true;
};
parser.inline.ruler.before("escape", "scientific_math", mathInline);

const mathBlock: BlockRule = (state, startLine, endLine, silent) => {
  const first = state.src.slice(state.bMarks[startLine] + state.tShift[startLine], state.eMarks[startLine]);
  const open = first.startsWith("$$") ? "$$" : first.startsWith("\\[") ? "\\[" : "";
  if (!open || state.sCount[startLine] - state.blkIndent >= 4) return false;
  const close = open === "$$" ? "$$" : "\\]";
  const lines: string[] = [];
  let last = startLine, rest = first.slice(open.length), closed = false;
  for (; last < endLine; last++) {
    if (last > startLine) rest = state.src.slice(state.bMarks[last] + state.tShift[last], state.eMarks[last]);
    const position = rest.lastIndexOf(close);
    if (position >= 0 && !rest.slice(position + close.length).trim()) {
      lines.push(rest.slice(0, position)); closed = true; break;
    }
    lines.push(rest);
  }
  if (!closed) return false;
  if (silent) return true;
  const token = state.push("math_block", "math", 0);
  token.block = true;
  token.content = lines.join("\n").trim();
  token.map = [startLine, last + 1];
  state.line = last + 1;
  return true;
};
parser.block.ruler.before("fence", "scientific_math", mathBlock, { alt: ["paragraph", "reference", "blockquote", "list"] });

// A small typographic vocabulary is parsed into native tokens, never HTML.
const typography: InlineRule = (state, silent) => {
  if (state.src[state.pos] !== "<") return false;
  const match = /^<(sup|sub|u|mark|kbd|small)>/.exec(state.src.slice(state.pos));
  if (!match) return false;
  const end = state.src.indexOf(`</${match[1]}>`, state.pos + match[0].length);
  if (end < 0) return false;
  if (!silent) {
    const token = state.push(`${match[1]}_open`, match[1], 1);
    token.children = [];
    state.md.inline.parse(state.src.slice(state.pos + match[0].length, end), state.md, state.env, token.children);
    state.push(`${match[1]}_close`, match[1], -1);
  }
  state.pos = end + match[1].length + 3;
  return true;
};
parser.inline.ruler.before("html_inline", "scientific_typography", typography);
type Token = ReturnType<typeof parser.parse>[number];
export type MarkdownToken = Token;
export function parseMarkdown(markdown: string): Token[] {
  return parser.parse(markdown, {});
}
export function markdownPlainText(markdown: string): string {
  const visit = (tokens: Token[]): string => tokens.map(token => {
    if (token.type === "footnote_ref") return `[${Number(token.meta?.id) + 1}]`;
    if (token.type === "image") return token.content;
    if (token.children) return visit(token.children);
    return token.nesting === 0 ? token.content : "";
  }).join(" ");
  return visit(parseMarkdown(markdown)).replace(/\s+/g, " ").trim();
}
export function markdownImageId(url: string): string | undefined {
  return /^image:([a-z0-9][a-z0-9-]{0,79})$/.exec(url)?.[1];
}
export function markdownImages(markdown: string): { id?: string; alt: string }[] {
  const images: { id?: string; alt: string }[] = [];
  const visit = (tokens: Token[]) => {
    for (const token of tokens) {
      if (token.type === "image") images.push({ id: markdownImageId(String(token.attrGet("src") || "")), alt: token.content.trim() });
      if (token.children) visit(token.children);
    }
  };
  visit(parseMarkdown(markdown));
  return images;
}
export function safeMarkdownLink(url: string): boolean {
  try {
    const parsed = new URL(url);
    return ["https:", "http:", "mailto:"].includes(parsed.protocol) && !parsed.username && !parsed.password;
  } catch { return false; }
}

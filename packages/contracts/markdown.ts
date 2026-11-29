import MarkdownIt from "markdown-it";

// No HTML execution, arbitrary embedded URLs, or remote image dependencies.
const parser = new MarkdownIt({ html: false, linkify: true, breaks: false });
type Token = ReturnType<typeof parser.parse>[number];
export type MarkdownToken = Token;
export function parseMarkdown(markdown: string): Token[] {
  return parser.parse(markdown, {});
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

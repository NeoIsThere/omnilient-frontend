import { mathjax } from "@mathjax/src/mjs/mathjax.js";
import { TeX } from "@mathjax/src/mjs/input/tex.js";
import { SVG } from "@mathjax/src/mjs/output/svg.js";
import { liteAdaptor } from "@mathjax/src/mjs/adaptors/liteAdaptor.js";
import { RegisterHTMLHandler } from "@mathjax/src/mjs/handlers/html.js";
import { MathJaxTexFont } from "@mathjax/mathjax-tex-font/mjs/svg.js";
import { MathJaxMhchemFontExtension } from "@mathjax/mathjax-mhchem-font-extension/mjs/svg.js";
import "@mathjax/src/mjs/input/tex/base/BaseConfiguration.js";
import "@mathjax/src/mjs/input/tex/ams/AmsConfiguration.js";
import "@mathjax/src/mjs/input/tex/newcommand/NewcommandConfiguration.js";
import "@mathjax/src/mjs/input/tex/boldsymbol/BoldsymbolConfiguration.js";
import "@mathjax/src/mjs/input/tex/cancel/CancelConfiguration.js";
import "@mathjax/src/mjs/input/tex/color/ColorConfiguration.js";
import "@mathjax/src/mjs/input/tex/mathtools/MathtoolsConfiguration.js";
import "@mathjax/src/mjs/input/tex/mhchem/MhchemConfiguration.js";
import "@mathjax/src/mjs/input/tex/braket/BraketConfiguration.js";
import "@mathjax/src/mjs/input/tex/upgreek/UpgreekConfiguration.js";

const adaptor = liteAdaptor();
RegisterHTMLHandler(adaptor);
const fontData = new MathJaxTexFont();
fontData.addExtension(MathJaxMhchemFontExtension);
export type MathDrawing = { svg: string; width: number; height: number; depth: number };
const cache = new Map<string, MathDrawing>();

// Equation labels are placed next to their row instead of using MathJax's
// percentage-width nested SVGs, which depend on browser layout and CSS.
function portableTags(source: string): string {
  const command = /\\tag(\*)?\s*\{/g;
  let result = "", from = 0, match: RegExpExecArray | null;
  while ((match = command.exec(source))) {
    let end = command.lastIndex, depth = 1;
    for (; end < source.length; end++) {
      if (source[end] === "\\") { end++; continue; }
      if (source[end] === "{") depth++;
      if (source[end] === "}" && --depth === 0) break;
    }
    if (depth !== 0) break;
    const label = source.slice(command.lastIndex, end);
    result += source.slice(from, match.index) + `\\qquad\\text{${match[1] ? label : `(${label})`}}`;
    from = end + 1;
    command.lastIndex = from;
  }
  return result + source.slice(from);
}

/** Local SVG paths: no browser DOM, font downloads, remote URLs or WebViews. */
export function renderMath(source: string, display = false): MathDrawing {
  if (source.length > 20000) throw new Error("Equation exceeds the 20,000 character limit.");
  const key = `${display}:${source}`;
  const hit = cache.get(key);
  if (hit) return hit;
  // Each equation gets fresh macros and labels, so author definitions never leak.
  const input = new TeX({
    packages: ["base", "ams", "newcommand", "boldsymbol", "cancel", "color", "mathtools", "mhchem", "braket", "upgreek"],
    maxBuffer: 20000, maxMacros: 1000,
    formatError: (_jax: unknown, error: Error) => { throw error; },
  });
  const output = new SVG({ fontCache: "none", fontData, linebreaks: { inline: false } });
  const document = mathjax.document("", { InputJax: input, OutputJax: output });
  const container = document.convert(portableTags(source), { display, em: 16, ex: 8, containerWidth: 1200 });
  const svgNode = adaptor.tags(container, "svg")[0];
  if (!svgNode) throw new Error("Unable to render equation.");
  const bounds = String(adaptor.getAttribute(svgNode, "viewBox")).split(/\s+/).map(Number);
  const width = bounds[2] / 1000;
  // Keep the text baseline in inline SVGs, including standalone scripts whose
  // visible paths lie entirely above or below it.
  const ascent = display ? -bounds[1] / 1000 : Math.max(0.8, -bounds[1] / 1000);
  const depth = display ? Math.max(0, (bounds[1] + bounds[3]) / 1000) : Math.max(0.2, (bounds[1] + bounds[3]) / 1000);
  const height = display ? bounds[3] / 1000 : ascent + depth;
  if (!Number.isFinite(width) || !Number.isFinite(height) || width > 1000 || height > 1000) throw new Error("Equation dimensions are too large.");
  if (!display) adaptor.setAttribute(svgNode, "viewBox", `0 ${-ascent * 1000} ${width * 1000} ${height * 1000}`);
  adaptor.removeAttribute(svgNode, "style");
  // MathJax metadata isn't part of SVG and react-native-svg forwards it as
  // invalid DOM props. Keep only the geometry used by the native renderer.
  for (const tag of ["svg", "g", "path", "text", "rect", "line"]) for (const node of adaptor.tags(container, tag))
    for (const attribute of adaptor.allAttributes(node)) {
      if (attribute.name.startsWith("data-")) adaptor.removeAttribute(node, attribute.name);
      if (["fill", "stroke"].includes(attribute.name) && !/^(?:#[a-f\d]{3,8}|[a-z]+|(?:rgb|hsl)a?\([\d.,%+\s-]+\))$/i.test(attribute.value))
        throw new Error("Equation colors must be color values.");
    }
  const result = { svg: adaptor.outerHTML(svgNode), width, height, depth };
  if (cache.size >= 256) cache.delete(cache.keys().next().value!);
  cache.set(key, result);
  return result;
}

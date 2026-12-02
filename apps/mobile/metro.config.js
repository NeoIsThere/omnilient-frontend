const { getDefaultConfig } = require("expo/metro-config");
const path = require("node:path");

const config = getDefaultConfig(__dirname);
const mathjaxRoot = path.dirname(require.resolve("@mathjax/src/package.json"));
// MathJax's Node package-import aliases aren't resolved by Metro. Use the same
// ES modules on all platforms, and the complete local TeX SVG font (no loaders).
config.resolver.resolveRequest = (context, name, platform) => {
  if (name.startsWith("@mathjax/src/mjs/")) return { type: "sourceFile", filePath: path.join(mathjaxRoot, name.slice("@mathjax/src/".length)) };
  if (name === "#mhchem/mhchemParser.js") return { type: "sourceFile", filePath: require.resolve("mhchemparser/esm/mhchemParser.js", { paths: [mathjaxRoot] }) };
  if (name === "#default-font/svg/default.js") return { type: "sourceFile", filePath: path.join(__dirname, "src/lib/mathjax-font.js") };
  return context.resolveRequest(context, name, platform);
};
module.exports = config;

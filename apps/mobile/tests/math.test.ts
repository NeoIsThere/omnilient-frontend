/// <reference types="node" />
import { test } from "node:test";
import assert from "node:assert/strict";
import { renderMath } from "../src/lib/math";

test("renders scientific equations and chemistry as self-contained vector paths", () => {
  for (const source of [
    String.raw`x_i^2 + \frac{1}{\sqrt{2\pi}}`,
    String.raw`\int_0^\infty e^{-x}\,dx=\sum_{n=0}^{\infty}a_n`,
    String.raw`\begin{pmatrix}1&2\\3&4\end{pmatrix}`,
    String.raw`\begin{aligned}a&=b\\c&=d\end{aligned}`,
    String.raw`f(x)=\begin{cases}x^2&x\geq0\\-x&x<0\end{cases}`,
    String.raw`\ce{2H2(g) + O2(g) -> 2H2O(l)}`,
    String.raw`\ce{^{14}_{6}C -> ^{14}_{7}N + e- + \bar{\nu}_e}`,
    String.raw`\pu{1.2e-3 mol L-1}`,
    String.raw`\braket{\psi|\phi},\quad\cancel{x},\quad\mathbf{F}=m\vec{a}`,
    String.raw`E=mc^2\tag{1}`,
    String.raw`E=mc^2\tag{\text{eq 1}}`,
  ]) {
    const result = renderMath(source, true);
    assert.match(result.svg, /^<svg/);
    assert.match(result.svg, /<path/);
    assert.ok(result.width > 0 && result.height > 0, source);
    assert.doesNotMatch(result.svg, /<script|<foreignObject|<image|(?:href|src)="https?:/i);
  }
});
test("invalid or excessive equations fail safely and macro definitions stay local", () => {
  assert.throws(() => renderMath(String.raw`\frac{`));
  assert.throws(() => renderMath("x".repeat(20001)), /limit/);
  assert.throws(() => renderMath(String.raw`\href{https://example.com}{go}`));
  assert.throws(() => renderMath(String.raw`\require{html}`));
  assert.throws(() => renderMath(String.raw`\color{url(https://example.com/image)}x`));
  renderMath(String.raw`\newcommand{\localtest}{42}\localtest`);
  assert.throws(() => renderMath(String.raw`\localtest`));
  assert.throws(() => renderMath(String.raw`\def\loop{\loop}\loop`));
  assert.ok(renderMath("x^2").svg.includes("<path"));
});
test("inline superscripts and subscripts retain a shared baseline", () => {
  const raised = renderMath(String.raw`{}^{\text{2}}`);
  const lowered = renderMath(String.raw`{}_{\text{2}}`);
  for (const result of [raised, lowered]) {
    assert.ok(result.height >= 1);
    assert.ok(result.depth >= 0.2);
    assert.match(result.svg, /viewBox="0 -8\d\d/);
  }
  assert.notEqual(raised.svg, lowered.svg);
});

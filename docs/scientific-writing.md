# Scientific writing in Omnilient

[Online syntax reference](https://omnilient.com/docs/scientific-writing/) ·
[Swagger API](https://api.omnilient.com/api/docs) ·
[Rendered examples](https://omnilient.com/formatting-guide/)

Lessons and quizzes use the same scientific Markdown renderer on web, Android and
iOS. Open **Writing guide** in the app (`/formatting-guide`) for rendered examples.
Author content through the existing lesson/quiz API; no schema version or database
migration is needed. Publish both applications together when enabling the feature.

## Text and structure

| Purpose | Syntax |
| --- | --- |
| Bold / italic / strike | `**bold**`, `*italic*`, `~~removed~~` |
| Underline / highlight | `++underline++`, `==highlight==` |
| Superscript / subscript | `x^2^`, `H~2~O` |
| Longer scripts | `x<sup>n + 1</sup>`, `C<sub>initial</sub>` |
| Keyboard / small print | `<kbd>Ctrl</kbd>`, `<small>note</small>` |
| Headings | `# Title` through `###### Heading` |
| Lists | `- item`, `1. item`; nested lists are supported |
| Checklists | `- [ ] step`, `- [x] completed step` (reading aids) |
| Quotation | `> quotation`, followed by attribution and a source |
| Links | `[source](https://example.com)` |
| Code | Backticks for inline code; fenced blocks for programs |
| Horizontal divider | `---` on a separate line |

Raw HTML remains visible text. Only the six attribute-free typography tags
`sup`, `sub`, `u`, `mark`, `kbd` and `small` are recognized. Heading levels, emphasis,
monospace code and semantic blocks provide consistent text styles across devices.

## Mathematics, chemistry and units

Inline: `$E=mc^2$` or `\(E=mc^2\)`. Displayed formulas:

```latex
$$
\begin{aligned}
f(x) &= \frac{1}{\sigma\sqrt{2\pi}}e^{-\frac{(x-\mu)^2}{2\sigma^2}}\\
\int_{-\infty}^{\infty} f(x)\,dx &= 1
\end{aligned}
$$
```

Use `\[...\]` or a fenced block labeled `math`, `latex` or `tex` for the same display
mode. Delimiters start and end on their own lines or enclose a single complete
formula on one line. Escape currency as `\$5`; ordinary prices such as `$5 and $10`
are preserved. Code spans and code fences keep their contents literal.

Supported notation includes:

- Fractions, roots, Greek letters, sets, logic, inequalities, sums, products,
  integrals, limits, derivatives, accents, vectors and mathematical font variants.
- Matrices (`pmatrix`, `bmatrix`, `matrix`), determinants, arrays, `cases`,
  `aligned`, `gathered`, and other MathJax AMS/mathtools constructs.
- Manual equation labels with `\tag{1}` or `\tag*{A}`. Labels appear beside their
  row; cross-document equation numbering and references are not maintained.
- Chemistry: `\ce{2H2(g) + O2(g) -> 2H2O(l)}`, charges, isotopes, reversible
  reactions, bonds and annotations over reaction arrows.
- Units: `\pu{1.2e-3 mol L-1}`. For measured values use
  `v=(12.3\pm0.2)\,\mathrm{m\,s^{-1}}` inside math delimiters.
- `\braket{\psi|\phi}`, `\cancel{x}`, and `\color{red}{x}`.
- Local macros using `\newcommand`; definitions apply to one equation only.

MathJax 4 renders self-contained SVG paths locally, with no external math server,
font downloads, HTML execution or WebView. Displayed equations scroll horizontally;
tap one to reveal selectable LaTeX source. Invalid equations show their source so
the surrounding lesson remains readable. Use display mode for long expressions.
Equations are limited to 20,000 characters and 1,000 macro expansions. HTML,
external resource commands, runtime package loading, TikZ and arbitrary LaTeX
packages are not supported. This is a math typesetter rather than a full TeX engine.

## Definitions, theorems and experiments

```markdown
::: theorem Pythagorean theorem
In a right triangle, $a^2+b^2=c^2$.
:::

::: proof Area argument
Compare two decompositions of the same square. □
:::
```

Available kinds: `note`, `tip`, `warning`, `important`, `definition`, `theorem`,
`proof`, `example`, `experiment`, `exercise`, `solution`. Put an optional title after
the kind. Blocks may contain Markdown and equations. Use longer colon fences when
nesting blocks. These blocks are always visible, including `solution`.

## Tables, glossaries and citations

```markdown
| Quantity | Symbol | Unit |
|:--|:--:|--:|
| Force | $F$ | $\mathrm{N}$ |

Standard deviation
: A measure of dispersion around the mean, denoted $\sigma$.

SI provides consistent units.[^units]

*[SI]: International System of Units

[^units]: See the [BIPM SI Brochure](https://www.bipm.org/en/publications/si-brochure).
```

Table alignment is preserved and wide tables scroll. Footnotes appear at the end
of each Markdown field; tap a reference to read its note. Keep the definition and
reference in the same field/block. Abbreviation expansions are available to screen
readers. The existing lesson `sources` array remains the place for bibliography
entries and PDF page/section locators.

## Code and diagrams

Fenced code supports syntax highlighting for Python, R, MATLAB, Julia, JavaScript,
TypeScript, C, C++, SQL, JSON and Bash. Unknown languages remain selectable plain
code. Programs are displayed, never executed.

Upload scientific diagrams, graphs, photographs and plot exports as PNG/JPEG/WebP
through the existing image endpoint, then use:

```markdown
![A labeled force diagram](image:force-diagram "Figure 1 — Forces on the body")
```

Images also work in quiz prompts, choices and feedback. Supply useful alternative
text. All uploads are public immediately, including diagrams used in draft content
or feedback. Markdown references must use an uploaded image ID; remote image URLs
and missing alternative text are rejected in authoring fields. Shared diagrams
are protected during cleanup, including those referenced by private explanations.
Mermaid, interactive charts, arbitrary embeds and SVG uploads are not interpreted.

## Quiz behavior

Formatting works in quiz titles, question prompts, choices, general explanations
and choice-specific feedback. Private explanations stay server-side until grading.
Free-text inputs and `acceptedAnswers` remain plain strings with the existing
normalization rules. Formatting adds no symbolic-algebra equivalence checker;
author explicit accepted alternatives or use multiple choice for equation answers.

In JSON, escape each LaTeX backslash: `"prompt": "Find $\\frac{1}{2}$"`.
Existing plain-text content continues to render, while Markdown punctuation now
has formatting meaning in quiz fields. Escape punctuation when it must be literal.

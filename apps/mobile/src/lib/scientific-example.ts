/** The writing guide doubles as an offline, realistic renderer specimen. */
export const scientificExample = String.raw`## Scientific text

**Bold**, *italic*, ~~removed~~, ++underlined++, ==highlighted==, and ${"`inline code`"}.
Write water as H~2~O, isotopes as <sup>14</sup>C, and powers as x^2^.
Use <kbd>Ctrl</kbd> + <kbd>C</kbd> for keyboard instructions and <small>small print</small>.

## Equations and chemistry

An inline expression $E=mc^2$ or \(\alpha + \beta = \gamma\) fits within a paragraph.

$$
\begin{aligned}
f(x) &= \frac{1}{\sigma\sqrt{2\pi}}e^{-\frac{(x-\mu)^2}{2\sigma^2}}\\
\int_{-\infty}^{\infty} f(x)\,dx &= 1
\end{aligned}
$$

\[
\mathbf{A}=\begin{pmatrix}1&2\\3&4\end{pmatrix},\qquad
g(x)=\begin{cases}x^2 & x\geq0\\-x & x<0\end{cases}
\]

$$\ce{2H2(g) + O2(g) -> 2H2O(l)}$$

Concentration: $\ce{[H3O+]} = \pu{1.0e-7 mol L-1}$. Uncertainty: $v=(12.3\pm0.2)\,\mathrm{m\,s^{-1}}$.

::: theorem Pythagorean theorem
In a right triangle, $a^2+b^2=c^2$.
:::

::: proof A short argument
Compare the areas of two decompositions of the same square. Therefore $a^2+b^2=c^2$. □
:::

::: experiment Measuring a reaction
- [x] Record the initial temperature.
- [ ] Repeat the measurement three times.
- [ ] Report the mean and uncertainty.
:::

::: warning Measurement limits
Always report units and avoid claiming more precision than the instrument supports.
:::

## Tables, terms and references

| Quantity | Symbol | SI unit |
|:--|:--:|--:|
| Force | $F$ | $\mathrm{N}$ |
| Energy | $E$ | $\mathrm{J}$ |

Standard deviation
: A measure of dispersion around the mean, denoted $\sigma$.

SI provides a consistent system of units.[^units]

*[SI]: International System of Units

[^units]: See the [BIPM SI Brochure](https://www.bipm.org/en/publications/si-brochure). Footnotes can contain **formatting** and $\LaTeX$.

> Distinguish an observation from the explanation proposed for it.

## Scientific code

~~~python
from statistics import mean, stdev

samples = [12.1, 12.4, 12.3]
print(mean(samples), stdev(samples))
~~~
`;

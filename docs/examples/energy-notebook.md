# How does motion warm water?

Rub your hands together for a few seconds. They become warmer, even though you have not placed them near a heater. Something similar happens when a paddle stirs water. Movement can increase the energy stored inside the water, and a sensitive thermometer can reveal the change.

This gives us a simple question to follow: **where does the energy go?** We will follow one simplified Joule paddle-wheel experiment: calculate how work from a falling weight warms water, then assess the measurements behind that calculation. The numbers are invented for learning, rather than taken from a historical experiment.

You do not need to understand every equation on your first reading. Each one offers another view of the same story. *Read the explanation first*, then return to the symbols when you are ready. The central idea is ==energy can move between systems and change form==. Our job is to account for it carefully.

## How can movement warm water?

Imagine a weight attached to a cord. As the weight falls, the cord turns a paddle inside a container. The paddle pushes the water around. After repeated falls, the thermometer shows a small rise in temperature.

The weight initially has energy because of its height. As it falls, it does work on the apparatus. Some of that work increases the water's internal energy. Some warms the container or reaches the surroundings. The diagram shows one simplified account of those transfers.

Notice that the paddle does not add a new ingredient to the water. It changes how energy is distributed. The water can look almost unchanged while its temperature rises slightly. That is why the thermometer matters: it makes a small, otherwise easy-to-miss change available for comparison. The falling distance gives us a second, independent part of the account.

<!-- energy-diagram -->

::: note Reading the diagram
The arrows follow energy, rather than water or electricity. The example uses twenty falls of a 0.50 kg weight through 1.0 m. The numbers have been rounded, so they illustrate an energy budget rather than a precision measurement.
:::

This is the kind of connection that James Prescott Joule investigated. By comparing mechanical work with warming, he helped establish that these apparently different effects could be measured together. The [Science Museum Group's apparatus record](https://collection.sciencemuseumgroup.org.uk/objects/co2526/mechanical-equivalent-of-heat-apparatus) explains the principle behind his paddle-wheel experiment.

<!-- joule-card -->

## Are heat and temperature the same thing?

A thermometer tells us about temperature. It does not directly tell us how much energy a whole object contains. A large bath and a teaspoon can have the same temperature while needing very different amounts of energy to warm them by one degree.

::: definition Three useful terms
**Internal energy** is the energy associated with a system's microscopic motion and interactions. **Heat** is energy transferred because of a temperature difference. **Work** transfers energy through an organized action, such as a moving paddle.
:::

We might first write ~~the water contains heat~~. A more useful statement is ++the water has internal energy, which can change through heat transfer or work++. That distinction keeps the cause of a change separate from the quantity that changes.

### How much energy reaches the water?

For a small temperature change, with no change of state, a useful model is $E_{\mathrm{water}}=mc\Delta T$. Here, $m$ is the water's mass, $c$ is its specific heat capacity, and $\Delta T$ is the temperature rise. For this example, use the rounded value $c=4200\,\mathrm{J\,kg^{-1}\,K^{-1}}$ for liquid water near room temperature.

$$
\begin{aligned}
\Delta T &= T_{\mathrm{final}}-T_{\mathrm{initial}}=0.20\,\mathrm{K},\\
E_{\mathrm{water}} &= (0.100)(4200)(0.20)=84\,\mathrm{J}.
\end{aligned}\tag{1}
$$

The [SI Brochure](https://www.bipm.org/en/publications/si-brochure) defines the units we use. Energy is measured in joules, written J. A temperature *difference* of one kelvin equals a difference of one degree Celsius; their zero points differ.[^units]

| Quantity | Symbol | Example value |
|:--|:--:|--:|
| Water mass | $m$ | $0.100\,\mathrm{kg}$ |
| Temperature rise | $\Delta T$ | $0.20\,\mathrm{K}$ |
| Energy gained | $E_{\mathrm{water}}$ | $84\,\mathrm{J}$ |

::: important Choosing the system
The 84 J describes the water alone. It does not include warming of the cup. Every energy account needs a clear boundary: decide what is inside your system before comparing its inputs and outputs.
:::

### Can we account for the falling weight?

For twenty falls, the decrease in gravitational potential energy is \(E_{\mathrm{in}}=NMgh\). The letters describe the number of falls, falling mass, gravitational acceleration, and height. Taking $g=9.8\,\mathrm{m\,s^{-2}}$ gives 98 J. The difference between 98 J and 84 J is 14 J.

::: theorem Energy balance for our model
If the apparatus begins and ends at rest, and we include every energy transfer, its input equals the increases in stored energy plus transfers to the surroundings.

\[
98\,\mathrm{J}=84\,\mathrm{J}+14\,\mathrm{J}.
\]
:::

::: proof Following the boundary
Apply conservation of energy to the whole apparatus. The falling weight loses 98 J, while the water gains 84 J. The remaining 14 J must appear elsewhere in the account. This is bookkeeping under the stated assumptions, rather than an independent measurement of each loss. □
:::

We can also check the units. Since $1\,\mathrm{J}=1\,\mathrm{kg\,m^2\,s^{-2}}$, multiplying $Mgh$ produces joules. Written as everyday text, the squared unit is m^2^; a longer label can be written as $E$<sub>water</sub>. Labels identify quantities, while units tell us how they were measured.

If the water warmed less on another day, we would not immediately conclude that energy conservation had failed. We would first check the mass, the temperature readings, and the paths energy could take across the boundary. A good model guides the next measurement as well as organizing the measurements we already have.

## What makes a measurement trustworthy?

Suppose three trials give temperature rises of 0.19, 0.20, and 0.21 K. Their mean is 0.20 K. Repeating a measurement helps reveal variation, but repetition alone cannot identify every error. A thermometer that consistently reads too high may still give closely grouped results.

#### Keeping a useful notebook

##### Before a trial

###### Record the starting conditions

Write down the water mass, starting temperature, room conditions, and instrument settings. These details let another person understand what you actually did. A result becomes more useful when its method travels with it.

::: experiment A model investigation
1. Define the water as the system being measured.
2. Record its initial temperature and the planned work input.
3. Compare repeated trials using the same procedure.
   - Keep the mass of water consistent.
   - Note changes in the surroundings.
4. Report the temperature rise alongside the assumptions used to calculate energy.

- [x] Define the system boundary.
- [x] Label all quantities with units.
- [ ] Estimate heat transfer to the surroundings.
:::

::: warning Precision is not the same as accuracy
Extra decimal places do not create better evidence. A display showing many digits may still be affected by calibration, heat transfer, or an unsuitable model. Explain these limits instead of hiding them behind a long number.
:::

> A result is easier to trust when another person can see how it was obtained.

— Original teaching note for this example lesson.

For independent measurements with a common distribution, the sample mean and sample standard deviation provide a useful starting summary:

```math
\bar{x}=\frac{1}{n}\sum_{i=1}^{n}x_i,\qquad
s=\sqrt{\frac{\sum_{i=1}^{n}(x_i-\bar{x})^2}{n-1}}.
```

For these three illustrative readings, $s=0.01\,\mathrm{K}$. This describes their spread; it is not automatically the complete uncertainty of the measurement.[^uncertainty] A hypothetical final estimate such as $E=(84\pm5)\,\mathrm{J}$ would need its own uncertainty analysis.

::: tip Keep the original readings
Save the unrounded numbers before calculating averages. A corrected notebook can show both versions: ~~85 J~~ <u>84 J after checking the arithmetic</u>. Use <mark>highlighting</mark> to identify the correction, and explain why it changed.
:::

## What do the symbols tell us about water?

The formula H~2~O tells us that a water molecule contains two hydrogen atoms and one oxygen atom. A subscript counts atoms. A superscript can instead show an ion's charge, as in $\ce{H3O+}$, or help identify an isotope, as in <sup>18</sup>O. Those small changes in position carry different meanings.

Chemical notation helps identify a possible energy transfer out of our system. Some water can evaporate at the surface. The labels below distinguish liquid water from water vapor; the arrow annotation identifies the direction called evaporation.

$$\ce{H2O(l) ->[evaporation] H2O(g)}$$

The paired arrows in $\ce{H2O(l) <=> H2O(g)}$ also allow the reverse process, condensation. The sketch $\ce{H-O-H}$ shows connectivity, rather than the molecule's exact shape. A dissolved substance, if present, could have a concentration such as $\pu{1.0e-3 mol L-1}$; our numerical model treats the sample as liquid water.

A water molecule can turn and vibrate as well as move through space. The calorimeter measures the overall energy change without watching each molecule. Evaporation is one reason to record the conditions around the cup instead of assuming that all the input remains in its water.

---

## Can equations show the same story in other ways?

Sometimes a model tracks a rate rather than a total. If $P(t)$ is the rate of energy transfer, the accumulated energy is its integral. For constant $P_0$, the relationship becomes especially simple:

```latex
E(t)=\int_0^t P(\tau)\,d\tau=P_0t,\qquad
\frac{dE}{dt}=P_0,\qquad
\lim_{t\to0}\frac{E(t)}{t}=P_0.
```

A product can represent multiplying the same factor repeatedly: $\prod_{i=1}^{n}r=r^n$. If the warmed water retains a fraction $r$ of its excess energy between successive readings, this simple cooling model describes the remaining fraction. A piecewise rule can similarly describe stirring that stops at a chosen time:

```tex
P(t)=\begin{cases}P_0&0\leq t<t_{\mathrm{off}},\\0&t\geq t_{\mathrm{off}}.\end{cases}
```

::: example Several readings in one object
A vector is an ordered collection of values; a matrix arranges values in rows and columns. Here are two equivalent ways to write a two-entry column, followed by a simple array:

$$
\mathbf{x}=\begin{pmatrix}0.19\\0.21\end{pmatrix}
=\begin{bmatrix}0.19\\0.21\end{bmatrix},\qquad
\begin{array}{c|c}i&x_i\\1&0.19\\2&0.21\end{array}.
$$

The identity matrix changes neither entry. Its determinant is one:

$$\begin{gathered}\mathbf{I}=\left(\begin{matrix}1&0\\0&1\end{matrix}\right),\quad\mathbf{I}\mathbf{x}=\mathbf{x},\\\begin{vmatrix}1&0\\0&1\end{vmatrix}=1.\end{gathered}$$
:::

An accent can distinguish a vector, $\vec{F}$, from a scalar. Different mathematical fonts can identify a set such as $\mathbb{R}$ or a collection $\mathcal{D}$. For example, $x\in\mathbb{R}$ and $x>0\Rightarrow x^2>0$. The symbols connect statements; they do not replace the explanation of what those statements mean.

A microscopic description would track molecular states. In that vocabulary, $\braket{\psi|\phi}$ compares two states; identical normalized states have overlap one. We do not need that description to calculate the cup's warming. <small>Our scope remains the measured total energy, rather than a calculation of individual molecular states.</small>

## Can a computer check the arithmetic?

Yes. The calculation `0.100 * 4200 * 0.20` gives 84. Each short program below performs the same operation. Choose a language you know; you do not need to learn them all. The examples demonstrate how a scientific notebook can keep its calculations beside its explanation.

```python
energy = 0.100 * 4200 * 0.20
print(energy)
```

```r
energy <- 0.100 * 4200 * 0.20
```

```matlab
energy = 0.100 * 4200 * 0.20;
```

```julia
energy = 0.100 * 4200 * 0.20
```

```javascript
const energy = 0.100 * 4200 * 0.20;
```

```typescript
const energy: number = 0.100 * 4200 * 0.20;
```

```c
double energy = 0.100 * 4200 * 0.20;
```

```cpp
const double energy = 0.100 * 4200 * 0.20;
```

```sql
SELECT 0.100 * 4200 * 0.20 AS energy_j;
```

```json
{"water_mass_kg": 0.100, "rise_K": 0.20, "energy_J": 84}
```

```bash
awk 'BEGIN { print 0.100 * 4200 * 0.20 }'
```

JSON stores the values rather than performing the multiplication. When copying a calculation, select it and use <kbd>Ctrl</kbd> + <kbd>C</kbd>, or your device's copy command. A plain record can also be useful:

```text
Trial 1: temperature rise = 0.19 K
```

An equipment price such as \$5 is ordinary text. So is an unsupported HTML tag such as <aside>laboratory note</aside>: it is displayed literally rather than executed.

## What should you remember?

::: exercise Follow the energy
In a second imaginary trial, the weight supplies 120 J and the water gains 100 J. How much energy belongs elsewhere in the account? What additional measurement would help explain it?
:::

::: solution Work through the difference
Subtract the water's gain from the input: $120-100=20\,\mathrm{J}$. Measuring the container's temperature change would help estimate one part of that difference. Another useful step would be to estimate transfer to the room.
:::

A cancellation can make an arithmetic step visible, $\frac{\cancel{2}\times42}{\cancel{2}}=42$, while $\color{red}{14\,\mathrm{J}}$ can draw attention to the energy that needs explaining. A short local definition can keep repeated notation readable:

$$\newcommand{\Ewater}{E_{\mathrm{water}}}\Ewater=84\,\mathrm{J}.\tag*{Water}$$

Energy accounting begins with ordinary observations, then adds a clear system boundary, useful measurements, and an honest model. The equations help us follow the story. The explanation tells us why it matters.

Specific heat capacity
: Energy needed per unit mass for a unit temperature rise, under stated conditions.

Calibration
: Comparing an instrument with a reference to understand its response.

SI
: The International System of Units, shared across scientific measurements.

*[SI]: International System of Units

[^units]: BIPM, *The International System of Units*, ninth edition: kelvin, degree Celsius, and named derived units. [Read the SI Brochure](https://www.bipm.org/en/publications/si-brochure).

[^uncertainty]: NIST's [Guidelines for Evaluating and Expressing the Uncertainty of NIST Measurement Results](https://www.nist.gov/pml/nist-technical-note-1297) explains why measurement uncertainty can include several kinds of contribution.

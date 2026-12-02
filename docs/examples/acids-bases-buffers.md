# Acids, bases, pH, and biological buffers

Every breath connects the chemistry of the blood with the air around us. Cells produce carbon dioxide as they release energy from nutrients. Carbon dioxide enters the blood, where it participates in reactions that can release hydrogen ions. Yet blood acidity remains within a narrow range: the normal arterial pH is about 7.35–7.45.[^blood] Arterial blood is blood travelling from the heart toward the body's tissues.

This stability depends on buffers, substances that resist changes in pH, together with the lungs and kidneys. Their action begins with a simple chemical exchange: one substance gives up a proton, and another accepts it.

## What makes a substance an acid or a base?

An **acid** can donate a proton. A **base** can accept one. A proton is a positively charged particle in an atomic nucleus, the atom's central core. An electron is a negatively charged particle surrounding the nucleus. A hydrogen atom that loses its only electron leaves a proton, written $\ce{H+}$. An **ion** is an atom or a group of atoms with an electrical charge.

In water, a proton does not remain isolated. It associates with water molecules. The formula $\ce{H3O+}$ represents hydronium, a water molecule with an extra proton. The shorter notation $\ce{H+}$ is widely used for these hydrated hydrogen ions.

Hydrochloric acid, the acid secreted into the stomach, transfers a proton to water:

$$
\ce{HCl + H2O -> H3O+ + Cl-}
$$

Here, hydrochloric acid is the proton donor and water is the proton acceptor. The products are hydronium and chloride, a negatively charged ion. The subscripts in a chemical formula count atoms; the superscripts show electrical charge.

An acid and the base formed when it loses one proton are a **conjugate acid–base pair**. “Conjugate” means that the two forms are linked by this proton transfer. Carbonic acid and bicarbonate are one such pair. The same substance can act differently with different partners: water accepts a proton from hydrochloric acid but can donate a proton to another base.

## Strong acids, weak acids, and concentration

Hydrochloric acid is a strong acid because its proton transfer to water is essentially complete in a dilute solution. A weak acid transfers only part of its available protons under the same conditions. Acetic acid, the main acid in vinegar, is a familiar weak acid.

“Weak” describes the tendency to donate a proton; **concentration** describes how much substance is present in a given volume. A concentrated weak acid and a dilute strong acid therefore describe different properties. Acid strength alone does not specify the pH of a solution.

A weak acid exists alongside its conjugate base. Their reaction reaches **equilibrium**, a state in which the forward and reverse reactions occur at equal rates. Molecules continue to exchange protons, but the overall proportions remain steady. Equilibrium does not mean that the two forms are present in equal amounts.

## What does pH measure?

The pH scale expresses hydrogen-ion **activity**: the effective amount available for chemical reactions. Ions interact with surrounding water and other ions, so activity is more precise than concentration alone. It is expressed relative to a defined reference condition, called a standard state, and has no units. The definition is:[^ph]

$$
\mathrm{pH}=-\log_{10} a_{\mathrm{H}^{+}}
$$

The symbol $a_{\mathrm{H}^{+}}$ means hydrogen-ion activity. A base-10 logarithm gives the power of ten corresponding to a number. For example, the logarithm of $10^{-7}$ is −7; changing its sign gives pH 7. In sufficiently dilute solutions, the numerical hydrogen-ion concentration in moles per litre provides an approximation to activity.

A **mole**, symbol mol, is an amount containing about $6.022\times10^{23}$ particles. Moles per litre, written mol/L, express the number of these amounts in a litre of solution. Small hydrogen-ion concentrations can therefore have large effects without representing a large mass of material.

Because pH is logarithmic, a decrease of one pH unit means a tenfold increase in hydrogen-ion activity. A decrease of two units means a hundredfold increase. Even a change of 0.3 units corresponds to approximately a doubling. Lower pH means greater acidity; higher pH means lower hydrogen-ion activity.

Water itself exchanges protons, producing hydronium and hydroxide, $\ce{OH-}$. A neutral aqueous solution has equal amounts of these ions. “Aqueous” means that water is the solvent, the liquid in which substances dissolve. A solution is acidic when hydronium exceeds hydroxide, and basic, or alkaline, when hydroxide exceeds hydronium. Neutral pH is approximately 7 at 25 °C, but changes with temperature because water's proton-transfer equilibrium changes. The familiar 0–14 scale is also not an absolute boundary: sufficiently acidic or alkaline solutions can fall outside it.

[^blood]: [Arterial Blood Gases — Clinical Methods, NCBI Bookshelf](https://www.ncbi.nlm.nih.gov/books/NBK371/): normal arterial pH.
[^ph]: [IUPAC Gold Book — pH](https://goldbook.iupac.org/terms/view/P04524): hydrogen-ion activity and the definition of pH.

<!-- sorensen-card -->

## How does a buffer resist a pH change?

A buffer contains appreciable amounts of a weak acid and its conjugate base. The acid can supply protons, while the base can bind them. The generic reaction is:

$$
\ce{HA <=> H+ + A-}
$$

Here, HA represents the acid and A⁻ its conjugate base. The two opposing arrows indicate a reversible reaction, which can proceed in either direction.

When acid enters the solution, some of the added protons combine with A⁻ to form HA. This reduces the increase in hydrogen-ion activity. When a base removes protons, HA releases more of them, becoming A⁻. If the added base is hydroxide, the protons combine with it to form water. In both cases the buffer changes composition while limiting the change in pH.

The acid's **pKₐ** indicates how readily it releases a proton. It is the negative base-10 logarithm of the acid dissociation constant, a quantity describing the balance between the acid and its separated products at equilibrium. A smaller pKₐ corresponds to a stronger acid.

For a simple buffer in a sufficiently dilute solution, the **Henderson–Hasselbalch equation** relates pH to the proportions of the two forms:

$$
\mathrm{pH}\approx\mathrm{p}K_{\mathrm a}
+\log_{10}\!\left(\frac{[\mathrm{A}^{-}]}{[\mathrm{HA}]}\right)
$$

Square brackets mean concentration, with both concentrations expressed in the same units. When the two forms are equally abundant, their ratio is one and its logarithm is zero: pH equals pKₐ. More conjugate base raises the ratio and the pH; more acid lowers them. Buffering is usually most effective within about one pH unit of pKₐ, where neither form is too scarce.

## Buffer capacity has limits

**Buffer capacity** describes how much acid or base a solution can absorb for a given pH change. It depends on the total amount of buffering material as well as the proportions of its forms. Two solutions can have the same pH and acid-to-base ratio but very different capacities.

Diluting a simple buffer may leave its pH nearly unchanged because both forms decrease together. Its capacity per litre nevertheless falls: fewer molecules are available to accept or donate protons. Adding enough acid can consume most of the conjugate base, after which further additions produce a much larger pH change. Excess base can similarly deplete the acid form.

A buffer also does not dispose of an acid load simply by binding its protons. In the body, that chemical response must connect to processes that remove acid or restore the buffer's components.

## The bicarbonate buffer in blood

The body's carbon dioxide–bicarbonate system connects proton exchange with breathing:

$$
\ce{CO2 + H2O <=> H2CO3 <=> H+ + HCO3-}
$$

Carbon dioxide reacts with water to form **carbonic acid**, $\ce{H2CO3}$. Carbonic acid can release a proton and become **bicarbonate**, $\ce{HCO3-}$. Most carbon dioxide transported in blood is carried in this bicarbonate form.

Inside red blood cells, the enzyme **carbonic anhydrase** greatly accelerates the interconversion of carbon dioxide and carbonic acid. An enzyme is a biological catalyst: it increases the rate of a reaction without being consumed. It helps the reaction reach equilibrium rapidly but does not change the equilibrium position.

In tissues, carbon dioxide enters the blood and is converted into bicarbonate and protons. Hemoglobin, the oxygen-carrying protein in red blood cells, binds many of those protons. Bicarbonate moves into plasma, the liquid portion of blood, in exchange for chloride ions. This exchange preserves electrical balance across the cell membrane, the thin boundary surrounding the cell.

At the lungs, the process runs in reverse. Bicarbonate and protons form carbon dioxide, which moves into the air spaces of the lungs and is exhaled. The buffer is therefore part of an **open system**, one that exchanges matter with its surroundings. Carbon dioxide can leave instead of simply accumulating in a sealed liquid.

This transport cycle operates continuously as blood circulates. The direction of the reaction depends on local conditions: carbon dioxide is supplied by active tissues and removed at the lungs. The same reversible chemistry can therefore carry carbon dioxide away from cells and release it at a different location. The buffer's components are participants in transport as well as regulators of acidity.

<!-- bicarbonate-diagram -->

## Why is blood pH close to 7.4?

At body temperature, 37 °C, blood's bicarbonate relationship is commonly expressed as:[^bicarbonate]

$$
\mathrm{pH}\approx6.1+\log_{10}\!\left(
\frac{[\mathrm{HCO}_{3}^{-}]}{0.03\,P_{\mathrm{CO}_{2}}}
\right)
$$

The bicarbonate concentration is in millimoles per litre, mmol/L; one millimole is one thousandth of a mole. $P_{\mathrm{CO}_{2}}$ is the **partial pressure** of carbon dioxide, the pressure contributed by that gas in a mixture. It is expressed here in millimetres of mercury, mmHg. The factor 0.03 is carbon dioxide's approximate solubility coefficient in these units: mmol per litre per mmHg. Multiplying it by the partial pressure gives the dissolved carbon dioxide concentration.

The value 6.1 is an **apparent pKₐ** for the combined carbon dioxide–carbonic acid system under these conditions. It allows dissolved carbon dioxide to represent the acid side of the relationship. It is not the pKₐ of isolated carbonic acid considered on its own.

Typical arterial values are a bicarbonate concentration of 24 mmol/L and a carbon dioxide partial pressure of 40 mmHg. Dissolved carbon dioxide is then approximately 1.2 mmol/L. The ratio is 20:

$$
\mathrm{pH}\approx6.1+\log_{10}(24/1.2)
=6.1+\log_{10}(20)\approx7.40
$$

This ratio links blood chemistry to organ function. More dissolved carbon dioxide lowers pH if bicarbonate remains unchanged. More bicarbonate raises pH if carbon dioxide remains unchanged. Blood's actual pH reflects both components, together with interactions involving other buffers.

Blood pH is more than one unit above this system's apparent pKₐ. Bicarbonate remains an important buffer because it is abundant and because its components are regulated: the lungs continually exchange carbon dioxide, while the kidneys maintain bicarbonate. Its effectiveness in the body depends on that connection to organ function, rather than on the equilibrium of an isolated solution alone.

## Lungs, kidneys, and other biological buffers

The lungs control how much carbon dioxide leaves the body. Increased ventilation—the movement of air into and out of the lungs—can remove more carbon dioxide. Reduced ventilation allows it to accumulate. These changes alter the carbon dioxide side of the buffer relationship.

The kidneys conserve bicarbonate that would otherwise be lost in urine and generate replacement bicarbonate while excreting acid. Much of that acid leaves bound to urinary buffers, including phosphate, or as ammonium, $\ce{NH4+}$, formed when ammonia accepts a proton. Excretion means removal from the body. These routes allow the body to eliminate acid while maintaining its bicarbonate supply.

Phosphate also buffers fluid inside cells. Its relevant pair is **dihydrogen phosphate**, $\ce{H2PO4-}$, and **hydrogen phosphate**, $\ce{HPO4^2-}$, which differ by one proton. Proteins contribute through chemical groups that can gain or lose protons. Their contribution depends on the groups present and the surrounding pH.

These exchanges matter because a protein's electrical charges influence its shape and interactions. An **enzyme's active site** is the region where reacting molecules bind and chemical conversion occurs. Some groups there must carry a particular charge to transfer protons or bind their partners. A pH change can alter those charges and affect activity even without unfolding the whole protein.

Blood bicarbonate, cellular phosphate, and proteins therefore act together with breathing and kidney function. Proton exchanges limit immediate changes; carbon dioxide removal and acid excretion maintain the chemical conditions on which those exchanges depend.

[^bicarbonate]: [Sathe and Bhalkar — Bicarbonate in arterial blood gas analysis](https://pmc.ncbi.nlm.nih.gov/articles/PMC3919401/): the bicarbonate–carbon dioxide equation.

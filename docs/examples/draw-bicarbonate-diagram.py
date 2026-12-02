"""Bicarbonate equilibrium and its connection to gas exchange and acid excretion."""
from pathlib import Path
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyArrowPatch

paper, ink, green, muted, line, gold = (
    "#F1F3EC", "#253A32", "#365E49", "#69776A", "#CDD6C6", "#93723F"
)
plt.rcParams.update({"font.family": "DejaVu Sans", "mathtext.fontset": "dejavusans"})
fig, ax = plt.subplots(figsize=(12.5, 10), dpi=160)
fig.patch.set_facecolor(paper)
ax.set_facecolor(paper)
ax.set_xlim(0, 12.5)
ax.set_ylim(0, 10)
ax.axis("off")
fig.subplots_adjust(left=0, right=1, top=1, bottom=0)

def label(x, y, value, size=20, color=ink, weight="normal", ha="left"):
    ax.text(x, y, value, fontsize=size, color=color, weight=weight, ha=ha,
            va="center", linespacing=1.5)

def arrow(start, end, color=green, width=1.8):
    ax.add_patch(FancyArrowPatch(start, end, arrowstyle="-|>", mutation_scale=15,
                                color=color, linewidth=width))

label(.8, 9.16, "BICARBONATE IN BLOOD", 16, green, "bold")
label(.8, 8.47, "One reaction, two directions", 30)
ax.plot([.8, 11.7], [7.85, 7.85], color=line, lw=1)

label(.8, 7.13, "IN THE TISSUES", 16, green, "bold")
label(.8, 6.62, "Carbon dioxide enters the blood", 20, muted)
arrow((.85, 6.05), (11.65, 6.05), green)

for x, formula, name in [
    (2.05, r"$\mathrm{CO_2 + H_2O}$", "Carbon dioxide\nand water"),
    (6.25, r"$\mathrm{H_2CO_3}$", "Carbonic acid"),
    (10.45, r"$\mathrm{H^+ + HCO_3^-}$", "Proton and\nbicarbonate"),
]:
    label(x, 5.22, formula, 28, ink, ha="center")
    label(x, 4.45, name, 18, muted, ha="center")

for start, end in [(3.68, 4.78), (7.72, 8.82)]:
    arrow((start, 5.34), (end, 5.34), green, 1.5)
    arrow((end, 5.10), (start, 5.10), green, 1.5)

arrow((11.65, 3.60), (.85, 3.60), gold)
label(.8, 3.01, "IN THE LUNGS", 16, gold, "bold")
label(.8, 2.50, "Carbon dioxide forms and is exhaled", 20, muted)
ax.plot([.8, 11.7], [1.90, 1.90], color=line, lw=1)

label(.8, 1.30, "LUNGS", 15, green, "bold")
label(.8, .76, "Remove carbon dioxide", 19)
ax.plot([5.58, 5.58], [.50, 1.46], color=line, lw=1)
label(6.08, 1.30, "KIDNEYS", 15, green, "bold")
label(6.08, .76, "Conserve bicarbonate · Excrete acid", 19)

output = Path(__file__).resolve().parents[2] / "apps/mobile/assets/bicarbonate-buffer.png"
fig.savefig(output, facecolor=paper)
plt.close(fig)
print(output)

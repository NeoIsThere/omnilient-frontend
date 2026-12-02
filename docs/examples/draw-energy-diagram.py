"""Original, deliberately simplified energy-accounting diagram for the example."""
from pathlib import Path
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch, Circle, Rectangle

paper, ink, green, blue, amber = "#F6F6F1", "#253A32", "#294D3D", "#5A8799", "#AF7B3A"
fig, ax = plt.subplots(figsize=(11, 12), dpi=150)
fig.patch.set_facecolor(paper)
ax.set_facecolor(paper)
ax.set_xlim(0, 11)
ax.set_ylim(0, 12)
ax.axis("off")

def text(x, y, value, size=20, color=ink, weight="normal", ha="center"):
    ax.text(x, y, value, fontsize=size, color=color, weight=weight, ha=ha,
            va="center", family="DejaVu Sans", linespacing=1.5)

def arrow(start, end, color=green, width=3):
    ax.add_patch(FancyArrowPatch(start, end, arrowstyle="-|>", mutation_scale=23,
                                color=color, linewidth=width))

text(5.5, 11.45, "Where does the energy go?", 28, weight="bold")
text(5.5, 10.83, "A simplified Joule paddle-wheel experiment", 17)

# Conceptual apparatus. One weight stands for the repeated falls.
ax.add_patch(Circle((4.25, 9.35), 0.3, edgecolor=ink, facecolor=paper, linewidth=2.5))
ax.plot([1.85, 1.85, 4.25, 4.25, 6.05, 6.05], [8.8, 9.65, 9.65, 9.65, 9.65, 7.8], color=ink, lw=2)
ax.add_patch(FancyBboxPatch((1.1, 7.65), 1.5, 1.15, boxstyle="round,pad=0.1", facecolor=green))
text(1.85, 8.22, "0.50 kg", 18, color="white", weight="bold")
arrow((0.55, 9.15), (0.55, 7.25), amber)
text(1.6, 6.95, "1.0 m fall\nrepeated 20 times", 17)

# Water vessel, surface and paddle shaft.
ax.add_patch(FancyBboxPatch((4.8, 7.0), 3.2, 1.7, boxstyle="round,pad=0.1", facecolor="#E0EAF0", edgecolor=blue, linewidth=2.5))
ax.plot([4.9, 7.9], [8.25, 8.25], color=blue, lw=2)
ax.plot([6.05, 6.05], [9.65, 7.35], color=ink, lw=2.5)
ax.add_patch(Rectangle((5.28, 7.6), 1.55, 0.18, facecolor=green))
ax.add_patch(Rectangle((5.87, 7.2), 0.36, 1.0, facecolor=green))
text(6.4, 6.5, "Paddle stirs 0.100 kg of water", 18)
text(8.7, 9.02, "Motion\nwarms water", 17)
arrow((8.65, 8.52), (7.55, 8.15), blue, 2)

text(5.5, 5.57, "ILLUSTRATIVE ENERGY BUDGET", 17, weight="bold")
ax.add_patch(FancyBboxPatch((0.5, 3.87), 3.0, 1.1, boxstyle="round,pad=0.16", facecolor=green))
text(2, 4.62, "98 J", 28, color="white", weight="bold")
text(2, 4.13, "from falling weight", 15, color="white")

arrow((3.75, 4.43), (6.25, 4.43), green, 4)
ax.add_patch(FancyBboxPatch((6.5, 3.87), 3.8, 1.1, boxstyle="round,pad=0.16", facecolor="#E0EAF0", edgecolor=blue, linewidth=2))
text(8.4, 4.62, "84 J", 28, color=green, weight="bold")
text(8.4, 4.13, "water's internal energy", 15)

ax.plot([4.7, 4.7], [4.38, 2.45], color=amber, lw=3)
arrow((4.7, 2.45), (6.25, 2.45), amber, 3)
ax.add_patch(FancyBboxPatch((6.5, 1.84), 3.8, 1.2, boxstyle="round,pad=0.16", facecolor="#F3E9D7", edgecolor=amber, linewidth=2))
text(8.4, 2.64, "14 J", 28, color=ink, weight="bold")
text(8.4, 2.1, "apparatus + surroundings", 14)

text(5.5, 1.02, "Water temperature rises by 0.20 K", 21, weight="bold")
text(5.5, 0.35, "98 J = 84 J + 14 J  |  Rounded teaching values; not to scale", 14)

output = Path(__file__).resolve().parents[2] / "apps/mobile/assets/joule-energy-budget.png"
fig.savefig(output, facecolor=paper, bbox_inches="tight", pad_inches=0.2)
print(output)

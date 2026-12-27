---
layout: widget
title: "General Optimized Sofa Problem"
widget_src: "/widgets/optimal-couch_code.html"
widget_height: 750
widget_height_mobile: 650
back_url: "/research"
back_label: "Research"
---

<!--writeup-->

<style>
  .sofa-one   { color: #666666; font-weight: bold; }
  .sofa-five  { color: #0000b3; font-weight: bold; }
  .sofa-three { color: #cc6600; font-weight: bold; }
  .sofa-tear  { color: #b30000; font-weight: bold; }
</style>

<div class="latex-body">
\section*{The problem}

Anyone who has moved apartments knows the question: how big of a couch can you get around the corner? Leo Moser asked it formally in 1966 for a right-angled hallway of width 1. Here, we let the hallway turn by any angle $\theta$, where $\theta = 0$ would be no turn at all and $\theta = \pi$ a full reversal.

\begin{definition}[Moving sofa]
Fix a hallway of unit width that turns by an angle $0 < \theta < \pi$. A \textbf{moving sofa} is a compact, connected set in the plane that can be carried from one arm of the hallway to the other by a continuous rigid motion (slides and rotations). We write $\mu(\theta)$ for the largest area of a moving sofa.
\end{definition}

For $\theta = \frac{\pi}{2}$, Gerver found a sofa of area $2.2195\ldots$ in 1992, and it took until 2024 for <a href="https://arxiv.org/abs/2411.19826">Baek</a> to prove that nothing larger fits. In December 2026, a preprint of <a href="https://arxiv.org/abs/2612.17938">Jerry Anunrojwong</a> settled every other angle too. All of the results below are from that paper, and the widget draws its sofas by numerically solving its equations.

\section*{The four regimes}

It is easier to hold the sofa still and move the hallway around it. The two outer walls shape the outside of the sofa, while the inner corner and the two inner walls carve out the bite underneath. What changes with $\theta$ is which of those three are touching the sofa, and when. The dark dots in the widget mark these contacts, and a \textbf{phase} is a stretch of the turn where the same ones are touching.

\begin{theorem}[Anunrojwong, 2026]
For every $0 < \theta < \pi$ the maximum $\mu(\theta)$ is attained, and the optimal sofa is one of the following.
\begin{itemize}
\item <span class="sofa-one">One phase</span>, for $\theta \leq 68.908\ldots^\circ$. The inner corner touches throughout and the inner walls never do. Here
$$\mu(\theta) = \frac{e^{\theta\cot\theta} - \sin^2\theta}{\sin\theta\cos^2\theta} - \frac{\theta}{\cos\theta}.$$
\item <span class="sofa-five">Five phases</span>, up to $109.721\ldots^\circ$. The inner walls now touch as well, one from the start of the turn and the other until the end. This family contains Gerver's sofa at $90^\circ$.
\item <span class="sofa-three">Three phases</span>, up to $\theta_c = 136.672\ldots^\circ$. Whenever the corner touches, both inner walls do too.
\item <span class="sofa-tear">Teardrop</span>, from $\theta_c$ onwards. The sofa is convex, and the inner corner traces its rounded end.
\end{itemize}
Up to congruence the optimal sofa is unique, except at $\theta_c$, where the three-phase sofa and the teardrop have the same area.
\end{theorem}

Why does the shape change so suddenly at $\theta_c$? There are two ways to turn a corner. The first three sofas rotate \textit{with} the hallway, by $\theta$, and come out front first. The teardrop rotates \textit{against} it, by only $\pi - \theta$, and comes out back first, much like a three-point turn. When the hallway nearly doubles back on itself, $\pi - \theta$ is tiny, so there is almost no turning to do and a long sofa fits. I invite you to drag the slider past $\theta_c$ and press play on either side.

\begin{remark}
The angle $\theta_c$ is also the hardest corner. The area $\mu(\theta)$ strictly decreases up to $\theta_c$ and strictly increases after it, bottoming out at $\mu(\theta_c) \approx 1.8674$. So the one corner with two different best sofas is exactly the corner where the best sofa is smallest!
\end{remark}

\section*{Credit}

The theorem, the names of the regimes, and the color scheme are all from Jerry Anunrojwong, <a href="https://arxiv.org/abs/2612.17938">\textit{The Moving Sofa Problem in Angled Hallways}</a> (arXiv:2612.17938). The paper in turn credits Guttesen, who constructed the sofas for $\theta \leq 90^\circ$ and conjectured they were optimal, and X. He, who found the switch near $\theta_c$ numerically. It also comes with a <a href="https://github.com/jerryanunroj/sofa-lean">formalization in Lean</a>.
</div>

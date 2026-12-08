---
layout: widget
title: "The Eigenvector Clock"
permalink: /prints/eigen-clock/
print_project: true
blurb: "A geared clock that draws a 2×2 matrix. Turn the crank and the purple hand sweeps a unit vector x while the red arrow follows Ax; when the two line up, x is an eigenvector. Three swappable matrix sets."
thumb: "/prints/images/eigen-clock.png"
widget_src: "/prints/apps/eigen-clock.html"
widget_height: 700
widget_height_mobile: 960
widget_fixed_height: true
back_url: "/prints/"
back_label: "3D Prints"
---

<!--writeup-->

<div class="latex-body">
\section*{What the clock shows}

The purple hand is a unit vector $\mathbf{x}$, and turning the crank sweeps it once around the circle. The red arrow always points to $A\mathbf{x}$ (scaled to fit on the dial), where $A$ is the matrix printed on the face. Most of the time the two disagree, since $A$ both stretches and turns $\mathbf{x}$. But a few times per turn the red arrow lands on the line of the purple hand. That is, $A\mathbf{x} = \lambda\mathbf{x}$, so $\mathbf{x}$ is an eigenvector! The white lines on the face mark these directions, labelled with their eigenvalues. I invite you to turn the crank in the model above and watch for them.

A couple of things worth noticing:
\begin{itemize}
\item As $\mathbf{x}$ goes around the circle, $A\mathbf{x}$ traces an ellipse, and that ellipse is exactly the slot cut in the face.
\item For a negative eigenvalue, the red arrow points directly \textit{opposite} the purple hand. Same line, so still an eigenvector.
\end{itemize}

There are three swappable matrix sets: \textbf{D}, a diagonal matrix (eigenvectors on the axes); \textbf{S}, a symmetric matrix (perpendicular eigenvectors); and \textbf{N}, a non-symmetric matrix (eigenvectors that are not perpendicular). Swapping sets only takes five pieces, with no re-timing of the gears.

\section*{How gears compute Ax}

The trick is to think of the plane as the complex numbers, with $\mathbf{x} = z = e^{i\theta}$. Then any real $2 \times 2$ matrix with rows $(a, b)$ and $(c, d)$ acts as
$$A\mathbf{x} \;\longleftrightarrow\; p\,z + q\,\bar{z}, \qquad p = \frac{(a + d) + i(c - b)}{2}, \quad q = \frac{(a - d) + i(c + b)}{2}.$$
The $p\,z$ piece turns \textit{with} $\mathbf{x}$, and the $q\,\bar{z}$ piece turns \textit{against} it at the same speed. So the clock just adds two rotating arms: a carrier plate turning backwards gives $q\,\bar{z}$, and an arm on a planet gear turning forwards gives $p\,z$. The red arrow sits at the tip of the second arm, i.e. at the sum. Changing the matrix only changes that arm, the face, and the purple hand, which is why a set swap is so cheap.

\begin{remark*}
You might ask why there is no defective matrix set. The arm only clears the gears in the centre when $|p| < |q|$, and a short computation shows $|q|^2 - |p|^2 = -\det A$, so we need $\det A < 0$. A defective $2 \times 2$ matrix has a repeated eigenvalue $\lambda$, so $\det A = \lambda^2 \geq 0$. It simply can't be built on this gear train.
\end{remark*}

\section*{Print your own}

Everything prints without supports in four colours (black, white, purple and red). Print the gears first and check that they turn smoothly before committing to the faces.
\begin{itemize}
\item <a href="/assets/eigenclock_v3.zip">Everything (zip)</a>: STLs, the Bambu Studio project, the assembly guide, and the Python source.
\item <a href="/assets/eigenclock_v3.3mf">Bambu Studio project (3MF)</a>, laid out on six plates with filaments assigned.
\item <a href="/assets/eigen_clock_v3/eigen_clock_v3/assembly_guide.pdf">Assembly guide (PDF)</a>: the same sixteen steps as the "Build" panel above, plus how to swap sets.
\end{itemize}
</div>

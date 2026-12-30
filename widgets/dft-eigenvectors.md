---
layout: widget
title: "Eigenvectors of the DFT"
widget_src: "/widgets/dft-eigenvectors_code.html"
widget_height: 650
widget_height_mobile: 719
back_url: "/widgets/dft/"
back_label: "DFT Widgets"
---

<!--writeup-->

<link rel="stylesheet" href="/widgets/src/dft/writeup.css">

<div class="latex-body">
We know <a href="/widgets/dft-multiplicities/">how many</a> eigenvectors the DFT matrix $F$ has for each eigenvalue. What do they look like? For the continuous Fourier transform
$$(\mathcal{F}g)(f) = \int_{-\infty}^{\infty}g(t)e^{-i2\pi tf}\,dt,$$
there is a classical answer. So the plan is to start there, and sample.

\begin{definition}[Hermite functions]
For $m = 0, 1, 2, \dots$, the \textbf{Hermite functions} are
$$\psi_m(x) = \frac{(-1)^m}{\sqrt{2^mm!\sqrt\pi}}\,e^{x^2/2}\,\frac{d^m}{dx^m}e^{-x^2}, \quad \text{and we write} \quad \Psi_m(t) = \psi_m\left(\sqrt{2\pi}\,t\right).$$
\end{definition}

Each one is a degree $m$ polynomial times a Gaussian. The rescaled functions $\Psi_m$ are eigenfunctions, $\mathcal{F}\Psi_m = (-i)^m\Psi_m$, so the eigenvalues cycle through $1, -i, -1, i$. The first, $\Psi_0$, is a multiple of the familiar $e^{-\pi t^2}$.

\section*{From functions to vectors}

To get a vector with $N$ entries, we sample $\Psi_m$ with some spacing $T$ and wrap the samples around with period $N$. The Fourier transform turns this into sampling with spacing $\frac{1}{NT}$ instead. For the two sides to match we need $T = \frac{1}{NT}$, that is, $T = \frac{1}{\sqrt N}$.

\begin{theorem}
Let
$$v_m[n] = \sum_{k \in \mathbb{Z}}\Psi_m\left(\frac{n-kN}{\sqrt N}\right), \quad n = 0, \dots, N-1.$$
Then $Fv_m = (-i)^mv_m$.
\end{theorem}

Notably, this is exact and not an approximation! The gray curve in the widget is the wrapped function, and the dots are its samples. The proof is the Poisson summation formula.

There are infinitely many orders $m$ but only room for $N$ independent vectors. To agree with the multiplicities, we take $m = 0, \dots, N-1$ for odd $N$, and replace $N-1$ by $N$ for even $N$. Numerically this is a basis for every $N \leq 160$, and it is conjectured to be one for every $N$.

\section*{An orthonormal basis}

The vectors $v_m$ are not orthogonal, and as $N$ grows they become nearly dependent. A better basis comes from a symmetric matrix that commutes with $F$. Let $S$ have entries
$$S[n,n] = 2\cos\left(\frac{2\pi n}{N}\right) - 4, \quad S[n, n \pm 1 \bmod N] = 1,$$
and zeros elsewhere. Since $SF = FS$, the two can share eigenvectors, and those of a symmetric matrix can be chosen orthonormal. We diagonalize $S$ on the even and odd vectors separately (otherwise the two can mix), and sort by decreasing eigenvalue. The even ones are labeled $u_0, u_2, u_4, \dots$ and the odd ones $u_1, u_3, u_5, \dots$. Numerically, $Fu_m = (-i)^mu_m$ with the same orders $m$ as before.

Switch between the two bases above. For small $m$ you can barely tell $u_m$ and $v_m$ apart, but the later columns are quite different.
</div>

<p class="dft-nav"><a href="/widgets/dft-multiplicities/">← Eigenvalue Multiplicities</a><a href="/widgets/dft_lecture_notes.pdf#page=12">Lecture notes, Section 5</a><a href="/widgets/fractional-fourier/">Next: The Fractional Fourier Transform →</a></p>

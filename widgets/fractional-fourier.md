---
layout: widget
title: "The Fractional Fourier Transform"
widget_src: "/widgets/fractional-fourier_code.html"
widget_height: 783
widget_height_mobile: 973
back_url: "/widgets/dft/"
back_label: "DFT Widgets"
---

<!--writeup-->

<link rel="stylesheet" href="/widgets/src/dft/writeup.css">

<div class="latex-body">
Applying the Fourier transform $\mathcal{F}$ twice reflects a signal, $g(x) \mapsto g(-x)$, and applying it four times does nothing. Something that reflects after two steps and returns after four sounds a lot like a rotation by $\frac\pi2$. So can we rotate by any other angle? What is half of a Fourier transform?

To take a power of a diagonalizable matrix, we keep its eigenvectors and take powers of its eigenvalues. The same idea works here. The eigenfunctions of $\mathcal{F}$ are the <a href="/widgets/dft-eigenvectors/">Hermite functions</a> $\Psi_m$, with
$$\mathcal{F}\Psi_m = (-i)^m\Psi_m = e^{-im\frac{\pi}{2}}\Psi_m,$$
and every square-integrable $g$ can be expanded as $g = \sum_mc_m\Psi_m$. All that is left is to replace $\frac\pi2$ by $\theta$.

\begin{definition}[Fractional Fourier transform]
For $g = \sum_mc_m\Psi_m$ and an angle $\theta \in \R$, let
$$\mathcal{F}_\theta g = \sum_{m=0}^{\infty}e^{-im\theta}c_m\Psi_m.$$
\end{definition}

This does what we asked for. The angles add, $\mathcal{F}_\alpha\mathcal{F}_\beta = \mathcal{F}_{\alpha+\beta}$, with $\mathcal{F}_0 = I$, $\mathcal{F}_{\pi/2} = \mathcal{F}$, and $\mathcal{F}_\pi$ the reflection. Half of a Fourier transform is then $\mathcal{F}_{\pi/4}$.

The surface shows $\left(\mathcal{F}_\theta g\right)(x)$ as $\theta$ runs from $0$ to $\pi$, with the color giving the phase. The back edge is the signal itself, the front edge is its reflection, and halfway between them is the ordinary Fourier transform. Press play to sweep through the angles.

\section*{When is the transform real?}

A real, even signal has a real Fourier transform. It is tempting to guess that $\mathcal{F}_\theta g$ is then real for every $\theta$, but this fails.

\begin{proposition}
Let $g$ be real. Then $\mathcal{F}_\theta g$ is real if and only if $\mathcal{F}_{2\theta}g = g$.
\end{proposition}

\begin{proof}
The $\Psi_m$ and $c_m$ are real, so conjugating the definition gives $\overline{\mathcal{F}_\theta g} = \mathcal{F}_{-\theta}g$. Hence $\mathcal{F}_\theta g$ is real exactly when $\mathcal{F}_\theta g = \mathcal{F}_{-\theta}g$. Now apply $\mathcal{F}_\theta$ to both sides.
\end{proof}

At $\theta = \frac\pi2$ this says $g(-x) = g(x)$, as expected. But at $\theta = \frac\pi4$ it says $\mathcal{F}g = g$, which is asking for much more.

\section*{The discrete version}

For signals with $N$ samples, we use the orthonormal <a href="/widgets/dft-eigenvectors/">eigenvectors</a> $u_m$ of the DFT matrix in place of $\Psi_m$,
$$F_N^\theta = \sum_me^{-im\theta}u_mu_m^T.$$
At $\theta = \frac\pi2$ this is the usual DFT. You can choose it in the widget and compare it with the continuous transform as $N$ grows.

\section*{Your own formula}

The last signal in the menu lets you type a function of \texttt{x}. It understands \texttt{+}, \texttt{-}, \texttt{*}, \texttt{/}, \texttt{^}, the constants \texttt{pi} and \texttt{e}, common functions like \texttt{sin}, \texttt{exp}, \texttt{sqrt} and \texttt{abs}, the signals \texttt{rect}, \texttt{tri}, \texttt{sinc}, \texttt{gauss} and \texttt{step}, and \texttt{psi(m, x)} for $\Psi_m(x)$. The formula is expanded in the first 200 Hermite functions, so sharp jumps will show small ripples.
</div>

<p class="dft-nav"><a href="/widgets/dft-eigenvectors/">← Eigenvectors of the DFT</a><a href="/widgets/dft_lecture_notes.pdf#page=17">Lecture notes, Section 6</a><a href="/widgets/fractional-eigenspaces/">Next: Eigenspaces of the Fractional Transform →</a></p>

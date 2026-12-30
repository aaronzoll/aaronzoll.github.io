---
layout: widget
title: "Eigenspaces of the Fractional Fourier Transform"
widget_src: "/widgets/fractional-eigenspaces_code.html"
widget_height: 637
widget_height_mobile: 876
back_url: "/widgets/dft/"
back_label: "DFT Widgets"
---

<!--writeup-->

<link rel="stylesheet" href="/widgets/src/dft/writeup.css">

<div class="latex-body">
The Fourier transform splits every signal into <a href="/widgets/dft-split/">four eigenfunctions</a>. What is so special about four? Really, just the angle. Recall that the <a href="/widgets/fractional-fourier/">fractional Fourier transform</a> $\mathcal{F}_\theta$ acts on the Hermite functions by
$$\mathcal{F}_\theta\Psi_m = e^{-im\theta}\Psi_m, \quad m = 0, 1, 2, \dots$$
So its eigenvalues are the points $e^{-im\theta}$, which we get by walking around the unit circle in steps of $\theta$. If the walk returns to a point it has already visited, those Hermite functions share an eigenvalue. If it never does, they don't.

\begin{definition}[Eigenspace]
The \textbf{eigenspace} $E_\lambda(\mathcal{F}_\theta)$ is the set of all $g \in L^2(\R)$ with $\mathcal{F}_\theta g = \lambda g$.
\end{definition}

\begin{theorem}
\begin{itemize}
\item If $\theta = \frac{2\pi p}{q}$ in lowest terms, there are exactly $q$ eigenvalues, the $q$-th roots of unity. The eigenspace of $e^{-i2\pi pr/q}$ is spanned by the $\Psi_m$ with $m \equiv r \pmod q$.
\item If $\frac{\theta}{2\pi}$ is irrational, the eigenvalues $e^{-im\theta}$ are all different, and each eigenspace is a single line $\operatorname{span}\{\Psi_m\}$.
\end{itemize}
\end{theorem}

\begin{proof}
Write $g = \sum_mc_m\Psi_m$. Then $\mathcal{F}_\theta g = \lambda g$ says that $\left(e^{-im\theta} - \lambda\right)c_m = 0$ for every $m$, so only the $m$ with $e^{-im\theta} = \lambda$ may appear. Two orders $m$ and $n$ share an eigenvalue exactly when $(m-n)\theta$ is a multiple of $2\pi$.
\end{proof}

\section*{A q-way split}

For $\theta = \frac{2\pi}{q}$, averaging over the $q$ rotations picks out one eigenspace at a time. The projection onto the orders $m \equiv r \pmod q$ is
$$G_rg = \frac{1}{q}\sum_{k=0}^{q-1}e^{i2\pi rk/q}\,\mathcal{F}_{2\pi k/q}\,g.$$
For $q = 2$ these are the even and odd parts of $g$, and for $q = 4$ they are the four parts we had before.

In the widget, click on an eigenvalue to see its part of the signal. The bars at the bottom are the sizes of the coefficients $|c_m|$, and the highlighted ones are every $q$-th order. A larger circle means its part holds more of the energy $\int|g|^2$.

\section*{Eigenfunctions for every angle}

As $q$ grows, each eigenspace keeps fewer of the Hermite functions. What if we ask for a signal that survives \textit{every} rotation?

\begin{corollary}
Suppose $g \neq 0$ is an eigenfunction of $\mathcal{F}_\theta$ for every $\theta$. Then $g = c\Psi_m$ for a single $m$.
\end{corollary}

In fact, one angle with $\frac{\theta}{2\pi}$ irrational is already enough. So the Hermite functions were not just a convenient choice of eigenfunctions, they are the only ones that work for all angles at once.
</div>

<p class="dft-nav"><a href="/widgets/fractional-fourier/">← The Fractional Fourier Transform</a><a href="/widgets/dft_lecture_notes.pdf#page=19">Lecture notes, Section 6.2</a><a href="/widgets/dft2d/">Next: The 2D DFT of an Image →</a></p>

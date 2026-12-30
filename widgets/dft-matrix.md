---
layout: widget
title: "The DFT Matrix and Its Powers"
widget_src: "/widgets/dft-matrix_code.html"
widget_height: 622
widget_height_mobile: 620
back_url: "/widgets/dft/"
back_label: "DFT Widgets"
---

<!--writeup-->

<link rel="stylesheet" href="/widgets/src/dft/writeup.css">

<div class="latex-body">
The discrete Fourier transform takes a signal with $N$ samples and returns its $N$ frequencies. This is a linear map, so it is just a matrix, and we can ask it the question we ask every matrix: what are its eigenvalues?

\begin{definition}[DFT matrix]
Let $\omega = e^{i2\pi/N}$. The \textbf{DFT matrix} $F$ is the $N \times N$ matrix with entries
$$F[j,k] = \frac{1}{\sqrt{N}}\omega^{-jk}, \quad j,k = 0, \dots, N-1.$$
\end{definition}

The factor $\frac{1}{\sqrt N}$ makes $F$ unitary, that is, $F^*F = I$. Notice that every entry has the same magnitude, so all the information is in the phase. This is what the colors above show, with paler colors for smaller magnitudes.

\section*{Applying it four times}

What happens if we transform a signal that was already transformed? We nearly get back to where we started.

\begin{proposition}
For every $x \in \C^N$, $(F^2x)[n] = x[-n \bmod N]$. Consequently, $F^3 = F^{-1}$ and $F^4 = I$.
\end{proposition}

\begin{proof}
The $(j,l)$ entry of $F^2$ is $\frac{1}{N}\sum_{k=0}^{N-1}\omega^{-k(j+l)}$. If $j + l \equiv 0 \pmod N$, every term is $1$ and the entry is $1$. Otherwise it is a geometric sum over roots of unity, which vanishes. So $F^2$ reverses the indices, and reversing twice does nothing.
\end{proof}

This one identity already answers our question. If $Fv = \lambda v$ with $v \neq 0$, then $v = F^4v = \lambda^4v$, so $\lambda^4 = 1$. That is, no matter how large $N$ is, the only possible eigenvalues are <span class="ev-p1">$1$</span>, <span class="ev-m1">$-1$</span>, <span class="ev-pi">$i$</span> and <span class="ev-mi">$-i$</span>.

\section*{Projecting onto the eigenspaces}

\begin{definition}[Spectral projections]
For $\lambda \in \{1,-1,i,-i\}$, let
$$G_\lambda = \frac{1}{4}\left(I + \lambda^{-1}F + \lambda^{-2}F^2 + \lambda^{-3}F^3\right).$$
\end{definition}

Why this combination? Try it on an eigenvector with $Fv = \mu v$. Then $G_\lambda v = \frac14\sum_{p=0}^3\left(\frac{\mu}{\lambda}\right)^pv$, which is $v$ if $\mu = \lambda$ and $0$ for the other three eigenvalues. So $G_\lambda$ is the orthogonal projection onto the eigenspace
$$E_\lambda(F) = \left\{v \in \C^N : Fv = \lambda v\right\},$$
and its rank counts the independent eigenvectors with eigenvalue $\lambda$. I invite you to select a projection and drag $N$, and watch how slowly the rank grows. The last matrix in the menu is $F$ written in a basis of its own eigenvectors, where all that remains is a diagonal of four colors.
</div>

<p class="dft-nav"><a href="/widgets/dft_lecture_notes.pdf#page=4">Lecture notes, Sections 2 and 3</a><a href="/widgets/dft-split/">Next: Splitting a Signal into DFT Eigenvectors →</a></p>

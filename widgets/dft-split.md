---
layout: widget
title: "Splitting a Signal into DFT Eigenvectors"
widget_src: "/widgets/dft-split_code.html"
widget_height: 563
widget_height_mobile: 890
back_url: "/widgets/dft/"
back_label: "DFT Widgets"
---

<!--writeup-->

<link rel="stylesheet" href="/widgets/src/dft/writeup.css">

<div class="latex-body">
Usually a signal and its spectrum look nothing alike: a box becomes a (discrete) sinc, and a spike becomes a wave. A few special signals come back unchanged, up to a constant. These are the eigenvectors of the DFT matrix $F$, and since <a href="/widgets/dft-matrix/">$F^4 = I$</a>, that constant is always $1$, $-1$, $i$ or $-i$. They may seem rare, but every signal is a sum of just four of them.

\begin{definition}[Even and odd parts]
For $x \in \C^N$, with indices read modulo $N$, let
$$x_e[n] = \frac{1}{2}\left(x[n] + x[-n]\right), \quad x_o[n] = \frac{1}{2}\left(x[n] - x[-n]\right).$$
\end{definition}

Clearly $x = x_e + x_o$. The reason to split this way is that $F^2$ reverses a signal, so $F^2x_e = x_e$ and $F^2x_o = -x_o$. In other words, $F$ acts like a square root of $I$ on even signals and like a square root of $-I$ on odd ones. And whenever $A^2x = x$, the vectors $x \pm Ax$ satisfy $A(x \pm Ax) = \pm(x \pm Ax)$. Taking $A = F$ on the even part and $A = -iF$ on the odd part gives us all four.

\begin{theorem}
Every $x \in \C^N$ is the sum $x = G_1x + G_{-1}x + G_ix + G_{-i}x$ of the four mutually orthogonal vectors
\begin{align*}
\class{ev-p1}{G_1x} &= \frac{1}{2}\left(x_e + Fx_e\right), & \class{ev-m1}{G_{-1}x} &= \frac{1}{2}\left(x_e - Fx_e\right),\\
\class{ev-pi}{G_ix} &= \frac{1}{2}\left(x_o - iFx_o\right), & \class{ev-mi}{G_{-i}x} &= \frac{1}{2}\left(x_o + iFx_o\right),
\end{align*}
and $F\left(G_\lambda x\right) = \lambda G_\lambda x$ for each $\lambda$.
\end{theorem}

\begin{proof}
Adding the four gives $x_e + x_o = x$. For the eigenvalues, $F(x_e + Fx_e) = Fx_e + x_e$, and $F(x_o - iFx_o) = Fx_o + ix_o = i(x_o - iFx_o)$. The other two are the same with the signs flipped. Finally, $F$ is unitary, so eigenvectors with different eigenvalues are orthogonal.
\end{proof}

So once we know the four parts, taking the Fourier transform is just multiplying each one by its constant,
$$Fx = G_1x - G_{-1}x + iG_ix - iG_{-i}x.$$

\begin{remark}
If $x$ is real, then $Fx_e$ is real and $Fx_o$ is purely imaginary, so all four parts are real. This is why one curve is enough to draw each of them. Also, an even signal has no $\pm i$ parts and an odd signal has no $\pm 1$ parts.
\end{remark}

Try drawing your own signal, then click on one of its four parts to make it the new $x$. Its spectrum is now the same picture, up to a sign or a factor of $i$! This construction goes back to <a href="https://doi.org/10.1080/09747338.2008.11673800">Vaidyanathan</a>, and works just as well for the continuous Fourier transform.
</div>

<p class="dft-nav"><a href="/widgets/dft-matrix/">← The DFT Matrix and Its Powers</a><a href="/widgets/dft_lecture_notes.pdf#page=6">Lecture notes, Section 3</a><a href="/widgets/dft-multiplicities/">Next: Eigenvalue Multiplicities →</a></p>

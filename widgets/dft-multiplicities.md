---
layout: widget
title: "Eigenvalue Multiplicities of the DFT"
widget_src: "/widgets/dft-multiplicities_code.html"
widget_height: 685
widget_height_mobile: 715
back_url: "/widgets/dft/"
back_label: "DFT Widgets"
---

<!--writeup-->

<link rel="stylesheet" href="/widgets/src/dft/writeup.css">

<div class="latex-body">
The $N \times N$ DFT matrix $F$ has at most <a href="/widgets/dft-matrix/">four eigenvalues</a>, $1$, $-1$, $i$ and $-i$, but a full set of $N$ independent eigenvectors. So the eigenvalues have to share. How evenly do they do it?

\begin{definition}[Multiplicity]
The \textbf{multiplicity} of $\lambda$ is the dimension of its eigenspace $E_\lambda(F) = \left\{v \in \C^N : Fv = \lambda v\right\}$.
\end{definition}

The trick is that a projection has eigenvalues $0$ and $1$, so its trace counts the dimension of its range. We already have a <a href="/widgets/dft-matrix/">projection $G_\lambda$</a> onto each eigenspace, and hence
$$\dim E_\lambda(F) = \tr\left(G_\lambda\right) = \frac{1}{4}\sum_{p=0}^{3}\lambda^{-p}\tr\left(F^p\right).$$
Most of these traces are easy. Of course $\tr(I) = N$. Since $F^2$ sends $n$ to $-n$, its trace counts the solutions of $2n \equiv 0 \pmod N$, so it is $1$ for odd $N$ and $2$ for even $N$. And $F^3 = F^{-1} = F^*$, so $\tr(F^3)$ is the conjugate of $\tr(F)$. The hard one is $\tr(F)$ itself, the conjugate of a famous sum that Gauss evaluated:
$$\frac{1}{\sqrt N}\sum_{j=0}^{N-1}e^{i2\pi j^2/N} = \frac{1}{2}(1+i)\left(1+(-i)^N\right).$$
The right side only depends on $N \bmod 4$, and therefore so does the pattern of multiplicities.

\begin{theorem}[McClellan and Parks, 1972]
The multiplicities of the eigenvalues of $F$ are
$$\begin{array}{c|cccc}
N & \class{ev-p1}{\lambda=1} & \class{ev-m1}{\lambda=-1} & \class{ev-pi}{\lambda=i} & \class{ev-mi}{\lambda=-i}\\ \hline
4m & m+1 & m & m-1 & m\\
4m+1 & m+1 & m & m & m\\
4m+2 & m+1 & m+1 & m & m\\
4m+3 & m+1 & m+1 & m & m+1
\end{array}$$
\end{theorem}

So they share about as evenly as possible, each within one of $\frac N4$. But $1$ always gets the first pick and $i$ the last. For $N = 4$, the eigenvalue $i$ doesn't occur at all!

The lower chart shows where the pattern comes from. Each column is one size $N$, and each cell is one <a href="/widgets/dft-eigenvectors/">eigenvector</a>, labeled by an order $m$ and colored by its eigenvalue $(-i)^m$. The orders are $0, 1, \dots, N-1$, except that for even $N$ the last one is skipped and replaced by $N$. Can you spot this in the chart?

\section*{Two dimensions}

The 2D DFT of an image $x \in \C^{N \times N}$ is $\mathcal{F}_2(x) = FxF$. If $Fu = \lambda u$ and $Fw = \mu w$, then
$$\mathcal{F}_2\left(uw^T\right) = (Fu)(Fw)^T = \lambda\mu\, uw^T,$$
so eigenvalues multiply, and we only need to count pairs. For instance, writing $d_\lambda$ for the multiplicities above,
$$\dim E_1(\mathcal{F}_2) = d_1^2 + d_{-1}^2 + 2d_id_{-i}.$$
Switching the widget to 2D shows all $N^2$ pairs of orders $(m,n)$, colored by $(-i)^{m+n}$. This is constant along the anti-diagonals, hence the stripes.
</div>

<p class="dft-nav"><a href="/widgets/dft-split/">← Splitting a Signal</a><a href="/widgets/dft_lecture_notes.pdf#page=9">Lecture notes, Section 4</a><a href="/widgets/dft-eigenvectors/">Next: Eigenvectors of the DFT →</a></p>

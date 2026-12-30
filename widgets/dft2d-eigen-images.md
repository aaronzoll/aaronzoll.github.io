---
layout: widget
title: "Eigen-images of the 2D DFT"
widget_src: "/widgets/dft2d-eigen-images_code.html"
widget_height: 585
widget_height_mobile: 781
back_url: "/widgets/dft/"
back_label: "DFT Widgets"
---

<!--writeup-->

<link rel="stylesheet" href="/widgets/src/dft/writeup.css">

<div class="latex-body">
Which pictures are their own Fourier transform? Let $\mathcal{F}_2(x) = FxF$ be the <a href="/widgets/dft2d/">2D DFT</a> of an $N \times N$ image.

\begin{definition}[Eigen-image]
An \textbf{eigen-image} is an image $x \neq 0$ with $\mathcal{F}_2(x) = \lambda x$ for some constant $\lambda$, which must be $1$, $-1$, $i$ or $-i$.
\end{definition}

The widget shows three families. White is zero, the color of the eigenvalue marks positive entries, and gray marks negative ones.

\section*{Hermite products}

The easiest way to build an eigen-image is from two <a href="/widgets/dft-eigenvectors/">eigenvectors</a> of $F$. If $v_m$ is the sampled Hermite function of order $m$, with $Fv_m = (-i)^mv_m$, then
$$\mathcal{F}_2\left(v_mv_n^T\right) = (Fv_m)(Fv_n)^T = (-i)^{m+n}v_mv_n^T.$$
In the grid, $m$ is the row and $n$ is the column, both starting from $0$. The first one is a round Gaussian blob.

\section*{Rings and petals}

Sums of Hermite products with the same $m + n$ have the same eigenvalue, so we are free to combine them into rounder shapes. In polar coordinates $(r,\varphi)$, these are the Laguerre-Gaussian functions
$$L_p^{\ell}\left(2\pi r^2\right)\left(\sqrt{2\pi}\,r\right)^{\ell}e^{-\pi r^2}\cos(\ell\varphi),$$
where $L_p^\ell$ is a Laguerre polynomial of degree $p$. Sampled at spacing $\frac{1}{\sqrt N}$ and wrapped around with period $N$, they are eigen-images with eigenvalue $(-i)^{2p+\ell}$. Here $p$ (the row) is the number of rings where the image vanishes, and $2\ell$ (with $\ell$ the column) is the number of petals.

If these remind you of orbitals from chemistry, that is no coincidence! Both come from operators that commute with rotations, which forces the same angular shapes $\cos(\ell\varphi)$. Only the radial profiles differ.

\section*{Dots and stripes}

The transform of a single dot is a wave, so a pair of dots plus the right wave should transform into itself. Let $\delta_a$ be the image that is $1$ at the pixel $a \neq -a$ and $0$ elsewhere. Then, as functions of the pixel $n$,
\begin{align*}
\delta_a + \delta_{-a} \pm \frac{2}{N}\cos\left(\frac{2\pi a \cdot n}{N}\right) &\quad \text{has eigenvalue } \pm1,\\
\delta_a - \delta_{-a} \mp \frac{2}{N}\sin\left(\frac{2\pi a \cdot n}{N}\right) &\quad \text{has eigenvalue } \pm i.
\end{align*}
The dots are much brighter than the stripes, so they are clipped in the picture.

\section*{All of them}

The last family is really a recipe: take an image and add its own transform. This recipe gives every eigen-image there is.

\begin{proposition}
Let $P$ be the rotation by $180^\circ$ about the origin. Then
\begin{align*}
E_{\pm1}(\mathcal{F}_2) &= \left\{u \pm \mathcal{F}_2(u) : Pu = u\right\}, \\
E_{\pm i}(\mathcal{F}_2) &= \left\{u \mp i\mathcal{F}_2(u) : Pu = -u\right\}.
\end{align*}
\end{proposition}

\begin{proof}
These are eigen-images because $\mathcal{F}_2^2 = P$. For example, if $Pu = u$, then $\mathcal{F}_2(u + \mathcal{F}_2(u)) = \mathcal{F}_2(u) + u$. Conversely, if $\mathcal{F}_2(y) = y$, then $Py = y$, and $u = \frac12y$ gives $u + \mathcal{F}_2(u) = y$. The other three cases are the same.
\end{proof}

So any symmetric picture you like, plus its spectrum, is its own Fourier transform.
</div>

<p class="dft-nav"><a href="/widgets/dft2d/">← The 2D DFT of an Image</a><a href="/widgets/dft_lecture_notes.pdf#page=24">Lecture notes, Section 7.3</a><a href="/widgets/dft/">All eight widgets</a></p>

---
layout: widget
title: "The 2D Discrete Fourier Transform of an Image"
widget_src: "/widgets/dft2d_code.html"
widget_height: 733
widget_height_mobile: 754
back_url: "/widgets/dft/"
back_label: "DFT Widgets"
---

<!--writeup-->

<link rel="stylesheet" href="/widgets/src/dft/writeup.css">

<div class="latex-body">
A (grayscale) image is just a matrix of brightness values. To take its Fourier transform, we transform every column, and then every row.

\begin{definition}[2D DFT]
The \textbf{2D discrete Fourier transform} of an image $x \in \C^{N \times N}$ is
$$X = \mathcal{F}_2(x) = FxF, \quad X[k,l] = \frac{1}{N}\sum_{j=0}^{N-1}\sum_{n=0}^{N-1}x[j,n]e^{-i2\pi(jk+nl)/N},$$
where $F$ is the $N \times N$ <a href="/widgets/dft-matrix/">DFT matrix</a>.
\end{definition}

Each entry of $X$ measures how much of one particular wave is in the image. The entry $(0,0)$ is drawn at the center of both pictures, so slow waves (broad shapes) are near the middle of the transform and fast waves (edges and fine detail) are farther out. The magnitude is drawn on a logarithmic scale, since otherwise we would see little more than a bright dot in the middle.

\section*{Transforming twice}

In one dimension, applying $F$ twice reversed the signal. Here that happens in both directions at once,
$$\mathcal{F}_2^2(x)[j,n] = x[-j \bmod N, -n \bmod N] =: (Px)[j,n],$$
so transforming twice rotates the image by $180^\circ$ about the origin. Then $\mathcal{F}_2^4 = I$, the eigenvalues are again $1$, $-1$, $i$ and $-i$, and the <a href="/widgets/dft-split/">same trick</a> as before splits any image into four.

\begin{theorem}
Let $x_e = \frac12(x + Px)$ and $x_o = \frac12(x - Px)$. Every image $x$ is the sum of the four images
\begin{align*}
\class{ev-p1}{G_1x} &= \frac{1}{2}\left(x_e + \mathcal{F}_2(x_e)\right), & \class{ev-m1}{G_{-1}x} &= \frac{1}{2}\left(x_e - \mathcal{F}_2(x_e)\right),\\
\class{ev-pi}{G_ix} &= \frac{1}{2}\left(x_o - i\mathcal{F}_2(x_o)\right), & \class{ev-mi}{G_{-i}x} &= \frac{1}{2}\left(x_o + i\mathcal{F}_2(x_o)\right),
\end{align*}
and $\mathcal{F}_2\left(G_\lambda x\right) = \lambda G_\lambda x$ for each $\lambda$.
\end{theorem}

An actual photo is real, and then $\mathcal{F}_2(x_e) = \operatorname{Re}X$ and $\mathcal{F}_2(x_o) = i\operatorname{Im}X$. So the four parts are real images too,
$$G_{\pm1}x = \frac{1}{2}\left(x_e \pm \operatorname{Re}X\right), \quad G_{\pm i}x = \frac{1}{2}\left(x_o \pm \operatorname{Im}X\right).$$
This explains what you see in the bottom row. Each part contains the picture overlapped with its own upside-down copy, and the bright specks near the center are the spectrum of the image, sitting right on top of it.

\begin{remark}
If $\mathcal{F}_2(y) = \lambda y$, then $|\mathcal{F}_2(y)| = |y|$ no matter which $\lambda$ it is. So the magnitude alone can't tell the four eigenvalues apart. Click on one of the parts to make it the image, and switch to the real part, imaginary part, or phase to see the difference.
\end{remark}

You can also draw on the image, or upload your own (it stays in your browser).
</div>

<p class="dft-nav"><a href="/widgets/fractional-eigenspaces/">← Eigenspaces of the Fractional Transform</a><a href="/widgets/dft_lecture_notes.pdf#page=22">Lecture notes, Section 7</a><a href="/widgets/dft2d-eigen-images/">Next: Eigen-images of the 2D DFT →</a></p>

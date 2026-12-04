---
layout: desmos-notebook
title: "Diagonalizable Dynamical Systems"
---

<!-- Panels, readouts and captions reuse the eigenvector and dynamical systems notebooks' styles. -->
<link rel="stylesheet" href="/desmos/eigenvector_notebook/eigen.css">
<link rel="stylesheet" href="/desmos/dynamical_systems_notebook/ds.css">
<script src="/desmos/diagonalizable_systems_notebook/dsd.js"></script>
<style>
  .ev-grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.4rem; }
</style>

<p class="ev-credit">An extra exploration, combining the <a href="/desmos/dynamical_systems_notebook/#stability">dynamical systems</a> and <a href="/desmos/diagonalization_notebook/#two-bases">diagonalization</a> notebooks</p>

<div class="latex-body">
<!-- In the <a href="/desmos/dynamical_systems_notebook/#stability">stability section</a> of the dynamical systems notebook, we saw that most of the structure of the vector field and flow lines resulted from the eigen-stuff of the matrix $A$. We also have seen that when $A$ is diagonalizable, there is a nice geometric approach to understanding that same eigen-stuff. Finally, we have seen that diagonal (and hence \textit{diagonalizable}) matrices have easy to compute exponentials. All this theory results in making understanding diagonalizable dynamical systems relatively simple. -->

Suppose we want to understand the dynamical system $$\mathbf{x}' = A\mathbf{x}, \qquad \mathbf{x}(0) = \mathbf{x}_0.$$ Let $A$ be diagonalizable, so $A = SDS^{-1}$, where the columns of $S$ are eigenvectors $\mathbf{v}_1, \mathbf{v}_2$ and $D = \operatorname{diag}(\lambda_1, \lambda_2)$, the diagonal matrix of eigenvalues. Let $\mathbf{u} = S^{-1}\mathbf{x}$ be the coordinates of $\mathbf{x}$ in the eigenbasis (see <a href="/desmos/change-of-basis">change of basis</a>). Recall that these vectors ($\mathbf{x}, \mathbf{u}$, not $\mathbf{v}_i$) are really functions of $t$, and we are abusing some notation here by writing $\mathbf{x}$ for $\mathbf{x}(t)$. Now, we can write the dynamical system
$$\mathbf{u}' = S^{-1}\mathbf{x}' = S^{-1}A\mathbf{x} = S^{-1}AS\,\mathbf{u} = D\mathbf{u}.$$
In these coordinates, the system is entirely \textit{decoupled}. Here, $u_1' = \lambda_1u_1$ and $u_2' = \lambda_2u_2$, so the solutions are simply $u_i(t) = e^{\lambda_it}u_i(0)$. 
</div>

<div class="ev-figure" id="dsd">
  <div class="dnb-row">
    <div class="dnb-graph" data-json="dynamical_systems_notebook/flow.json" data-height="440" data-no-toggle="true" data-ready-fn="dsdLeft">
      <p class="ev-graph-title">\(\mathbf{x}' = A\mathbf{x}\), with \(A = SDS^{-1}\)</p>
    </div>
    <div class="dnb-graph" data-json="dynamical_systems_notebook/flow.json" data-height="440" data-no-toggle="true" data-ready-fn="dsdRight">
      <p class="ev-graph-title">\(\mathbf{u}' = D\mathbf{u}\), in eigen-coordinates</p>
    </div>
  </div>
  <div class="ev-panel ev-panel--wide">
    <div class="ev-block">
      <span class="ev-label">Example</span>
      <div class="ev-grid3 ds-presets" id="dsd-presets"></div>
      <button type="button" class="site-btn" id="dsd-burst">Burst</button>
    </div>
    <div class="ev-block">
      <div class="ev-block" id="dsd-l1">
        <div class="ev-slide-head"><span>Eigenvalue \(\color{#388c46}{\lambda_1}\)</span><strong class="ds-val">1</strong></div>
        <div class="ev-slide"><input class="site-slider" type="range" min="-2" max="2" step="0.1" value="1" aria-label="lambda 1"></div>
      </div>
      <div class="ev-block" id="dsd-l2">
        <div class="ev-slide-head"><span>Eigenvalue \(\color{#6042a6}{\lambda_2}\)</span><strong class="ds-val">-1</strong></div>
        <div class="ev-slide"><input class="site-slider" type="range" min="-2" max="2" step="0.1" value="-1" aria-label="lambda 2"></div>
      </div>
    </div>
    <div class="ev-block" id="dsd-time">
      <div class="ev-slide-head"><span>Time \(t\)</span><strong class="ds-val">0</strong></div>
      <div class="ev-slide"><input class="site-slider" type="range" min="0" max="4" step="0.01" value="0" aria-label="Time"><button type="button" class="site-btn">▶ Play</button></div>
    </div>
  </div>
  <p class="ev-caption">The flow of \(A = SDS^{-1}\) (left) is the flow of \(D\) (right) pushed through \(S\).</p>
  <details class="desmos-calc-drop ev-calc">
    <summary>Computation</summary>
    <div class="ev-calc-math" id="dsd-calc-fact"></div>
    <div class="ev-calc-math" id="dsd-calc-sol"></div>
    <div class="ev-calc-math" id="dsd-calc-now"></div>
  </details>
</div>

<div class="latex-body">

Just as we could solve systems of equations more easily by changing our basis to an easier perspective, doing calculations there, and changing back to conclude, we can solve dynamical systems similarly. First, the initial condition $\mathbf{x}(0) = \mathbf{x}_0$ can be written as
$$\mathbf{u}_0 = \mathbf{u}(0) = S^{-1}\mathbf{x}_0 = \begin{bmatrix} c_1 \\ c_2 \end{bmatrix},$$
that is, we have essentially rewritten $\mathbf{x}_0 = c_1\mathbf{v}_1 + c_2\mathbf{v}_2$. We also know that in these coordinates, $\mathbf{u}(t) = e^{Dt}\mathbf{u}_0 = [c_1e^{\lambda_1t}, c_2e^{\lambda_2t}]^T$, by solving this "decoupled" system. Then, since $\mathbf{x} = S\mathbf{u}$, we change back:
$$\mathbf{x}(t) = S\mathbf{u}(t) = Se^{Dt}S^{-1}\mathbf{x}_0 = c_1e^{\lambda_1t}\mathbf{v}_1 + c_2e^{\lambda_2t}\mathbf{v}_2,$$
which is exactly $\mathbf{x}(t) = e^{At}\mathbf{x}_0.$ 

One of my favorite aspects about dynamical systems is how beautifully we can picture all of this. The vector field of $A$ at the point $S\mathbf{u}$ is just
$$A(S\mathbf{u}) = SD\mathbf{u} = S\big(D\mathbf{u}\big),$$
which is just a linear transformation (i.e. $S$) of the vector field of $D$ at $\mathbf{u}$. So we can imagine the vector field in question as just transforming a diagonal vector field, such that the standard basis vectors get mapped to the eigenbasis ones, and everything else is carried with it linearly. 

As in the dynamical systems notebook, the arrows are all drawn at the same length (colored by speed), so the picture shows how $S$ moves and turns the arrows but not how it stretches them.
</div>

<!-- Complex eigenvalues: A = SCS^{-1}, in a dropdown. Same machinery as the
     figure above (dsd.js, prefix dsdc); dsd.js resizes its graphs on open. -->
<details class="desmos-calc-drop ds-intro" id="complex">
<summary>Complex eigenvalues</summary>

<div class="latex-body">
For complex eigenvalues $\alpha \pm \beta i$ there is no real diagonal $D$, but the same idea works with the "rotation-scaling" matrix
$$C = \begin{bmatrix} \alpha & -\beta \\ \beta & \phantom{-}\alpha \end{bmatrix}$$
in place of $D$. Every real $2 \times 2$ matrix $A$ with eigenvalues $\alpha \pm \beta i$ can be written as $A = SCS^{-1}$ for some invertible $S$. If $\mathbf{v} = \mathbf{p} - i\mathbf{q}$ is an eigenvector for $\alpha + \beta i$, we can take $S = \begin{bmatrix} \mathbf{p} & \mathbf{q} \end{bmatrix}$.

We can analyze this a step further. Write
$$C = \alpha I + \beta J, \qquad J = \begin{bmatrix} 0 & -1 \\ 1 & \phantom{-}0 \end{bmatrix},$$
where $J$ is the $90^\circ$ rotation. Here $I$ plays the role of the unit $1$, as it is just the multiplicative identity, and $J$ plays the role of the imaginary unit $i$ as $J^2 = -I$. Since $I$ commutes with everything, $e^{Ct} = e^{\alpha t}e^{\beta tJ}$. And since $J^2 = -I$, the powers of $J$ cycle through $I, J, -I, -J, \dots$. Grouping the even and odd terms gives
$$e^{Ct} = e^{\alpha t}\left(I\cos\beta t + J\sin\beta t\right) = e^{\alpha t}\begin{bmatrix} \cos\beta t & -\sin\beta t \\ \sin\beta t & \phantom{-}\cos\beta t \end{bmatrix},$$
a rotation by the angle $\beta t$ followed by a scaling by $e^{\alpha t}$. 

\begin{remark}
Note that this calculation above is the matrix analog of Euler's formula. For complex numbers $s = a+bi$, we have $e^{st} = e^{at}(1\cos(bt)+i\sin(bt))$. Similarly, with $I$ and $J$ as the matrix analogs of $1$ and $i$, we have $e^{Ct} = e^{\alpha t}\left(I\cos\beta t + J\sin\beta t\right)$. For a general real $2 \times 2$ matrix $A$ with eigenvalue $z = \alpha + \beta i$ (and also $\alpha - \beta i$ by conjugates), the role of $i$ is played by $SJS^{-1} = \frac{1}{\beta}(A - \alpha I)$, which also squares to $-I$, so $$e^{At} = Se^{Ct}S^{-1} = e^{\alpha t}\left(I\cos\beta t + \tfrac{1}{\beta}(A - \alpha I)\sin\beta t\right).$$
\end{remark}


Lastly, rotations preserve length, so $\|e^{Ct}\mathbf{u}_0\| = e^{\alpha t}\|\mathbf{u}_0\|$. That is, the flow lines of $C$ (i.e., in this new, "easier" basis) are simply circles when $\alpha = 0$ and circular spirals otherwise.  When $\alpha < 0$, the system flows inward, and when $\alpha > 0$ the system flows outward. The term $\beta$ then just sets how fast they turn (and its sign, which way). Finally, $e^{At} = Se^{Ct}S^{-1}$, a change of basis. So the flow lines of $A$ are the images of the flow lines of $C$ under the transformation $S$, and circles and circular spirals become ellipses and elliptical spirals.
</div>

<div class="ev-figure" id="dsdc">
  <div class="dnb-row">
    <div class="dnb-graph" data-json="dynamical_systems_notebook/flow.json" data-height="440" data-no-toggle="true" data-ready-fn="dsdcLeft">
      <p class="ev-graph-title">\(\mathbf{x}' = A\mathbf{x}\), with \(A = SCS^{-1}\)</p>
    </div>
    <div class="dnb-graph" data-json="dynamical_systems_notebook/flow.json" data-height="440" data-no-toggle="true" data-ready-fn="dsdcRight">
      <p class="ev-graph-title">\(\mathbf{u}' = C\mathbf{u}\), rotation and scaling</p>
    </div>
  </div>
  <div class="ev-panel ev-panel--wide">
    <div class="ev-block">
      <span class="ev-label">Example</span>
      <div class="ev-grid3 ds-presets" id="dsdc-presets"></div>
      <button type="button" class="site-btn" id="dsdc-burst">Burst</button>
    </div>
    <div class="ev-block">
      <div class="ev-block" id="dsdc-l1">
        <div class="ev-slide-head"><span>Real part \(\alpha\)</span><strong class="ds-val">0</strong></div>
        <div class="ev-slide"><input class="site-slider" type="range" min="-1" max="1" step="0.05" value="0" aria-label="alpha"></div>
      </div>
      <div class="ev-block" id="dsdc-l2">
        <div class="ev-slide-head"><span>Imaginary part \(\beta\)</span><strong class="ds-val">1</strong></div>
        <div class="ev-slide"><input class="site-slider" type="range" min="-2" max="2" step="0.1" value="1" aria-label="beta"></div>
      </div>
    </div>
    <div class="ev-block" id="dsdc-time">
      <div class="ev-slide-head"><span>Time \(t\)</span><strong class="ds-val">0</strong></div>
      <div class="ev-slide"><input class="site-slider" type="range" min="0" max="12.57" step="0.01" value="0" aria-label="Time"><button type="button" class="site-btn">▶ Play</button></div>
    </div>
  </div>
  <p class="ev-caption">The ellipses and spirals of \(A = SCS^{-1}\) (left) are the circles and circular spirals of \(C\) (right) pushed through \(S\).</p>
  <details class="desmos-calc-drop ev-calc">
    <summary>Computation</summary>
    <div class="ev-calc-math" id="dsdc-calc-fact"></div>
    <div class="ev-calc-math" id="dsdc-calc-sol"></div>
    <div class="ev-calc-math" id="dsdc-calc-now"></div>
  </details>
</div>

</details>

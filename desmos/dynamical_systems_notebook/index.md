---
layout: desmos-notebook
title: "Dynamical Systems and the Matrix Exponential"
---

<!-- Panels, readouts and captions reuse the eigenvector notebook's styles. -->
<link rel="stylesheet" href="/desmos/eigenvector_notebook/eigen.css">
<link rel="stylesheet" href="/desmos/dynamical_systems_notebook/ds.css">
<script src="/desmos/dynamical_systems_notebook/ds.js"></script>

<p class="ev-credit">Continuing the <a href="/desmos/constant_coefficient_notebook/">constant-coefficient</a> and <a href="/desmos/diagonalization_notebook/">diagonalization</a> notebooks</p>

<div class="latex-body">
So far, our differential equations have had a single unknown function of a single variable. In many models, though, several quantities change at once (consider populations of predators and prey), and the rate of change of each one depends on the others. We call these systems of differential equations, also known as \textbf{dynamical systems}. In this notebook we look at them in two ways: geometrically, as curves following a vector field, and algebraically, by solving simple ones via the \textbf{matrix exponential}, connecting back to some linear algebra we have already seen.
</div>

<!-- Starts closed so the page opens on the main ideas. ds.js resizes the
     graph when this opens (Desmos can't size itself while hidden). -->
<details class="desmos-calc-drop ds-intro" id="ds-intro">
<summary>Background: parametric curves</summary>

<div class="latex-body">
A \textbf{parametric curve} is a pair of functions $x(t)$ and $y(t)$, which we bundle into a single vector-valued function
$$\mathbf{x}(t) = \begin{bmatrix} x(t) \\ y(t) \end{bmatrix}.$$
We often think of $t$ as time and $\mathbf{x}(t)$ as the position of a particle in the plane. As $t$ (time) evolves, so does the trajectory of the particle. Differentiating each component gives the \textbf{velocity}
$$\mathbf{x}'(t) = \begin{bmatrix} x'(t) \\ y'(t) \end{bmatrix},$$
which points in the direction of motion and is thus tangent to the curve at $\mathbf{x}(t)$. Its length $\|\mathbf{x}'(t)\|$ is the speed. 

One thing to note: the curves $(2\cos t, \sin t)$ and $(2\cos 2t, \sin 2t)$ both trace the ellipse $\frac{x^2}{4} + y^2 = 1$, but the second one goes around twice as fast (because we are scaling the time units). So it is important to remember that parametric curves are more than just the geometric image they make: two runners may trace the same path, but if they run at different speeds (or if one runs back to grab some water), their parametric equations differ. For differential equations this matters, since a solution has to be in the right \textit{place} at the right \textit{time}.
</div>

<div class="ev-figure" id="ds1">
  <div class="dnb-row">
    <div class="dnb-graph dnb-graph--two-thirds" data-json="dynamical_systems_notebook/parametric.json" data-height="400" data-no-toggle="true" data-ready-fn="dsFig1"></div>
    <div class="ev-panel">
      <div class="ev-block">
        <span class="ev-label">Curve</span>
        <div class="ev-grid2 ds-presets" id="ds1-presets"></div>
      </div>
      <hr>
      <div class="ev-block" id="ds1-time">
        <div class="ev-slide-head"><span>Time \(t\)</span><strong class="ds-val">0</strong></div>
        <div class="ev-slide"><input class="site-slider" type="range" min="0" max="6.28" step="0.01" value="1" aria-label="Time"><button type="button" class="site-btn">▶ Play</button></div>
      </div>
    </div>
  </div>
  <p class="ev-caption">Figure 1. A parametric curve and its velocity.</p>
  <details class="desmos-calc-drop ev-calc">
    <summary>Computation</summary>
    <div class="ev-calc-math" id="ds1-calc-def"></div>
    <div class="ev-calc-math" id="ds1-calc-now"></div>
  </details>
</div>

</details>

<h3 id="systems">Systems of differential equations</h3>

<div class="latex-body">
Typically the independent variable is $t$ (as it usually models time) and the unknown functions are $x(t), y(t), \dots$ (or $x_1(t), x_2(t), \dots$). A first-order, two-dimensional \textbf{dynamical system} (DS) with \textbf{initial conditions} (IC) has the form
$$\text{DS: } \begin{cases} x' = f_1(t, x, y) \\ y' = f_2(t, x, y) \end{cases} \qquad \text{IC: } \begin{cases} x(0) = x_0 \\ y(0) = y_0 \end{cases}$$
and together they form an initial value problem. A solution is a pair of functions $(x(t), y(t))$, i.e. a parametric curve, that satisfies both equations for all $t$ and passes through $(x_0, y_0)$ at $t = 0$. The system is \textbf{autonomous} if $f_1$ and $f_2$ do not depend on $t$. We will mostly look at the \textbf{linear, homogeneous, constant-coefficient} case
$$x' = ax + by, \qquad y' = cx + dy,$$
which is autonomous as well.

\begin{example}
Consider $x' = -2y$ and $y' = \tfrac{1}{2}x$, with $x(0) = 2$ and $y(0) = 0$. The two unknowns are tangled together, but we can untangle them by differentiating the first equation and substituting the second: $$x'' = -2y' = -x \implies x'' + x = 0.$$ Its characteristic polynomial $r^2 + 1$ has roots $\pm i$, so $x(t) = C_1\cos t + C_2\sin t$. The first equation then gives $$y = -\tfrac{1}{2}x' = \tfrac{C_1}{2}\sin t - \tfrac{C_2}{2}\cos t,$$ and the initial conditions force $C_1 = 2$ and $C_2 = 0$. Thus,
$x(t) = 2\cos t, \  y(t) = \sin t,$
which is exactly the ellipse shown in the parametric equation above.
\end{example}

The same trick works in general. Differentiating $x' = ax + by$, substituting $y' = cx + dy$, and then using $by = x' - ax$ to remove $y$ altogether gives
$$x'' - \underbrace{(a + d)}_{\text{trace?}}x' + \underbrace{(ad - bc)}_{\text{determinant?}}x = 0,$$
a <a href="/desmos/constant_coefficient_notebook/">constant-coefficient equation</a> we already know how to solve. Then $y = \tfrac{1}{b}\left(x' - ax\right)$ when $b \neq 0$, and the initial conditions pin down the constants. (If $b = 0$, the first equation is just $x' = ax$, so $x(t) = x_0e^{at}$, and the second can be solved with an integrating factor.)

\begin{remark}
The numbers $a + d$ and $ad - bc$ should look familiar. Writing the system as $\mathbf{x}' = A\mathbf{x}$, with the \textbf{matrix of the dynamical system}
$$\begin{bmatrix} x' \\ y' \end{bmatrix} = \begin{bmatrix} a & b \\ c & d \end{bmatrix}\begin{bmatrix} x \\ y \end{bmatrix}, \qquad A = \begin{bmatrix} a & b \\ c & d \end{bmatrix},$$
they are the trace and determinant of $A$, and the equation reads $x'' - \tr(A)x' + \det(A)x = 0$. Notably, its characteristic polynomial $r^2 - \tr(A)r + \det(A)$ is exactly $\det(A - rI)$, so its roots are the eigenvalues of $A$. As promised early in the course, much of math is the art of reducing to linear algebra. 
\end{remark}
</div>

<h3 id="flow">Vector fields and flow lines</h3>

<div class="latex-body">
For an autonomous system $x' = f_1(x, y)$, $y' = f_2(x, y)$, we can read the right-hand side as a \textbf{vector field}
$$\mathbf{F}(x, y) = \begin{bmatrix} f_1(x, y) \\ f_2(x, y) \end{bmatrix},$$
which attaches to each \textit{point} $(x, y)$ a \textit{vector} $\mathbf{F}(x, y)$. Graphically, we place the tail at the point. The dynamical system then says
$$\mathbf{x}'(t) = \mathbf{F}(\mathbf{x}(t)).$$
That is, a solution is a parametric curve whose velocity at every point is given by the vector field at that point (much like we had with slope fields). Such a curve is called a \textbf{flow line} of $\mathbf{F}$. In a sense, the vector field is a current, and the solution is something floating along in it. The initial condition then just tells us where it starts, and existence and uniqueness theory applies as well. 

In the figure below, the arrows show the vector field $\mathbf{F}$. To avoid clutter, we make all the velocity vectors the same length, coloring their magnitude instead (blue is slow, red is fast). The green curve is the flow line through the initial condition, which should be tangent to any individual point's velocity (in blue). 
</div>

<div class="ev-figure" id="ds2">
  <div class="dnb-row">
    <div class="dnb-graph dnb-graph--two-thirds" data-json="dynamical_systems_notebook/flow.json" data-height="480" data-no-toggle="true" data-ready-fn="dsFig2"></div>
    <div class="ev-panel">
      <div class="ev-block">
        <span class="ev-label">System</span>
        <div class="ev-grid2 ds-presets" id="ds2-presets"></div>
      </div>
      <hr>
      <div class="ev-block" id="ds2-time">
        <div class="ev-slide-head"><span>Time \(t\)</span><strong class="ds-val">0</strong></div>
        <div class="ev-slide"><input class="site-slider" type="range" min="0" max="6.28" step="0.01" value="0" aria-label="Time"><button type="button" class="site-btn">▶ Play</button></div>
      </div>
    </div>
  </div>
  <p class="ev-caption">Figure 2. A vector field and one of its flow lines.</p>
  <details class="desmos-calc-drop ev-calc" open>
    <summary>Computation</summary>
    <div class="ev-calc-math" id="ds2-calc-sys"></div>
    <div class="ev-calc-math" id="ds2-calc-sol"></div>
    <div class="ev-calc-math" id="ds2-calc-now"></div>
  </details>
</div>

<div class="latex-body">
The first five systems are the linear examples from Lectures 36 and 37, and the \emph{Computation} dropdown gives each solution. The last system is a damped pendulum, where $x$ is the angle and $y$ the angular velocity. Because of the $\sin x$, it is not linear, and none of our methods give a formula for its solution. However, the geometric image still applies, particles still "flow down the current," and we can still follow the arrows numerically with an analogous version of <a href="/desmos/euler-method">Euler's method</a>.
</div>

<h3 id="exponential">The matrix exponential</h3>

<div class="latex-body">
Solving by hand (differentiate, substitute, solve a second-order equation, then fit the constants) works, but it is cumbersome, and only gets worse in higher dimensions. Recall that the scalar equation $x' = ax$ with $x(0) = x_0$ has the solution $x(t) = x_0e^{at}$. Is there a version of this for the similar-looking $\mathbf{x}' = A\mathbf{x}$? The answer is yes, and the trick is to define the exponential through its Taylor series,
$$e^x = 1 + x + \frac{1}{2!}x^2 + \frac{1}{3!}x^3 + \cdots = \sum_{k=0}^{\infty}\frac{1}{k!}x^k,$$
which only uses sums, scalar multiples, and powers, all of which make sense for square matrices.

\begin{definition}
Let $B$ be an $n \times n$ matrix. The \textbf{matrix exponential} of $B$ is the $n \times n$ matrix
$$e^B = I_n + B + \frac{1}{2!}B^2 + \frac{1}{3!}B^3 + \cdots = \sum_{k=0}^{\infty}\frac{1}{k!}B^k.$$
\end{definition}

One can show that this series always converges (each entry of $e^B$ is a convergent series), and plugging in the zero matrix gives $e^O = I_n$.

\begin{theorem}
For any $n \times n$ matrix $A$, the solution to the initial value problem $\mathbf{x}' = A\mathbf{x}$, $\mathbf{x}(0) = \mathbf{x}_0$ is
$$\mathbf{x}(t) = e^{At}\mathbf{x}_0, \qquad \text{where} \qquad e^{At} = I_n + At + \frac{A^2t^2}{2!} + \frac{A^3t^3}{3!} + \cdots.$$
\end{theorem}

\begin{proof}
Differentiating the series term by term (treating $I_n, A, A^2, \dots$ as constants),
$$\frac{d}{dt}e^{At} = A + A^2t + \frac{A^3t^2}{2!} + \cdots = A\left(I_n + At + \frac{A^2t^2}{2!} + \cdots\right) = Ae^{At}.$$
So $\mathbf{x}'(t) = Ae^{At}\mathbf{x}_0 = A\mathbf{x}(t)$, and $\mathbf{x}(0) = e^{O}\mathbf{x}_0 = \mathbf{x}_0$. (The solution is also unique, though we won't prove it.)
\end{proof}

This is a direct extension of the scalar solution $x_0e^{at}$, except now we just need to be careful how to multiply (i.e., in which order). Notably, all of the work is about computing $e^{At}$, which can be challenging, but there are a few techniques when $A$ is nice.
\begin{itemize}
\item \textbf{Diagonal matrices.} If $A = \diag(d_1, \dots, d_n)$, then $A^k = \diag(d_1^k, \dots, d_n^k)$, and summing the series along the diagonal gives $e^{At} = \diag(e^{d_1t}, \dots, e^{d_nt})$.
\item \textbf{Commuting matrices.} If $BC = CB$, then $e^{B + C} = e^Be^C$, just like $e^{a + b} = e^ae^b$. 
\item \textbf{Nilpotent matrices.} If $C$ is \textbf{nilpotent}, meaning $C^k = O$ for some power $k$ (for a strictly triangular $2 \times 2$ matrix, already $C^2 = O$), the series for $e^{Ct}$ stops after finitely many terms. Thus, we can just add those together.
\item \textbf{Diagonalizable matrices.} Since $(SBS^{-1})^k = SB^kS^{-1}$, we get $e^{SBS^{-1}} = Se^BS^{-1}$. So if $A = SDS^{-1}$ (see the <a href="/desmos/diagonalization_notebook/">diagonalization notebook</a>), then $e^{At} = Se^{Dt}S^{-1}$.
\end{itemize}

\begin{remark}
The elliptical solution from before comes from a dynamical system whose matrix fits none of these (at least over the real numbers), but its series is easy to sum directly. For
$$A = \begin{bmatrix} 0 & -2 \\ \tfrac{1}{2} & \phantom{-}0 \end{bmatrix}, \qquad A^2 = -I,$$
so the powers of $A$ cycle through $I, A, -I, -A, I, \dots$, and grouping the even and odd terms,
$$e^{At} = \left(1 - \frac{t^2}{2!} + \frac{t^4}{4!} - \cdots\right)I + \left(t - \frac{t^3}{3!} + \cdots\right)A = I\cos t + A\sin t.$$
This is Euler's formula $e^{it} = \cos t + i\sin t$, with $A$ playing the role of $i$. Applying it to $\mathbf{x}_0 = (2, 0)$ recovers the ellipse once again.
\end{remark}

To see the definition at work, the figure below draws the partial sums
$$S_N(t) = \sum_{k=0}^{N}\frac{t^k}{k!}A^k\mathbf{x}_0$$
in orange, against the true flow line in green. Consider this like showing Taylor polynomials against the function they are approximating. With $N = 0$ the partial sum is just the point $\mathbf{x}_0$, with $N = 1$ it is the tangent line $\mathbf{x}_0 + tA\mathbf{x}_0$, and each additional term bends it further toward the flow line. For the \emph{Nilpotent} example, the sum is exact as soon as $N = 1$ (why?).
</div>

<div class="ev-figure" id="ds3">
  <div class="dnb-row">
    <div class="dnb-graph dnb-graph--two-thirds" data-json="dynamical_systems_notebook/flow.json" data-height="480" data-no-toggle="true" data-ready-fn="dsFig3"></div>
    <div class="ev-panel">
      <div class="ev-block">
        <span class="ev-label">System</span>
        <div class="ev-grid2 ds-presets" id="ds3-presets"></div>
      </div>
      <hr>
      <div class="ev-block" id="ds3-time">
        <div class="ev-slide-head"><span>Time \(t\)</span><strong class="ds-val">0</strong></div>
        <div class="ev-slide"><input class="site-slider" type="range" min="0" max="6.28" step="0.01" value="0" aria-label="Time"><button type="button" class="site-btn">▶ Play</button></div>
      </div>
      <div class="ev-block" id="ds3-n">
        <div class="ev-slide-head"><span>Partial sum \(N\)</span><strong class="ds-val">0</strong></div>
        <div class="ev-slide"><input class="site-slider" type="range" min="0" max="10" step="1" value="0" aria-label="Partial sum N"><button type="button" class="site-btn">▶ Play</button></div>
      </div>
    </div>
  </div>
  <p class="ev-caption">Figure 3. Partial sums of \(e^{At}\mathbf{x}_0\).</p>
  <details class="desmos-calc-drop ev-calc" open>
    <summary>Computation</summary>
    <div class="ev-calc-math" id="ds3-calc-exp"></div>
    <div class="ev-calc-math" id="ds3-calc-sum"></div>
    <div class="ev-calc-math" id="ds3-calc-err"></div>
  </details>
</div>

<div class="latex-body">
\begin{remark}
The first partial sum
$$S_1(t) = \mathbf{x}_0 + tA\mathbf{x}_0$$
is exactly the line through $\mathbf{x}_0$ along the blue arrow at $t = 0$, the velocity $\mathbf{x}'(0) = A\mathbf{x}_0$. In other words, $S_1$ pretends that the velocity never changes from its value at $t = 0$, which is precisely one step of <a href="/desmos/euler-method">Euler's method</a>. The derivation of Euler's method for dynamical systems follows from this idea. 
\end{remark}
</div>

<details class="desmos-calc-drop ds-intro" id="stability">
<summary>Stability</summary>

<div class="latex-body">
Every linear system $\mathbf{x}' = A\mathbf{x}$ has the constant solution $\mathbf{x}(t) = \mathbf{0}$. That is, if something starts at the origin, it stays there. Such a solution is called an \textbf{equilibrium}. We see this in real life too: a ball resting at the bottom of a bowl and a ball balanced on top of a hill are both at equilibrium, as without any movement, they stay exactly where they are. But give them a nudge, and they behave very differently. We call the origin \textbf{stable} if every solution tends to $\mathbf{0}$ as $t \to \infty$, and \textbf{unstable} if solutions starting arbitrarily close to it can diverge.

It turns out the eigenvalues of $A$ decide what type of equilibrium the origin is. We have already seen that if $A\mathbf{v} = \lambda\mathbf{v}$, then $A^k\mathbf{v} = \lambda^k\mathbf{v}$. Considering the series of $e^{At}$ and how it acts on $\mathbf{v}$, we have $e^{At}\mathbf{v} = e^{\lambda t}\mathbf{v}$. If $A$ is diagonalizable, with eigenvalues $\lambda_1, \lambda_2$ and eigenvectors $\mathbf{v}_1, \mathbf{v}_2$ for a basis, writing $\mathbf{x}_0 = c_1\mathbf{v}_1 + c_2\mathbf{v}_2$ gives
$$\mathbf{x}(t) = c_1e^{\lambda_1t}\mathbf{v}_1 + c_2e^{\lambda_2t}\mathbf{v}_2.$$

Notably, we can write a solution purely as a linear combination of scaled eigenvectors (see <a href="/desmos/diagonalizable_systems_notebook/">diagonalizable dynamical systems</a> for the picture behind this). And this scaling is entirely decided by the eigenvalues: things like their signs, whether they are real or complex, etc. Each piece shrinks along its eigenline if its eigenvalue is negative, or grows if it is positive. If both are negative, every solution converges. If both are positive, every solution diverges. We may also have a \textbf{saddle point}, where one eigenvalue is positive and the other is negative. Thus, along one line, solutions converge, and along the other, they diverge. 

For complex eigenvalues $\lambda = \alpha \pm \beta i$, the solutions involve $e^{\alpha t}\cos\beta t$ and $e^{\alpha t}\sin\beta t$, so they rotate, and the factor $e^{\alpha t}$ makes them spiral in when $\alpha < 0$, spiral out when $\alpha > 0$, and revolve around the origin when $\alpha = 0$, as in our very first example, the ellipse. For a repeated eigenvalue $\lambda$ where the matrix is not diagonalizable, $A = \lambda I + N$ with $N$ nilpotent (we will not prove this), and $e^{At} = e^{\lambda t}(I + tN)$. This exponential term is dominant here, so the sign of $\lambda$ still decides the trajectory. 

\begin{theorem}
The origin is a stable equilibrium of $\mathbf{x}' = A\mathbf{x}$ exactly when every eigenvalue of $A$ has negative real part.
\end{theorem}

In the figure below, when the eigenvalues are real, the eigenlines appear as dashed purple lines.
</div>

<div class="ev-figure" id="ds4">
  <div class="dnb-row">
    <div class="dnb-graph dnb-graph--two-thirds" data-json="dynamical_systems_notebook/flow.json" data-height="480" data-no-toggle="true" data-ready-fn="dsFig4"></div>
    <div class="ev-panel">
      <div class="ev-block">
        <label class="ev-label" for="ds4-pick">Example</label>
        <select class="ds-select" id="ds4-pick"></select>
      </div>
      <div class="ev-block" id="ds4-own" hidden>
        <span class="ev-label">Eigenvalues \(\alpha \pm \beta\)</span>
        <div class="ev-block" id="ds4-al">
          <div class="ev-slide-head"><span>\(\alpha\)</span><strong class="ds-val">-0.5</strong></div>
          <div class="ev-slide"><input class="site-slider" type="range" min="-1" max="1" step="0.05" value="-0.5" aria-label="alpha"></div>
        </div>
        <div class="ev-block" id="ds4-be">
          <div class="ev-slide-head"><span>\(\beta\)</span><strong class="ds-val">0.25</strong></div>
          <div class="ev-slide"><input class="site-slider" type="range" min="-1.5" max="1.5" step="0.05" value="0.25" aria-label="beta"></div>
        </div>
        <span class="ev-hint">For \(\beta < 0\), the eigenvalues are complex: \(\alpha \pm |\beta| i\).</span>
      </div>
      <hr>
      <div class="ev-block" id="ds4-time">
        <div class="ev-slide-head"><span>Time \(t\)</span><strong class="ds-val">0</strong></div>
        <div class="ev-slide"><input class="site-slider" type="range" min="0" max="12" step="0.01" value="0" aria-label="Time"><button type="button" class="site-btn">▶ Play</button></div>
      </div>
      <hr>
      <button type="button" class="site-btn" id="ds4-burst">Burst</button>
    </div>
  </div>
  <p class="ev-caption">Figure 4. Stability of the origin.</p>
  <details class="desmos-calc-drop ev-calc" open>
    <summary>Eigenvalues</summary>
    <div class="ev-calc-math" id="ds4-calc-eig"></div>
    <div class="ev-calc-math" id="ds4-calc-verdict"></div>
  </details>
</div>

</details>

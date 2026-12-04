// Diagonalizable dynamical systems: the flow of A = SDS^{-1} is the flow of D
// pushed through the linear map S.
//
// Both graphs load the dynamical systems notebook's flow.json (vector field,
// RK4 flow line, moving point, eigenlines) and this script adds the change of
// basis on top. Each graph carries the entries of S as variables s_{ij} and
// those of the inner matrix M (D, or the rotation-scaling block C for complex
// eigenvalues) as m_{ij}; the matrix entries a, b, c, d are formulas for
// SMS^{-1}. The right graph keeps S = I (so its matrix is M), the left graph
// uses the columns of S, which can be dragged. The grid and the eigenlines in
// the left graph (and optionally the field's arrows) sit at the S-images of
// their places in the right graph.
//
// Two figures use this: the diagonalizable one (#dsd) and the complex one (#dsdc).

(function () {

  var C = { red: '#c74440', blue: '#2d70b3', vel: '#3f6a9e', orange: '#fa7e19', green: '#388c46', purple: '#6042a6' };

  // ── Numbers and TeX ────────────────────────────────────────────────────
  function round(x, k) { var p = Math.pow(10, k); var r = Math.round(x * p) / p; return r === 0 ? 0 : r; }
  function dec(x) { return String(round(x, 2)); }
  function num(x) { return String(round(x, 6)); }
  function frac(x) {
    for (var d = 1; d <= 8; d++) {
      var n = Math.round(x * d);
      if (Math.abs(x * d - n) < 1e-9) {
        if (d === 1) { return String(n); }
        return (n < 0 ? '-' : '') + '\\tfrac{' + Math.abs(n) + '}{' + d + '}';
      }
    }
    return dec(x);
  }
  function colored(hex, tex) { return '{\\color{' + hex + '}' + tex + '}'; }
  function bmatrix(rows) {
    var neg = rows[0].map(function (_, j) {
      return rows.some(function (r) { return /^\s*-/.test(String(r[j])); });
    });
    return '\\begin{bmatrix} ' + rows.map(function (r) {
      return r.map(function (e, j) {
        e = String(e);
        return neg[j] && !/^\s*-/.test(e) ? '\\phantom{-}' + e : e;
      }).join(' & ');
    }).join(' \\\\ ') + ' \\end{bmatrix}';
  }
  function vec(v) { return bmatrix(v.map(function (x) { return [dec(x)]; })); }
  function mtx(A, f) { return bmatrix(A.map(function (r) { return r.map(f || frac); })); }

  function typesetMath(nodes) {
    if (window.MathJax && MathJax.startup && MathJax.startup.promise) {
      MathJax.startup.promise = MathJax.startup.promise
        .then(function () { return MathJax.typesetPromise(nodes); })
        .catch(function (err) { console.error(err); });
    }
  }
  function setMath(id, tex) {
    var el = document.getElementById(id);
    if (!el || el.getAttribute('data-tex') === tex) { return null; }
    el.setAttribute('data-tex', tex);
    el.innerHTML = tex;
    return el;
  }
  function typesetAll(pairs) {
    calcOnRestPairs(pairs, function (ready) {
      var nodes = ready.map(function (p) { return setMath(p[0], p[1]); }).filter(Boolean);
      if (nodes.length) { typesetMath(nodes); }
    });
  }

  // ── 2x2 linear algebra ────────────────────────────────────────────────
  function det(S) { return S[0][0] * S[1][1] - S[0][1] * S[1][0]; }
  function inv(S) { var d = det(S); return [[S[1][1] / d, -S[0][1] / d], [-S[1][0] / d, S[0][0] / d]]; }
  function mulv(A, v) { return [A[0][0] * v[0] + A[0][1] * v[1], A[1][0] * v[0] + A[1][1] * v[1]]; }
  function mulm(A, B) { return [mulv(A, [B[0][0], B[1][0]]), mulv(A, [B[0][1], B[1][1]])].reduce(function (m, col, j) {
    m[0][j] = col[0]; m[1][j] = col[1]; return m; }, [[0, 0], [0, 0]]); }
  function col(S, j) { return [S[0][j], S[1][j]]; }

  // ── Desmos helpers ─────────────────────────────────────────────────────
  function setLatex(calc, id, latex) { calc.setExpression({ id: id, latex: latex }); }
  function setVar(calc, id, name, v) { setLatex(calc, id, name + '=' + num(v)); }
  function show(calc, id, on) { calc.setExpression({ id: id, hidden: !on }); }
  function value(calc, name) {
    if (!calc._dsHelpers) { calc._dsHelpers = {}; }
    if (!calc._dsHelpers[name]) { calc._dsHelpers[name] = calc.HelperExpression({ latex: name }); }
    return calc._dsHelpers[name].numericValue;
  }
  function watch(calc, names, fn) {
    names.forEach(function (name) { value(calc, name); calc._dsHelpers[name].observe('numericValue', fn); });
  }
  function frameThrottle(fn) {
    var pending = false;
    return function () {
      if (pending) { return; }
      pending = true;
      requestAnimationFrame(function () { pending = false; fn(); });
    };
  }

  // A labelled slider with an optional play button that sweeps it to its max.
  function Slider(rootId, onChange, fmtVal) {
    var root = document.getElementById(rootId);
    var input = root.querySelector('input'), out = root.querySelector('.ds-val'), btn = root.querySelector('button');
    var anim = null;
    function set(v) {
      input.value = v;
      if (out) { out.textContent = fmtVal ? fmtVal(+input.value) : input.value; }
      onChange(+input.value);
    }
    function cancel() { if (anim) { cancelAnimationFrame(anim); anim = null; if (btn) { btn.textContent = '▶ Play'; } } }
    input.addEventListener('input', function () { cancel(); set(input.value); });
    if (btn) {
      btn.addEventListener('click', function () {
        if (anim) { cancel(); return; }
        var lo = +input.min, hi = +input.max, v0 = +input.value >= hi - 1e-9 ? lo : +input.value;
        var t0 = null, dur = 5000 * (hi - v0) / (hi - lo);
        btn.textContent = '❚❚ Pause';
        (function step(t) {
          if (t0 === null) { t0 = t; }
          var u = Math.min(1, (t - t0) / dur);
          set(v0 + u * (hi - v0));
          if (u < 1) { anim = requestAnimationFrame(step); } else { anim = null; btn.textContent = '▶ Play'; }
        })(performance.now());
      });
    }
    return { set: set, cancel: cancel };
  }

  // ════════════════════════════════════════════════════════════════════════
  // The figure
  // ════════════════════════════════════════════════════════════════════════
  // Eigenvectors of about unit length with det S near 1, so a grid square on
  // the right becomes a cell of about the same area on the left and the two
  // fields are equally dense. u0 is the initial condition in eigen-coordinates.
  var PRESETS = [
    { name: 'Saddle', L: [1, -1], S: [[1, 0], [0.5, 1]], u0: [0.1, 2.6] },             // A = [1 0; 1 -1]
    { name: 'Sink', L: [-0.5, -2], S: [[1, 1], [-0.5, 0.5]], u0: [-1.5, 2.5] },         // A = [-5/4 -3/2; -3/8 -5/4]
    { name: 'Source', L: [0.5, 1], S: [[1, -0.5], [0.5, 1]], u0: [0.3, 0.25] }          // A = [0.6 -0.2; -0.2 0.9], symmetric
  ];
  // The complex-eigenvalue figure: A = S C S^{-1} with C = [alpha -beta; beta
  // alpha], eigenvalues alpha +- beta i. L holds [alpha, beta]. The first
  // example is the dynamical systems notebook's ellipse, A = [0 -2; 1/2 0].
  var PRESETS_C = [
    { name: 'Ellipse', L: [0, 1], S: [[1.4, 0], [0, 0.7]], u0: [2 / 1.4, 0] },
    { name: 'Spiral in', L: [-0.3, 1.5], S: [[1, -0.5], [0.5, 0.8]], u0: [2.4, 0] },
    { name: 'Spiral out', L: [0.15, 1], S: [[1, 0.6], [0.3, 1]], u0: [0.5, 0] }
  ];
  var H = 3;          // half-height of both views
  var DG = 1 / 3;     // spacing of the field's arrows, in eigen-coordinates
  var M = 500;

  // The inner matrix and its exponential, from L.
  function inner(mode, L) { return mode === 'diag' ? [[L[0], 0], [0, L[1]]] : [[L[0], -L[1]], [L[1], L[0]]]; }
  function expInner(mode, L, t) {
    if (mode === 'diag') { return [[Math.exp(L[0] * t), 0], [0, Math.exp(L[1] * t)]]; }
    var e = Math.exp(L[0] * t), c = Math.cos(L[1] * t), s = Math.sin(L[1] * t);
    return [[e * c, -e * s], [e * s, e * c]];
  }
  // Largest growth rate: the largest eigenvalue, or the real part alpha.
  function growth(mode, L) { return mode === 'diag' ? Math.max(L[0], L[1]) : L[0]; }

  // Expressions added to flow.json in both graphs. The inner matrix (D, or the
  // rotation-scaling block) has entries m_{ij}, written by the page.
  function setup(calc, draggable, cfg) {
    calc.updateSettings({ zoomButtons: false });
    show(calc, 'eig', cfg.mode === 'diag');
    ['1007', '1008'].forEach(function (id) {
      calc.setExpression({ id: id, sliderBounds: { min: '-20', max: '20', step: '0.01' } });
    });
    setVar(calc, '1024', 'g', cfg.T / M);
    setVar(calc, 'cap', 'c_{ap}', 0.28 * H);
    var I = [['s11', 's_{11}', 1], ['s12', 's_{12}', 0], ['s21', 's_{21}', 0], ['s22', 's_{22}', 1],
             ['m11', 'm_{11}', 1], ['m12', 'm_{12}', 0], ['m21', 'm_{21}', 0], ['m22', 'm_{22}', -1]];
    I.forEach(function (e) { calc.setExpression({ id: e[0], latex: e[1] + '=' + e[2], hidden: true }); });
    calc.setExpression({ id: 'det', latex: 'D_{et}=s_{11}s_{22}-s_{12}s_{21}', hidden: true });
    // A = (S M) adj(S) / det S
    [['p11', 'p_{11}=s_{11}m_{11}+s_{12}m_{21}'], ['p12', 'p_{12}=s_{11}m_{12}+s_{12}m_{22}'],
     ['p21', 'p_{21}=s_{21}m_{11}+s_{22}m_{21}'], ['p22', 'p_{22}=s_{21}m_{12}+s_{22}m_{22}']].forEach(function (e) {
      calc.setExpression({ id: e[0], latex: e[1], hidden: true });
    });
    setLatex(calc, 'a', 'a=\\frac{p_{11}s_{22}-p_{12}s_{21}}{D_{et}}');
    setLatex(calc, 'b', 'b=\\frac{p_{12}s_{11}-p_{11}s_{12}}{D_{et}}');
    setLatex(calc, 'c', 'c=\\frac{p_{21}s_{22}-p_{22}s_{21}}{D_{et}}');
    setLatex(calc, 'd', 'd=\\frac{p_{22}s_{11}-p_{21}s_{12}}{D_{et}}');

    // The field's arrows stay on the plain square lattice (spacing DG) in both
    // graphs: on S times it they bunch up as S flattens and cost far more to
    // redraw while a column is dragged.
    setVar(calc, '1053', 'd_{x}', DG);

    // Eigenlines along the columns of S, in the eigenvectors' colors.
    setLatex(calc, 'U1', 'U_{1}=\\frac{\\left(s_{11},s_{21}\\right)}{\\sqrt{s_{11}^{2}+s_{21}^{2}}}');
    setLatex(calc, 'U2', 'U_{2}=\\frac{\\left(s_{12},s_{22}\\right)}{\\sqrt{s_{12}^{2}+s_{22}^{2}}}');
    calc.setExpression({ id: 'eig1', color: C.green, lineOpacity: '0.8' });
    calc.setExpression({ id: 'eig2', color: C.purple, lineOpacity: '0.8' });

    // The integer grid of eigen-coordinates: lines along v1 (green) and v2 (purple).
    calc.setExpression({ id: 'kg', latex: 'k_{g}=\\left[-6,...,6\\right]', hidden: true });
    calc.setExpression({ id: 'grid1', latex: '\\left(s_{11}t+s_{12}k_{g},s_{21}t+s_{22}k_{g}\\right)', color: C.green,
                         lineOpacity: '0.22', lineWidth: '1.5', parametricDomain: { min: '-12', max: '12' } });
    calc.setExpression({ id: 'grid2', latex: '\\left(s_{11}k_{g}+s_{12}t,s_{21}k_{g}+s_{22}t\\right)', color: C.purple,
                         lineOpacity: '0.22', lineWidth: '1.5', parametricDomain: { min: '-12', max: '12' } });

    // The basis vectors: the columns of S (draggable) on the left, e1, e2 on the right.
    [['1', 's_{11}', 's_{21}', C.green], ['2', 's_{12}', 's_{22}', C.purple]].forEach(function (b) {
      calc.setExpression({ id: 'bv' + b[0], latex: '\\left(' + b[1] + 't,' + b[2] + 't\\right)', color: b[3],
                           lineWidth: '4', parametricDomain: { min: '0', max: '1' } });
      var lab = draggable ? '`' + cfg.col + '_' + b[0] + '`' : '`e_' + b[0] + '`';
      calc.setExpression({ id: 'bt' + b[0], latex: '\\left(' + b[1] + ',' + b[2] + '\\right)', color: b[3],
                           pointSize: draggable ? '13' : '9', movablePointSize: '13', dragMode: draggable ? 'XY' : 'NONE',
                           showLabel: true, label: lab, labelOrientation: 'above', labelSize: '1.1' });
    });
    // Burst points: created once; each frame only moves them.
    calc.setExpression({ id: 'burst', latex: '\\left(0,0\\right)', color: C.orange, pointSize: '9',
                         dragMode: 'NONE', hidden: true });
  }

  // Fit the view (half-height H, wider to fill the frame) and size the
  // lattices so they cover it. The grid lines sit at S times eigen-coordinates
  // in [-R, R]^2, with R found from S^{-1} of the corners (padded for zooming
  // out); the arrows' square lattice just covers the padded view.
  function fit(calc) {
    var pc = calc.graphpaperBounds.pixelCoordinates;
    if (!pc.width || !pc.height) { return; }
    var hy = H, hx = H * pc.width / pc.height;
    calc.setMathBounds({ left: -hx, right: hx, bottom: -hy, top: hy });
    calc._hx = hx; calc._hy = hy;
    put(calc, 'hX', 'h_{X}', hx);
    put(calc, 'hY', 'h_{Y}', hy);
    resizeLattice(calc);
  }
  // setVar, skipped when the value hasn't changed (each write recomputes the field).
  function put(calc, id, name, v) {
    if (!calc._put) { calc._put = {}; }
    var s = num(v);
    if (calc._put[id] === s) { return; }
    calc._put[id] = s;
    setLatex(calc, id, name + '=' + s);
  }
  function reach(S, hx, hy) {
    var Si = inv(S), R = 0;
    [[hx, hy], [hx, -hy], [-hx, hy], [-hx, -hy]].forEach(function (p) {
      var q = mulv(Si, p); R = Math.max(R, Math.abs(q[0]), Math.abs(q[1]));
    });
    return 1.5 * R;
  }
  var I2 = [[1, 0], [0, 1]];
  function resizeLattice(calc) {
    var S = calc._S, hx = calc._hx, hy = calc._hy;
    if (!S || !hx || Math.abs(det(S)) < 1e-3) { return; }
    var K = Math.min(40, Math.ceil(reach(S, hx, hy)));
    if (K !== calc._K) {
      calc._K = K;
      setLatex(calc, 'kg', 'k_{g}=\\left[-' + K + ',...,' + K + '\\right]');
      ['grid1', 'grid2'].forEach(function (id) {
        calc.setExpression({ id: id, parametricDomain: { min: String(-K), max: String(K) } });
      });
    }
    put(calc, '1052', 'N_{x}', Math.min(81, 2 * Math.ceil(reach(I2, hx, hy) / DG) + 1));
  }
  function setS(calc, S) {
    calc._S = S;
    setVar(calc, 's11', 's_{11}', S[0][0]); setVar(calc, 's12', 's_{12}', S[0][1]);
    setVar(calc, 's21', 's_{21}', S[1][0]); setVar(calc, 's22', 's_{22}', S[1][1]);
    resizeLattice(calc);
  }

  // cfg: { p: id prefix, mode: 'diag' | 'rot', presets, T: time span, col: label letter }
  function build(left, right, cfg) {
    var P = function (id) { return document.getElementById(cfg.p + '-' + id); };
    setup(left, true, cfg);
    setup(right, false, cfg);
    var both = [left, right];
    right._S = I2;
    left._S = cfg.presets[0].S;
    // The initial condition in eigen-coordinates, mirrored into the left graph
    // so x0 can follow S inside Desmos while a column of S is dragged.
    left.setExpression({ id: 'ua', latex: 'u_{a}=0', hidden: true });
    left.setExpression({ id: 'ub', latex: 'u_{b}=0', hidden: true });
    both.forEach(function (c) {
      c._dsdFit = function () { fit(c); };
      fit(c);
      window.addEventListener('resize', frameThrottle(c._dsdFit));
    });
    var S = { L: cfg.presets[0].L.slice(), S: cfg.presets[0].S, u0: cfg.presets[0].u0.slice(), tau: 0 };

    // ── Writing the initial condition ──────────────────────────────────────
    // Each graph's (x_0, y_0) is the initial condition in its own coordinates:
    // x0 = S u0 on the left, u0 on the right. Desmos reports values a beat
    // late and one coordinate at a time, so after we write a graph's point we
    // ignore its reports until they match what we wrote.
    var linked = false;    // true while a column of S is being dragged
    function writeIC(calc, p) {
      calc._expect = p;
      setVar(calc, '1007', 'x_{0}', p[0]);
      setVar(calc, '1008', 'y_{0}', p[1]);
    }
    function placeIC(except) {
      put(left, 'ua', 'u_{a}', S.u0[0]);
      put(left, 'ub', 'u_{b}', S.u0[1]);
      if (except !== left && !linked) { writeIC(left, mulv(S.S, S.u0)); }
      if (except !== right) { writeIC(right, S.u0); }
      render();
    }
    // While a column of S is dragged, x0 = S u0 is a formula, so it moves in
    // the same frame as the column; on release it becomes a plain value again.
    function link(on) {
      if (on === linked) { return; }
      if (on) {
        linked = true;
        left._expect = null;
        setLatex(left, '1007', 'x_{0}=s_{11}u_{a}+s_{12}u_{b}');
        setLatex(left, '1008', 'y_{0}=s_{21}u_{a}+s_{22}u_{b}');
      } else {
        // Desmos reports the final S (and the formula's x0) a beat late: stay
        // linked while it settles, then read S straight from the graph so x0
        // lands exactly where the formula had it.
        setTimeout(function () {
          var M2 = [[value(left, 's_{11}'), value(left, 's_{12}')], [value(left, 's_{21}'), value(left, 's_{22}')]];
          if (!M2.some(function (r) { return r.some(isNaN); })) { S.S = M2; left._S = M2; resizeLattice(left); }
          linked = false;
          writeIC(left, mulv(S.S, S.u0));
          render();
        }, 150);
      }
    }
    // Which point did a press on the left graph grab? The nearer of the two
    // column tips and the initial condition.
    function grabsColumn(e) {
      var b = left.graphpaperBounds, m = b.mathCoordinates, px = b.pixelCoordinates;
      var r = left._el.querySelector('.dnb-calc-wrap').getBoundingClientRect();
      var sx = (m.right - m.left) / px.width, sy = (m.top - m.bottom) / px.height;
      var q = [m.left + (e.clientX - r.left) * sx, m.top - (e.clientY - r.top) * sy];
      var pxd = function (p) { return Math.hypot((p[0] - q[0]) / sx, (p[1] - q[1]) / sy); };
      var tip = Math.min(pxd(col(S.S, 0)), pxd(col(S.S, 1)));
      return tip < 30 && tip < pxd(mulv(S.S, S.u0));
    }
    var driver = null;
    both.forEach(function (calc) {
      calc._el.addEventListener('pointerdown', function (e) {
        driver = calc; calc._expect = null;
        if (calc === left && grabsColumn(e)) { link(true); }
      }, true);
      watch(calc, ['x_{0}', 'y_{0}'], function () {
        if (calc === left && linked) { return; }
        var p = [value(calc, 'x_{0}'), value(calc, 'y_{0}')];
        if (isNaN(p[0]) || isNaN(p[1])) { return; }
        if (calc._expect) {
          if (Math.hypot(p[0] - calc._expect[0], p[1] - calc._expect[1]) < 1e-5) { calc._expect = null; }
          return;
        }
        if (calc !== driver) { return; }
        var u = calc === left ? mulv(inv(S.S), p) : p;
        if (Math.hypot(u[0] - S.u0[0], u[1] - S.u0[1]) < 1e-6) { return; }
        S.u0 = u;
        placeIC(calc);
      });
    });
    window.addEventListener('pointerup', function () { link(false); });

    // ── Dragging the columns of S (left graph) changes S, not D or u0 ──────
    // The four entries report one at a time; handle them once per frame.
    watch(left, ['s_{11}', 's_{12}', 's_{21}', 's_{22}'], frameThrottle(function () {
      if (driver !== left) { return; }
      var M2 = [[value(left, 's_{11}'), value(left, 's_{12}')], [value(left, 's_{21}'), value(left, 's_{22}')]];
      if (M2.some(function (r) { return r.some(isNaN); })) { return; }
      if (M2.every(function (r, i) { return r.every(function (x, j) { return Math.abs(x - S.S[i][j]) < 1e-9; }); })) { return; }
      S.S = M2; left._S = M2;
      resizeLattice(left);
      if (!linked) { writeIC(left, mulv(S.S, S.u0)); }
      markPreset(-1);
      render();
    }));

    // ── Controls ──────────────────────────────────────────────────────────
    function setInner() {
      var Mx = inner(cfg.mode, S.L);
      both.forEach(function (c) {
        put(c, 'm11', 'm_{11}', Mx[0][0]); put(c, 'm12', 'm_{12}', Mx[0][1]);
        put(c, 'm21', 'm_{21}', Mx[1][0]); put(c, 'm22', 'm_{22}', Mx[1][1]);
      });
    }
    var lam = [0, 1].map(function (k) {
      return Slider(cfg.p + '-l' + (k + 1), function (v) { S.L[k] = v; setInner(); render(); }, dec);
    });
    var time = Slider(cfg.p + '-time', function (v) {
      S.tau = v;
      both.forEach(function (c) { setVar(c, 'tau', 'T_{n}', v); });
      render();
    }, dec);
    [P('l1'), P('l2')].forEach(function (el) {
      el.querySelector('input').addEventListener('input', function () { markPreset(-1); });
    });

    var presetRoot = P('presets');
    presetRoot.innerHTML = cfg.presets.map(function (p, i) {
      return '<button type="button" class="site-btn ev-example" data-k="' + i + '" aria-pressed="false">' + p.name + '</button>';
    }).join('');
    function markPreset(k) {
      presetRoot.querySelectorAll('button').forEach(function (b) {
        var on = +b.getAttribute('data-k') === k;
        b.classList.toggle('site-btn--active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    function load(k) {
      var ex = cfg.presets[k];
      stopBurst();
      S.S = ex.S; S.u0 = ex.u0.slice();
      setS(left, ex.S);
      lam[0].set(ex.L[0]); lam[1].set(ex.L[1]);
      markPreset(k);
      placeIC(null);
      time.set(0);
    }
    presetRoot.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-k]');
      if (b) { load(+b.getAttribute('data-k')); }
    });

    // ── Burst: a random cloud of points, released together ─────────────────
    // As on the stability page: near the origin when some solutions run off,
    // across the whole (right-hand) view otherwise. The points are drawn in
    // eigen-coordinates; on the right they follow e^{Mt}p, on the left S e^{Mt}p.
    var BURST_N = 156, run = 0;
    function burst() {
      var hi = growth(cfg.mode, S.L);
      var Tb = Math.min(15, hi > 1e-9 ? 4 / hi : hi < -1e-9 ? 3 / -hi : 6);
      var bx = 0.95 * right._hx, by = 0.95 * right._hy, pts = [];
      for (var i = 0; i < BURST_N; i++) {
        if (hi > 1e-9) {
          var r = 1.2 * Math.sqrt(Math.random()), th = 2 * Math.PI * Math.random();
          pts.push([r * Math.cos(th), r * Math.sin(th)]);
        } else {
          pts.push([bx * (2 * Math.random() - 1), by * (2 * Math.random() - 1)]);
        }
      }
      var me = ++run, t0 = performance.now(), MS = 4000;
      (function frame(now) {
        if (me !== run) { return; }
        var u = Math.min(1, (now - t0) / MS), E = expInner(cfg.mode, S.L, u * Tb);
        var op = num(u < 0.75 ? 0.95 : 0.95 * (1 - u) / 0.25);
        both.forEach(function (c) {
          var at = pts.map(function (p) {
            var q = mulv(E, p);
            if (c === left) { q = mulv(S.S, q); }
            return '\\left(' + num(q[0]) + ',' + num(q[1]) + '\\right)';
          });
          c.setExpression({ id: 'burst', latex: '\\left[' + at.join(',') + '\\right]', pointOpacity: op, hidden: false });
        });
        if (u < 1) { requestAnimationFrame(frame); } else { both.forEach(function (c) { show(c, 'burst', false); }); }
      })(t0);
    }
    function stopBurst() { run++; both.forEach(function (c) { show(c, 'burst', false); }); }
    P('burst').addEventListener('click', burst);

    // ── Readout ───────────────────────────────────────────────────────────
    // e^{kt}, or nothing when k = 0
    function ex(l) { var s = frac(l); return s === '0' ? '' : 'e^{' + (s === '1' ? '' : s === '-1' ? '-' : s) + 't}'; }
    // c e^{lt}, dropping a coefficient of 1.
    function ce(c, l) {
      var s = dec(c), e = ex(l);
      if (e && (s === '1' || s === '-1')) { s = s.slice(0, -1); }
      return s + e;
    }
    function term(c, l, vv, first) {
      var s = ce(c, l), neg = s.charAt(0) === '-', mag = neg ? s.slice(1) : s;
      return (neg ? (first ? '-' : ' - ') : (first ? '' : ' + ')) + mag + vv;
    }
    var render = frameThrottle(function () {
      var Sm = S.S, L = S.L, Mx = inner(cfg.mode, L), d0 = det(Sm), diag = cfg.mode === 'diag';
      var v = [colored(C.green, '\\mathbf{' + cfg.col + '}_1'), colored(C.purple, '\\mathbf{' + cfg.col + '}_2')];
      var ids = [cfg.p + '-calc-fact', cfg.p + '-calc-sol', cfg.p + '-calc-now'];
      if (Math.abs(d0) < 0.02) {
        typesetAll([
          [ids[0], '<p>\\(' + v[0] + '\\) and \\(' + v[1] + '\\) are (nearly) parallel, so they no longer form a basis and \\(S\\) is not invertible. Pull them apart.</p>'],
          [ids[1], ''], [ids[2], '']
        ]);
        return;
      }
      var Si = inv(Sm), A = mulm(mulm(Sm, Mx), Si), u0 = S.u0, x0 = mulv(Sm, u0), t = S.tau;
      var ut = mulv(expInner(cfg.mode, L, t), u0), xt = mulv(Sm, ut);
      var U = colored(C.orange, '\\mathbf{u}(t)'), X = colored(C.orange, '\\mathbf{x}(t)'), sol;
      if (diag) {
        sol = '\\[' + U + ' = e^{Dt}\\mathbf{u}_0 = ' + bmatrix([[ce(u0[0], L[0])], [ce(u0[1], L[1])]]) +
          ', \\qquad ' + X + ' = S' + U + ' = ' + term(u0[0], L[0], v[0], true) + term(u0[1], L[1], v[1], false) + '\\]';
      } else {
        var b = frac(L[1]), bt = b === '0' ? '0' : (b === '1' ? '' : b === '-1' ? '-' : b) + 't';
        var cs = '\\cos(' + bt + ')', sn = '\\sin(' + bt + ')';
        sol = '\\[' + U + ' = e^{Ct}\\mathbf{u}_0 = ' + (ex(L[0]) || '') +
          bmatrix([[cs, '-' + sn], [sn, cs]]) + vec(u0) + ', \\qquad ' + X + ' = S' + U + '\\]';
      }
      var name = diag ? 'D' : 'C';
      var eig = diag ? '' : ', \\qquad \\lambda = ' + (Math.abs(L[0]) < 1e-9 ? '' : frac(L[0]) + ' ') + '\\pm ' + (Math.abs(Math.abs(L[1]) - 1) < 1e-9 ? '' : frac(Math.abs(L[1]))) + 'i';
      typesetAll([
        [ids[0], '\\[A = S' + name + 'S^{-1}: \\qquad ' + mtx(A) + ' = ' + mtx(Sm) + mtx(Mx) + mtx(Si) + eig + '\\]'],
        [ids[1], sol],
        [ids[2], '\\[t = ' + dec(t) + ': \\qquad ' + U + ' = ' + vec(ut) + ', \\qquad ' + X + ' = S' + U + ' = ' + vec(xt) +
          ' \\qquad \\left(\\mathbf{x}_0 = ' + vec(x0) + '\\right)\\]']
      ]);
    });

    load(0);
  }

  // Build each figure once both of its graphs have loaded.
  function register(names, cfg) {
    var calcs = {};
    names.forEach(function (n) {
      window[n] = function (calc, container) {
        calc._el = container;
        calcs[n] = calc;
        if (calcs[names[0]] && calcs[names[1]]) { build(calcs[names[0]], calcs[names[1]], cfg); }
      };
    });
  }
  register(['dsdLeft', 'dsdRight'], { p: 'dsd', mode: 'diag', presets: PRESETS, T: 4, col: 'v' });
  register(['dsdcLeft', 'dsdcRight'], { p: 'dsdc', mode: 'rot', presets: PRESETS_C, T: 4 * Math.PI, col: 's' });

  // The complex figure sits in a closed <details>, so Desmos builds it at zero
  // size. When it opens, resize its calculators and refit their views.
  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('details.ds-intro').forEach(function (drop) {
      drop.addEventListener('toggle', function () {
        if (!drop.open) { return; }
        drop.querySelectorAll('.dnb-graph').forEach(function (g) {
          var calc = g.desmosCalc;
          if (calc) { calc.resize(); if (calc._dsdFit) { calc._dsdFit(); } }
        });
      });
    });
  });
})();

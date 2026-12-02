// Dynamical systems notebook.
//
// Figure 1 is a parametric curve and its velocity (parametric.json). Figures 2
// and 3 both load flow.json (built from dynamical_systems.json by
// _build_json.py): a vector field, the flow line through a draggable initial
// condition, a point moving along it, and the partial sums of e^{At} x_0.
// This script loads examples into those graphs, runs the time sliders, and
// writes the live computations. Styling comes from the eigenvector notebook's
// stylesheet plus ds.css.

(function () {

  var C = { red: '#c74440', blue: '#2d70b3', vel: '#3f6a9e', orange: '#fa7e19', green: '#388c46', purple: '#6042a6' };

  // ── Numbers and TeX ────────────────────────────────────────────────────
  function round(x, k) { var p = Math.pow(10, k); var r = Math.round(x * p) / p; return r === 0 ? 0 : r; }
  function dec(x) { return String(round(x, 2)); }
  function num(x) { return String(round(x, 6)); }
  // Entries like 1/2 read better as fractions; anything else gets two decimals.
  function frac(x) {
    for (var d = 1; d <= 6; d++) {
      var n = Math.round(x * d);
      if (Math.abs(x * d - n) < 1e-9) {
        if (d === 1) { return String(n); }
        return (n < 0 ? '-' : '') + '\\tfrac{' + Math.abs(n) + '}{' + d + '}';
      }
    }
    return dec(x);
  }
  function colored(hex, tex) { return '{\\color{' + hex + '}' + tex + '}'; }
  // A column holding a negative entry pads its other entries with \phantom{-}
  // so the digits line up.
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
  function vec(v, f) { return bmatrix(v.map(function (x) { return [(f || dec)(x)]; })); }
  function mtx(A) { return bmatrix(A.map(function (r) { return r.map(frac); })); }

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

  // Show the box centered at (cx, cy) with half-height h (or wider, to fit the frame).
  function fitView(calc, v) {
    calc._dsView = v;
    if (!calc._dsFit) {
      calc._dsFit = function () {
        var w = calc._dsView, pc = calc.graphpaperBounds.pixelCoordinates;
        if (!pc.width || !pc.height) { return; }
        var hy = w.h, hx = w.h * pc.width / pc.height;
        if (hx < w.w) { hx = w.w; hy = w.w * pc.height / pc.width; }
        calc.setMathBounds({ left: w.cx - hx, right: w.cx + hx, bottom: w.cy - hy, top: w.cy + hy });
        if (calc._dsOnFit) { calc._dsOnFit(hx, hy); }
      };
      window.addEventListener('resize', frameThrottle(calc._dsFit));
    }
    calc._dsFit();
  }

  // A row of example buttons; onPick(i) runs on click (and once for the first).
  function examples(rootId, list, labelOf, onPick) {
    var root = document.getElementById(rootId);
    root.innerHTML = list.map(function (p, i) {
      return '<button type="button" class="site-btn ev-example" data-k="' + i + '" aria-pressed="' + (i === 0) + '">' + labelOf(p) + '</button>';
    }).join('');
    root.querySelector('[data-k="0"]').classList.add('site-btn--active');
    typesetMath([root]);
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-k]');
      if (!b) { return; }
      root.querySelectorAll('button').forEach(function (x) {
        var on = x === b;
        x.classList.toggle('site-btn--active', on);
        x.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      onPick(+b.getAttribute('data-k'));
    });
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
    return {
      set: set,
      range: function (lo, hi, step) { cancel(); input.min = lo; input.max = hi; input.step = step; }
    };
  }

  // ════════════════════════════════════════════════════════════════════════
  // Figure 1: a parametric curve and its velocity
  // ════════════════════════════════════════════════════════════════════════
  // One view for every curve, so switching examples never rescales the picture.
  var VIEW1 = { cx: 0, cy: 0, h: 2.3, w: 3.2 };
  var CURVES = [
    { name: 'Ellipse', T: 2 * Math.PI, view: VIEW1,
      X: '2\\cos\\left(s\\right)', Y: '\\sin\\left(s\\right)', Xd: '-2\\sin\\left(s\\right)', Yd: '\\cos\\left(s\\right)',
      tex: ['2\\cos t', '\\sin t', '-2\\sin t', '\\cos t'],
      f: function (t) { return [2 * Math.cos(t), Math.sin(t), -2 * Math.sin(t), Math.cos(t)]; } },
    { name: 'Same ellipse, twice as fast', T: 2 * Math.PI, view: VIEW1,
      X: '2\\cos\\left(2s\\right)', Y: '\\sin\\left(2s\\right)', Xd: '-4\\sin\\left(2s\\right)', Yd: '2\\cos\\left(2s\\right)',
      tex: ['2\\cos 2t', '\\sin 2t', '-4\\sin 2t', '2\\cos 2t'],
      f: function (t) { return [2 * Math.cos(2 * t), Math.sin(2 * t), -4 * Math.sin(2 * t), 2 * Math.cos(2 * t)]; } },
    { name: 'Spiral', T: 2 * Math.PI, view: VIEW1,
      X: '2e^{-\\frac{s}{4}}\\cos\\left(s\\right)', Y: '2e^{-\\frac{s}{4}}\\sin\\left(s\\right)',
      Xd: 'e^{-\\frac{s}{4}}\\left(-\\frac{1}{2}\\cos\\left(s\\right)-2\\sin\\left(s\\right)\\right)',
      Yd: 'e^{-\\frac{s}{4}}\\left(-\\frac{1}{2}\\sin\\left(s\\right)+2\\cos\\left(s\\right)\\right)',
      tex: ['2e^{-t/4}\\cos t', '2e^{-t/4}\\sin t', 'e^{-t/4}\\left(-\\tfrac{1}{2}\\cos t - 2\\sin t\\right)', 'e^{-t/4}\\left(-\\tfrac{1}{2}\\sin t + 2\\cos t\\right)'],
      f: function (t) {
        var e = Math.exp(-t / 4), c = Math.cos(t), s = Math.sin(t);
        return [2 * e * c, 2 * e * s, e * (-c / 2 - 2 * s), e * (-s / 2 + 2 * c)];
      } },
    { name: 'Figure eight', T: 2 * Math.PI, view: VIEW1,
      X: '2\\sin\\left(s\\right)', Y: '\\sin\\left(2s\\right)', Xd: '2\\cos\\left(s\\right)', Yd: '2\\cos\\left(2s\\right)',
      tex: ['2\\sin t', '\\sin 2t', '2\\cos t', '2\\cos 2t'],
      f: function (t) { return [2 * Math.sin(t), Math.sin(2 * t), 2 * Math.cos(t), 2 * Math.cos(2 * t)]; } }
  ];

  window.dsFig1 = function (calc) {
    calc.updateSettings({ zoomButtons: false });
    var S = { c: CURVES[0], tau: 1 };
    var time = Slider('ds1-time', function (v) { S.tau = v; setVar(calc, 'tau', 'T_{n}', v); render(); }, dec);

    function load(c) {
      S.c = c;
      setLatex(calc, 'Xc', 'X_{c}\\left(s\\right)=' + c.X);
      setLatex(calc, 'Yc', 'Y_{c}\\left(s\\right)=' + c.Y);
      setLatex(calc, 'Xd', 'X_{d}\\left(s\\right)=' + c.Xd);
      setLatex(calc, 'Yd', 'Y_{d}\\left(s\\right)=' + c.Yd);
      setVar(calc, 'Tm', 'T_{m}', c.T);
      fitView(calc, c.view);
      time.range(0, round(c.T, 4), 0.01);
      time.set(round(c.T / 6, 2));
    }

    function render() {
      var c = S.c, v = c.f(S.tau), tx = c.tex;
      var X = colored(C.green, '\\mathbf{x}(t)'), V = colored(C.vel, "\\mathbf{x}'(t)");
      typesetAll([
        ['ds1-calc-def', '\\[' + X + ' = ' + bmatrix([[tx[0]], [tx[1]]]) + ', \\qquad ' + V + ' = ' + bmatrix([[tx[2]], [tx[3]]]) + '\\]'],
        ['ds1-calc-now', '\\[t = ' + dec(S.tau) + ': \\qquad \\mathbf{x}(t) = ' + colored(C.orange, vec([v[0], v[1]])) +
          ', \\qquad ' + V + ' = ' + colored(C.vel, vec([v[2], v[3]])) +
          ', \\qquad \\text{speed } \\|\\mathbf{x}\'(t)\\| = ' + dec(Math.hypot(v[2], v[3])) + '\\]']
      ]);
    }

    examples('ds1-presets', CURVES, function (c) { return c.name; }, function (i) { load(CURVES[i]); });
    load(CURVES[0]);
  };

  // ════════════════════════════════════════════════════════════════════════
  // Closed forms of e^{At}: each entry is a sum of terms c * g(t)
  // ════════════════════════════════════════════════════════════════════════
  function expTex(r) {
    var m = { '1': 't', '-1': '-t', '2': '2t', '0.5': 't/2' }[String(r)];
    return 'e^{' + (m || r + 't') + '}';
  }
  var T = {
    one: { tex: '', f: function () { return 1; } },
    t:   { tex: 't', f: function (t) { return t; } },
    cos: { tex: '\\cos t', f: Math.cos },
    sin: { tex: '\\sin t', f: Math.sin },
    e:   function (r) { return { tex: expTex(r), f: function (t) { return Math.exp(r * t); } }; },
    te:  function (r) { return { tex: 't' + expTex(r), f: function (t) { return t * Math.exp(r * t); } }; }
  };

  // c1 g1 + c2 g2 + ..., combining like terms; f formats the coefficients.
  function sumTex(terms, f) {
    var order = [], co = {};
    terms.forEach(function (p) {
      var key = p[1].tex;
      if (!(key in co)) { co[key] = 0; order.push(key); }
      co[key] += p[0];
    });
    var out = '';
    order.forEach(function (key) {
      var s = f(co[key]);
      if (s === '0') { return; }
      var neg = s.charAt(0) === '-', mag = neg ? s.slice(1) : s;
      if (mag === '1' && key) { mag = ''; }
      out += (neg ? (out ? ' - ' : '-') : (out ? ' + ' : '')) + mag + key;
    });
    return out || '0';
  }
  function evalTerms(terms, t) { return terms.reduce(function (s, p) { return s + p[0] * p[1].f(t); }, 0); }

  // Linear examples (A, e^{At} as terms, a short note on how e^{At} is found),
  // then the nonlinear pendulum, which has no matrix.
  var SYSTEMS = [
    { name: 'Ellipse', A: [[0, -2], [0.5, 0]], x0: [2, 0], T: 2 * Math.PI, view: { cx: 0, cy: 0, h: 2.4, w: 3.4 },
      E: [[[[1, T.cos]], [[-2, T.sin]]], [[[0.5, T.sin]], [[1, T.cos]]]],
      how: 'A^2 = -I, \\text{ so } e^{At} = I\\cos t + A\\sin t' },
    { name: 'Diagonal', A: [[-1, 0], [0, 0.5]], x0: [4, 0.4], T: 4, view: { cx: 0, cy: 0, h: 3.2, w: 5 },
      E: [[[[1, T.e(-1)]], []], [[], [[1, T.e(0.5)]]]],
      how: 'A \\text{ is diagonal}' },
    { name: 'Nilpotent', A: [[0, 3], [0, 0]], x0: [-3, 1], T: 2, view: { cx: 0, cy: 0, h: 3.2, w: 4.5 },
      E: [[[[1, T.one]], [[3, T.t]]], [[], [[1, T.one]]]],
      how: 'A^2 = O, \\text{ so } e^{At} = I + At' },
    // Eigenvalues 1 and -1, eigenvectors (2, 1) and (1, 1): a saddle.
    { name: 'Diagonalizable', A: [[3, -4], [2, -3]], x0: [2.8, 2.9], T: 3.5, view: { cx: 0, cy: 0, h: 4, w: 5 },
      E: [[[[2, T.e(1)], [-1, T.e(-1)]], [[-2, T.e(1)], [2, T.e(-1)]]],
          [[[1, T.e(1)], [-1, T.e(-1)]], [[-1, T.e(1)], [2, T.e(-1)]]]],
      how: 'A = SDS^{-1}, \\text{ so } e^{At} = Se^{Dt}S^{-1}' },
    { name: 'Triangular', A: [[2, 3], [0, 2]], x0: [-2, 0.4], T: 1, view: { cx: 0, cy: 0, h: 4, w: 5 },
      E: [[[[1, T.e(2)]], [[3, T.te(2)]]], [[], [[1, T.e(2)]]]],
      how: 'A = B + C \\text{ with } BC = CB, \\text{ so } e^{At} = e^{Bt}e^{Ct}' },
    { name: 'Pendulum (nonlinear)', x0: [-1.8, 1.4], T: 20, view: { cx: 0, cy: 0, h: 3, w: 6 },
      f1: 'y', f2: '-\\sin\\left(x\\right)-0.25y',
      tex: ["x' = y", "y' = -\\sin x - \\tfrac{1}{4}y"],
      F: function (p) { return [p[1], -Math.sin(p[0]) - 0.25 * p[1]]; } }
  ];
  var LINEAR = SYSTEMS.filter(function (s) { return s.A; });

  function sysTex(s) {
    if (!s.A) { return '\\begin{cases} ' + s.tex[0] + ' \\\\ ' + s.tex[1] + ' \\end{cases}'; }
    function row(a, b, lhs) {
      var t = sumTex([[a, { tex: 'x' }], [b, { tex: 'y' }]], frac);
      return lhs + ' = ' + t;
    }
    return '\\begin{cases} ' + row(s.A[0][0], s.A[0][1], "x'") + ' \\\\ ' + row(s.A[1][0], s.A[1][1], "y'") + ' \\end{cases}';
  }
  function smallMtx(A) {
    var body = bmatrix(A).replace(/^\\begin\{bmatrix\} | \\end\{bmatrix\}$/g, '');
    return '\\(\\left[\\begin{smallmatrix} ' + body + ' \\end{smallmatrix}\\right]\\)';
  }
  function expTexMatrix(s) { return bmatrix(s.E.map(function (r) { return r.map(function (e) { return sumTex(e, frac); }); })); }
  // e^{At} x0 as two sums of terms.
  function solTerms(s, x0) {
    return s.E.map(function (r) {
      return r[0].map(function (p) { return [p[0] * x0[0], p[1]]; }).concat(r[1].map(function (p) { return [p[0] * x0[1], p[1]]; }));
    });
  }
  function mulv(A, v) { return [A[0][0] * v[0] + A[0][1] * v[1], A[1][0] * v[0] + A[1][1] * v[1]]; }

  // Load an example into a flow.json graph: right-hand side, initial condition,
  // length of the flow line, view, and a vector field spaced to fill the view.
  var M = 500;
  function loadSystem(calc, s) {
    if (s.A) {
      setLatex(calc, '1002', 'f_{1}\\left(x,y,t\\right)=ax+by');
      setLatex(calc, '1003', 'f_{2}\\left(x,y,t\\right)=cx+dy');
      setVar(calc, 'a', 'a', s.A[0][0]); setVar(calc, 'b', 'b', s.A[0][1]);
      setVar(calc, 'c', 'c', s.A[1][0]); setVar(calc, 'd', 'd', s.A[1][1]);
    } else {
      setLatex(calc, '1002', 'f_{1}\\left(x,y,t\\right)=' + s.f1);
      setLatex(calc, '1003', 'f_{2}\\left(x,y,t\\right)=' + s.f2);
    }
    setVar(calc, '1007', 'x_{0}', s.x0[0]);
    setVar(calc, '1008', 'y_{0}', s.x0[1]);
    setVar(calc, '1024', 'g', s.T / M);
    setVar(calc, 'cap', 'c_{ap}', 0.3 * s.view.h);
    fitView(calc, s.view);
  }
  function fieldFit(calc) {
    calc._dsOnFit = function (hx, hy) {
      // The grid reaches 2x past the view in each direction, so zooming out
      // still shows the field. Colors are scaled by the arrows in view.
      var d = 2 * hy / 16, n = Math.min(81, Math.ceil(4 * Math.max(hx, hy) / d) + 1);
      setVar(calc, '1053', 'd_{x}', d);
      setVar(calc, '1052', 'N_{x}', n);
      setVar(calc, 'hX', 'h_{X}', hx);
      setVar(calc, 'hY', 'h_{Y}', hy);
    };
  }
  function flowGraph(calc) {
    calc.updateSettings({ zoomButtons: false });
    fieldFit(calc);
    // The initial-condition sliders allow +-6; widen them so the point can be dragged anywhere.
    ['1007', '1008'].forEach(function (id) {
      calc.setExpression({ id: id, sliderBounds: { min: '-20', max: '20', step: '0.1' } });
    });
  }

  // ════════════════════════════════════════════════════════════════════════
  // Figure 2: vector field and flow line
  // ════════════════════════════════════════════════════════════════════════
  window.dsFig2 = function (calc) {
    flowGraph(calc);
    var S = { s: SYSTEMS[0], tau: 0 };
    var time = Slider('ds2-time', function (v) { S.tau = v; setVar(calc, 'tau', 'T_{n}', v); render(); }, dec);

    function load(s) {
      S.s = s;
      loadSystem(calc, s);
      time.range(0, round(s.T, 4), 0.01);
      time.set(round(s.T / 8, 2));
    }

    var render = frameThrottle(function () {
      var s = S.s, x0 = [value(calc, 'x_{0}'), value(calc, 'y_{0}')], p = [value(calc, 'X_{n}'), value(calc, 'Y_{n}')];
      if ([x0[0], x0[1], p[0], p[1]].some(isNaN)) { return; }
      var X = colored(C.green, '\\mathbf{x}(t)');
      var rows = [['ds2-calc-sys', '\\[\\text{DS: } ' + sysTex(s) + (s.A ? '\\qquad A = ' + mtx(s.A) : '') +
        ', \\qquad \\text{IC: } \\mathbf{x}(0) = ' + vec(x0) + '\\]']];
      if (s.A) {
        var sol = solTerms(s, x0);
        rows.push(['ds2-calc-sol', '\\[' + X + ' = e^{At}\\mathbf{x}(0) = ' +
          bmatrix([[sumTex(sol[0], dec)], [sumTex(sol[1], dec)]]) + '\\]']);
        p = [evalTerms(sol[0], S.tau), evalTerms(sol[1], S.tau)];
      } else {
        rows.push(['ds2-calc-sol', '\\[\\text{Not linear, so no formula for } ' + X + '\\text{; the flow line is computed numerically.}\\]']);
      }
      var F = s.A ? mulv(s.A, p) : s.F(p);
      rows.push(['ds2-calc-now', '\\[t = ' + dec(S.tau) + ': \\qquad \\mathbf{x}(t) = ' + colored(C.orange, vec(p)) +
        ', \\qquad ' + colored(C.vel, "\\mathbf{x}'(t)") + ' = \\mathbf{F}(\\mathbf{x}(t)) = ' + colored(C.vel, vec(F)) + '\\]']);
      typesetAll(rows);
    });

    watch(calc, ['x_{0}', 'y_{0}', 'X_{n}', 'Y_{n}'], render);
    examples('ds2-presets', SYSTEMS, function (s) { return s.name + (s.A ? ' ' + smallMtx(s.A) : ''); },
             function (i) { load(SYSTEMS[i]); });
    load(SYSTEMS[0]);
  };

  // ════════════════════════════════════════════════════════════════════════
  // Figure 3: partial sums of e^{At} x_0
  // ════════════════════════════════════════════════════════════════════════
  window.dsFig3 = function (calc) {
    flowGraph(calc);
    show(calc, 'ps', true);
    var S = { s: LINEAR[0], N: 0, tau: 0 };
    // Twice each system's usual time, to see where the partial sums give out.
    var PARTIAL = LINEAR.filter(function (s) { return s.name !== 'Triangular'; }).map(function (s) {
      return Object.assign({}, s, { T: 2 * s.T });
    });
    var nSlider = Slider('ds3-n', function (v) { S.N = v; setVar(calc, 'Ns', 'N_{s}', v); render(); });
    var time = Slider('ds3-time', function (v) { S.tau = v; setVar(calc, 'tau', 'T_{n}', v); render(); }, dec);

    function load(s) {
      S.s = s;
      loadSystem(calc, s);
      setVar(calc, 'Ts', 'T_{s}', s.T);
      time.range(0, round(s.T, 4), 0.01);
      time.set(round(s.T / 2, 2));
    }

    var render = frameThrottle(function () {
      var s = S.s, N = S.N, x0 = [value(calc, 'x_{0}'), value(calc, 'y_{0}')];
      if (isNaN(x0[0]) || isNaN(x0[1])) { return; }
      // A^k x0 and the partial sum at t = tau.
      var P = [x0], sum = [0, 0], fact = 1;
      for (var k = 0; k <= N; k++) {
        if (k > 0) { P.push(mulv(s.A, P[k - 1])); fact *= k; }
        var c = Math.pow(S.tau, k) / fact;
        sum = [sum[0] + c * P[k][0], sum[1] + c * P[k][1]];
      }
      var sol = solTerms(s, x0), x = [evalTerms(sol[0], S.tau), evalTerms(sol[1], S.tau)];
      var shown = Math.min(N, 3), terms = [];
      for (k = 0; k <= shown; k++) {
        var coef = k === 0 ? '' : k === 1 ? 't' : '\\tfrac{t^{' + k + '}}{' + k + '!}';
        terms.push(coef + vec(P[k]));
      }
      var SN = colored(C.orange, 'S_{' + N + '}(t)');
      typesetAll([
        ['ds3-calc-exp', '\\[e^{At} = ' + expTexMatrix(s) + ', \\qquad \\text{since } ' + s.how + '\\]'],
        ['ds3-calc-sum', '\\[' + SN + ' = \\sum_{k=0}^{' + N + '} \\frac{t^k}{k!}A^k\\mathbf{x}_0 = ' + terms.join(' + ') +
          (N > shown ? ' + \\cdots' : '') + '\\]'],
        ['ds3-calc-err', '\\[t = ' + dec(S.tau) + ': \\qquad ' + SN + ' = ' + colored(C.orange, vec(sum)) + ', \\qquad ' +
          colored(C.green, '\\mathbf{x}(t)') + ' = ' + colored(C.green, vec(x)) + '\\]']
      ]);
    });

    watch(calc, ['x_{0}', 'y_{0}'], render);
    examples('ds3-presets', PARTIAL, function (s) { return s.name + ' ' + smallMtx(s.A); }, function (i) { load(PARTIAL[i]); });
    load(PARTIAL[0]);
    nSlider.set(0);
  };

  // ════════════════════════════════════════════════════════════════════════
  // Figure 4: stability (flow.json, with eigenlines)
  // ════════════════════════════════════════════════════════════════════════
  // Grouped for the dropdown. The last entry has no A: it is built from the
  // two eigenvalue sliders, A = [[al, be], [|be|, al]], whose eigenvalues are
  // al +- be when be >= 0 and al +- |be| i when be < 0.
  var STABILITY = [
    { group: 'Diagonal', name: 'Both eigenvalues positive', A: [[1, 0], [0, 2]] },
    { group: 'Diagonal', name: 'One positive, one negative', A: [[1, 0], [0, -1]] },
    { group: 'Diagonal', name: 'Both eigenvalues negative', A: [[-1, 0], [0, -2]] },
    { group: 'Diagonalizable', name: 'Both eigenvalues positive', A: [[2, 2], [1, 3]] },
    { group: 'Diagonalizable', name: 'One positive, one negative', A: [[0, 2], [1, 1]] },
    { group: 'Diagonalizable', name: 'Both eigenvalues negative', A: [[-2, -2], [-1, -3]] },
    { group: 'Repeated eigenvalue', name: 'Not diagonalizable', A: [[-1, 1], [0, -1]] },
    { group: 'Complex eigenvalues', name: 'Negative real part', A: [[-0.25, -2], [0.5, -0.25]] },
    { group: 'Complex eigenvalues', name: 'Zero real part', A: [[0, -2], [0.5, 0]] },
    { group: 'Complex eigenvalues', name: 'Positive real part', A: [[0.25, -2], [0.5, 0.25]] },
    { group: 'Custom', name: 'Custom eigenvalues', A: null }
  ];

  // Eigen-data of a real 2x2 matrix: p +- sqrt(q), with q < 0 meaning complex.
  function eigen2(A) {
    var p = (A[0][0] + A[1][1]) / 2, q = p * p - (A[0][0] * A[1][1] - A[0][1] * A[1][0]);
    if (Math.abs(q) < 1e-9) { q = 0; }
    return { p: p, q: q, m: Math.sqrt(Math.abs(q)) };
  }
  // A unit eigenvector for the real eigenvalue l (null if every vector is one).
  function eigvec(A, l) {
    var v;
    if (Math.abs(A[0][1]) > 1e-9) { v = [A[0][1], l - A[0][0]]; }
    else if (Math.abs(A[1][0]) > 1e-9) { v = [l - A[1][1], A[1][0]]; }
    else if (Math.abs(A[0][0] - A[1][1]) < 1e-9) { return null; }
    else { v = Math.abs(l - A[0][0]) < 1e-9 ? [1, 0] : [0, 1]; }
    var n = Math.hypot(v[0], v[1]);
    return [v[0] / n, v[1] / n];
  }
  // e^{At} for a real 2x2 A: e^{pt}(C(t) I + S(t)(A - pI)), with p +- sqrt(q)
  // the eigenvalues, C = cosh, cos or 1 and S = sinh/m, sin/m or t.
  function expAt(A, t) {
    var e = eigen2(A), C, Sn;
    if (e.q > 0) { C = Math.cosh(e.m * t); Sn = Math.sinh(e.m * t) / e.m; }
    else if (e.q < 0) { C = Math.cos(e.m * t); Sn = Math.sin(e.m * t) / e.m; }
    else { C = 1; Sn = t; }
    var f = Math.exp(e.p * t);
    return [[f * (C + Sn * (A[0][0] - e.p)), f * Sn * A[0][1]],
            [f * Sn * A[1][0], f * (C + Sn * (A[1][1] - e.p))]];
  }

  // Starting points: far out when solutions come in, near the origin when they
  // run off (so there is something to watch before they leave the picture).
  var VIEW4 = { cx: 0, cy: 0, h: 3, w: 4 }, T4 = 12;

  window.dsFig4 = function (calc) {
    flowGraph(calc);
    show(calc, 'eig', true);
    setVar(calc, '1024', 'g', T4 / M);
    setVar(calc, 'cap', 'c_{ap}', 0.3 * VIEW4.h);
    fitView(calc, VIEW4);
    var pick = document.getElementById('ds4-pick'), own = document.getElementById('ds4-own');
    var S = { k: 0, al: -0.5, be: 0.25, tau: 0 };

    // The dropdown, grouped.
    var groups = [];
    STABILITY.forEach(function (s, i) {
      var g = groups[groups.length - 1];
      if (!g || g.name !== s.group) { g = { name: s.group, items: [] }; groups.push(g); }
      g.items.push('<option value="' + i + '">' + s.name + '</option>');
    });
    pick.innerHTML = groups.map(function (g) {
      return '<optgroup label="' + g.name + '">' + g.items.join('') + '</optgroup>';
    }).join('');

    var time = Slider('ds4-time', function (v) { S.tau = v; setVar(calc, 'tau', 'T_{n}', v); }, dec);
    var alpha = Slider('ds4-al', function (v) { S.al = v; if (!STABILITY[S.k].A) { load(); } }, dec);
    var beta = Slider('ds4-be', function (v) { S.be = v; if (!STABILITY[S.k].A) { load(); } }, dec);

    function matrix() {
      var s = STABILITY[S.k];
      if (s.A) { return s.A; }
      return [[S.al, S.be], [Math.abs(S.be), S.al]];
    }

    // Matrix entries, eigenlines and the readout (the initial condition stays put).
    function load() {
      var A = matrix(), e = eigen2(A);
      setVar(calc, 'a', 'a', A[0][0]); setVar(calc, 'b', 'b', A[0][1]);
      setVar(calc, 'c', 'c', A[1][0]); setVar(calc, 'd', 'd', A[1][1]);

      // Eigenlines (none for complex eigenvalues or A = aI).
      var lines = e.q < 0 ? [] : (e.q > 0 ? [e.p + e.m, e.p - e.m] : [e.p]);
      var vs = lines.map(function (l) { return eigvec(A, l); }).filter(Boolean);
      ['1', '2'].forEach(function (k, i) {
        if (vs[i]) { setLatex(calc, 'U' + k, 'U_{' + k + '}=\\left(' + num(vs[i][0]) + ',' + num(vs[i][1]) + '\\right)'); }
        show(calc, 'eig' + k, !!vs[i]);
      });

      // Eigenvalues, and what they say about the origin.
      var lam, re = [e.p + e.m, e.p - e.m], verdict;
      if (e.q < 0) {
        lam = '\\lambda = ' + (Math.abs(e.p) < 1e-9 ? '' : frac(e.p) + ' ') + '\\pm ' + (Math.abs(e.m - 1) < 1e-9 ? '' : frac(e.m)) + 'i';
        re = [e.p, e.p];
      } else if (e.q === 0) {
        lam = '\\lambda_1 = \\lambda_2 = ' + frac(e.p);
      } else {
        lam = '\\lambda_1 = ' + frac(re[0]) + ', \\quad \\lambda_2 = ' + frac(re[1]);
      }
      var hi = Math.max(re[0], re[1]), lo = Math.min(re[0], re[1]), eps = 1e-9;
      if (hi < -eps) {
        verdict = 'Every real part is negative, so every solution tends to \\(\\mathbf{0}\\). The origin is <strong>stable</strong>.';
      } else if (lo > eps) {
        verdict = 'Every real part is positive, so every solution other than \\(\\mathbf{0}\\) runs off. The origin is <strong>unstable</strong>.';
      } else if (hi > eps && lo < -eps) {
        verdict = 'One eigenvalue of each sign: solutions on the stable eigenline come in, but every other one runs off. The origin is <strong>unstable</strong> (a saddle).';
      } else if (e.q < 0) {
        verdict = 'Zero real part: solutions circle the origin forever, neither coming in nor running off.';
      } else {
        verdict = 'A zero eigenvalue: the whole line through its eigenvector is fixed, so the origin is not isolated.';
      }
      typesetAll([
        ['ds4-calc-eig', '\\[A = ' + mtx(A) + ', \\qquad ' + lam + '\\]'],
        ['ds4-calc-verdict', verdict]
      ]);
      return hi;
    }

    // A new example also resets the initial condition and the clock.
    function pickExample() {
      var hi = load(), x0 = hi > 1e-9 ? [0.4, 0.3] : [2.6, 2];
      setVar(calc, '1007', 'x_{0}', x0[0]);
      setVar(calc, '1008', 'y_{0}', x0[1]);
      time.set(0);
    }

    // Burst: scatter a cloud of points, let each follow e^{At}x for a few
    // seconds, then fade them out. Near the origin when solutions run off,
    // across the whole view otherwise.
    var BURST_N = 90, BURST_MS = 4000, run = 0;
    function burst() {
      var A = matrix(), e = eigen2(A), hi = e.q < 0 ? e.p : e.p + e.m;
      var Tb = hi > 1e-9 ? 4 / hi : hi < -1e-9 ? 3 / -hi : (e.q < 0 ? 2 * Math.PI / e.m : 6);
      Tb = Math.min(Tb, 15);
      var b = calc.graphpaperBounds.mathCoordinates, pts = [];
      for (var i = 0; i < BURST_N; i++) {
        if (hi > 1e-9) {
          var r = 0.6 * Math.sqrt(Math.random()), th = 2 * Math.PI * Math.random();
          pts.push([r * Math.cos(th), r * Math.sin(th)]);
        } else {
          pts.push([0.95 * (b.left + (b.right - b.left) * Math.random()),
                    0.95 * (b.bottom + (b.top - b.bottom) * Math.random())]);
        }
      }
      var me = ++run, t0 = performance.now();
      (function frame(now) {
        if (me !== run) { return; }
        var u = Math.min(1, (now - t0) / BURST_MS), E = expAt(matrix(), u * Tb);
        var at = pts.map(function (p) { var q = mulv(E, p); return '\\left(' + num(q[0]) + ',' + num(q[1]) + '\\right)'; });
        calc.setExpression({
          id: 'burst', latex: '\\left[' + at.join(',') + '\\right]', color: C.orange,
          pointSize: '9', pointOpacity: num(u < 0.75 ? 0.9 : 0.9 * (1 - u) / 0.25), dragMode: 'NONE'
        });
        if (u < 1) { requestAnimationFrame(frame); } else { calc.removeExpression({ id: 'burst' }); }
      })(t0);
    }
    function stopBurst() { run++; calc.removeExpression({ id: 'burst' }); }
    document.getElementById('ds4-burst').addEventListener('click', burst);

    pick.addEventListener('change', function () {
      S.k = +pick.value;
      own.hidden = !!STABILITY[S.k].A;
      stopBurst();
      pickExample();
    });
    time.range(0, T4, 0.01);
    alpha.set(S.al); beta.set(S.be);
    pickExample();
  };

  // Figures 1 and 4 sit in closed <details>, so Desmos builds them at zero
  // size. When one opens, resize its calculators and refit their views.
  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('details.ds-intro').forEach(function (drop) {
      drop.addEventListener('toggle', function () {
        if (!drop.open) { return; }
        drop.querySelectorAll('.dnb-graph').forEach(function (g) {
          var calc = g.desmosCalc;
          if (calc) { calc.resize(); if (calc._dsFit) { calc._dsFit(); } }
        });
      });
    });
  });
})();

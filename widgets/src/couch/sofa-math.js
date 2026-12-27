/* ===========================================================================
   sofa-math.js: the optimal sofa for a unit-width hallway turning by theta.

   Follows J. Anunrojwong, "The Moving Sofa Problem in Angled Hallways",
   arXiv:2612.17938. Section/equation numbers below refer to that preprint.
   Used by the widget (widgets/optimal-couch_code.html) and by the gallery
   thumbnail (assets/js/couch-preview.js). No DOM, no dependencies.

   Angles are radians; theta is the angle the hallway TURNS by, so 0 is a
   straight hallway and pi a full reversal.

     Sofa.PHI, Sofa.TH2, Sofa.THC       transition angles
     Sofa.regime(theta)                 'one' | 'five' | 'three' | 'teardrop'
     Sofa.area(theta)                   optimal area
     Sofa.build(theta[, regime])        shape + motion, see finish()

   Notation: s, c, tau = sin, cos, tan(theta/2). F, G are the normalized arm
   lengths (f - tau)/s, (g - tau)/s. In the frame of the sofa, q is the path of
   the hallway's inner corner; the sofa's boundary consists of
     ca, cb   contacts with the two outer walls,
     q        the core, touched by the inner corner,
     EB, ED   the tails, touched by the two inner walls.
   =========================================================================== */
(function (root) {
  "use strict";
  var PI = Math.PI, sin = Math.sin, cos = Math.cos;

  function bisect(fn, a, b) {
    var fa = fn(a);
    for (var i = 0; i < 60; i++) {
      var m = (a + b) / 2, fm = fn(m);
      if ((fm > 0) === (fa > 0)) { a = m; fa = fm; } else b = m;
    }
    return (a + b) / 2;
  }

  function rk4(rhs, t0, t1, y, n, visit) {
    var h = (t1 - t0) / n, m = y.length;
    function at(k, w) { var z = new Array(m); for (var j = 0; j < m; j++) z[j] = y[j] + w * k[j]; return z; }
    for (var i = 0; i < n; i++) {
      var t = t0 + i * h;
      var k1 = rhs(t, y), k2 = rhs(t + h / 2, at(k1, h / 2)), k3 = rhs(t + h / 2, at(k2, h / 2)), k4 = rhs(t + h, at(k3, h));
      var z = new Array(m);
      for (var j = 0; j < m; j++) z[j] = y[j] + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]);
      y = z;
      if (visit) visit(t + h, y);
    }
    return y;
  }

  /* ----- the arm equations (13.2) with the balance law of Section 13.1 -----
     core: the inner corner touches; D, B: the corresponding tail touches. */
  function armRates(s, c, F, G, core, D, B) {
    var ra = ((core ? G : 0) + (B ? 1 : 0)) / (B ? 2 : 1);
    var rb = ((core ? F : 0) + (D ? 1 : 0)) / (D ? 2 : 1);
    return [(G + c * F + 1 - ra) / s, (rb - F - c * G - 1) / s];
  }

  // Arms at the end of the first phase, from (13.7); lam = f'(0).
  function firstPhase(th, lam, t) {
    var s = sin(th), c = cos(th), tau = Math.tan(th / 2);
    return [((1 + cos(t)) / (2 * s) + lam * sin(t) - tau) / s,
            (-sin(t) / 2 - c * (1 + cos(t)) / (2 * s) + lam * sin(th - t) - tau) / s];
  }

  /* ----- three phases: one switch time t1, arms meet at the midpoint (13.11) ----- */
  function lam3(th, t1) { return (1 - 2 * cos(th) - cos(t1)) / (2 * sin(th) * sin(t1)); }
  function solveThree(th) {
    var s = sin(th), c = cos(th);
    var t1 = bisect(function (t) {
      var y = rk4(function (_, y) { return armRates(s, c, y[0], y[1], true, true, true); },
                  t, th / 2, firstPhase(th, lam3(th, t), t), 24);
      return y[1] - y[0];
    }, 1e-3, th / 2 - 1e-9);
    return { lam: lam3(th, t1), phi: t1, psi: th - t1 };
  }

  /* ----- five phases: junction + the two matching moments (R, I) ----- */
  function residual5(th, u) {
    var lam = u[0], phi = u[1], psi = u[2], s = sin(th), c = cos(th), mid = th / 2, L = th - psi - phi;
    var gerver = psi < mid, cut = gerver ? psi : th - psi, FG = firstPhase(th, lam, phi);
    var y = rk4(function (t, y) {
      var r = armRates(s, c, y[0], y[1], true, true, false), m = y[1] - 1;
      return [r[0], r[1], m * cos(t - phi), m * sin(t - phi)];
    }, phi, cut, [FG[0], FG[1], 0, 0], 40);
    y = rk4(function (t, y) {
      var r = armRates(s, c, y[0], y[1], true, !gerver, !gerver);
      if (!gerver) return [r[0], r[1], 0, 0];
      // the moment runs to theta - psi; past the midpoint G(t) = F(theta - t)
      var m = y[1] - 1, n = y[0] - 1, v = th - t - phi;
      return [r[0], r[1], m * cos(t - phi) + n * cos(v), m * sin(t - phi) + n * sin(v)];
    }, cut, mid, y, 40);
    return [y[1] - y[0], y[2] - s * FG[0], y[3] / (L * L)];
  }
  function solve3x3(A, b) {
    function det(M) {
      return M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) +
             M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);
    }
    var d = det(A);
    return [0, 1, 2].map(function (k) {
      return det(A.map(function (row, i) { return row.map(function (v, j) { return j === k ? b[i] : v; }); })) / d;
    });
  }
  function newton5(th, u) {
    for (var it = 0; it < 12; it++) {
      var R = residual5(th, u), e = Math.max(Math.abs(R[0]), Math.abs(R[1]), Math.abs(R[2]));
      if (e < 1e-10) return u;
      if (!(e < 1e3)) return null;
      var J = [[], [], []];
      for (var j = 0; j < 3; j++) {
        var h = 1e-6, a = u.slice(), b = u.slice(); a[j] += h; b[j] -= h;
        var Ra = residual5(th, a), Rb = residual5(th, b);
        for (var i = 0; i < 3; i++) J[i][j] = (Ra[i] - Rb[i]) / (2 * h);
      }
      var d = solve3x3(J, R);
      u = u.map(function (v, i) { return v - d[i]; });
    }
    return e < 1e-7 ? u : null;
  }

  /* ----- transition angles ----- */
  // phi*: the inner walls first touch the sofa (Lemma 8.6.1).
  var PHI = bisect(function (t) { return t / Math.tan(t) - Math.log(1 + 2 * cos(t) - cos(t) * cos(t)); }, 0.5, 1.5);
  // theta_2: five phases become three, where G = 1 at the switch.
  var TH2 = bisect(function (t) { var u = solveThree(t); return firstPhase(t, u.lam, u.phi)[1] - 1; }, 1.911, 1.93);

  /* Five-phase parameters, continued from Gerver's sofa in both directions.
     Between nodes they are interpolated and then polished by Newton. */
  var table = null;
  function buildTable() {
    var STEP = PI / 720, u, th;
    function limitLow() { var s = sin(PHI), c = cos(PHI);     // one-phase arm: lam = G(0) + 1/s^2
      return [(1 + c + Math.expm1(PHI * c / s) / c) / (s * s), 0, 0]; }
    var up = [], down = [], start = newton5(PI / 2, [2.4206, 0.0392, 0.6813]), i;
    for (u = start, i = 1; (th = PI / 2 + i * STEP) < TH2 - STEP / 4; i++) {
      var pu = up.length > 1 ? extrap(up) : u;
      if (!(u = newton5(th, pu))) break; up.push({ th: th, u: u });
    }
    for (u = start, i = 1; (th = PI / 2 - i * STEP) > PHI + STEP / 4; i++) {
      var pd = down.length > 1 ? extrap(down) : u;
      if (!(u = newton5(th, pd))) break; down.push({ th: th, u: u });
    }
    var w = solveThree(TH2);
    table = [{ th: PHI, u: limitLow() }].concat(down.reverse(), [{ th: PI / 2, u: start }], up, [{ th: TH2, u: [w.lam, w.phi, w.psi] }]);
  }
  function extrap(a) { var p = a[a.length - 1].u, q = a[a.length - 2].u; return p.map(function (v, i) { return 2 * v - q[i]; }); }
  function solveFive(th) {
    if (!table) buildTable();
    var i = 0; while (i < table.length - 2 && table[i + 1].th < th) i++;
    var a = table[i], b = table[i + 1], w = (th - a.th) / (b.th - a.th);
    var guess = a.u.map(function (v, j) { return v + w * (b.u[j] - v); });
    if (i === 0) guess[1] = b.u[1] * w * w;                    // phi ~ psi^2 near phi*
    var u = newton5(th, guess);
    if (!u || !(u[1] > 0 && u[2] > u[1] && u[1] + u[2] < th)) u = guess;
    return { lam: u[0], phi: u[1], psi: u[2] };
  }

  /* ----- pattern I: the sofa that turns with the corner ----- */
  function patternI(th, kind) {
    var s = sin(th), c = cos(th), tau = Math.tan(th / 2), u, G0;
    if (kind === 'one') {
      u = { phi: 0, psi: 0 };
      G0 = (c + Math.expm1(th * c / s) / c) / (s * s);         // Section 8.4
    } else {
      u = kind === 'five' ? solveFive(th) : solveThree(th);
      G0 = u.lam - 1 / (s * s);
    }
    var phi = u.phi, psi = u.psi, T = [], F = [], G = [], Q = [];
    function push(t, y) { T.push(t); F.push(y[0]); G.push(y[1]); Q.push([y[2], y[3]]); }
    var y = [c / (s * s), G0, -tau, 0], cuts = [0, phi, Math.min(psi, th - psi), Math.max(psi, th - psi), th - phi, th];
    push(0, y);
    var idx = [0];
    for (var k = 0; k < 5; k++) {
      var a = cuts[k], b = cuts[k + 1];
      if (b - a > 1e-9) {
        var mid = (a + b) / 2, core = mid > phi && mid < th - phi, D = mid < psi, B = mid > th - psi;
        y = rk4(function (t, y) {
          var r = armRates(s, c, y[0], y[1], core, D, B);
          return [r[0], r[1], -y[1] * cos(th - t) - y[0] * cos(t), y[1] * sin(th - t) - y[0] * sin(t)];
        }, a, b, y, Math.max(8, Math.ceil((b - a) * 90)), push);
      }
      idx.push(T.length - 1);
    }
    function EB(i) { var t = th - T[i]; return [Q[i][0] + s * F[i] * cos(t), Q[i][1] - s * F[i] * sin(t)]; }
    function ED(i) { return [Q[i][0] - s * G[i] * cos(T[i]), Q[i][1] - s * G[i] * sin(T[i])]; }
    function ca(i) { var p = EB(i), t = th - T[i]; return [p[0] + sin(t), p[1] + cos(t)]; }
    function cb(i) { var p = ED(i); return [p[0] - sin(T[i]), p[1] + cos(T[i])]; }

    var n = T.length - 1, iPsi = psi <= th - psi ? idx[2] : idx[3], iB = psi <= th - psi ? idx[3] : idx[2], i, poly = [];
    for (i = 0; i <= n; i++) poly.push(cb(i));
    if (psi > 0) for (i = 0; i <= iPsi; i++) poly.push(ED(i));
    for (i = idx[4]; i >= idx[1]; i--) poly.push(Q[i]);
    if (psi > 0) for (i = iB; i <= n; i++) poly.push(EB(i));
    for (i = 0; i <= n; i++) poly.push(ca(i));

    return finish({
      theta: th, regime: kind, poly: poly, turn: th, T: T, Q: Q, phi: phi, psi: psi,
      // points of the sofa touched by the inner corner / inner walls at time t
      contacts: function (t) {
        var out = [], j = locate(T, t);
        function mix(fn) { var p = fn(j.i), q = fn(j.i + 1); return [p[0] + j.w * (q[0] - p[0]), p[1] + j.w * (q[1] - p[1])]; }
        if (t >= phi && t <= th - phi) out.push(mix(function (i) { return Q[i]; }));
        if (psi > 0 && t <= psi) out.push(mix(ED));
        if (psi > 0 && t >= th - psi) out.push(mix(EB));
        return out;
      }
    });
  }

  /* ----- pattern II: the teardrop, turning against the corner (Def. 14.1.2) ----- */
  function teardropConsts(th) {
    var c = cos(th), s = sin(th), g = PI - th, sh = Math.sqrt(4 - c * c), nu = sh / s, chi = (2 + c) / sh, X = nu * g / 2;
    return { c: c, s: s, g: g, sh: sh, nu: nu, chi: chi, X: X, r0: 1 / (2 + c),
             m: -3 * c / (2 * (2 + c) * s * s * (cos(X) + chi * sin(X))) };
  }
  function teardropArea(th) {                                   // (14.1)
    var k = teardropConsts(th), a = -k.c, b = 2 - a, n = b + k.sh / Math.tan(k.X);
    return ((1 + 2 * a) / 4 + k.g * k.s / b + 3 * a * a / (2 * b * n)) / k.s;
  }
  function teardrop(th) {
    var k = teardropConsts(th), g = k.g, N = 160, h = g / N, A = [[0, 0]], Q = [], T = [], i;
    function rho(t) { var x = k.nu * (t - g / 2); return k.r0 + k.m * (cos(x) + k.chi * sin(x)); }
    function dA(t) { var r = rho(t), v = PI - g + t; return [r * cos(v), r * sin(v)]; }
    for (i = 0; i < N; i++) {
      var p = dA(i * h), q = dA((i + 0.5) * h), r = dA((i + 1) * h), z = A[i];
      A.push([z[0] + h / 6 * (p[0] + 4 * q[0] + r[0]), z[1] + h / 6 * (p[1] + 4 * q[1] + r[1])]);
    }
    for (i = 0; i <= N; i++) {                                  // q = A - e1 + s rhoC v1
      var t = i * h, e = PI / 2 - g + t, w = k.s * rho(g - t);
      T.push(t); Q.push([A[i][0] - cos(e) - w * sin(e), A[i][1] - sin(e) + w * cos(e)]);
    }
    var C = A.map(function (_, i) { var p = A[N - i]; return [p[0], -p[1]]; });
    // Time runs backwards: the hallway goes from t = gamma to t = 0.
    var RT = T.map(function (t) { return t; }), RQ = Q.slice().reverse();
    return finish({
      theta: th, regime: 'teardrop', poly: Q.concat(C, A), turn: -g, T: RT, Q: RQ,
      contacts: function (t) { var j = locate(RT, t), p = RQ[j.i], q = RQ[j.i + 1]; return [[p[0] + j.w * (q[0] - p[0]), p[1] + j.w * (q[1] - p[1])]]; }
    });
  }

  /* ----- motion -----
     World frame: inner corner at the origin, first arm {0 <= y <= 1} to the
     left, second arm leaving in direction (cos theta, -sin theta).
     pose(u) for u in [0,3]: slide in on [0,1], turn on [1,2], slide out on
     [2,3]. A sofa point z goes to R(rot)(z - q) + shift. */
  function locate(T, t) {
    var lo = 0, hi = T.length - 1;
    while (hi - lo > 1) { var m = (lo + hi) >> 1; if (T[m] <= t) lo = m; else hi = m; }
    return { i: lo, w: Math.max(0, Math.min(1, (t - T[lo]) / ((T[hi] - T[lo]) || 1))) };
  }
  function finish(S) {
    var th = S.theta, dir = [cos(th), -sin(th)], sgn = S.turn < 0 ? -1 : 1, span = Math.abs(S.turn);
    S.area = Math.abs(S.poly.reduce(function (acc, p, i, P) { var q = P[(i + 1) % P.length]; return acc + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
    function turned(t) {
      var j = locate(S.T, t), a = S.Q[j.i], b = S.Q[j.i + 1];
      return { t: t, rot: -sgn * t, q: [a[0] + j.w * (b[0] - a[0]), a[1] + j.w * (b[1] - a[1])], shift: [0, 0] };
    }
    S.apply = function (P, z) {
      var c = cos(P.rot), s = sin(P.rot), x = z[0] - P.q[0], y = z[1] - P.q[1];
      return [c * x - s * y + P.shift[0], s * x + c * y + P.shift[1]];
    };
    var P0 = turned(0), P1 = turned(span), inn = 0, out = 0;
    S.poly.forEach(function (z) {
      inn = Math.max(inn, S.apply(P0, z)[0]);
      var p = S.apply(P1, z); out = Math.max(out, -(p[0] * dir[0] + p[1] * dir[1]));
    });
    S.slideIn = inn + 0.25; S.slideOut = out + 0.25;            // rest clear of the corner
    S.pose = function (u) {
      var P;
      if (u < 1) { P = turned(0); P.t = null; P.shift = [-(1 - u) * S.slideIn, 0]; return P; }
      if (u <= 2) return turned((u - 1) * span);
      P = turned(span); P.t = null; P.shift = [(u - 2) * S.slideOut * dir[0], (u - 2) * S.slideOut * dir[1]];
      return P;
    };
    return S;
  }

  function areaOne(th) { var s = sin(th), c = cos(th); return (Math.exp(th * c / s) - s * s) / (s * c * c) - th / c; }

  // theta_c: the three-phase sofa and the teardrop have equal area.
  var THC = bisect(function (t) { return patternI(t, 'three').area - teardropArea(t); }, 2.36, 2.41);

  function regime(th) { return th <= PHI ? 'one' : th < TH2 ? 'five' : th <= THC ? 'three' : 'teardrop'; }
  function build(th, kind) { kind = kind || regime(th); return kind === 'teardrop' ? teardrop(th) : patternI(th, kind); }
  function area(th) {
    var k = regime(th);
    return k === 'one' ? areaOne(th) : k === 'teardrop' ? teardropArea(th) : build(th, k).area;
  }

  root.Sofa = { PHI: PHI, TH2: TH2, THC: THC, regime: regime, build: build, area: area };
})(typeof window !== "undefined" ? window : globalThis);

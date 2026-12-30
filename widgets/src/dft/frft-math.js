/* Math shared by the fractional Fourier widgets. Conventions: F Psi_m = (-i)^m Psi_m and
   F_theta Psi_m = e^{-i m theta} Psi_m, so theta = pi/2 is the Fourier transform. */
const FrFT = (function () {
const PI = Math.PI;

function hermiteRows(M, xs) {               // M rows, each Float64Array over xs
  const n = xs.length, P = [];
  const p0 = new Float64Array(n), p1 = new Float64Array(n);
  for (let j = 0; j < n; j++) { p0[j] = Math.pow(2, 0.25) * Math.exp(-PI * xs[j] * xs[j]); p1[j] = Math.sqrt(4 * PI) * xs[j] * p0[j]; }
  P.push(p0); if (M > 1) P.push(p1);
  for (let m = 2; m < M; m++) {
    const a = Math.sqrt(4 * PI / m), b = Math.sqrt((m - 1) / m), pm = new Float64Array(n), q1 = P[m - 1], q2 = P[m - 2];
    for (let j = 0; j < n; j++) pm[j] = a * xs[j] * q1[j] - b * q2[j];
    P.push(pm);
  }
  return P;
}
function psiAt(m, x) {
  let p0 = Math.pow(2, 0.25) * Math.exp(-PI * x * x); if (m === 0) return p0;
  let p1 = Math.sqrt(4 * PI) * x * p0;
  for (let k = 2; k <= m; k++) { const p = Math.sqrt(4 * PI / k) * x * p1 - Math.sqrt((k - 1) / k) * p0; p0 = p1; p1 = p; }
  return p1;
}

/* --------------------------- expression parser --------------------------- */
function compileExpr(src) {
  const toks = []; const re = /\s*([0-9]*\.?[0-9]+(?:e[+-]?[0-9]+)?|[A-Za-z_][A-Za-z_0-9]*|\*\*|[-+*/^(),])/y;
  let pos = 0; src = src.trim();
  while (pos < src.length) {
    re.lastIndex = pos; const m = re.exec(src);
    if (!m) throw new Error('cannot read "' + src.slice(pos, pos + 6) + '"');
    toks.push(m[1] === '**' ? '^' : m[1]); pos = re.lastIndex;
    while (pos < src.length && /\s/.test(src[pos])) pos++;
  }
  let i = 0;
  const peek = () => toks[i], eat = t => { if (toks[i] !== t) throw new Error('expected ' + t); i++; };
  const F1 = { sin: Math.sin, cos: Math.cos, tan: Math.tan, exp: Math.exp, log: Math.log, ln: Math.log, sqrt: Math.sqrt,
    abs: Math.abs, sign: Math.sign, sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh, atan: Math.atan, floor: Math.floor,
    rect: t => (Math.abs(t) < 0.5 ? 1 : Math.abs(t) === 0.5 ? 0.5 : 0), tri: t => Math.max(0, 1 - Math.abs(t)),
    sinc: t => (Math.abs(t) < 1e-12 ? 1 : Math.sin(PI * t) / (PI * t)), gauss: t => Math.exp(-PI * t * t),
    step: t => (t > 0 ? 1 : t === 0 ? 0.5 : 0) };
  const F2 = { psi: (m, t) => psiAt(Math.max(0, Math.round(m)), t), pow: Math.pow, min: Math.min, max: Math.max, atan2: Math.atan2 };
  const C = { pi: PI, e: Math.E };
  function expr() { let f = term(); while (peek() === '+' || peek() === '-') { const op = toks[i++], a = f, b = term(); f = op === '+' ? x => a(x) + b(x) : x => a(x) - b(x); } return f; }
  function term() {
    let f = unary();
    for (;;) {
      const t = peek();
      if (t === '*' || t === '/') { i++; const a = f, b = unary(); f = t === '*' ? x => a(x) * b(x) : x => a(x) / b(x); }
      else if (t !== undefined && (t === '(' || /^[A-Za-z_0-9.]/.test(t))) { const a = f, b = power(); f = x => a(x) * b(x); }
      else return f;
    }
  }
  function unary() { if (peek() === '-') { i++; const a = unary(); return x => -a(x); } if (peek() === '+') { i++; return unary(); } return power(); }
  function power() { const a = primary(); if (peek() === '^') { i++; const b = unary(); return x => Math.pow(a(x), b(x)); } return a; }
  function primary() {
    const t = toks[i++];
    if (t === undefined) throw new Error('unexpected end');
    if (t === '(') { const f = expr(); eat(')'); return f; }
    if (/^[0-9.]/.test(t)) { const v = parseFloat(t); return () => v; }
    if (t === 'x') return x => x;
    if (t in C) { const v = C[t]; return () => v; }
    if (t in F1) { eat('('); const a = expr(); eat(')'); const g = F1[t]; return x => g(a(x)); }
    if (t in F2) { eat('('); const a = expr(); eat(','); const b = expr(); eat(')'); const g = F2[t]; return x => g(a(x), b(x)); }
    throw new Error('unknown name "' + t + '"');
  }
  const f = expr(); if (i < toks.length) throw new Error('unexpected "' + toks[i] + '"');
  return f;
}

/* ------------------------------ signals ----------------------------------
   Each signal has one parameter a, and a description from which F_theta is computed exactly:
   gauss  = [alpha, beta, k]: k exp(-pi alpha t^2 + 2 pi beta t)
   pieces = [from, to, p0, p1]: p0 + p1 t on an interval, integrated against the kernel        */
const SIGNALS = {
  rect:    { name: 'Rect', par: 'width', lo: 0.3, hi: 3, def: 1, spec: a => ({ pieces: [[-a / 2, a / 2, 1, 0]] }) },
  tri:     { name: 'Triangle', par: 'width', lo: 0.6, hi: 6, def: 2, spec: a => ({ pieces: [[-a / 2, 0, 1, 2 / a], [0, a / 2, 1, -2 / a]] }) },
  pair:    { name: 'Two pulses', par: 'distance', lo: 0.6, hi: 4, def: 2, spec: a => ({ pieces: [[-a / 2 - 0.25, -a / 2 + 0.25, 1, 0], [a / 2 - 0.25, a / 2 + 0.25, 1, 0]] }) },
  sinc:    { name: 'Sinc', par: 'bandwidth', lo: 0.5, hi: 3, def: 1, spec: a => ({ pieces: [[-a / 2, a / 2, 1 / a, 0]], shift: -PI / 2 }) },
  gauss:   { name: 'Gaussian', par: 'width', lo: 0.5, hi: 2.5, def: 1.5, spec: a => ({ gauss: [cx(1 / (a * a), 0), cx(0, 0), cx(1, 0)] }) },
  shift:   { name: 'Shifted Gaussian', par: 'shift', lo: -2.5, hi: 2.5, def: 1.5, spec: a => ({ gauss: [cx(1, 0), cx(a, 0), cx(Math.exp(-PI * a * a), 0)] }) },
  mod:     { name: 'Modulated Gaussian', par: 'frequency', lo: -2.5, hi: 2.5, def: 1.5, spec: a => ({ gauss: [cx(1, 0), cx(0, a), cx(1, 0)] }) },
  chirp:   { name: 'Chirp', par: 'rate', lo: -2, hi: 2, def: 1, spec: a => ({ gauss: [cx(0.25, -a), cx(0, 0), cx(1, 0)] }) },
  hermite: { name: 'Hermite function', par: 'order', lo: 0, hi: 40, def: 3, step: 1, spec: a => ({ hermite: a }) }
};

/* ------------------------ exact F_theta of a signal ----------------------- */
const cx = (re, im) => ({ re, im });
const cmul = (a, b) => cx(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
const cdiv = (a, b) => { const d = b.re * b.re + b.im * b.im; return cx((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d); };
const csqrt = a => { const r = Math.hypot(a.re, a.im); const re = Math.sqrt((r + a.re) / 2), im = Math.sqrt(Math.max(0, (r - a.re) / 2)); return cx(re, a.im < 0 ? -im : im); };
const cexp = a => { const m = Math.exp(a.re); return cx(m * Math.cos(a.im), m * Math.sin(a.im)); };
const GL_X = [-0.9815606342467192, -0.9041172563704749, -0.7699026741943047, -0.5873179542866175, -0.3678314989981802, -0.1252334085114689,
  0.1252334085114689, 0.3678314989981802, 0.5873179542866175, 0.7699026741943047, 0.9041172563704749, 0.9815606342467192];
const GL_W = [0.0471753363865118, 0.1069393259953184, 0.1600783285433462, 0.2031674267230659, 0.2334925365383548, 0.2491470458134028,
  0.2491470458134028, 0.2334925365383548, 0.2031674267230659, 0.1600783285433462, 0.1069393259953184, 0.0471753363865118];

function piecesValue(pieces, t) {
  let v = 0;
  for (const [a, b, p0, p1] of pieces) {
    const f = p0 + p1 * t;
    if (t > a && t < b) v += f; else if (t === a || t === b) v += 0.5 * f;
  }
  return v;
}
function exact(spec, theta, xs, R, I) {
  const nx = xs.length;
  if (spec.hermite !== undefined) {
    const m = spec.hermite, c = Math.cos(m * theta), sn = -Math.sin(m * theta);
    for (let j = 0; j < nx; j++) { const p = psiAt(m, xs[j]); R[j] = c * p; I[j] = sn * p; }
    return;
  }
  const th = theta + (spec.shift || 0);
  const t2 = ((th % (2 * PI)) + 2 * PI) % (2 * PI), sn = Math.sin(t2);
  if (Math.abs(sn) < 1e-9) {                                   // identity or reflection
    const sg = Math.cos(t2) > 0 ? 1 : -1;
    for (let j = 0; j < nx; j++) {
      const t = sg * xs[j];
      if (spec.pieces) { R[j] = piecesValue(spec.pieces, t); I[j] = 0; }
      else { const [al, be, k0] = spec.gauss; const z = cmul(k0, cexp(cx(-PI * (al.re * t * t) + 2 * PI * be.re * t, -PI * al.im * t * t + 2 * PI * be.im * t))); R[j] = z.re; I[j] = z.im; }
    }
    return;
  }
  const c = Math.cos(t2) / sn, cs = 1 / sn, A = csqrt(cx(1, -c));
  if (spec.gauss) {
    const [al, be, k0] = spec.gauss, P = cx(al.re, al.im - c), pre = cmul(cmul(A, k0), cdiv(cx(1, 0), csqrt(P)));
    for (let j = 0; j < nx; j++) {
      const u = xs[j], q = cx(be.re, be.im - u * cs), q2 = cmul(q, q), e = cdiv(cx(PI * q2.re, PI * q2.im), P);
      const z = cmul(pre, cexp(cx(e.re, e.im + PI * c * u * u))); R[j] = z.re; I[j] = z.im;
    }
    return;
  }
  for (let j = 0; j < nx; j++) {
    const u = xs[j]; let sr = 0, si = 0;
    for (const [a, b, p0, p1] of spec.pieces) {
      const osc = (Math.abs(c) * Math.max(Math.abs(a), Math.abs(b)) + Math.abs(u * cs)) * (b - a);
      const n = Math.ceil(osc) + 1, h = (b - a) / n;
      for (let k = 0; k < n; k++) {
        const mid = a + (k + 0.5) * h;
        for (let g = 0; g < 12; g++) {
          const t = mid + 0.5 * h * GL_X[g], ph = PI * (c * t * t - 2 * u * cs * t), w = 0.5 * h * GL_W[g] * (p0 + p1 * t);
          sr += w * Math.cos(ph); si += w * Math.sin(ph);
        }
      }
    }
    const z = cmul(cmul(A, cexp(cx(0, PI * c * u * u))), cx(sr, si)); R[j] = z.re; I[j] = z.im;
  }
}

/* coefficients <g, Psi_m>, m < M, from the values of g on [-12, 12] */
let quad = null;
function coefficients(g, M) {
  if (!quad || quad.P.length < M) {
    const n = 4801, xs = Float64Array.from({ length: n }, (_, j) => -12 + 24 * j / (n - 1));
    quad = { xs, P: hermiteRows(M, xs) };
  }
  const v = Float64Array.from(quad.xs, x => { const y = g(x); return isFinite(y) ? y : 0; });
  return Float64Array.from({ length: M }, (_, m) => { let s = 0; for (let j = 0; j < v.length; j++) s += v[j] * quad.P[m][j]; return s * 24 / (v.length - 1); });
}
/* sum_m e^{-i k_m theta} c_m rows[m] */
function series(c, k, rows, theta, R, I) {
  R.fill(0); I.fill(0);
  for (let m = 0; m < c.length; m++) {
    if (Math.abs(c[m]) < 1e-13) continue;
    const a = c[m] * Math.cos(k[m] * theta), b = -c[m] * Math.sin(k[m] * theta), row = rows[m];
    for (let j = 0; j < R.length; j++) { R[j] += a * row[j]; I[j] += b * row[j]; }
  }
}
return { psiAt, hermiteRows, compileExpr, SIGNALS, exact, coefficients, series };
})();
if (typeof module !== "undefined") module.exports = FrFT;

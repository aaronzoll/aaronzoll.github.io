/* Math shared by the DFT widgets: F x, the eigenvalue multiplicities, the parts G_lambda x,
   and the two eigenvector bases. Conventions: F[j,k] = omega^{-jk}/sqrt(N), eigenvalues in the
   order 1, -1, i, -i, and eigenvector number m has eigenvalue (-i)^m. */
const DFTMath = (function () {
  const EIG = [[1, 0], [-1, 0], [0, 1], [0, -1]];           // 1, -1, i, -i
  const ORDER_TO_EIG = [0, 3, 1, 2];                         // (-i)^m for m mod 4 -> index in EIG

  function multiplicities(N) {
    const m = Math.floor(N / 4), r = N % 4;
    return [[m + 1, m, m - 1, m], [m + 1, m, m, m], [m + 1, m + 1, m, m], [m + 1, m + 1, m, m + 1]][r];
  }
  // unitary DFT of complex vector (re, im)
  function dft(re, im, sign) {
    const N = re.length, Re = new Float64Array(N), Im = new Float64Array(N), s = sign || -1, c = 1 / Math.sqrt(N);
    for (let k = 0; k < N; k++) {
      let a = 0, b = 0;
      for (let n = 0; n < N; n++) {
        const t = s * 2 * Math.PI * ((n * k) % N) / N, cs = Math.cos(t), sn = Math.sin(t);
        a += re[n] * cs - im[n] * sn; b += re[n] * sn + im[n] * cs;
      }
      Re[k] = a * c; Im[k] = b * c;
    }
    return [Re, Im];
  }
  function reverse(v) { const N = v.length, o = new Float64Array(N); for (let n = 0; n < N; n++) o[n] = v[(N - n) % N]; return o; }
  // components y_lambda/2 = G_lambda x, in EIG order (1, -1, i, -i)
  function decompose(re, im) {
    const N = re.length, rr = reverse(re), ri = reverse(im);
    const er = new Float64Array(N), ei = new Float64Array(N), or = new Float64Array(N), oi = new Float64Array(N);
    for (let n = 0; n < N; n++) { er[n] = (re[n] + rr[n]) / 2; ei[n] = (im[n] + ri[n]) / 2; or[n] = (re[n] - rr[n]) / 2; oi[n] = (im[n] - ri[n]) / 2; }
    const [Er, Ei] = dft(er, ei), [Or, Oi] = dft(or, oi);
    const out = [0, 1, 2, 3].map(() => [new Float64Array(N), new Float64Array(N)]);
    for (let n = 0; n < N; n++) {
      out[0][0][n] = (er[n] + Er[n]) / 2; out[0][1][n] = (ei[n] + Ei[n]) / 2;
      out[1][0][n] = (er[n] - Er[n]) / 2; out[1][1][n] = (ei[n] - Ei[n]) / 2;
      out[2][0][n] = (or[n] + Oi[n]) / 2; out[2][1][n] = (oi[n] - Or[n]) / 2;   // x_o - i F x_o
      out[3][0][n] = (or[n] - Oi[n]) / 2; out[3][1][n] = (oi[n] + Or[n]) / 2;   // x_o + i F x_o
    }
    return out;
  }
  function hermiteFns(mmax, x) {
    const M = x.length, H = [];
    for (let m = 0; m <= mmax; m++) H.push(new Float64Array(M));
    for (let j = 0; j < M; j++) {
      H[0][j] = Math.pow(Math.PI, -0.25) * Math.exp(-x[j] * x[j] / 2);
      if (mmax >= 1) H[1][j] = Math.SQRT2 * x[j] * H[0][j];
      for (let m = 2; m <= mmax; m++) H[m][j] = Math.sqrt(2 / m) * x[j] * H[m - 1][j] - Math.sqrt((m - 1) / m) * H[m - 2][j];
    }
    return H;
  }
  function indexSet(N) { const o = []; for (let m = 0; m < N; m++) o.push(m); if (N % 2 === 0) o[N - 1] = N; return o; }
  // columns v_m(n) = sum_k Psi_m((n - kN)/sqrt(N))
  function sampledHermite(N, orders) {
    const mmax = Math.max.apply(null, orders);
    const K = Math.ceil((Math.sqrt(2 * mmax + 1) + 10) / Math.sqrt(2 * Math.PI) / Math.sqrt(N)) + 1;
    const pts = [];
    for (let k = -K; k <= K; k++) for (let n = 0; n < N; n++) pts.push(Math.sqrt(2 * Math.PI) * (n - k * N) / Math.sqrt(N));
    const H = hermiteFns(mmax, pts);
    return orders.map(m => { const v = new Float64Array(N); for (let i = 0; i < pts.length; i++) v[i % N] += H[m][i]; return v; });
  }
  // cyclic Jacobi eigen-decomposition of a symmetric matrix (array of rows)
  function jacobi(A0) {
    const n = A0.length, A = A0.map(r => Float64Array.from(r)), V = [];
    for (let i = 0; i < n; i++) { V.push(new Float64Array(n)); V[i][i] = 1; }
    for (let sweep = 0; sweep < 60; sweep++) {
      let off = 0;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += A[p][q] * A[p][q];
      if (off < 1e-26) break;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
        const apq = A[p][q];
        if (Math.abs(apq) < 1e-300) continue;
        const th = (A[q][q] - A[p][p]) / (2 * apq);
        const t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
        for (let k = 0; k < n; k++) { const akp = A[k][p], akq = A[k][q]; A[k][p] = c * akp - s * akq; A[k][q] = s * akp + c * akq; }
        for (let k = 0; k < n; k++) { const apk = A[p][k], aqk = A[q][k]; A[p][k] = c * apk - s * aqk; A[q][k] = s * apk + c * aqk; }
        for (let k = 0; k < n; k++) { const vkp = V[k][p], vkq = V[k][q]; V[k][p] = c * vkp - s * vkq; V[k][q] = s * vkp + c * vkq; }
      }
    }
    return { vals: A.map((r, i) => r[i]), vecs: V };   // eigenvector j is column j of V
  }
  function commutingS(N) {
    const S = []; for (let a = 0; a < N; a++) S.push(new Float64Array(N));
    for (let a = 0; a < N; a++) { S[a][a] += 2 * Math.cos(2 * Math.PI * a / N) - 4; S[a][(a + 1) % N] += 1; S[a][(a + N - 1) % N] += 1; }
    return S;
  }
  // orthonormal Hermite-like basis: S diagonalized on even / odd subspaces
  function hermiteLike(N) {
    const S = commutingS(N), cols = [];
    for (const parity of [0, 1]) {
      const B = [];                                     // orthonormal basis of the parity subspace
      for (let n = 0; n <= Math.floor(N / 2); n++) {
        const v = new Float64Array(N), m = (N - n) % N;
        if (m === n) { if (parity === 0) { v[n] = 1; B.push(v); } }
        else { v[n] = Math.SQRT1_2; v[m] = parity ? -Math.SQRT1_2 : Math.SQRT1_2; B.push(v); }
      }
      if (!B.length) continue;
      const SB = B.map(b => { const o = new Float64Array(N); for (let a = 0; a < N; a++) { let s = 0; for (let c = 0; c < N; c++) s += S[a][c] * b[c]; o[a] = s; } return o; });
      const R = B.map(bi => SB.map(sbj => { let s = 0; for (let a = 0; a < N; a++) s += bi[a] * sbj[a]; return s; }));
      const { vals, vecs } = jacobi(R);
      const idx = vals.map((v, i) => i).sort((i, j) => vals[j] - vals[i]);
      idx.forEach((c, r) => {
        const u = new Float64Array(N);
        for (let b = 0; b < B.length; b++) for (let a = 0; a < N; a++) u[a] += vecs[b][c] * B[b][a];
        cols.push({ m: 2 * r + parity, u });
      });
    }
    cols.sort((a, b) => a.m - b.m);
    const orders = cols.map(c => c.m), U = cols.map(c => c.u);
    const V = sampledHermite(N, orders);
    U.forEach((u, i) => { let d = 0; for (let a = 0; a < N; a++) d += u[a] * V[i][a]; if (d < 0) for (let a = 0; a < N; a++) u[a] = -u[a]; });
    return { U, orders };
  }
  function norm(re, im) { let s = 0; for (let i = 0; i < re.length; i++) s += re[i] * re[i] + (im ? im[i] * im[i] : 0); return Math.sqrt(s); }
  // ||F v - lambda v|| / ||v|| for real v and lambda = (-i)^m
  function eigResidual(v, m) {
    const N = v.length, [Re, Im] = dft(v, new Float64Array(N)), l = EIG[ORDER_TO_EIG[((m % 4) + 4) % 4]];
    let s = 0; for (let n = 0; n < N; n++) { const dr = Re[n] - l[0] * v[n], di = Im[n] - l[1] * v[n]; s += dr * dr + di * di; }
    return Math.sqrt(s) / Math.max(norm(v), 1e-300);
  }
  return { EIG, ORDER_TO_EIG, multiplicities, dft, reverse, decompose, hermiteFns, indexSet, sampledHermite, jacobi, hermiteLike, norm, eigResidual };
})();
if (typeof module !== "undefined") module.exports = DFTMath;

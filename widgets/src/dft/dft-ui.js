/* Drawing helpers shared by the DFT widgets. */
const UI = (function () {
  "use strict";
  const INK = '#37474f', IMAG = '#b30000';
  // eigenvalues 1, -1, i, -i
  const COLOR = ['#0000b3', '#cc6600', '#007a5e', '#8a2a8a'], NAME = ['1', '−1', 'i', '−i'];
  const LAM = ['1', '−1', '<i>i</i>', '−<i>i</i>'];
  const NS = 'http://www.w3.org/2000/svg';
  const $ = id => document.getElementById(id);

  function svg(parent, tag, attrs, text) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (text != null) n.textContent = text;
    parent.appendChild(n);
    return n;
  }
  const path = pts => 'M' + pts.map(p => p[0].toFixed(2) + ',' + p[1].toFixed(2)).join('L');

  const rgb = h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16));
  const mix = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);
  // color of a phase; the four eigenvalue colors sit at 1, i, -1, -i
  const WHEEL = [COLOR[0], COLOR[2], COLOR[1], COLOR[3]].map(rgb);
  function phase(arg) {
    const t = ((arg / (2 * Math.PI)) % 1 + 1) % 1 * 4, k = Math.floor(t) % 4, f = t - Math.floor(t);
    return mix(WHEEL[k], WHEEL[(k + 1) % 4], f * f * (3 - 2 * f));
  }
  const css = c => 'rgb(' + c.map(Math.round).join(',') + ')';

  // paint a rows x cols array of colors on a canvas, one pixel per entry
  function pixels(canvas, rows, cols, colorAt) {
    canvas.width = cols; canvas.height = rows;
    const g = canvas.getContext('2d'), im = g.createImageData(cols, rows);
    for (let r = 0, k = 0; r < rows; r++) for (let c = 0; c < cols; c++, k += 4) {
      const v = colorAt(r, c);
      im.data[k] = v[0]; im.data[k + 1] = v[1]; im.data[k + 2] = v[2]; im.data[k + 3] = 255;
    }
    g.putImageData(im, 0, 0);
  }

  /* A plot that fills its svg. o: x (values), y ([lo, hi]), ticks ([value, label]), curves
     ({ x, v, color, dash, stems, width }), names ([text, color]). Returns the scales. */
  function plot(node, o) {
    node.textContent = '';
    const W = node.clientWidth, H = node.clientHeight, L = o.left == null ? 14 : o.left, R = o.right == null ? 14 : o.right;
    const T = 12, B = o.ticks ? 28 : 12;
    const x0 = o.x[0], x1 = o.x[o.x.length - 1], y0 = o.y[0], y1 = o.y[1];
    const X = v => L + (W - L - R) * (v - x0) / (x1 - x0), Y = v => T + (H - T - B) * (y1 - v) / (y1 - y0);
    svg(node, 'line', { 'class': 'grid', x1: L, x2: W - R, y1: Y(0), y2: Y(0) });
    (o.ticks || []).forEach(t => svg(node, 'text', { x: X(t[0]), y: H - 8, 'text-anchor': 'middle' }, t[1]));
    o.curves.forEach(c => {
      const xs = c.x || o.x, pts = Array.from(c.v, (v, k) => [X(xs[k]), Y(Math.max(y0, Math.min(y1, v)))]);
      if (c.stems) {
        const wide = (W - L - R) / pts.length, z = Y(0);
        svg(node, 'path', { d: pts.map(p => 'M' + p[0].toFixed(1) + ',' + z.toFixed(1) + 'V' + p[1].toFixed(1)).join(''), stroke: c.color, 'stroke-width': Math.min(1.75, wide / 3), 'stroke-opacity': .55 });
        pts.forEach(p => svg(node, 'circle', { cx: p[0], cy: p[1], r: Math.max(1.4, Math.min(4.5, wide / 3)), fill: c.color }));
      } else svg(node, 'path', { d: path(pts), fill: 'none', stroke: c.color, 'stroke-width': c.width || 2, 'stroke-linejoin': 'round', 'stroke-dasharray': c.dash || 'none' });
    });
    (o.names || []).forEach((n, k) => svg(node, 'text', { 'class': 'name', x: W - R, y: 22 + 20 * k, 'text-anchor': 'end', style: 'fill:' + n[1] }, n[0]));
    return { X, Y, inv: px => x0 + (x1 - x0) * (px - L) / (W - L - R), invY: py => y1 - (y1 - y0) * (py - T) / (H - T - B) };
  }

  // call f(x, y, first) with positions relative to the node while the pointer is down
  function drag(node, f) {
    const go = (e, first) => { const r = node.getBoundingClientRect(); f(e.clientX - r.left, e.clientY - r.top, first, r); };
    node.addEventListener('pointerdown', e => { node.setPointerCapture(e.pointerId); go(e, true); });
    node.addEventListener('pointermove', e => { if (e.buttons) go(e, false); });
  }

  // redraw on resize, and report the height to the page (_layouts/widget.html)
  function start(draw) {
    let w = 0;
    const layout = () => {
      if (document.documentElement.clientWidth !== w) { w = document.documentElement.clientWidth; draw(); }
      try { parent.postMessage({ embedHeight: Math.ceil(document.querySelector('.w-plate').getBoundingClientRect().height) }, '*'); } catch (e) {}
    };
    layout();
    new ResizeObserver(layout).observe(document.querySelector('.w-plate'));
  }

  const num = (v, d) => { const s = v.toFixed(d == null ? 3 : d); return (/^-0\.?0*$/.test(s) ? s.slice(1) : s).replace('-', '−'); };
  const complex = (re, im, d) => num(re, d) + (num(im, d)[0] === '−' ? ' − ' : ' + ') + num(Math.abs(im), d) + '<i>i</i>';

  return { INK, IMAG, COLOR, NAME, LAM, $, svg, path, rgb, mix, phase, css, pixels, plot, drag, start, num, complex };
})();

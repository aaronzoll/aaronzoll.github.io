/* ===========================================================================
   couch-preview.js — the Gallery thumbnail for the optimal-couch widget, drawn
   from the widget's own math (widgets/src/couch/sofa-math.js) instead of a
   hardcoded png/gif. Shows the optimal (three-phase) sofa for a hallway turning
   by 125 degrees; hovering plays the enter -> turn -> exit motion.
   ========================================================================= */
(function () {
  "use strict";

  function init() {
    var wrap = document.getElementById("couch-gallery-preview");
    var canvas = document.getElementById("couch-preview-canvas");
    var fallback = document.getElementById("couch-preview-fallback");
    if (!wrap || !canvas || typeof Sofa === "undefined") return;

    var THETA = 125 * Math.PI / 180; // turning angle of the hallway
    var ctx = canvas.getContext("2d");
    var dpr = window.devicePixelRatio || 1;
    var SIZE = 640;
    canvas.width = SIZE * dpr;
    canvas.height = SIZE * dpr;
    ctx.scale(dpr, dpr);

    var shape = null, xform = null, tau = 0, playing = false, rafId = null, lastT = null;

    // Two different hallway lengths: VIEW_LEN sizes the camera (tight crop on
    // just the turn), DRAW_LEN is deliberately much longer so the hallway
    // polygon bleeds past the frame edges instead of showing a dead-end wall.
    var VIEW_LEN = 1.3, DRAW_LEN = VIEW_LEN + 18;

    function corridorPolyMath(sh, len) {
      var O = [Math.tan(sh.theta / 2), 1];
      var edx = Math.cos(sh.theta), edy = -Math.sin(sh.theta);
      return [[-len, 1], O, [O[0] + len * edx, O[1] + len * edy], [len * edx, len * edy], [0, 0], [-len, 0]];
    }

    // t in [0,1] covers the slide in, the turn, and the slide out
    function couchVertsMath(sh, t) {
      var P = sh.pose(3 * t);
      return sh.poly.map(function (z) { return sh.apply(P, z); });
    }

    function computeTransform(sh) {
      var pts = corridorPolyMath(sh, VIEW_LEN).slice();
      for (var k = 0; k <= 24; k++) pts = pts.concat(couchVertsMath(sh, k / 24));
      var x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
        if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
      }
      var m = 0.12; x0 -= m; x1 += m; y0 -= m; y1 += m;
      var scale = Math.min(SIZE / (x1 - x0), SIZE / (y1 - y0));
      return { scale: scale, ox: (SIZE - scale * (x0 + x1)) / 2, oy: (SIZE + scale * (y0 + y1)) / 2 };
    }

    function toScreen(p) { return [xform.ox + xform.scale * p[0], xform.oy - xform.scale * p[1]]; }

    function drawPoly(pts, fill, stroke, lineWidth) {
      ctx.beginPath();
      var p0 = toScreen(pts[0]);
      ctx.moveTo(p0[0], p0[1]);
      for (var i = 1; i < pts.length; i++) { var p = toScreen(pts[i]); ctx.lineTo(p[0], p[1]); }
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.lineWidth = lineWidth; ctx.strokeStyle = stroke; ctx.stroke(); }
    }

    // Canvas can't use var(), so each color is read off the shared palette at
    // runtime; the fallbacks only apply if palette.css failed to load.
    function paletteColor(name, fallback) {
      return getComputedStyle(document.documentElement)
        .getPropertyValue(name).trim() || fallback;
    }

    var GROUND    = paletteColor('--color-cream', '#faf9f6');
    var CORRIDOR  = paletteColor('--color-cream-deep', '#f0ece3');
    var EDGE      = paletteColor('--color-ink', '#37474f');
    var SOFA_RGB  = '204, 102, 0'; // the three-phase color in the widget

    function render() {
      ctx.clearRect(0, 0, SIZE, SIZE);
      ctx.fillStyle = GROUND;
      ctx.fillRect(0, 0, SIZE, SIZE);
      drawPoly(corridorPolyMath(shape, DRAW_LEN), CORRIDOR, EDGE, 2.5);
      drawPoly(couchVertsMath(shape, tau), 'rgba(' + SOFA_RGB + ', 0.45)', 'rgb(' + SOFA_RGB + ')', 2.5);
    }

    var PAUSE_MS = 650; // hold at the end of the exit slide before looping back
    var pausedAt = null;

    function step(t) {
      if (!playing) { rafId = null; return; }
      if (lastT == null) lastT = t;
      var dt = Math.min(0.05, (t - lastT) / 1000);
      lastT = t;

      if (pausedAt != null) {
        if (t - pausedAt >= PAUSE_MS) { pausedAt = null; tau = 0; render(); }
      } else {
        tau += dt * 0.24;
        if (tau >= 1) { tau = 1; pausedAt = t; }
        render();
      }
      rafId = requestAnimationFrame(step);
    }

    // Every other card's hover effect is a plain 0.25s CSS zoom on a still
    // image. Starting the sofa's motion on the same instant as that CSS
    // transition made the couch read as an abrupt cut instead of the same
    // slow "expand" — so let the zoom finish first, then start the slide.
    var START_DELAY_MS = 260;
    var startTimer = null;

    function start() {
      if (!shape || playing || startTimer) return;
      startTimer = setTimeout(function () {
        startTimer = null;
        playing = true; lastT = null; pausedAt = null;
        rafId = requestAnimationFrame(step);
      }, START_DELAY_MS);
    }
    function stop() {
      if (startTimer) { clearTimeout(startTimer); startTimer = null; }
      playing = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
      tau = 0;
      pausedAt = null;
      if (shape) render();
    }

    var link = wrap.closest("a");
    link.addEventListener("mouseenter", start);
    link.addEventListener("mouseleave", stop);
    link.addEventListener("focus", start);
    link.addEventListener("blur", stop);

    // Touch devices have no hover: the gallery's tap-to-reveal script (see
    // custom_js) toggles an "is-revealed" class on first tap instead. Mirror
    // that here so the animation plays then too, rather than only reacting
    // to mouse events.
    new MutationObserver(function () {
      if (link.classList.contains("is-revealed")) start(); else stop();
    }).observe(link, { attributes: true, attributeFilter: ["class"] });

    // Deferred so it never blocks first paint of the gallery.
    setTimeout(function () {
      try {
        shape = Sofa.build(THETA);
        xform = computeTransform(shape);
        render();
        canvas.hidden = false;
        if (fallback) fallback.style.display = "none";
      } catch (e) {
        console.error("couch preview generation failed, keeping static fallback image", e);
      }
    }, 0);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

---
layout: splash
title: "The Discrete Fourier Transform"
permalink: /widgets/dft/
header:
  overlay_color: "#fff"
  overlay_filter: "rgba(0, 0, 0, 0.15)"
  overlay_image: "/assets/images/dft_banner.png"
custom_js: |
  <script>particlesJS.load('particles-js', '/assets/particles.json', function() {
    console.log('callback - particles.js config loaded');
  });</script>
  <script src="/assets/js/particles.js"></script>
  <script>
    // On touch devices, :hover can't be relied on to reveal the caption, so the
    // first tap reveals it (without navigating) and a second tap follows the link.
    (function () {
      var isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
      if (!isTouch) return;

      document.querySelectorAll('.demo-picture').forEach(function (picture) {
        var link = picture.closest('a');
        if (!link) return;

        link.addEventListener('click', function (e) {
          if (!picture.classList.contains('is-revealed')) {
            e.preventDefault();
            document.querySelectorAll('.demo-picture.is-revealed').forEach(function (other) {
              other.classList.remove('is-revealed');
            });
            picture.classList.add('is-revealed');
          }
        });
      });

      document.addEventListener('click', function (e) {
        if (!e.target.closest('.demo-picture')) {
          document.querySelectorAll('.demo-picture.is-revealed').forEach(function (other) {
            other.classList.remove('is-revealed');
          });
        }
      });
    })();
  </script>

---

<style>
  /* The formulas sit at the right end of the banner; blank board fills the left */
  .page__hero--overlay { background-position: right center; }
  /* Laptops: slide the formulas right, clear of the title */
  @media (max-width: 1500px) {
    .page__hero--overlay { background-position: right calc((100vw - 1500px) / 2) center; }
  }
  /* Tablets and phones: no room beside the title, so show blank board */
  @media (max-width: 1000px) {
    .page__hero--overlay { background-position: left center; }
  }

  .page__content {
    max-width: 1200px;
    margin-inline: auto;
    padding-inline: 0.5rem;
  }

  .bubble { padding: 1.25rem 1.5rem; }

  /* ── Demo bubble grid (same cards as the home page and widgets.markdown) ── */
  .demo-bubble-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 1rem;
    align-items: start;
  }

  .demo-bubble-grid > .bubble { margin-bottom: 0; }

  .demo-title {
    font-weight: 600;
    font-size: 0.95rem;
    margin-top: 0;
    margin-bottom: 0.6rem;
  }

  .demo-picture {
    position: relative;
    width: 100%;
    margin-top: 0.9rem;
    aspect-ratio: 47 / 27;
    box-shadow: inset 2px 2px 6px rgba(255,255,255,0.6),
                inset -2px -2px 6px rgba(0,0,0,0.2),
                0 4px 8px rgba(0,0,0,0.3);
    background: linear-gradient(to bottom right, var(--color-wood-gradient), var(--color-wood));
    padding: 8px;
    outline: 5px ridge var(--color-wood-deep);
    box-sizing: border-box;
    overflow: hidden;
    container-type: inline-size;
  }

  .demo-picture img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  .demo-overlay {
    position: absolute;
    inset: 8px;
    background: rgba(255, 255, 255, 0.88);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0.7rem 0.85rem;
    opacity: 0;
    transition: opacity 0.2s ease;
    pointer-events: none;
  }

  @media (hover: hover) and (pointer: fine) {
    .demo-picture:hover .demo-overlay { opacity: 1; }
  }

  .demo-picture.is-revealed .demo-overlay { opacity: 1; }

  .demo-overlay p {
    font-size: 0.9rem;
    font-size: clamp(0.85rem, 3.4cqw, 0.95rem);
    line-height: 1.45;
    color: #2a2a2a;
    margin: 0;
    text-align: center;
    overflow: hidden;
  }

  .notes-btn {
    display: inline-block;
    padding: 0.3rem 0.85rem;
    font-size: 0.8rem;
    font-weight: 500;
    letter-spacing: 0.03em;
    color: var(--color-slate);
    background: var(--color-slate-btn-bg);
    border: 1px solid var(--color-slate-btn-border);
    border-radius: 4px;
    text-decoration: none;
  }

  .notes-btn:hover {
    background: var(--color-slate-btn-bg-hover);
    border-color: var(--color-slate-btn-border-hover);
    color: var(--color-slate);
    text-decoration: none;
  }

  @media (max-width: 600px) {
    .bubble { padding: 1rem; border-radius: 10px; }
    .demo-bubble-grid { grid-template-columns: 1fr; }
  }
</style>

<div class="bubble">
  <h4><strong>Overview</strong></h4>
  <p>The Fourier transform takes a signal and returns its spectrum. Usually the two look nothing alike, but a few special signals come back unchanged, up to a constant. That is, they are <em>eigenvectors</em> of the transform. Which constants can occur, how many eigenvectors are there for each, and what do they look like?</p>
  <p>These eight widgets answer those questions, first for the discrete Fourier transform (DFT) as a matrix, then for its fractional powers, and finally for images. Each comes with a short write-up of the theory. They build on one another, so I suggest starting from the top, but feel free to jump to whichever picture you like. The details and proofs are in the lecture notes.</p>
  <a class="notes-btn" href="/widgets/dft_lecture_notes.pdf" target="_blank">Lecture Notes</a>
</div>

<div class="demo-bubble-grid">

  <div class="bubble demo-bubble">
    <div class="demo-title">The DFT Matrix and Its Powers</div>
    <a href="/widgets/dft-matrix/">
      <div class="demo-picture">
        <img src="/widgets/images/dft-matrix_img.png" alt="The DFT Matrix and Its Powers">
        <div class="demo-overlay">
          <p>Color a matrix by the phase of its entries. Square it, cube it, and by the fourth power it is the identity. That alone leaves room for only four eigenvalues.</p>
        </div>
      </div>
    </a>
  </div>

  <div class="bubble demo-bubble">
    <div class="demo-title">Splitting a Signal into DFT Eigenvectors</div>
    <a href="/widgets/dft-split/">
      <div class="demo-picture">
        <img src="/widgets/images/dft-split_img.png" alt="Splitting a Signal into DFT Eigenvectors">
        <div class="demo-overlay">
          <p>Every signal is a sum of four eigenvectors of the Fourier transform, one per eigenvalue. Draw your own and watch it split, then click a part to transform it alone.</p>
        </div>
      </div>
    </a>
  </div>

  <div class="bubble demo-bubble">
    <div class="demo-title">Eigenvalue Multiplicities of the DFT</div>
    <a href="/widgets/dft-multiplicities/">
      <div class="demo-picture">
        <img src="/widgets/images/dft-multiplicities_img.png" alt="Eigenvalue Multiplicities of the DFT">
        <div class="demo-overlay">
          <p>Four eigenvalues share \(N\) eigenvectors, almost evenly. Drag \(N\) and watch a pattern repeat every four steps, courtesy of a sum evaluated by Gauss.</p>
        </div>
      </div>
    </a>
  </div>

  <div class="bubble demo-bubble">
    <div class="demo-title">Eigenvectors of the DFT</div>
    <a href="/widgets/dft-eigenvectors/">
      <div class="demo-picture">
        <img src="/widgets/images/dft-eigenvectors_img.png" alt="Eigenvectors of the DFT">
        <div class="demo-overlay">
          <p>Sample a Hermite function at just the right spacing, wrap it around, and out comes an exact eigenvector. Compare this basis with an orthonormal one.</p>
        </div>
      </div>
    </a>
  </div>

  <div class="bubble demo-bubble">
    <div class="demo-title">The Fractional Fourier Transform</div>
    <a href="/widgets/fractional-fourier/">
      <div class="demo-picture">
        <img src="/widgets/images/fractional-fourier_img.png" alt="The Fractional Fourier Transform">
        <div class="demo-overlay">
          <p>What is half of a Fourier transform? Rotate a signal through every angle between itself and its reflection, or type in a formula of your own.</p>
        </div>
      </div>
    </a>
  </div>

  <div class="bubble demo-bubble">
    <div class="demo-title">Eigenspaces of the Fractional Fourier Transform</div>
    <a href="/widgets/fractional-eigenspaces/">
      <div class="demo-picture">
        <img src="/widgets/images/fractional-eigenspaces_img.png" alt="Eigenspaces of the Fractional Fourier Transform">
        <div class="demo-overlay">
          <p>Change the angle, and the four eigenvalues become two, six, or eight. See which Hermite functions share an eigenvalue, and how much of the signal each one holds.</p>
        </div>
      </div>
    </a>
  </div>

  <div class="bubble demo-bubble">
    <div class="demo-title">The 2D Discrete Fourier Transform of an Image</div>
    <a href="/widgets/dft2d/">
      <div class="demo-picture">
        <img src="/widgets/images/dft2d_img.png" alt="The 2D Discrete Fourier Transform of an Image">
        <div class="demo-overlay">
          <p>Transform a picture by transforming its columns, then its rows. Draw on it, or upload your own, and split it into four images that are their own transforms.</p>
        </div>
      </div>
    </a>
  </div>

  <div class="bubble demo-bubble">
    <div class="demo-title">Eigen-images of the 2D DFT</div>
    <a href="/widgets/dft2d-eigen-images/">
      <div class="demo-picture">
        <img src="/widgets/images/dft2d-eigen-images_img.png" alt="Eigen-images of the 2D DFT">
        <div class="demo-overlay">
          <p>Some pictures are their own Fourier transform, up to a constant. Browse grids, rings, petals, and stripes, a few of which look suspiciously like orbitals.</p>
        </div>
      </div>
    </a>
  </div>

</div>

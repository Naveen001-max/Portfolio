/* ============================================================
   SCENIC JOURNEY CANVAS
   A fixed, full-page 2D canvas painting a day-cycle landscape —
   dawn at the top of the page, drifting through day, golden hour,
   dusk, and night by the time you reach the footer. Pure canvas,
   no external libraries, so it never blocks or breaks the page.
   ============================================================ */
(function () {
  const canvas = document.getElementById('scenic');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let W = 0, H = 0, DPR = Math.min(window.devicePixelRatio || 1, 2);
  let progress = 0; // 0 = top of page (dawn), 1 = bottom (night)
  let stars = [];
  let clouds = [];

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * DPR;
    canvas.height = H * DPR;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    buildStars();
    buildClouds();
  }

  function buildStars() {
    stars = [];
    const count = W < 760 ? 60 : 130;
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * W,
        y: Math.random() * H * 0.65,
        r: Math.random() * 1.4 + 0.3,
        phase: Math.random() * Math.PI * 2,
        speed: 0.5 + Math.random() * 1.2
      });
    }
  }

  function buildClouds() {
    clouds = [];
    const count = W < 760 ? 3 : 5;
    for (let i = 0; i < count; i++) {
      clouds.push({
        x: Math.random() * W,
        y: H * (0.1 + Math.random() * 0.28),
        scale: 0.6 + Math.random() * 1.1,
        speed: 4 + Math.random() * 6
      });
    }
  }

  function updateProgress() {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
  }

  // Time-of-day keyframes: [position, topColor, horizonColor, sunMoonColor, mountainTint]
  const KEYFRAMES = [
    { p: 0.00, top: [20, 28, 64],  horizon: [255, 170, 120], body: [255, 214, 140], mtn: [40, 32, 48], isNight: false },
    { p: 0.25, top: [60, 130, 210], horizon: [180, 220, 240], body: [255, 244, 214], mtn: [58, 72, 96],  isNight: false },
    { p: 0.50, top: [40, 70, 130],  horizon: [255, 150, 90],  body: [255, 196, 110], mtn: [48, 40, 58],  isNight: false },
    { p: 0.72, top: [30, 24, 60],   horizon: [150, 80, 120],  body: [230, 190, 220], mtn: [30, 22, 42],  isNight: false },
    { p: 1.00, top: [6, 8, 22],     horizon: [18, 22, 46],    body: [220, 224, 240], mtn: [10, 10, 20],  isNight: true },
  ];

  function lerp(a, b, t) { return a + (b - a) * t; }
  function lerpColor(c1, c2, t) {
    return [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)];
  }
  function rgb(c, alpha) {
    return alpha === undefined ? `rgb(${c[0]|0},${c[1]|0},${c[2]|0})` : `rgba(${c[0]|0},${c[1]|0},${c[2]|0},${alpha})`;
  }

  function sampleSky(p) {
    for (let i = 0; i < KEYFRAMES.length - 1; i++) {
      const a = KEYFRAMES[i], b = KEYFRAMES[i + 1];
      if (p >= a.p && p <= b.p) {
        const t = (p - a.p) / (b.p - a.p);
        return {
          top: lerpColor(a.top, b.top, t),
          horizon: lerpColor(a.horizon, b.horizon, t),
          body: lerpColor(a.body, b.body, t),
          mtn: lerpColor(a.mtn, b.mtn, t),
          night: lerp(a.isNight ? 1 : 0, b.isNight ? 1 : 0, t)
        };
      }
    }
    const last = KEYFRAMES[KEYFRAMES.length - 1];
    return { top: last.top, horizon: last.horizon, body: last.body, mtn: last.mtn, night: 1 };
  }

  function drawMountainRange(baseY, amp, seedOffset, color, alpha) {
    ctx.beginPath();
    ctx.moveTo(0, H);
    const points = 7;
    for (let i = 0; i <= points; i++) {
      const x = (i / points) * W;
      const y = baseY - Math.abs(Math.sin(i * 1.7 + seedOffset) * amp) - Math.abs(Math.cos(i * 0.9 + seedOffset * 1.3) * amp * 0.5);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fillStyle = rgb(color, alpha);
    ctx.fill();
  }

  function draw(now) {
    ctx.clearRect(0, 0, W, H);
    const sky = sampleSky(progress);

    // sky gradient
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, rgb(sky.top));
    grad.addColorStop(0.65, rgb(lerpColor(sky.top, sky.horizon, 0.6)));
    grad.addColorStop(1, rgb(sky.horizon));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // stars (fade in at night)
    if (sky.night > 0.15) {
      const starAlpha = Math.min(1, (sky.night - 0.15) / 0.5);
      stars.forEach((s) => {
        const tw = reduceMotion ? 1 : 0.55 + 0.45 * Math.sin(now * 0.001 * s.speed + s.phase);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${(starAlpha * tw).toFixed(3)})`;
        ctx.fill();
      });
    }

    // sun / moon arc: travels left -> high -> right as progress goes 0 -> 1
    const arcX = W * (0.12 + progress * 0.76);
    const arcHeight = H * 0.62;
    const arcY = H * 0.78 - Math.sin(progress * Math.PI) * arcHeight;
    const bodyR = W < 760 ? 26 : 38;
    ctx.save();
    ctx.shadowColor = rgb(sky.body, 0.9);
    ctx.shadowBlur = sky.night > 0.5 ? 18 : 40;
    ctx.beginPath();
    ctx.arc(arcX, arcY, bodyR, 0, Math.PI * 2);
    ctx.fillStyle = rgb(sky.body);
    ctx.fill();
    ctx.restore();
    if (sky.night > 0.5) {
      // simple moon crater shading
      ctx.beginPath();
      ctx.arc(arcX - bodyR * 0.3, arcY - bodyR * 0.2, bodyR * 0.22, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(160,160,180,0.35)';
      ctx.fill();
    }

    // drifting clouds (only visible while sky is bright enough)
    const cloudAlpha = Math.max(0, 1 - sky.night * 1.3);
    if (cloudAlpha > 0.05 && !reduceMotion) {
      clouds.forEach((c) => {
        c.x += c.speed * 0.016;
        if (c.x - 120 * c.scale > W) c.x = -120 * c.scale;
        drawCloud(c.x, c.y, c.scale, cloudAlpha * 0.55);
      });
    }

    // mountain parallax layers (shift gently with scroll for depth)
    const parallax = progress * 60;
    ctx.save();
    ctx.translate(-parallax * 0.3, 0);
    drawMountainRange(H * 0.82, H * 0.16, 1.1, lerpColor(sky.mtn, [0, 0, 0], 0.1), 0.55);
    ctx.restore();

    ctx.save();
    ctx.translate(-parallax * 0.6, 0);
    drawMountainRange(H * 0.88, H * 0.12, 3.4, lerpColor(sky.mtn, [0, 0, 0], 0.35), 0.75);
    ctx.restore();

    ctx.save();
    ctx.translate(-parallax, 0);
    drawMountainRange(H * 0.95, H * 0.08, 6.2, lerpColor(sky.mtn, [0, 0, 0], 0.6), 0.95);
    ctx.restore();
  }

  function drawCloud(x, y, scale, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, 46, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(-30, 6, 30, 13, 0, 0, Math.PI * 2);
    ctx.ellipse(32, 6, 34, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function loop(now) {
    draw(now || 0);
    requestAnimationFrame(loop);
  }

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('scroll', updateProgress, { passive: true });
  resize();
  updateProgress();
  requestAnimationFrame(loop);
})();

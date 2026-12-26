/* ============================================================
   UI MOTION PRIMITIVES
   Small, reusable interaction behaviors used across the page.
   ============================================================ */
window.UI = (function () {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- magnetic buttons ---------- */
  function initMagnetic(selector = '[data-magnetic]', strength = 0.35) {
    if (reduceMotion) return;
    document.querySelectorAll(selector).forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * strength;
        const y = (e.clientY - r.top - r.height / 2) * strength;
        el.style.transform = `translate(${x}px, ${y}px)`;
      });
      el.addEventListener('mouseleave', () => { el.style.transform = 'translate(0,0)'; });
    });
  }

  /* ---------- velocity tilt (3D card tilt reacting to pointer) ---------- */
  function initTilt(selector = '[data-tilt]', max = 10) {
    if (reduceMotion) return;
    document.querySelectorAll(selector).forEach((el) => {
      const inner = el.querySelector('.tilt-inner') || el;
      let raf = null;
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        if (raf) cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          inner.style.transform = `rotateY(${px * max * 2}deg) rotateX(${-py * max * 2}deg) scale(1.02)`;
        });
      });
      el.addEventListener('mouseleave', () => {
        inner.style.transform = 'rotateY(0deg) rotateX(0deg) scale(1)';
      });
    });
  }

  /* ---------- pill glide (sliding background indicator) ---------- */
  function initPillGlide(container, glideEl, activeSelector = '.active') {
    if (!container || !glideEl) return null;
    function move(target) {
      if (!target) return;
      const cr = container.getBoundingClientRect();
      const tr = target.getBoundingClientRect();
      glideEl.style.width = tr.width + 'px';
      glideEl.style.transform = `translateX(${tr.left - cr.left - 4}px)`;
    }
    const current = container.querySelector(activeSelector);
    requestAnimationFrame(() => move(current));
    window.addEventListener('resize', () => move(container.querySelector(activeSelector)));
    return { move };
  }

  /* ---------- animated counters ---------- */
  function initCounters(selector = '.counter') {
    const els = document.querySelectorAll(selector);
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.dataset.target, 10) || 0;
        const dur = 1100;
        const start = performance.now();
        function tick(now) {
          const p = Math.min(1, (now - start) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(eased * target);
          if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
        obs.unobserve(el);
      });
    }, { threshold: 0.5 });
    els.forEach((el) => obs.observe(el));
  }

  /* ---------- liquid morph full-screen transition ----------
     IMPORTANT: `openedWindow` must be a window handle already created
     synchronously inside the click handler (window.open called directly
     on click), otherwise popup blockers silently kill it. */
  function liquidLaunch(url, name, originEl, openedWindow) {
    const morph = document.getElementById('morph');
    const path = document.getElementById('morphPath');
    const label = document.getElementById('morphLabel');
    if (!morph || reduceMotion) {
      if (openedWindow) { openedWindow.location.href = url; } else { window.open(url, '_blank', 'noopener'); }
      return;
    }
    const rect = originEl ? originEl.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
    const ox = ((rect.left + rect.width / 2) / innerWidth) * 100;
    const oy = ((rect.top + rect.height / 2) / innerHeight) * 100;

    label.textContent = name ? `Opening ${name}…` : 'Opening…';
    morph.classList.add('active');

    let frame = 0;
    const totalFrames = 36;
    function drawBlob(progress) {
      const maxR = 150;
      const r = progress * maxR;
      const points = 10;
      let d = '';
      for (let i = 0; i <= points; i++) {
        const ang = (i / points) * Math.PI * 2;
        const wobble = 1 + Math.sin(ang * 3 + progress * 10) * 0.08 * progress;
        const x = ox + Math.cos(ang) * r * wobble;
        const y = oy + Math.sin(ang) * r * wobble;
        d += (i === 0 ? 'M' : 'L') + x.toFixed(2) + ',' + y.toFixed(2) + ' ';
      }
      d += 'Z';
      path.setAttribute('d', d);
    }

    function step() {
      frame++;
      const p = Math.min(1, frame / totalFrames);
      drawBlob(p * p < 1 ? Math.min(1, p * 1.15) : 1);
      if (frame < totalFrames) {
        requestAnimationFrame(step);
      } else {
        if (openedWindow) { openedWindow.location.href = url; } else { window.open(url, '_blank', 'noopener'); }
        setTimeout(() => {
          morph.classList.remove('active');
          path.setAttribute('d', 'M0,100 L0,100 L100,100 L100,100 Z');
        }, 500);
      }
    }
    requestAnimationFrame(step);
  }

  return { initMagnetic, initTilt, initPillGlide, initCounters, liquidLaunch };
})();

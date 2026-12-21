(function () {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(hover: none), (max-width: 860px)').matches;

  /* ---------------- boot sequence ---------------- */
  const boot = document.getElementById('boot');
  const bootPct = document.getElementById('bootPct');
  let pct = 0;
  const bootTimer = setInterval(() => {
    pct = Math.min(100, pct + Math.floor(Math.random() * 22) + 14);
    bootPct.textContent = pct + '%';
    if (pct >= 100) {
      clearInterval(bootTimer);
      setTimeout(() => boot.classList.add('hide'), 160);
    }
  }, 70);
  // Safety net in case the interval above is throttled by the browser
  window.addEventListener('load', () => {
    setTimeout(() => boot.classList.add('hide'), 1400);
  });

  /* ---------------- custom cursor ---------------- */
  if (!isTouch) {
    const dot = document.querySelector('.cursor-dot');
    const ring = document.querySelector('.cursor-ring');
    let mx = 0, my = 0, rx = 0, ry = 0;
    window.addEventListener('pointermove', (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%,-50%)`;
    });
    (function loop() {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%)`;
      requestAnimationFrame(loop);
    })();
    document.querySelectorAll('a, button, input, textarea, [data-reveal] .proj-card').forEach(() => {});
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest('a, button, input, textarea')) ring.classList.add('active');
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest('a, button, input, textarea')) ring.classList.remove('active');
    });
  }

  /* ---------------- nav scroll state + burger ---------------- */
  const nav = document.getElementById('nav');
  const navLinks = document.getElementById('navLinks');
  const burger = document.getElementById('navBurger');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  burger.addEventListener('click', () => navLinks.classList.toggle('open'));
  navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => navLinks.classList.remove('open')));

  /* ---------------- scrollspy ---------------- */
  const sections = ['hero', 'about', 'skills', 'projects', 'certs', 'contact'];
  const navAnchors = document.querySelectorAll('[data-nav]');
  const spyObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navAnchors.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + id));
      }
    });
  }, { rootMargin: '-45% 0px -45% 0px' });
  sections.forEach(id => {
    const el = document.getElementById(id);
    if (el) spyObserver.observe(el);
  });

  /* ---------------- reveal on scroll ---------------- */
  const revealEls = document.querySelectorAll('[data-reveal]');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        entry.target.querySelectorAll('.bar').forEach(b => b.classList.add('in'));
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach(el => revealObserver.observe(el));

  /* ---------------- live HUD clock (IST) ---------------- */
  const clockEl = document.getElementById('clock');
  function tickClock() {
    if (!clockEl) return;
    const now = new Date();
    const ist = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
    const hh = String(ist.getHours()).padStart(2, '0');
    const mm = String(ist.getMinutes()).padStart(2, '0');
    const ss = String(ist.getSeconds()).padStart(2, '0');
    clockEl.textContent = `${hh}:${mm}:${ss} IST`;
  }
  tickClock();
  setInterval(tickClock, 1000);

  /* ---------------- footer year ---------------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------------- PORTAL TRANSITION ---------------- */
  const portal = document.getElementById('portal');
  const portalCore = portal.querySelector('.portal-core');
  const portalTarget = portal.querySelector('.portal-target');

  function launchProject(url, name, originEl) {
    if (prefersReduced) {
      window.open(url, '_blank', 'noopener');
      return;
    }
    const rect = originEl ? originEl.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0, height: 0 };
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;

    portalCore.style.left = x + 'px';
    portalCore.style.top = y + 'px';
    portalTarget.textContent = name ? name.toUpperCase() : '';

    portal.classList.remove('active');
    void portal.offsetWidth; // restart animation
    portal.classList.add('active');
    portal.style.opacity = '1';

    const opened = window.open('', '_blank');
    setTimeout(() => {
      if (opened) {
        opened.location.href = url;
      } else {
        window.open(url, '_blank', 'noopener');
      }
    }, 650);

    setTimeout(() => {
      portal.classList.remove('active');
      portal.style.opacity = '0';
    }, 1250);
  }

  document.querySelectorAll('.btn-launch').forEach(btn => {
    btn.addEventListener('click', () => {
      launchProject(btn.dataset.url, btn.dataset.name, btn);
    });
  });

  /* ---------------- contact form -> mailto ---------------- */
  const form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const name = (data.get('name') || '').toString();
      const email = (data.get('email') || '').toString();
      const subject = (data.get('subject') || '').toString();
      const message = (data.get('message') || '').toString();

      const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
      const mailto = `mailto:ns4483382@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.location.href = mailto;
    });
  }
})();

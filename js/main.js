(function () {
  'use strict';
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(hover: none), (max-width: 900px)').matches;

  /* ---------------- init motion primitives ---------------- */
  UI.initMagnetic('[data-magnetic]');
  UI.initTilt('[data-tilt]');
  UI.initCounters('.counter');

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
      rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%)`;
      requestAnimationFrame(loop);
    })();
    document.addEventListener('mouseover', (e) => { if (e.target.closest('a,button,input,textarea')) ring.classList.add('active'); });
    document.addEventListener('mouseout', (e) => { if (e.target.closest('a,button,input,textarea')) ring.classList.remove('active'); });
  }

  /* ---------------- scroll progress + nav scrolled state ---------------- */
  const progressBar = document.getElementById('scrollProgress');
  const nav = document.getElementById('nav');
  window.addEventListener('scroll', () => {
    const h = document.documentElement;
    const pct = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100;
    progressBar.style.width = pct + '%';
    nav.classList.toggle('scrolled', window.scrollY > 30);
  }, { passive: true });

  /* ---------------- mobile nav ---------------- */
  const burger = document.getElementById('navBurger');
  const mobileLinks = document.getElementById('navLinksMobile');
  burger.addEventListener('click', () => {
    mobileLinks.classList.toggle('open');
    nav.classList.toggle('scrolled', mobileLinks.classList.contains('open') || window.scrollY > 30);
  });
  mobileLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => mobileLinks.classList.remove('open')));

  /* ---------------- nav pill glide + scrollspy + workflow rail ---------------- */
  const navPills = document.getElementById('navPills');
  const navGlide = document.getElementById('pillGlide');
  const navPillCtl = UI.initPillGlide(navPills, navGlide, 'a.active');
  const navAnchors = navPills.querySelectorAll('a');
  const sectionMeta = [
    { id: 'hero', label: 'Intro' },
    { id: 'about', label: 'About' },
    { id: 'experience', label: 'Experience' },
    { id: 'skills', label: 'Skills' },
    { id: 'projects', label: 'Projects' },
    { id: 'certs', label: 'Certifications' },
    { id: 'contact', label: 'Contact' },
  ];

  // build the workflow rail nodes once
  const rail = document.getElementById('workflowRail');
  sectionMeta.forEach((s) => {
    const node = document.createElement('a');
    node.href = '#' + s.id;
    node.className = 'wf-node';
    node.dataset.section = s.id;
    node.setAttribute('aria-label', s.label);
    node.innerHTML = `<span class="wf-node-dot"></span><span class="wf-node-label">${s.label}</span>`;
    rail.appendChild(node);
  });
  const wfNodes = rail.querySelectorAll('.wf-node');
  const wfLineFill = document.getElementById('wfLineFill');

  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        const link = navPills.querySelector(`a[href="#${id}"]`);
        navAnchors.forEach(a => a.classList.remove('active'));
        if (link) { link.classList.add('active'); navPillCtl && navPillCtl.move(link); }

        wfNodes.forEach(n => n.classList.toggle('active', n.dataset.section === id));
        const idx = sectionMeta.findIndex(s => s.id === id);
        if (idx >= 0 && wfLineFill) {
          wfLineFill.style.height = `${(idx / (sectionMeta.length - 1)) * 100}%`;
        }
      }
    });
  }, { rootMargin: '-45% 0px -45% 0px' });
  sectionMeta.forEach(s => { const el = document.getElementById(s.id); if (el) spy.observe(el); });

  /* ---------------- reveal on scroll ---------------- */
  const revealEls = document.querySelectorAll('.reveal-up, [data-reveal]');
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        entry.target.querySelectorAll('.liquid-bar').forEach(b => b.classList.add('in'));
        revealObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealEls.forEach(el => revealObs.observe(el));

  /* ---------------- theme toggle (squash micro-interaction) ---------------- */
  const themeToggle = document.getElementById('themeToggle');
  const root = document.documentElement;
  const saved = (() => { try { return localStorage.getItem('theme'); } catch (e) { return null; } })();
  if (saved === 'light') { root.setAttribute('data-theme', 'light'); themeToggle.setAttribute('aria-pressed', 'true'); }
  themeToggle.addEventListener('click', () => {
    const isLight = root.getAttribute('data-theme') === 'light';
    root.setAttribute('data-theme', isLight ? 'dark' : 'light');
    themeToggle.setAttribute('aria-pressed', String(!isLight));
    try { localStorage.setItem('theme', isLight ? 'dark' : 'light'); } catch (e) {}
    themeToggle.classList.add('squash');
    setTimeout(() => themeToggle.classList.remove('squash'), 260);
  });

  /* ---------------- origin-aware quick menu ---------------- */
  const quickMenu = document.getElementById('quickMenu');
  function openQuickMenu(originEl) {
    const r = originEl.getBoundingClientRect();
    const menuW = 200;
    let left = r.right - menuW;
    left = Math.max(10, Math.min(left, window.innerWidth - menuW - 10));
    let top = r.bottom + 10;
    quickMenu.style.left = left + 'px';
    quickMenu.style.top = top + 'px';
    quickMenu.style.transformOrigin = `${r.left + r.width / 2 - left}px -10px`;
    quickMenu.classList.add('open');
    quickMenu.setAttribute('aria-hidden', 'false');
  }
  function closeQuickMenu() {
    quickMenu.classList.remove('open');
    quickMenu.setAttribute('aria-hidden', 'true');
  }
  ['menuTrigger'].forEach((id) => {
    const btn = document.getElementById(id);
    if (btn) btn.addEventListener('click', (e) => {
      e.stopPropagation();
      quickMenu.classList.contains('open') ? closeQuickMenu() : openQuickMenu(btn);
    });
  });
  document.addEventListener('click', (e) => {
    if (!quickMenu.contains(e.target)) closeQuickMenu();
  });
  quickMenu.querySelectorAll('[data-close]').forEach(a => a.addEventListener('click', closeQuickMenu));
  const resumeLink = document.getElementById('resumeLink');
  if (resumeLink) resumeLink.addEventListener('click', (e) => {
    e.preventDefault();
    closeQuickMenu();
    alert('Add a resume PDF to the assets folder and point this link at it — e.g. assets/resume.pdf.');
  });

  /* ---------------- nav search expand + live results ---------------- */
  const searchableIndex = [
    { label: 'ClientPulse — AI CRM for freelancers', href: '#projects' },
    { label: 'ARCFORM AI — 3D structural engineering', href: '#projects' },
    { label: 'Page Pulse — website health auditor', href: '#projects' },
    { label: 'VisionAI Video Generator', href: '#projects' },
    { label: 'LLM Network & QoE Lab', href: '#projects' },
    { label: 'Python, SQL, React skills', href: '#skills' },
    { label: 'Machine learning & LLM APIs', href: '#skills' },
    { label: 'Tata — GenAI Powered Data Analytics', href: '#certs' },
    { label: 'Deloitte Australia — Data Analytics Job Simulation', href: '#certs' },
    { label: 'Packt / Coursera — Deep Learning certifications', href: '#certs' },
    { label: 'InAmigos — Certificate of Internship', href: '#certs' },
    { label: 'IIT Delhi — Research & Development Intern', href: '#experience' },
    { label: 'GDG on Campus IIMT — Management Co-Lead', href: '#experience' },
    { label: 'InAmigos Foundation — AI & Data Analytics Intern', href: '#experience' },
    { label: 'Contact / email / phone', href: '#contact' },
  ];
  const searchWrap = document.getElementById('searchWrap');
  const searchToggle = document.getElementById('searchToggle');
  const searchInput = document.getElementById('searchInput');
  const searchResults = document.getElementById('searchResults');

  function renderSearchResults(q) {
    const query = q.trim().toLowerCase();
    if (!query) { searchResults.classList.remove('show'); searchResults.innerHTML = ''; return; }
    const matches = searchableIndex.filter(i => i.label.toLowerCase().includes(query));
    searchResults.innerHTML = matches.length
      ? matches.map(m => `<a href="${m.href}">${m.label}</a>`).join('')
      : '<div class="sr-empty">No matches</div>';
    searchResults.classList.add('show');
  }
  searchToggle.addEventListener('click', () => {
    searchWrap.classList.toggle('open');
    if (searchWrap.classList.contains('open')) setTimeout(() => searchInput.focus(), 150);
    else { searchInput.value = ''; renderSearchResults(''); }
  });
  searchInput.addEventListener('input', () => renderSearchResults(searchInput.value));
  searchResults.addEventListener('click', (e) => {
    if (e.target.tagName === 'A') { searchWrap.classList.remove('open'); searchInput.value = ''; renderSearchResults(''); }
  });
  document.addEventListener('click', (e) => {
    if (!searchWrap.contains(e.target)) { searchWrap.classList.remove('open'); }
  });

  /* ---------------- skill tabs (pill glide) ---------------- */
  function wireTabs(tabsContainerId, glideId, panelSelector, onSwitch) {
    const container = document.getElementById(tabsContainerId);
    const glide = document.getElementById(glideId);
    if (!container) return;
    const ctl = UI.initPillGlide(container, glide, '.tab.active');
    container.querySelectorAll('.tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        container.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        ctl && ctl.move(tab);
        onSwitch && onSwitch(tab);
      });
    });
  }
  wireTabs('skillTabs', 'skillPillGlide', '.tab-panel', (tab) => {
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    const panel = document.querySelector(`.tab-panel[data-panel="${tab.dataset.tab}"]`);
    if (panel) { panel.classList.add('active'); panel.querySelectorAll('.liquid-bar').forEach(b => b.classList.add('in')); }
  });
  // fill bars in the default-active panel once the Skills section scrolls into view
  const skillsSection = document.getElementById('skills');
  if (skillsSection) {
    const skillsObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          document.querySelectorAll('.tab-panel.active .liquid-bar').forEach(b => b.classList.add('in'));
          skillsObs.disconnect();
        }
      });
    }, { threshold: 0.2 });
    skillsObs.observe(skillsSection);
  }

  /* ---------------- project filter tabs + search ---------------- */
  const projectGrid = document.getElementById('projectGrid');
  const projectCards = Array.from(projectGrid.querySelectorAll('.proj-card'));
  const projectSearch = document.getElementById('projectSearch');
  const noResults = document.getElementById('noResults');
  let currentFilter = 'all';

  function applyProjectFilters() {
    const q = (projectSearch.value || '').toLowerCase().trim();
    let visibleCount = 0;
    projectCards.forEach((card) => {
      const tags = card.dataset.tags || '';
      const text = card.textContent.toLowerCase();
      const matchesFilter = currentFilter === 'all' || tags.includes(currentFilter);
      const matchesSearch = !q || text.includes(q) || tags.includes(q);
      const show = matchesFilter && matchesSearch;
      card.classList.toggle('filtered-out', !show);
      if (show) visibleCount++;
    });
    noResults.hidden = visibleCount !== 0;
  }
  wireTabs('projectTabs', 'projectPillGlide', null, (tab) => {
    currentFilter = tab.dataset.filter;
    applyProjectFilters();
  });
  projectSearch.addEventListener('input', applyProjectFilters);

  /* ---------------- button-to-progress (project launch) ---------------- */
  document.querySelectorAll('.progress-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.classList.contains('loading')) return;
      // Open the tab synchronously, inside the click handler, or popup blockers kill it.
      const openedWindow = window.open('', '_blank');
      btn.classList.add('loading');
      const label = btn.querySelector('.btn-label');
      const originalText = label.textContent;
      label.textContent = 'Connecting…';
      setTimeout(() => {
        btn.classList.add('done');
        label.textContent = 'Opened';
        UI.liquidLaunch(btn.dataset.url, btn.dataset.name, btn, openedWindow);
        setTimeout(() => {
          btn.classList.remove('loading', 'done');
          label.textContent = originalText;
        }, 1800);
      }, 550);
    });
  });

  /* ---------------- experience: skeleton -> real data handoff ---------------- */
  const timeline = document.getElementById('timeline');
  const expData = [
    {
      date: 'Jul 2026 — Present', title: 'Research &amp; Development Intern',
      sub: 'Indian Institute of Technology, Delhi · Internship · On-site, New Delhi — working across applied AI and machine learning research initiatives.',
      tags: ['Artificial Intelligence (AI)', 'Machine Learning', '+20 more']
    },
    {
      date: 'Sep 2025 — Sep 2026', title: 'GDG on Campus IIMT — Management Co-Lead',
      sub: 'Google Developers Group · Hybrid, India — led 8+ volunteers to run IGNITE 2k25 (200+ attendees), managed community operations for a 500+ member developer group, and coordinated sponsor partnerships.',
      tags: ['Public Outreach', 'Team Management', '+6 more']
    },
    {
      date: 'Jun 2026 — Jul 2026', title: 'AI &amp; Data Analytics Intern',
      sub: 'InAmigos Foundation (IAF) · Internship · Remote — data collection, cleaning, and analysis for NGO and social-impact initiatives; built reports and dashboards using Excel, SQL, Python, and AI-assisted tools.',
      tags: ['Microsoft Excel', 'Power BI', '+8 more']
    },
  ];
  // render skeleton first
  timeline.innerHTML = expData.map(() => `
    <div class="skel-row">
      <div class="skel skel-date"></div>
      <div>
        <div class="skel skel-title"></div>
        <div class="skel skel-sub"></div>
      </div>
    </div>
  `).join('');

  function renderTimeline() {
    timeline.innerHTML = expData.map((item) => `
      <div class="tl-row">
        <div class="tl-date mono">${item.date}</div>
        <div>
          <p class="tl-title">${item.title}</p>
          <p class="tl-sub">${item.sub}</p>
          <div class="tl-tags">${item.tags.map(t => `<span>${t}</span>`).join('')}</div>
        </div>
      </div>
    `).join('');
    const rows = timeline.querySelectorAll('.tl-row');
    rows.forEach((row, i) => setTimeout(() => row.classList.add('in'), i * 120));
  }

  const expSection = document.getElementById('experience');
  const expObs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        setTimeout(renderTimeline, prefersReduced ? 0 : 650);
        expObs.disconnect();
      }
    });
  }, { threshold: 0.2 });
  expObs.observe(expSection);

  /* ---------------- flip cards: touch support ---------------- */
  if (isTouch) {
    document.querySelectorAll('.flip-card').forEach((card) => {
      card.addEventListener('click', () => card.classList.toggle('flipped'));
    });
    const style = document.createElement('style');
    style.textContent = '.flip-card.flipped .flip-inner{transform:rotateY(180deg);}';
    document.head.appendChild(style);
  }

  /* ---------------- hold-to-confirm contact send ---------------- */
  const holdBtn = document.getElementById('holdConfirm');
  const holdRingFill = holdBtn.querySelector('.hold-ring-fill');
  const holdLabel = holdBtn.querySelector('.btn-label');
  const form = document.getElementById('contactForm');
  const CIRC = 56.5;
  let holdTimer = null, holdStart = null, holding = false;

  function resetHold() {
    holding = false;
    holdBtn.classList.remove('holding');
    holdRingFill.style.strokeDashoffset = CIRC;
    cancelAnimationFrame(holdTimer);
  }
  function tickHold(ts) {
    if (!holdStart) holdStart = ts;
    const elapsed = ts - holdStart;
    const pct = Math.min(1, elapsed / 950);
    holdRingFill.style.strokeDashoffset = String(CIRC * (1 - pct));
    if (pct >= 1) {
      sendMail();
      resetHold();
      return;
    }
    holdTimer = requestAnimationFrame(tickHold);
  }
  function startHold() {
    if (!form.checkValidity()) { form.reportValidity(); return; }
    holding = true;
    holdStart = null;
    holdBtn.classList.add('holding');
    holdTimer = requestAnimationFrame(tickHold);
  }
  function cancelHold() { if (holding) resetHold(); }

  holdBtn.addEventListener('mousedown', startHold);
  holdBtn.addEventListener('touchstart', (e) => { e.preventDefault(); startHold(); }, { passive: false });
  ['mouseup', 'mouseleave'].forEach(ev => holdBtn.addEventListener(ev, cancelHold));
  ['touchend', 'touchcancel'].forEach(ev => holdBtn.addEventListener(ev, cancelHold));

  function sendMail() {
    const data = new FormData(form);
    const name = (data.get('name') || '').toString();
    const email = (data.get('email') || '').toString();
    const subject = (data.get('subject') || '').toString();
    const message = (data.get('message') || '').toString();
    const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
    holdBtn.classList.add('sent');
    holdLabel.textContent = 'Sent — opening email…';
    window.location.href = `mailto:ns4483382@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setTimeout(() => { holdBtn.classList.remove('sent'); holdLabel.textContent = 'Press & hold to send'; }, 2400);
  }

  /* ---------------- footer year ---------------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();

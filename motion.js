/* Movimento da página (implementação própria inspirada no ritmo do Norvane, HorizonX):
   rolagem suave, letreiro gigante que troca de direção com a rolagem, títulos que sobem palavra por palavra,
   imagens que se revelam, trilho horizontal de projetos numa seção fixa, cartões empilhados que inclinam
   com o cursor e brilho do vidro seguindo o ponteiro. Também carrega o holograma sob demanda. */
(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = window.matchMedia('(max-width: 760px)');
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  const t = key => window.portfolioText ? window.portfolioText(key) : key;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  let paused = reduce.matches, lenis = null;
  const root = document.documentElement, toggle = document.getElementById('motion-toggle');

  /* ---------- rolagem suave ---------- */
  function startLenis() {
    if (lenis || paused || !window.Lenis) return;
    try { lenis = new window.Lenis({ lerp: .085, smoothWheel: true, wheelMultiplier: .95 }); } catch (_) { lenis = null; }
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const id = a.getAttribute('href'); const target = id.length > 1 && document.querySelector(id); if (!target) return;
    e.preventDefault(); document.getElementById('nav')?.classList.remove('open');
    if (lenis) lenis.scrollTo(target, { offset: id === '#home' ? 0 : -70, duration: 1.4 });
    else target.scrollIntoView({ behavior: paused ? 'auto' : 'smooth' });
  });

  /* ---------- texto em palavras ---------- */
  function split(el) {
    let n = 0;
    const walk = node => {
      [...node.childNodes].forEach(child => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\n|[ \t]+)/).forEach(part => {
            if (!part) return;
            if (part === '\n') { frag.append(document.createElement('br')); return; }
            if (/^[ \t]+$/.test(part)) { frag.append(document.createTextNode(' ')); return; }
            const w = document.createElement('span'), inner = document.createElement('span');
            w.className = 'w'; inner.textContent = part; inner.style.setProperty('--wi', n++); w.append(inner); frag.append(w);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1 && !child.classList.contains('w') && child.tagName !== 'BR') walk(child);
      });
    };
    walk(el);
  }
  function splitAll() { document.querySelectorAll('[data-split]').forEach(split); }
  document.querySelectorAll('[data-stagger]').forEach(g => [...g.children].forEach((c, i) => c.style.setProperty('--si', i)));

  /* ---------- revelações ao entrar na tela ---------- */
  const revealSel = '[data-reveal],[data-split],[data-stagger],[data-img-reveal]';
  let io = null;
  function observe() {
    if (!('IntersectionObserver' in window) || paused) { document.querySelectorAll(revealSel).forEach(el => el.classList.add('is-in')); return; }
    root.classList.add('js-motion');
    io = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    document.querySelectorAll(revealSel).forEach(el => io.observe(el));
  }

  /* ---------- letreiros ---------- */
  const ICONS = ['<svg viewBox="0 0 24 24"><path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h8"/></svg>', '<svg viewBox="0 0 24 24"><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4"/></svg>'];
  const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const marquees = [...document.querySelectorAll('[data-marquee]')].map(el => ({ el, track: el.querySelector('.marquee-track'), x: 0, w: 1, dir: el.hasAttribute('data-reverse') ? 1 : -1, on: true }));
  function buildMarquees() {
    marquees.forEach(m => {
      const [a, b] = String(t(m.el.dataset.marquee)).split('|');
      const unit = `<span>${esc(a)}</span><i>${ICONS[0]}</i><span>${esc(b || a)}</span><i>${ICONS[1]}</i>`;
      m.track.innerHTML = unit;
      const one = m.track.scrollWidth || 1, copies = Math.max(2, Math.ceil(window.innerWidth * 2 / one) + 1);
      m.track.innerHTML = unit.repeat(copies); m.w = one; m.x = m.x % one;
      m.track.style.transform = `translate3d(${m.x}px,0,0)`;
    });
  }
  let scrollDir = 1, boost = 0, lastY = window.scrollY;
  function onScroll(y) { const d = y - lastY; lastY = y; if (Math.abs(d) > .5) scrollDir = d > 0 ? 1 : -1; boost = Math.min(16, boost + Math.abs(d) * .06); }

  /* ---------- seção de projetos fixa ---------- */
  const reel = document.querySelector('.reel'), track = document.querySelector('[data-reel-track]'), reelTitle = document.querySelector('[data-reel-title]'), bar = document.querySelector('.reel-progress');
  function updateReel() {
    if (!reel || mobile.matches) return;
    const r = reel.getBoundingClientRect(), total = r.height - window.innerHeight;
    const p = total > 0 ? clamp(-r.top / total, 0, 1) : 0;
    const max = Math.max(0, track.scrollWidth - window.innerWidth + 64);
    track.style.transform = `translate3d(${(-p * max).toFixed(1)}px,0,0)`;
    reelTitle.style.transform = `translate3d(${(-p * Math.max(0, reelTitle.scrollWidth - window.innerWidth * .55)).toFixed(1)}px,0,0)`;
    bar?.style.setProperty('--p', p.toFixed(3));
  }

  /* ---------- paralaxe e cartões empilhados ---------- */
  const parallax = [...document.querySelectorAll('[data-parallax]')];
  const stack = [...document.querySelectorAll('.stack-card')], stackBox = document.querySelector('.stack');
  const seen = new Map();
  function updateParallax() {
    const vh = window.innerHeight;
    if (!paused) parallax.forEach(img => {
      if (seen.get(img.parentElement) === false) return;
      const r = img.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
      const f = Number(img.dataset.parallax) || .1, c = r.top + r.height / 2 - vh / 2;
      img.style.transform = `translate3d(0,${(-c * f).toFixed(1)}px,0)`;
    });
    if (seen.get(stackBox) !== false) stack.forEach((card, i) => {
      const next = stack[i + 1], r = card.getBoundingClientRect();
      let s = 1, dim = 0;
      if (next && !mobile.matches) { const nr = next.getBoundingClientRect(), cover = clamp(1 - (nr.top - r.top) / r.height, 0, 1); s = 1 - cover * .06; dim = cover * .35; }
      card.style.transform = s < 1 ? `scale(${s.toFixed(4)})` : ''; card.style.filter = dim > .01 ? `brightness(${(1 - dim).toFixed(3)})` : '';
    });
  }

  /* ---------- ponteiro: vidro, bordas e inclinação ---------- */
  document.addEventListener('pointermove', e => {
    if (!fine.matches) return;
    const el = e.target.closest?.('.glass,.glass-btn,.glow-card'); if (el) { const r = el.getBoundingClientRect(); el.style.setProperty('--gx', `${e.clientX - r.left}px`); el.style.setProperty('--gy', `${e.clientY - r.top}px`); }
  }, { passive: true });
  document.querySelectorAll('[data-tilt]').forEach(card => {
    const target = card.querySelector('.stack-inner') || card;
    card.addEventListener('pointermove', e => {
      if (paused || !fine.matches) return;
      const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      target.style.transform = `perspective(1100px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg) scale(1.015)`;
    });
    card.addEventListener('pointerleave', () => { target.style.transform = ''; });
  });
  document.querySelectorAll('.reel-card').forEach(card => card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.click(); } }));

  /* ---------- holograma ---------- */
  const holoStage = document.getElementById('hologram-stage');
  let graphics = null, graphicsRequested = false, holoVisible = false, elapsed = 0;
  function loadScript(src) { return new Promise((done, fail) => { const el = document.createElement('script'); el.src = src; el.onload = done; el.onerror = () => fail(new Error(src)); document.head.append(el); }); }
  function sculptureFromWorker(T) { return new Promise((done, fail) => { const worker = new Worker('model-worker.js'); worker.onerror = ev => { ev.preventDefault?.(); worker.terminate(); fail(new Error('worker')); }; worker.onmessage = ({ data }) => { worker.terminate(); const g = new T.BufferGeometry(); for (const [name, a] of Object.entries(data)) g.setAttribute(name, new T.BufferAttribute(a.array, a.itemSize)); done(g); }; }); }
  async function sculpture(T) { try { return await sculptureFromWorker(T); } catch { await loadScript('ohto-model.js'); return window.createOhtoSculpture(T).geometry; } }
  async function requestGraphics() {
    if (graphicsRequested || !holoStage) return; graphicsRequested = true;
    try { await loadScript('assets/vendor/three.min.js'); await loadScript('graphics-3d.js'); const geometry = await sculpture(window.THREE); graphics = window.createPortfolioGraphics({ holoCanvas: document.getElementById('hologram-canvas'), holoStage, geometry }); } catch { graphics = null; }
    if (!graphics) { root.classList.add('graphics-fallback'); return; }
    graphics.resize(); graphics.drawHolo(elapsed, 0, paused);
  }
  document.addEventListener('portfolio:graphics-change', () => { if (paused) graphics?.drawHolo(elapsed, 0, true); });

  /* ---------- quadro ---------- */
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(64, now - last); last = now;
    if (lenis && !paused) lenis.raf(now);
    if (scrollDirty) { scrollDirty = false; onAnyScroll(); }
    if (paused || document.hidden) return;
    elapsed += dt;
    boost *= Math.pow(.93, dt / 16.7);
    marquees.forEach(m => {
      if (!m.on) return;
      m.x += (1 + boost) * (dt / 16.7) * m.dir * scrollDir;
      if (m.x <= -m.w) m.x += m.w; if (m.x > 0) m.x -= m.w;
      m.track.style.transform = `translate3d(${m.x.toFixed(1)}px,0,0)`;
    });
    if (graphics && holoVisible) graphics.drawHolo(elapsed, dt, false);
  }
  let scrollDirty = true;
  function onAnyScroll() { onScroll(window.scrollY); updateReel(); updateParallax(); }
  window.addEventListener('scroll', () => { scrollDirty = true; }, { passive: true });
  window.addEventListener('resize', () => { buildMarquees(); updateReel(); updateParallax(); graphics?.resize(); }, { passive: true });

  /* ---------- pausa, idioma e navegação ---------- */
  function updateToggle() {
    const label = t(paused ? 'resumeMotion' : 'pauseMotion');
    toggle.textContent = label; toggle.setAttribute('aria-label', label); toggle.title = label; toggle.setAttribute('aria-pressed', String(paused));
    root.classList.toggle('motion-paused', paused);
  }
  toggle.addEventListener('click', () => {
    paused = !paused;
    if (paused) { lenis?.destroy(); lenis = null; document.querySelectorAll(revealSel).forEach(el => el.classList.add('is-in')); graphics?.drawHolo(elapsed, 0, true); }
    else startLenis();
    updateToggle();
  });
  if (reduce.addEventListener) reduce.addEventListener('change', e => { if (e.matches && !paused) toggle.click(); });
  window.addEventListener('portfolio:language', () => { updateToggle(); splitAll(); buildMarquees(); });
  if ('IntersectionObserver' in window) {
    const vis = new IntersectionObserver(es => es.forEach(e => { seen.set(e.target, e.isIntersecting); const m = marquees.find(x => x.el === e.target); if (m) m.on = e.isIntersecting; }), { rootMargin: '100px' });
    marquees.forEach(m => vis.observe(m.el)); parallax.forEach(img => vis.observe(img.parentElement)); if (stackBox) vis.observe(stackBox);
    // a paleta do OHTO e da Berço entra quando a seção ocupa o centro da tela e sai ao deixá-la
    const ohto = document.getElementById('ohto');
    if (ohto) new IntersectionObserver(es => es.forEach(e => root.classList.toggle('theme-ohto', e.isIntersecting)), { rootMargin: '-45% 0px -45% 0px' }).observe(ohto);
  }
  if ('IntersectionObserver' in window && holoStage) {
    new IntersectionObserver(es => es.forEach(e => { holoVisible = e.isIntersecting; }), { rootMargin: '120px' }).observe(holoStage);
    new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); requestGraphics(); } }, { rootMargin: '900px' }).observe(holoStage);
    const links = [...document.querySelectorAll('#nav a')];
    const active = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { links.forEach(a => a.removeAttribute('aria-current')); document.querySelector(`#nav a[href="#${e.target.id}"]`)?.setAttribute('aria-current', 'location'); } }), { rootMargin: '-35% 0px -60% 0px' });
    document.querySelectorAll('#ohto,#work,#codigo,#about,#contact').forEach(el => active.observe(el));
  } else requestGraphics();

  // Janelas abertas (projeto e leitor de código): a rolagem suave para, para a roda do mouse rolar o conteúdo da janela.
  // Ao fechar, a página volta exatamente para onde estava (nada de saltar para o início).
  let savedY = null;
  document.querySelectorAll('dialog').forEach(d => new MutationObserver(() => {
    const anyOpen = [...document.querySelectorAll('dialog')].some(x => x.open);
    if (anyOpen) { if (savedY === null) savedY = window.scrollY; lenis?.stop(); }
    else {
      const y = savedY; savedY = null;
      if (y !== null && Math.abs(window.scrollY - y) > 1) window.scrollTo(0, y);
      if (lenis) { lenis.scrollTo(y ?? window.scrollY, { immediate: true, force: true }); lenis.start(); }
    }
  }).observe(d, { attributes: true, attributeFilter: ['open'] }));

  splitAll(); observe(); buildMarquees(); updateToggle(); onAnyScroll();
  window.addEventListener('load', () => { startLenis(); buildMarquees(); }, { once: true });
  requestAnimationFrame(frame);
})();

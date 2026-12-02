/* AMASISA — progressive enhancement. Content is visible without JS; this adds motion and controls. */
(() => {
  const doc = document.documentElement;
  doc.classList.add('js');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ---------- header: solid after hero, hide on scroll down */
  const header = $('[data-header]');
  let lastY = window.scrollY;
  const onScrollHeader = () => {
    const y = window.scrollY;
    if (!header) return;
    header.classList.toggle('is-solid', y > 40);
    const menuOpen = document.body.classList.contains('menu-open');
    header.classList.toggle('is-hidden', !menuOpen && y > 400 && y > lastY + 4);
    if (y < lastY - 4) header.classList.remove('is-hidden');
    lastY = y;
  };

  /* ---------- menu panel */
  const toggle = $('[data-menu-toggle]');
  const panel = $('[data-menu-panel]');
  const setMenu = open => {
    if (!toggle || !panel) return;
    toggle.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
    document.body.classList.toggle('menu-open', open);
    header && header.classList.add('is-solid');
    if (open) { const first = $('a', panel); first && first.focus(); } else toggle.focus();
  };
  toggle && toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) setMenu(false); });
  panel && panel.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });

  /* ---------- grouped nav dropdowns (click/keyboard; hover handled in CSS) */
  const groups = $$('[data-nav-group]');
  const closeAll = except => groups.forEach(g => { if (g !== except) { g.classList.remove('is-open'); const b = $('button', g); b && b.setAttribute('aria-expanded', 'false'); } });
  groups.forEach(g => {
    const b = $('button', g);
    b.addEventListener('click', () => { const open = !g.classList.contains('is-open'); closeAll(g); g.classList.toggle('is-open', open); b.setAttribute('aria-expanded', String(open)); });
    g.addEventListener('focusout', e => { if (!g.contains(e.relatedTarget)) { g.classList.remove('is-open'); b.setAttribute('aria-expanded', 'false'); } });
  });
  document.addEventListener('click', e => { if (!e.target.closest('[data-nav-group]')) closeAll(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { const g = groups.find(x => x.classList.contains('is-open')); if (g) { closeAll(); $('button', g).focus(); } } });

  /* ---------- reveals */
  const hero = $('.hero');
  if (hero) requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('is-in')));
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
  $$('[data-reveal], .projects').forEach(el => io.observe(el));

  /* ---------- warp: progress + current chapter */
  const warp = $('[data-warp]');
  const chapters = $$('[data-chapter]');
  const warpLinks = $$('[data-warp-link]');
  const onScrollWarp = () => {
    if (!warp) return;
    const max = doc.scrollHeight - window.innerHeight;
    warp.style.setProperty('--progress', max > 0 ? (window.scrollY / max).toFixed(4) : 0);
  };
  if (warp && chapters.length) {
    const cio = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        warpLinks.forEach(a => a.setAttribute('aria-current', String(a.dataset.warpLink === en.target.id)));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    chapters.forEach(c => cio.observe(c));
  }

  /* ---------- parallax (subtle, transform only) */
  const para = reduce ? [] : $$('[data-parallax]');
  const onScrollPara = () => {
    const vh = window.innerHeight;
    para.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      const k = parseFloat(el.dataset.parallax) || 0.1;
      const off = (r.top + r.height / 2 - vh / 2) * k;
      el.style.transform = `translate3d(0, ${(-off).toFixed(1)}px, 0)`;
    });
  };

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => { onScrollHeader(); onScrollWarp(); onScrollPara(); ticking = false; });
  }, { passive: true });
  onScrollHeader(); onScrollWarp(); onScrollPara();

  /* ---------- agroforestry cycle: scroll-driven steps */
  const cycle = $('.cycle');
  if (cycle) {
    const steps = $$('[data-step]', cycle);
    const nodes = $$('[data-step-node]', cycle);
    const arts = $$('[data-step-art]', cycle);
    const counter = $('[data-step-current]', cycle);
    const ring = $('.cycle__svg', cycle);
    const setStep = i => {
      steps.forEach((s, k) => s.classList.toggle('is-active', k === i));
      nodes.forEach((n, k) => { n.classList.toggle('is-active', k === i); n.classList.toggle('is-done', k < i); });
      arts.forEach((a, k) => a.classList.toggle('is-active', k === i));
      if (counter) counter.textContent = String(i + 1).padStart(2, '0');
      if (ring) ring.style.setProperty('--cycle-progress', ((i + 1) / steps.length).toFixed(3));
    };
    setStep(0);
    const sio = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) setStep(+en.target.dataset.step); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach(s => sio.observe(s));
    nodes.forEach((n, k) => n.addEventListener('click', () => steps[k].scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' })));
  }

  /* ---------- projects map: tabs + pins */
  const map = $('[data-map]');
  if (map) {
    const tabs = $$('[data-tab]', map);
    const panels = $$('[data-panel]', map);
    const pins = $$('[data-pin]', map);
    const select = (id, focus) => {
      tabs.forEach(t => { const on = t.dataset.tab === id; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
      panels.forEach(p => { p.hidden = p.dataset.panel !== id; });
      pins.forEach(p => p.classList.toggle('is-active', p.dataset.pin === id));
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t.dataset.tab));
      t.addEventListener('keydown', e => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (d) { e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length].dataset.tab, true); }
      });
    });
    pins.forEach(p => p.addEventListener('click', () => select(p.dataset.pin)));
    select(tabs[0] && tabs[0].dataset.tab);
  }

  /* ---------- product shelf: filter + arrows */
  const shelf = $('[data-shelf]');
  if (shelf) {
    const track = $('[data-shelf-track]', shelf);
    const groups = $$('[data-group]', shelf);
    const btns = $$('[data-filter]', shelf);
    btns.forEach(b => b.addEventListener('click', () => {
      const f = b.dataset.filter;
      btns.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      groups.forEach(g => { g.hidden = f !== 'all' && g.dataset.group !== f; });
      track.scrollTo({ left: 0, behavior: reduce ? 'auto' : 'smooth' });
    }));
    const step = dir => track.scrollBy({ left: dir * Math.max(280, track.clientWidth * 0.7), behavior: reduce ? 'auto' : 'smooth' });
    const prev = $('[data-shelf-prev]', shelf), next = $('[data-shelf-next]', shelf);
    prev && prev.addEventListener('click', () => step(-1));
    next && next.addEventListener('click', () => step(1));
  }
})();

(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Hero entrance: once, on load
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('is-loaded')));

  // Header border after scroll
  const header = document.querySelector('[data-header]');
  const onScroll = () => header && header.classList.toggle('is-scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  const btn = document.querySelector('[data-menu]');
  const nav = document.querySelector('[data-nav]');
  if (btn && nav) {
    const set = (open) => {
      btn.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
      document.body.classList.toggle('menu-open', open);
    };
    btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('is-open')) { set(false); btn.focus(); } });
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
    matchMedia('(min-width: 1061px)').addEventListener('change', (e) => { if (e.matches) set(false); });
  }

  // Statement: words light up as the section passes through the screen (the page's one moment)
  document.querySelectorAll('[data-words]').forEach((el) => {
    const hl = (el.dataset.highlight || '').split('|').map((s) => s.trim().toLowerCase()).filter(Boolean);
    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map((w) => {
      const clean = w.toLowerCase().replace(/[.,!?;:—«»"']/g, '');
      return `<span class="w${hl.includes(clean) ? ' hl' : ''}">${w}</span>`;
    }).join(' ');
    const spans = [...el.querySelectorAll('.w')];
    if (reduce) { spans.forEach((s) => s.classList.add('is-on')); return; }
    const update = () => {
      const r = el.getBoundingClientRect();
      const vh = innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
      const n = Math.round(p * spans.length);
      spans.forEach((s, i) => s.classList.toggle('is-on', i < n));
    };
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    update();
  });

  // Work filter
  const filter = document.querySelector('[data-filter]');
  if (filter) {
    const cards = [...document.querySelectorAll('[data-tags]')];
    filter.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      filter.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      const tag = b.dataset.tag;
      cards.forEach((c) => c.classList.toggle('is-hidden', tag !== 'all' && !c.dataset.tags.split(' ').includes(tag)));
    });
  }
})();

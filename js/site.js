/* HEALTH CONNECT — shared UI behaviour: header, drawer, menus, tabs, accordions, forms */
(function () {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const HC = window.HC || {};

  /* ---------- header shadow on scroll ---------- */
  const header = $('[data-header]');
  if (header) {
    const onScroll = () => header.classList.toggle('is-stuck', window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- mobile drawer ---------- */
  const drawer = $('[data-drawer]');
  const openBtn = $('[data-drawer-open]');
  let lastFocus = null;

  function setDrawer(open) {
    if (!drawer) return;
    drawer.hidden = false;
    drawer.dataset.open = String(open);
    if (openBtn) openBtn.setAttribute('aria-expanded', String(open));
    document.documentElement.style.overflow = open ? 'hidden' : '';
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) {
      lastFocus = document.activeElement;
      const first = drawer.querySelector('button, a');
      if (first) first.focus({ preventScroll: true });
    } else {
      drawer.addEventListener('transitionend', () => { if (drawer.dataset.open === 'false') drawer.hidden = true; }, { once: true });
      if (lastFocus) lastFocus.focus({ preventScroll: true });
    }
  }
  if (drawer) drawer.hidden = true;
  if (openBtn) openBtn.addEventListener('click', () => setDrawer(drawer.dataset.open !== 'true'));
  $$('[data-drawer-close]').forEach((b) => b.addEventListener('click', () => setDrawer(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer && drawer.dataset.open === 'true') setDrawer(false);
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 1024 && drawer && drawer.dataset.open === 'true') setDrawer(false);
  });

  /* ---------- mobile accordion nav ---------- */
  $$('[data-m-acc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const panel = document.getElementById(btn.getAttribute('aria-controls'));
      const open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      if (panel) panel.hidden = open;
    });
  });

  /* ---------- desktop dropdown menus ---------- */
  $$('[data-nav-trigger]').forEach((btn) => {
    const menu = btn.parentElement.querySelector('.nav-menu');
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = menu.dataset.open === 'true';
      $$('.nav-menu').forEach((m) => { m.dataset.open = 'false'; });
      $$('[data-nav-trigger]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
      menu.dataset.open = String(!open);
      btn.setAttribute('aria-expanded', String(!open));
    });
  });
  document.addEventListener('click', () => {
    $$('.nav-menu').forEach((m) => { m.dataset.open = 'false'; });
    $$('[data-nav-trigger]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
  });

  /* ---------- tabs ---------- */
  $$('[data-tabs]').forEach((group) => {
    const tabs = $$('[role="tab"]', group);
    const panels = $$('[role="tabpanel"]', group);
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(i));
      tab.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        const next = (i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
        select(next);
        tabs[next].focus();
      });
    });
    function select(i) {
      tabs.forEach((t, k) => t.setAttribute('aria-selected', String(k === i)));
      panels.forEach((p, k) => { p.hidden = k !== i; });
    }
  });

  /* ---------- accordions ---------- */
  $$('[data-acc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const panel = document.getElementById(btn.getAttribute('aria-controls'));
      const open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      if (panel) panel.hidden = open;
    });
  });

  /* ---------- single-select chip groups ---------- */
  $$('[data-chips]').forEach((group) => {
    group.addEventListener('click', (e) => {
      const chip = e.target.closest('.chip');
      if (!chip) return;
      $$('.chip', group).forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
      group.dispatchEvent(new CustomEvent('chipchange', { detail: { value: chip.dataset.value }, bubbles: true }));
    });
  });

  /* ---------- toast ---------- */
  let toastTimer;
  function toast(message) {
    const el = $('[data-toast]');
    if (!el) return;
    el.textContent = message;
    el.dataset.show = 'true';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.dataset.show = 'false'; }, 3200);
  }

  /* ---------- form validation ---------- */
  function validate(form) {
    let ok = true;
    $$('[data-required]', form).forEach((input) => {
      const field = input.closest('.field') || input.closest('.check');
      const value = (input.value || '').trim();
      let bad = !value;
      if (!bad && input.type === 'email') bad = !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(value);
      if (!bad && input.type === 'tel') bad = value.replace(/[^0-9]/g, '').length < 8;
      if (!bad && input.dataset.min && value.length < Number(input.dataset.min)) bad = true;
      if (!bad && input.type === 'checkbox') bad = !input.checked;
      if (field) {
        field.classList.toggle('is-invalid', bad);
        input.setAttribute('aria-invalid', String(bad));
      }
      if (bad && ok) input.focus({ preventScroll: false });
      if (bad) ok = false;
    });
    return ok;
  }
  document.addEventListener('input', (e) => {
    const field = e.target.closest && e.target.closest('.field');
    if (field && field.classList.contains('is-invalid')) field.classList.remove('is-invalid');
  });
  document.addEventListener('submit', (e) => {
    const form = e.target.closest('form[data-validate]');
    if (!form) return;
    e.preventDefault();
    if (!validate(form)) return;
    const done = form.dataset.success || 'Thanks — that is sent.';
    toast(done);
    if (form.dataset.reset !== 'false') form.reset();
    form.dispatchEvent(new CustomEvent('valid-submit', { bubbles: true }));
  });

  /* ---------- password visibility ---------- */
  $$('[data-pw-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.dataset.pwToggle);
      if (!input) return;
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      const label = show ? 'Hide password' : 'Show password';
      btn.setAttribute('aria-label', window.HCt ? window.HCt(label) : label);
      btn.querySelector('use').setAttribute('href', show ? '#i-eye-off' : '#i-eye');
    });
  });

  /* ---------- reveal on scroll ---------- */
  let revealObserver = null;
  function observeReveals() {
    if (revealObserver) $$('.reveal:not(.is-in)').forEach((el) => revealObserver.observe(el));
    else $$('.reveal').forEach((el) => el.classList.add('is-in'));
  }
  if ('IntersectionObserver' in window) {
    const items = $$('.reveal');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    revealObserver = io;
    items.forEach((el) => io.observe(el));
  } else {
    $$('.reveal').forEach((el) => el.classList.add('is-in'));
  }

  window.HCUI = { $, $$, toast, validate, setDrawer, observeReveals };
})();

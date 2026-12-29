/* HEALTH CONNECT — maps. A lightweight, dependency-free map of Belfaa et Massa: drawn roads, pins, pan and zoom. */
(function () {
  const areaCoords = {
    'Belfaa': [46, 40], 'Massa': [30, 58], 'Biougra': [62, 34], 'Aït Amira': [70, 56],
    'Chtouka': [54, 66], 'Inezgane': [80, 24], 'Tiznit': [22, 76]
  };

  function baseSvg(id) {
    const uid = id || Math.random().toString(36).slice(2, 8);
    return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Stylised map of Belfaa et Massa">
      <defs>
        <linearGradient id="sea-${uid}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#cfe6e2"/><stop offset="1" stop-color="#b6d9d4"/>
        </linearGradient>
        <pattern id="blocks-${uid}" width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="6" height="6" fill="#eef1ea"/>
          <rect x="0.6" y="0.6" width="4.8" height="4.8" rx="0.5" fill="#e3e8df"/>
        </pattern>
      </defs>
      <rect width="100" height="100" fill="url(#blocks-${uid})"/>
      <path d="M0 0 H100 V12 C86 16 72 10 58 15 C44 20 30 13 16 18 C9 21 4 18 0 21 Z" fill="url(#sea-${uid})"/>
      <g stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" fill="none">
        <path d="M4 30 C24 26 40 34 58 30 C74 27 86 32 96 28"/>
        <path d="M6 50 C26 46 44 54 62 50 C78 47 88 52 96 49"/>
        <path d="M10 72 C30 68 48 76 66 72 C80 69 90 74 96 71"/>
        <path d="M30 18 C32 38 28 58 32 96"/>
        <path d="M56 16 C58 36 54 60 58 96"/>
        <path d="M78 14 C80 36 76 60 80 96"/>
      </g>
      <g stroke="#f7f9f4" stroke-width="1.1" fill="none">
        <path d="M4 40 C24 36 40 44 58 40 C74 37 86 42 96 38"/>
        <path d="M6 61 C26 57 44 65 62 61 C78 58 88 63 96 60"/>
        <path d="M43 18 C45 38 41 58 45 96"/>
        <path d="M67 16 C69 36 65 60 69 96"/>
      </g>
      <g fill="#d9e6cf" opacity=".9">
        <rect x="34" y="44" width="10" height="7" rx="1.4"/>
        <rect x="62" y="62" width="12" height="8" rx="1.4"/>
        <rect x="14" y="62" width="9" height="6" rx="1.4"/>
      </g>
      <g fill="#5a6f6b" font-size="2.6" font-family="Manrope, sans-serif" font-weight="700" opacity=".55">
        <text x="42" y="38">BELFAA</text><text x="26" y="56">MASSA</text>
        <text x="58" y="32">BIOUGRA</text><text x="64" y="54">AÏT AMIRA</text>
        <text x="48" y="64">CHTOUKA</text><text x="74" y="22">INEZGANE</text>
        <text x="16" y="74">TIZNIT</text>
      </g>
    </svg>`;
  }

  function staticMap(area) {
    const [x, y] = areaCoords[area] || [46, 40];
    return `<div style="position:absolute;inset:0">${baseSvg()}</div>
      <div class="map-pin" style="left:${x}%;top:${y}%" data-kind="clinic"><svg aria-hidden="true"><use href="#i-pin"></use></svg></div>
      <div class="map-legend"><span><i class="dot" style="background:#0e5147"></i>${area || 'Belfaa et Massa'}</span></div>`;
  }

  function interactive(root, items, onSelect) {
    const state = { x: 0, y: 0, scale: 1, active: null };
    const layer = document.createElement('div');
    layer.className = 'map-canvas';
    layer.style.cssText = 'position:absolute;inset:0;transition:transform .18s ease-out;will-change:transform';
    layer.innerHTML = baseSvg('main') + items.map((it) => `
      <button class="map-pin" type="button" data-kind="${it.kind}" data-id="${it.id}"
        style="left:${it.x}%;top:${it.y}%" aria-label="${it.name}">
        <svg aria-hidden="true"><use href="#i-${it.kind === 'pharmacy' ? 'pill' : it.kind === 'lab' ? 'flask' : 'stethoscope'}"></use></svg>
      </button>`).join('');
    root.innerHTML = '';
    root.appendChild(layer);

    const controls = document.createElement('div');
    controls.className = 'map-controls';
    controls.innerHTML = `<button type="button" data-zoom="in" aria-label="Zoom in">+</button>
      <button type="button" data-zoom="out" aria-label="Zoom out">-</button>
      <button type="button" data-zoom="reset" aria-label="Reset view"><svg aria-hidden="true" style="width:16px;height:16px"><use href="#i-locate"></use></svg></button>`;
    root.appendChild(controls);

    const legend = document.createElement('div');
    legend.className = 'map-legend';
    legend.innerHTML = `<span><i class="dot" style="background:#0e5147"></i>Doctors</span>
      <span><i class="dot" style="background:#2f6fd0"></i>Pharmacies</span>
      <span><i class="dot" style="background:#8a5b12"></i>Labs</span>`;
    root.appendChild(legend);

    function apply() {
      layer.style.transform = `translate(${state.x}px, ${state.y}px) scale(${state.scale})`;
    }
    function select(id) {
      state.active = id;
      layer.querySelectorAll('.map-pin').forEach((p) => p.setAttribute('data-active', String(p.dataset.id === id)));
      if (onSelect) onSelect(id);
    }

    controls.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-zoom]');
      if (!btn) return;
      const dir = btn.dataset.zoom;
      if (dir === 'reset') { state.x = 0; state.y = 0; state.scale = 1; }
      else state.scale = Math.min(2.6, Math.max(0.7, state.scale + (dir === 'in' ? 0.3 : -0.3)));
      apply();
    });

    layer.addEventListener('click', (e) => {
      const pin = e.target.closest('.map-pin');
      if (pin) select(pin.dataset.id);
    });

    let dragging = false, start = null;
    const down = (e) => {
      if (e.target.closest('.map-pin')) return;
      dragging = true;
      const p = e.touches ? e.touches[0] : e;
      start = { x: p.clientX - state.x, y: p.clientY - state.y };
    };
    const move = (e) => {
      if (!dragging) return;
      const p = e.touches ? e.touches[0] : e;
      state.x = p.clientX - start.x;
      state.y = p.clientY - start.y;
      apply();
      if (e.cancelable && e.touches) e.preventDefault();
    };
    const up = () => { dragging = false; };
    layer.addEventListener('mousedown', down);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    layer.addEventListener('touchstart', down, { passive: true });
    layer.addEventListener('touchmove', move, { passive: false });
    layer.addEventListener('touchend', up);

    let pinch = null;
    layer.addEventListener('touchstart', (e) => {
      if (e.touches.length === 2) {
        const [a, b] = e.touches;
        pinch = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), s: state.scale };
      }
    }, { passive: true });
    layer.addEventListener('touchmove', (e) => {
      if (e.touches.length === 2 && pinch) {
        const [a, b] = e.touches;
        const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
        state.scale = Math.min(2.6, Math.max(0.7, pinch.s * (d / pinch.d)));
        apply();
      }
    }, { passive: true });

    return { select, reset: () => { state.x = 0; state.y = 0; state.scale = 1; apply(); } };
  }

  window.HCMap = { staticMap, interactive, areaCoords };
})();

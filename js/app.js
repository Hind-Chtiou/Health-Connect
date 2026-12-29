/* HEALTH CONNECT — page modules. Each block only runs on the page that needs it. */
(function () {
  const { $, $$, toast } = window.HCUI;
  const HC = window.HC;
  const icon = (n) => `<svg aria-hidden="true"><use href="#i-${n}"></use></svg>`;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const srcset = (name) => `img/${name}-400.jpg 400w, img/${name}-800.jpg 800w, img/${name}-1200.jpg 1200w`;

  /* ============================================================
     Doctor cards + directory
     ============================================================ */
  function doctorCard(d) {
    const soon = /today/i.test(d.next);
    return `<article class="card reveal">
      <div class="card-media">
        <img src="img/${d.photo}-800.jpg" srcset="${srcset(d.photo)}" sizes="(min-width: 1200px) 320px, (min-width: 700px) 45vw, 92vw" alt="${esc(d.name)}, ${esc(d.specialtyName)}" loading="lazy" width="800" height="640">
        <span class="pill ${soon ? 'pill--ok' : 'pill--teal'}">${soon ? 'Available today' : 'Next ' + esc(d.next)}</span>
      </div>
      <div class="card-body">
        <div>
          <p class="card-role">${esc(d.specialtyName)}</p>
          <h3 class="card-name"><a href="doctor.html?id=${d.id}">${esc(d.name)}</a></h3>
        </div>
        <div class="card-meta">
          <span>${icon('hospital')}${esc(d.clinic)}</span>
          <span>${icon('pin')}${esc(d.area)}</span>
        </div>
        <div class="row" style="gap:8px 12px">
          <span class="rating">${icon('star')}${d.rating.toFixed(1)} <span>(${d.reviews})</span></span>
          <span class="pill">${esc(d.languages.slice(0, 2).join(' · '))}</span>
        </div>
      </div>
      <div class="card-foot">
        <p class="card-price">${d.price} MAD<small>per visit</small></p>
        <a class="btn btn--sm" href="booking.html?doctor=${d.id}">Book</a>
      </div>
    </article>`;
  }

  const doctorList = $('[data-doctor-list]');
  if (doctorList) {
    const searchInput = $('[data-doctor-search]');
    const sortSelect = $('[data-doctor-sort]');
    const insurance = $('[data-doctor-insurance]');
    const chips = $('[data-doctor-chips]');
    const count = $('[data-doctor-count]');
    const empty = $('[data-doctor-empty]');
    let specialty = 'all';

    function render() {
      const q = (searchInput.value || '').trim().toLowerCase();
      const plan = insurance.value;
      const sort = sortSelect.value;
      let rows = HC.doctors.filter((d) => {
        if (specialty !== 'all' && d.specialty !== specialty) return false;
        if (plan && !d.insurance.includes(plan)) return false;
        if (!q) return true;
        return [d.name, d.specialtyName, d.clinic, d.area, d.tags.join(' '), d.languages.join(' ')]
          .join(' ').toLowerCase().includes(q);
      });
      if (sort === 'price-asc') rows = rows.slice().sort((a, b) => a.price - b.price);
      if (sort === 'price-desc') rows = rows.slice().sort((a, b) => b.price - a.price);
      if (sort === 'rating') rows = rows.slice().sort((a, b) => b.rating - a.rating);
      doctorList.innerHTML = rows.map(doctorCard).join('');
      count.textContent = `${rows.length} professional${rows.length === 1 ? '' : 's'}`;
      if (empty) empty.hidden = rows.length > 0;
      $$('.reveal', doctorList).forEach((el) => el.classList.add('is-in'));
    }

    chips.addEventListener('chipchange', (e) => { specialty = e.detail.value; render(); });
    [searchInput, sortSelect, insurance].forEach((el) => el.addEventListener('input', render));
    render();
  }

  /* ============================================================
     Doctor profile
     ============================================================ */
  const profile = $('[data-doctor-profile]');
  if (profile) {
    const id = new URLSearchParams(location.search).get('id') || HC.doctors[0].id;
    const d = HC.doctors.find((x) => x.id === id) || HC.doctors[0];
    document.title = `${d.name} — HEALTH CONNECT`;
    $('[data-profile-name]').textContent = d.name;
    $('[data-profile-crumb]').textContent = d.name;
    $('[data-profile-body]').innerHTML = `
      <div class="profile-head">
        <div class="profile-identity">
          <div class="profile-photo"><img src="img/${d.photo}-800.jpg" srcset="${srcset(d.photo)}" sizes="112px" alt="${esc(d.name)}" width="800" height="800"></div>
          <div>
            <h1>${esc(d.name)}</h1>
            <p class="card-role" style="margin-top:4px">${esc(d.specialtyName)} · ${d.years} years in practice</p>
            <div class="profile-tags">
              <span class="pill pill--ok">${icon('check')}Verified profile</span>
              <span class="pill">${esc(d.languages.join(' · '))}</span>
            </div>
          </div>
        </div>
        <div class="row" style="gap:14px">
          <span class="rating">${icon('star')}${d.rating.toFixed(1)} <span>(${d.reviews} reviews)</span></span>
          <span class="card-meta"><span>${icon('pin')}${esc(d.address)}</span></span>
        </div>
      </div>
      <div class="profile-section">
        <h2>About</h2>
        <p class="lead" style="font-size:.96rem">${esc(d.bio)}</p>
        <div class="profile-tags">${d.tags.map((t) => `<span class="pill">${esc(t)}</span>`).join('')}</div>
      </div>
      <div class="profile-section">
        <h2>Availability</h2>
        <div class="day-strip" data-days></div>
        <div class="slot-grid" data-slots></div>
        <p class="tiny muted">Times shown in local time (GMT+1). Free cancellation up to 12 hours before.</p>
      </div>
      <div class="profile-section">
        <h2>Where</h2>
        <dl class="fact-list">
          <div><dt>Practice</dt><dd>${esc(d.clinic)}</dd></div>
          <div><dt>Address</dt><dd>${esc(d.address)}</dd></div>
          <div><dt>Phone</dt><dd><a href="tel:+212522000000">+212 522 00 00 00</a></dd></div>
          <div><dt>Insurance accepted</dt><dd>${esc(d.insurance.join(', '))}</dd></div>
        </dl>
        <div class="map-shell" style="height:220px" data-mini-map></div>
      </div>
      <div class="profile-section">
        <h2>Education & credentials</h2>
        <ul class="timeline">${d.education.map((e) => `<li><i></i><div><b>${esc(e)}</b></div></li>`).join('')}</ul>
      </div>
      <div class="profile-section">
        <h2>Patient reviews</h2>
        ${HC.reviews.map((r) => `<div class="review">
            <div class="review-head"><span class="avatar">${esc(r.name.slice(0, 2))}</span><div><b>${esc(r.name)}</b><div class="tiny muted">${esc(r.when)} · ${'★'.repeat(r.stars)}</div></div></div>
            <p>${esc(r.text)}</p>
          </div>`).join('')}
      </div>`;

    $('[data-aside-body]').innerHTML = `
      <div>
        <p class="card-role">Consultation</p>
        <p class="card-price" style="font-size:1.4rem">${d.price} MAD <small style="display:inline;font-size:.72rem">/ visit</small></p>
        <p class="tiny muted" style="margin-top:4px">Paid at the practice. Insurance receipts issued.</p>
      </div>
      <a class="btn btn--block" href="booking.html?doctor=${d.id}">${icon('calendar')}Book appointment</a>
      <a class="btn btn--ghost btn--block" href="tel:+212522000000">${icon('phone')}Call the practice</a>
      <div class="stack" style="gap:8px">
        <span class="pill pill--ok">${icon('clock')}Next: ${esc(d.next)}</span>
        <span class="pill">${icon('video')}Video visit available</span>
        <span class="pill">${icon('shield')}Free cancellation 12h</span>
      </div>`;

    /* day strip + slots */
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((label, i) => {
      const date = new Date(2026, 11, 18 + i);
      return { label, num: date.getDate(), iso: date.toISOString().slice(0, 10) };
    });
    const dayWrap = $('[data-days]');
    const slotWrap = $('[data-slots]');
    const times = ['08:30', '09:00', '09:40', '10:20', '11:00', '14:00', '14:40', '15:20', '16:00', '16:40', '17:20', '18:00'];
    function paintSlots(dayIndex) {
      slotWrap.innerHTML = times.map((t, i) => {
        const off = (dayIndex + i) % 5 === 0;
        return `<button class="slot" type="button" aria-pressed="false" ${off ? 'disabled' : ''}>${t}</button>`;
      }).join('');
    }
    dayWrap.innerHTML = days.map((d2, i) => `<button class="day" type="button" aria-pressed="${i === 0}" data-day="${i}"><span>${d2.label}</span><strong>${d2.num}</strong></button>`).join('');
    paintSlots(0);
    dayWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-day]');
      if (!btn) return;
      $$('.day', dayWrap).forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      paintSlots(Number(btn.dataset.day));
    });
    slotWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('.slot');
      if (!btn) return;
      const on = btn.getAttribute('aria-pressed') === 'true';
      $$('.slot', slotWrap).forEach((b) => b.setAttribute('aria-pressed', 'false'));
      btn.setAttribute('aria-pressed', String(!on));
    });

    /* mini map */
    const mini = $('[data-mini-map]');
    if (mini) mini.innerHTML = window.HCMap ? window.HCMap.staticMap(d.area) : '';
  }

  /* ============================================================
     Pharmacy / lab directories
     ============================================================ */
  function placeCard(p, kind) {
    const isPharm = kind === 'pharmacy';
    const href = isPharm ? `pharmacy.html?id=${p.id}` : `lab.html?id=${p.id}`;
    const pill = p.hours24 ? '<span class="pill pill--ok">Open 24 hours</span>' : `<span class="pill pill--teal">${esc(p.open)}</span>`;
    return `<article class="card reveal">
      <div class="card-media">
        <img src="img/${p.photo}-800.jpg" srcset="${srcset(p.photo)}" sizes="(min-width: 1200px) 340px, (min-width: 700px) 45vw, 92vw" alt="${esc(p.name)}" loading="lazy" width="800" height="640">
        ${pill}
      </div>
      <div class="card-body">
        <div>
          <p class="card-role">${isPharm ? 'Pharmacy' : p.type === 'clinic' ? 'Clinic' : 'Laboratory'}</p>
          <h3 class="card-name"><a href="${href}">${esc(p.name)}</a></h3>
        </div>
        <div class="card-meta">
          <span>${icon('pin')}${esc(p.area)} · ${p.distance} km</span>
          <span>${icon('clock')}${esc(p.wait || p.open)}</span>
        </div>
        <div class="row" style="gap:8px">
          <span class="rating">${icon('star')}${p.rating.toFixed(1)} <span>(${p.reviews})</span></span>
          ${p.delivery ? '<span class="pill">Delivery</span>' : ''}
          ${p.home ? '<span class="pill">Home sampling</span>' : ''}
        </div>
      </div>
      <div class="card-foot">
        <a class="link-arrow" href="${href}">View details ${icon('arrow-right')}</a>
        <a class="btn btn--sm btn--ghost" href="map.html">On map</a>
      </div>
    </article>`;
  }

  function wireDirectory({ listEl, data, kind, searchEl, countEl, emptyEl, chipGroup, filters }) {
    function render() {
      const q = (searchEl.value || '').trim().toLowerCase();
      const active = chipGroup ? chipGroup.querySelector('.chip[aria-pressed="true"]').dataset.value : 'all';
      let rows = data.filter((p) => {
        if (active !== 'all' && !filters.match(p, active)) return false;
        if (!q) return true;
        return [p.name, p.area, p.address, (p.services || p.tests || []).join(' ')].join(' ').toLowerCase().includes(q);
      });
      listEl.innerHTML = rows.map((p) => placeCard(p, kind)).join('');
      countEl.textContent = `${rows.length} ${kind === 'pharmacy' ? 'pharmacies' : 'places'}`;
      if (emptyEl) emptyEl.hidden = rows.length > 0;
      $$('.reveal', listEl).forEach((el) => el.classList.add('is-in'));
    }
    searchEl.addEventListener('input', render);
    if (chipGroup) chipGroup.addEventListener('chipchange', render);
    render();
  }

  if ($('[data-pharmacy-list]')) {
    wireDirectory({
      listEl: $('[data-pharmacy-list]'), data: HC.pharmacies, kind: 'pharmacy',
      searchEl: $('[data-place-search]'), countEl: $('[data-place-count]'), emptyEl: $('[data-place-empty]'),
      chipGroup: $('[data-place-chips]'),
      filters: { match: (p, v) => (v === '24h' ? p.hours24 : v === 'delivery' ? p.delivery : v === 'near' ? p.distance < 2 : true) }
    });
  }

  if ($('[data-lab-list]')) {
    wireDirectory({
      listEl: $('[data-lab-list]'), data: HC.labs.filter((p) => p.type === 'lab'), kind: 'lab',
      searchEl: $('[data-place-search]'), countEl: $('[data-place-count]'), emptyEl: $('[data-place-empty]'),
      chipGroup: $('[data-place-chips]'),
      filters: { match: (p, v) => (v === 'home' ? p.home : v === 'near' ? p.distance < 2 : true) }
    });
    const clinicList = $('[data-clinic-list]');
    if (clinicList) {
      clinicList.innerHTML = HC.labs.filter((p) => p.type === 'clinic').map((p) => placeCard(p, 'lab')).join('');
    }
  }

  /* ============================================================
     Place profile (pharmacy / lab / clinic)
     ============================================================ */
  const placeProfile = $('[data-place-profile]');
  if (placeProfile) {
    const id = new URLSearchParams(location.search).get('id');
    const p = HC.pharmacies.concat(HC.labs).find((x) => x.id === id) || HC.pharmacies[0];
    const isPharm = !!p.hours24 !== undefined && !!p.services;
    document.title = `${p.name} — HEALTH CONNECT`;
    $('[data-place-name]').textContent = p.name;
    $('[data-place-crumb]').textContent = p.name;
    const facts = isPharm
      ? [['Address', p.address], ['Phone', p.phone], ['Opening hours', p.open], ['Home delivery', p.delivery ? 'Yes, within 5 km' : 'Not available']]
      : [['Address', p.address], ['Phone', p.phone], ['Opening hours', p.open], ['Wait time', p.wait], ['Home sampling', p.home ? 'Available' : 'Not available']];
    $('[data-place-body]').innerHTML = `
      <div class="profile-head">
        <div class="profile-identity">
          <div class="profile-photo" style="width:132px;border-radius:var(--r-md);aspect-ratio:4/3"><img src="img/${p.photo}-800.jpg" srcset="${srcset(p.photo)}" sizes="132px" alt="${esc(p.name)}" width="800" height="600"></div>
          <div>
            <h1>${esc(p.name)}</h1>
            <p class="card-role" style="margin-top:4px">${isPharm ? 'Pharmacy' : p.type === 'clinic' ? 'Clinic' : 'Laboratory'} · ${esc(p.area)}</p>
            <div class="profile-tags">
              <span class="pill pill--ok">${icon('clock')}${esc(p.open)}</span>
              <span class="pill">${icon('star')}${p.rating.toFixed(1)} (${p.reviews})</span>
              <span class="pill">${icon('pin')}${p.distance} km away</span>
            </div>
          </div>
        </div>
      </div>
      <div class="profile-section">
        <h2>${isPharm ? 'Services' : 'Tests & services'}</h2>
        <div class="profile-tags">${(p.services || p.tests).map((s) => `<span class="pill pill--teal">${esc(s)}</span>`).join('')}</div>
      </div>
      <div class="profile-section">
        <h2>Practical details</h2>
        <dl class="fact-list">${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      </div>
      <div class="profile-section">
        <h2>Find it</h2>
        <div class="map-shell" style="height:240px" data-mini-map></div>
      </div>`;
    $('[data-place-aside]').innerHTML = `
      <h2 class="h4">Contact</h2>
      <a class="btn btn--block" href="tel:${p.phone.replace(/\s/g, '')}">${icon('phone')}${esc(p.phone)}</a>
      <a class="btn btn--ghost btn--block" href="map.html">${icon('pin')}Directions</a>
      ${isPharm ? `<a class="btn btn--ghost btn--block" href="pharmacies.html">${icon('search')}Other pharmacies</a>` : `<a class="btn btn--ghost btn--block" href="labs.html">${icon('search')}Other labs</a>`}
      <p class="tiny muted">This demo shows sample opening hours. Always call before travelling.</p>`;
    const mini = $('[data-mini-map]');
    if (mini && window.HCMap) mini.innerHTML = window.HCMap.staticMap(p.area);
  }
})();

/* featured cards on the landing page */
(function () {
  const HC = window.HC;
  const box = document.querySelector('[data-featured-doctors]');
  if (!box) return;
  const icon = (n) => `<svg aria-hidden="true"><use href="#i-${n}"></use></svg>`;
  const srcset = (name) => `img/${name}-400.jpg 400w, img/${name}-800.jpg 800w, img/${name}-1200.jpg 1200w`;
  box.innerHTML = HC.doctors.slice(0, 4).map((d) => `<article class="card reveal">
      <div class="card-media">
        <img src="img/${d.photo}-800.jpg" srcset="${srcset(d.photo)}" sizes="(min-width: 1200px) 290px, (min-width: 700px) 45vw, 92vw" alt="${d.name}, ${d.specialtyName}" loading="lazy" width="800" height="640">
        <span class="pill ${/today/i.test(d.next) ? 'pill--ok' : 'pill--teal'}">${/today/i.test(d.next) ? 'Available today' : 'Next ' + d.next}</span>
      </div>
      <div class="card-body">
        <div><p class="card-role">${d.specialtyName}</p><h3 class="card-name"><a href="doctor.html?id=${d.id}">${d.name}</a></h3></div>
        <div class="card-meta"><span>${icon('pin')}${d.area}</span><span>${icon('star')}${d.rating.toFixed(1)} (${d.reviews})</span></div>
      </div>
      <div class="card-foot"><p class="card-price">${d.price} MAD<small>per visit</small></p><a class="btn btn--sm" href="booking.html?doctor=${d.id}">Book</a></div>
    </article>`).join('');
  if (window.HCUI.observeReveals) window.HCUI.observeReveals();
})();

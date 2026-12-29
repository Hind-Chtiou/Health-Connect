/* HEALTH CONNECT — map page, AI assistant, booking wizard */
(function () {
  const { $, $$, toast } = window.HCUI;
  const HC = window.HC;
  const icon = (n) => `<svg aria-hidden="true"><use href="#i-${n}"></use></svg>`;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ============================================================ MAP PAGE */
  const mapRoot = $('[data-map]');
  if (mapRoot && window.HCMap) {
    const coords = window.HCMap.areaCoords;
    const items = [
      ...HC.doctors.map((d, i) => ({ id: d.id, kind: 'doctor', name: d.name, area: d.area, meta: `${d.specialtyName} · ${d.price} MAD`, href: `doctor.html?id=${d.id}`, x: coords[d.area][0] + (i % 3) * 2.4 - 2, y: coords[d.area][1] + Math.floor(i / 3) * 3 - 1 })),
      ...HC.pharmacies.map((p, i) => ({ id: p.id, kind: 'pharmacy', name: p.name, area: p.area, meta: p.open, href: `pharmacy.html?id=${p.id}`, x: coords[p.area][0] - 2.6 + (i % 2) * 2, y: coords[p.area][1] + 2.6 + (i % 3) * 1.6 })),
      ...HC.labs.filter((l) => l.type === 'lab').map((l, i) => ({ id: l.id, kind: 'lab', name: l.name, area: l.area, meta: l.open, href: `lab.html?id=${l.id}`, x: coords[l.area][0] + 1.4, y: coords[l.area][1] - 2.8 - i * 1.2 }))
    ];
    const listEl = $('[data-map-list]');
    const cardEl = $('[data-map-card]');

    function paintList(rows) {
      listEl.innerHTML = rows.map((it) => `<button class="map-item" type="button" data-id="${it.id}">
          <strong>${esc(it.name)}</strong>
          <span>${esc(it.area)} · ${esc(it.meta)}</span>
        </button>`).join('') || '<p class="tiny muted" style="padding:12px">Nothing matches that filter.</p>';
    }

    function showCard(it) {
      if (!it) { cardEl.hidden = true; return; }
      cardEl.hidden = false;
      cardEl.innerHTML = `<button class="mc-close" type="button" data-mc-close aria-label="Close">${icon('close')}</button>
        <span class="pill pill--teal">${it.kind === 'doctor' ? 'Doctor' : it.kind === 'pharmacy' ? 'Pharmacy' : 'Laboratory'}</span>
        <strong style="font-family:var(--font-display)">${esc(it.name)}</strong>
        <span class="tiny muted">${esc(it.area)} · ${esc(it.meta)}</span>
        <a class="btn btn--sm" href="${it.href}">View profile ${icon('arrow-right')}</a>`;
    }

    const map = window.HCMap.interactive(mapRoot, items, (id) => {
      const it = items.find((x) => x.id === id);
      showCard(it);
      $$('.map-item', listEl).forEach((b) => b.setAttribute('data-active', String(b.dataset.id === id)));
    });

    paintList(items);
    listEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-id]');
      if (!btn) return;
      map.select(btn.dataset.id);
    });
    cardEl.addEventListener('click', (e) => {
      if (e.target.closest('[data-mc-close]')) { cardEl.hidden = true; }
    });
    const chips = $('[data-map-chips]');
    chips.addEventListener('chipchange', (e) => {
      const v = e.detail.value;
      const rows = v === 'all' ? items : items.filter((i) => i.kind === v);
      paintList(rows);
      $$('.map-pin', mapRoot).forEach((p) => { p.style.display = v === 'all' || p.dataset.kind === v ? '' : 'none'; });
      cardEl.hidden = true;
    });
  }

  /* static mini map on the contact page */
  const staticMap = document.querySelector('[data-static-map]');
  if (staticMap && window.HCMap) staticMap.innerHTML = window.HCMap.staticMap('Belfaa');

  /* ============================================================ AI ASSISTANT */
  const chat = $('[data-chat]');
  if (chat) {
    const log = $('[data-chat-log]');
    const form = $('[data-chat-form]');
    const input = $('[data-chat-input]');

    const rules = [
      { keys: ['chest', 'heart', 'palpitation', 'breath'], reply: `Chest pain or shortness of breath needs a person, not a chat. If it is sudden, severe, or comes with sweating or fainting, call <strong>15</strong> (SAMU) or go to the nearest emergency department now.<br><br>If it is milder and recurring, a cardiologist is the right next step.`, chips: ['Book a cardiologist', 'See cardiologists near me'], fr: `Une douleur thoracique ou un essoufflement demandent une personne, pas un chat. Si c’est soudain, intense, ou accompagné de sueurs ou d’un malaise, appelez le <strong>15</strong> (SAMU) ou allez aux urgences les plus proches.<br><br>Si c’est plus léger et que cela revient, un cardiologue est la bonne étape suivante.`, frKeys: ['poitrine', 'cœur', 'coeur', 'palpitation', 'essoufflement'], frChips: ['Prendre rendez-vous avec un cardiologue', 'Voir les cardiologues près de moi'] },
      { keys: ['fever', 'temperature', 'flu', 'cold', 'throat'], reply: `For a fever that started in the last 3 days, the usual first step is a general practitioner. Worth mentioning when you book: your temperature, how long it has lasted, and any other symptoms.<br><br>Go to emergency care instead if the fever is above 39.5 °C, lasts more than 5 days, or comes with a stiff neck, confusion or a rash.`, chips: ['Book a GP today', 'Find a pharmacy open now'], fr: `Pour une fièvre apparue depuis moins de 3 jours, la première étape est un médecin généraliste. À préciser au moment de réserver : votre température, depuis combien de temps, et les autres symptômes.<br><br>Allez plutôt aux urgences si la fièvre dépasse 39,5 °C, dure plus de 5 jours, ou s’accompagne d’une raideur de la nuque, d’une confusion ou d’une éruption.`, frKeys: ['fièvre', 'fievre', 'température', 'grippe', 'rhume', 'gorge'], frChips: ['Prendre rendez-vous avec un généraliste aujourd’hui', 'Trouver une pharmacie ouverte'] },
      { keys: ['headache', 'migraine', 'head'], reply: `Most headaches are managed by a general practitioner first. A neurologist is worth seeing if you get migraines more than 4 times a month, if they wake you at night, or if the pattern has changed.<br><br>Sudden "worst ever" headache is an emergency.`, chips: ['Book a GP', 'See neurologists'], fr: `La plupart des maux de tête se traitent d’abord chez un médecin généraliste. Un neurologue est utile si les migraines surviennent plus de 4 fois par mois, si elles vous réveillent la nuit, ou si le schéma a changé.<br><br>Un mal de tête soudain « le pire de ma vie » est une urgence.`, frKeys: ['mal de tête', 'migraine', 'céphalée', 'tête'], frChips: ['Prendre rendez-vous avec un généraliste', 'Voir les neurologues'] },
      { keys: ['skin', 'rash', 'acne', 'itch'], reply: `A dermatologist can look at a rash, acne or a changing mole. Photos taken in daylight help the consultation, and most practices in Belfaa et Massa can see you within a few days.`, chips: ['See dermatologists', 'Book a dermatologist'], fr: `Un dermatologue peut examiner une éruption, de l’acné ou un grain de beauté qui change. Des photos prises à la lumière du jour aident à la consultation, et la plupart des cabinets de Belfaa et Massa peuvent vous recevoir en quelques jours.`, frKeys: ['peau', 'éruption', 'acné', 'démangeaison'], frChips: ['Voir les dermatologues', 'Prendre rendez-vous avec un dermatologue'] },
      { keys: ['child', 'baby', 'kid', 'vaccin'], reply: `For children under 16, book a pediatrician. Bring the vaccination record if you have it. For a baby under 3 months with fever, call or go to emergency care rather than waiting for an appointment.`, chips: ['See pediatricians', 'Book a pediatrician'], fr: `Pour un enfant de moins de 16 ans, prenez rendez-vous avec un pédiatre. Apportez le carnet de vaccination si vous l’avez. Pour un bébé de moins de 3 mois avec de la fièvre, appelez ou allez aux urgences plutôt que d’attendre un rendez-vous.`, frKeys: ['enfant', 'bébé', 'nourrisson', 'vaccin'], frChips: ['Voir les pédiatres', 'Prendre rendez-vous avec un pédiatre'] },
      { keys: ['prescription', 'medicine', 'medication', 'refill', 'drug'], reply: `A pharmacist can advise on a refill or a substitute. Bring the prescription, or the box if you still have it. If the prescription has expired, the pharmacy will tell you whether the doctor needs to renew it.`, chips: ['Find a pharmacy', 'Pharmacies open 24h'], fr: `Un pharmacien peut vous conseiller sur un renouvellement ou un équivalent. Apportez l’ordonnance, ou la boîte si vous l’avez encore. Si l’ordonnance est périmée, la pharmacie vous dira si le médecin doit la renouveler.`, frKeys: ['ordonnance', 'médicament', 'renouvellement', 'traitement'], frChips: ['Trouver une pharmacie', 'Pharmacies ouvertes 24h/24'] },
      { keys: ['lab', 'test', 'blood', 'analys', 'result'], reply: `You can book a blood test without an appointment at most labs, usually before 10:00 for same-day results. Some tests need fasting, so check the lab page before you go.`, chips: ['Find a lab', 'Book a lab visit'], fr: `Vous pouvez faire une prise de sang sans rendez-vous dans la plupart des laboratoires, en général avant 10h pour un résultat le jour même. Certains examens demandent d’être à jeun : vérifiez la page du laboratoire avant d’y aller.`, frKeys: ['analyse', 'prise de sang', 'résultat', 'laboratoire'], frChips: ['Trouver un laboratoire', 'Réserver une prise de sang'] },
      { keys: ['insurance', 'cnss', 'cnops', 'reimburs', 'cost', 'price'], reply: `Each doctor profile lists the plans accepted. Consultation prices in Belfaa et Massa usually run from 250 to 500 MAD, and you pay the practice directly. Keep the receipt and the feuille de soins for reimbursement.`, chips: ['Filter doctors by insurance', 'See prices'], fr: `Chaque fiche médecin indique les mutuelles acceptées. Les consultations à Belfaa et Massa vont en général de 250 à 500 MAD, et vous réglez directement au cabinet. Gardez la facture et la feuille de soins pour le remboursement.`, frKeys: ['assurance', 'remboursement', 'tarif', 'prix'], frChips: ['Filtrer les médecins par assurance', 'Voir les tarifs'] },
      { keys: ['appointment', 'book', 'cancel', 'reschedul'], reply: `You can book in three steps: pick a specialty, choose a professional, then choose a time. Cancelling is free up to 12 hours before the visit, from your patient dashboard.`, chips: ['Book an appointment', 'Open my dashboard'], fr: `La réservation se fait en trois étapes : choisir une spécialité, choisir un professionnel, puis choisir un créneau. L’annulation est gratuite jusqu’à 12 heures avant la consultation, depuis votre espace patient.`, frKeys: ['rendez-vous', 'réserver', 'annuler', 'reporter'], frChips: ['Prendre rendez-vous', 'Ouvrir mon espace patient'] },
      { keys: ['emergency', 'urgent', 'ambulance'], reply: `For an emergency call <strong>15</strong> (SAMU) or <strong>19</strong> (police). Clinique Al Manar à Belfaa has a 24/7 emergency department.`, chips: ['Clinics with emergencies', 'Open the map'] , fr: `En cas d’urgence, appelez le <strong>15</strong> (SAMU) ou le <strong>19</strong> (police). La Clinique Al Manar à Belfaa dispose d’un service d’urgences 24h/24.`, frKeys: ['urgence', 'ambulance'], frChips: ['Cliniques avec urgences', 'Ouvrir la carte'] }
    ];

    function bubble(html, who) {
      const el = document.createElement('div');
      el.className = `msg ${who === 'user' ? 'msg--user' : ''}`;
      el.innerHTML = `<div class="bubble">${html}</div>`;
      log.appendChild(el);
      log.scrollTop = log.scrollHeight;
      return el;
    }

    function answer(text) {
      const q = text.toLowerCase();
      const isFrNow = (document.documentElement.dataset.lang || 'fr') === 'fr';
      const rule = rules.find((r) => r.keys.some((k) => q.includes(k)) || (isFrNow && (r.frKeys || []).some((k) => q.includes(k))));
      const typing = bubble('<span class="typing"><i></i><i></i><i></i></span>', 'bot');
      setTimeout(() => {
        typing.remove();
        const isFr = (document.documentElement.dataset.lang || 'fr') === 'fr';
        const reply = rule ? (isFr && rule.fr ? rule.fr : rule.reply) : '';
        const chips = rule ? (isFr && rule.frChips ? rule.frChips : rule.chips) : [];
        const fallbackFr = `Je peux vous aider à trouver un professionnel, à réserver, pour les ordonnances et les analyses. Dites-moi le symptôme ou ce dont vous avez besoin, par exemple « fièvre depuis deux jours » ou « renouvellement de mon traitement pour la tension ».<br><br>Je ne pose pas de diagnostic. En cas d’urgence, appelez le <strong>15</strong>.`;
        const body = rule
          ? `${reply}<div class="row" style="margin-top:10px;gap:8px">${chips.map((c) => `<span class="pill pill--teal">${esc(c)}</span>`).join('')}</div>`
          : (isFr ? fallbackFr : `I can help with finding a professional, booking, prescriptions and lab tests. Tell me the symptom or what you need, for example "fever for two days" or "refill for blood pressure medicine".<br><br>I cannot diagnose. For anything urgent, call <strong>15</strong>.`);
        bubble(body, 'bot');
      }, 700);
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) return;
      bubble(esc(text), 'user');
      input.value = '';
      answer(text);
    });
    $$('[data-suggestion]').forEach((btn) => {
      btn.addEventListener('click', () => {
        bubble(esc(btn.textContent), 'user');
        answer(btn.textContent);
      });
    });
  }

  /* ============================================================ BOOKING WIZARD */
  const wizard = $('[data-wizard]');
  if (wizard) {
    const steps = $$('.wizard-step', wizard);
    const progress = $$('.step', $('[data-steps]'));
    const state = { specialty: null, doctor: null, date: null, time: null, mode: 'in-person' };
    let current = 0;

    const params = new URLSearchParams(location.search);
    const preDoctor = HC.doctors.find((d) => d.id === params.get('doctor'));

    function paint() {
      steps.forEach((s, i) => { s.hidden = i !== current; });
      progress.forEach((p, i) => p.setAttribute('data-state', i === current ? 'current' : i < current ? 'done' : ''));
      $('[data-wizard-back]').disabled = current === 0;
      $('[data-wizard-next]').textContent = current === steps.length - 1 ? 'Confirm booking' : 'Continue';
      $('[data-wizard-next]').innerHTML = current === steps.length - 1 ? `${icon('check')}Confirm booking` : `Continue ${icon('arrow-right')}`;
    }

    /* step 1: specialty */
    $('[data-choice-specialty]').innerHTML = HC.specialties.slice(0, 6).map((s) => `<button class="choice" type="button" aria-pressed="false" data-specialty="${s.id}"><strong>${s.name}</strong><span>${s.count} professionals</span></button>`).join('');
    $('[data-choice-specialty]').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-specialty]');
      if (!btn) return;
      $$('.choice', btn.parentElement).forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      state.specialty = btn.dataset.specialty;
      paintDoctors();
    });

    /* step 2: doctor */
    function paintDoctors() {
      const rows = HC.doctors.filter((d) => !state.specialty || d.specialty === state.specialty);
      $('[data-choice-doctor]').innerHTML = rows.map((d) => `<button class="choice" type="button" aria-pressed="${preDoctor && preDoctor.id === d.id}" data-doctor="${d.id}">
        <strong>${d.name}</strong><span>${d.specialtyName} · ${d.price} MAD · next ${d.next}</span></button>`).join('');
      if (preDoctor && !state.doctor) { state.doctor = preDoctor.id; state.specialty = preDoctor.specialty; }
    }
    $('[data-choice-doctor]').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-doctor]');
      if (!btn) return;
      $$('.choice', btn.parentElement).forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      state.doctor = btn.dataset.doctor;
    });

    /* step 3: date + time */
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((label, i) => ({ label, num: 18 + i }));
    $('[data-wizard-days]').innerHTML = days.map((d, i) => `<button class="day" type="button" aria-pressed="${i === 0}" data-wday="${i}"><span>${d.label}</span><strong>${d.num}</strong></button>`).join('');
    const times = ['08:30', '09:00', '09:40', '10:20', '11:00', '14:00', '14:40', '15:20', '16:00', '16:40', '17:20', '18:00'];
    function paintTimes(dayIndex) {
      $('[data-wizard-times]').innerHTML = times.map((t, i) => `<button class="slot" type="button" aria-pressed="false" ${((dayIndex + i) % 5 === 0) ? 'disabled' : ''} data-time="${t}">${t}</button>`).join('');
    }
    paintTimes(0);
    state.date = 'Mon 18 Dec';
    $('[data-wizard-days]').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-wday]');
      if (!btn) return;
      $$('.day', btn.parentElement).forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      const i = Number(btn.dataset.wday);
      state.date = `${days[i].label} ${days[i].num} Dec`;
      state.time = null;
      paintTimes(i);
    });
    $('[data-wizard-times]').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-time]');
      if (!btn) return;
      $$('.slot', btn.parentElement).forEach((b) => b.setAttribute('aria-pressed', 'false'));
      btn.setAttribute('aria-pressed', 'true');
      state.time = btn.dataset.time;
    });
    $$('[data-mode]').forEach((btn) => btn.addEventListener('click', () => {
      $$('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      state.mode = btn.dataset.mode;
    }));

    /* navigation */
    function summary() {
      const doc = HC.doctors.find((d) => d.id === state.doctor);
      return `<dl class="summary">
        <div><dt>Professional</dt><dd>${doc ? doc.name : '—'}</dd></div>
        <div><dt>Specialty</dt><dd>${doc ? doc.specialtyName : '—'}</dd></div>
        <div><dt>Date</dt><dd>${state.date || '—'}</dd></div>
        <div><dt>Time</dt><dd>${state.time || '—'}</dd></div>
        <div><dt>Visit</dt><dd>${state.mode === 'video' ? 'Video consultation' : 'At the practice'}</dd></div>
        <div><dt>Fee</dt><dd>${doc ? doc.price + ' MAD' : '—'}</dd></div>
      </dl>`;
    }
    $('[data-wizard-next]').addEventListener('click', () => {
      if (current === 1 && !state.doctor) { toast('Choose a professional to continue.'); return; }
      if (current === 2 && !state.time) { toast('Pick a time slot to continue.'); return; }
      if (current === 3) {
        const form = $('[data-patient-form]');
        const required = $$('[data-required]', form);
        let bad = required.find((el) => !(el.value || '').trim());
        if (bad) { bad.focus(); toast('Fill in your details to confirm.'); return; }
        $('[data-booking-done]').hidden = false;
        $('[data-booking-main]').hidden = true;
        $('[data-wizard-nav]').hidden = true;
        progress.forEach((step) => step.setAttribute('data-state', 'done'));
        $('[data-done-summary]').innerHTML = summary();
        const done = $('[data-booking-done]');
        done.setAttribute('tabindex', '-1');
        done.focus({ preventScroll: true });
        const header = document.querySelector('[data-header]');
        const offset = (header ? header.offsetHeight : 0) + 10;
        window.scrollTo({ top: done.getBoundingClientRect().top + window.scrollY - offset, behavior: 'smooth' });
        toast('Appointment requested.');
        return;
      }
      if (current === 2) $('[data-review]').innerHTML = summary();
      current = Math.min(current + 1, steps.length - 1);
      paint();
      wizard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    $('[data-wizard-back]').addEventListener('click', () => {
      current = Math.max(0, current - 1);
      paint();
    });
    paintDoctors();
    if (preDoctor) { current = 1; }
    paint();
    $('[data-review]').innerHTML = summary();
  }
})();

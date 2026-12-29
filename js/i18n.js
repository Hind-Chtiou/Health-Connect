/* HEALTH CONNECT — language runtime: French (default), Arabic, English, Tamazight.
   Dictionaries live in js/i18n/<code>.js and map the English source string to the translation. */
(function () {
  const SUPPORTED = ['fr', 'ar', 'en', 'zgh'];
  const NAME = { fr: 'Français', ar: 'العربية', en: 'English', zgh: 'ⵜⴰⵎⴰⵣⵉⵖⵜ' };
  const SHORT = { fr: 'FR', ar: 'ع', en: 'EN', zgh: 'ⵣ' };
  const KEY = 'hc-lang';
  const params = new URLSearchParams(location.search);
  let lang = params.get('lang');

  if (lang && SUPPORTED.includes(lang)) {
    try { localStorage.setItem(KEY, lang); } catch (e) {}
  } else {
    try { lang = localStorage.getItem(KEY); } catch (e) { lang = null; }
  }
  if (!SUPPORTED.includes(lang)) lang = 'fr';

  const html = document.documentElement;
  html.lang = lang;
  html.dir = lang === 'ar' ? 'rtl' : 'ltr';
  html.dataset.lang = lang;
  if (lang === 'ar') html.classList.add('is-rtl');

  const dict = () => (window.HC_I18N && window.HC_I18N[lang]) || {};
  const t = (s) => dict()[s] || s;
  window.HCt = t;

  const FRDAY = { monday: 'lundi', tuesday: 'mardi', wednesday: 'mercredi', thursday: 'jeudi', friday: 'vendredi', saturday: 'samedi', sunday: 'dimanche' };
  const ARDAY = { monday: 'الاثنين', tuesday: 'الثلاثاء', wednesday: 'الأربعاء', thursday: 'الخميس', friday: 'الجمعة', saturday: 'السبت', sunday: 'الأحد' };
  const RULES = {
    fr: [
      [/^Today,\s*(.+)$/, (m) => `Aujourd'hui, ${m[1]}`],
      [/^Tomorrow,\s*(.+)$/, (m) => `Demain, ${m[1]}`],
      [/^Next (Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday),\s*(.+)$/, (m) => `Prochain : ${FRDAY[m[1].toLowerCase()]}, ${m[2]}`],
      [/^Next (Today|Tomorrow),\s*(.+)$/, (m) => `Prochain : ${m[1] === 'Today' ? "aujourd'hui" : 'demain'}, ${m[2]}`],
      [/^(\d+)\s*hours?\s*·\s*(.+?)\s*away$/, (m) => `${m[1]} h · ${m[2]}`],
      [/^(\d+)\s*open 24\/7$/, (m) => `${m[1]} ouverts 24h/24`],
      [/^(\d[\d,]*)\s*nearby$/, (m) => `${m[1]} à proximité`],
      [/^In (\d+) clinics?$/, (m) => `Dans ${m[1]} cliniques`],
    ],
    ar: [
      [/^Today,\s*(.+)$/, (m) => `اليوم، ${m[1]}`],
      [/^Tomorrow,\s*(.+)$/, (m) => `غدًا، ${m[1]}`],
      [/^Next (Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday),\s*(.+)$/, (m) => `التالي: ${ARDAY[m[1].toLowerCase()]}، ${m[2]}`],
      [/^Next (Today|Tomorrow),\s*(.+)$/, (m) => `التالي: ${m[1] === 'Today' ? 'اليوم' : 'غدًا'}، ${m[2]}`],
      [/^(\d+)\s*hours?\s*·\s*(.+?)\s*away$/, (m) => `${m[1]} ساعة · ${m[2]}`],
      [/^(\d+)\s*open 24\/7$/, (m) => `${m[1]} مفتوحة 24/7`],
      [/^(\d[\d,]*)\s*nearby$/, (m) => `${m[1]} قريب منك`],
      [/^In (\d+) clinics?$/, (m) => `في ${m[1]} عيادة`],
    ],
  };
  const DAY3 = { mon: 'lun.', tue: 'mar.', wed: 'mer.', thu: 'jeu.', fri: 'ven.', sat: 'sam.', sun: 'dim.' };
  const MON3 = { jan: 'janv.', feb: 'févr.', mar: 'mars', apr: 'avr.', may: 'mai', jun: 'juin', jul: 'juil.', aug: 'août', sep: 'sept.', oct: 'oct.', nov: 'nov.', dec: 'déc.' };
  const SPEC = [[/Orthopedic surgeon/g, 'Chirurgien orthopédiste'], [/General practitioner/g, 'Médecin généraliste'], [/Internal medicine/g, 'Médecin interniste'], [/Cardiologist/g, 'Cardiologue'], [/Cardiology/g, 'Cardiologie'], [/Neurologist/g, 'Neurologue'], [/Neurology/g, 'Neurologie'], [/Pediatrician/g, 'Pédiatre'], [/Pediatrics/g, 'Pédiatrie'], [/Dermatologist/g, 'Dermatologue'], [/Dermatology/g, 'Dermatologie']];
  const SUBS = {
    fr: [
      [/\bDr\. /g, 'Dr '],
      ...SPEC,
      [/\bin person\b/g, 'en présentiel'],
      [/\bIn person\b/g, 'En présentiel'],
      [/Open until (\d{2}:\d{2})/g, "Ouvert jusqu'à $1"],
      [/Open 24 hours/g, 'Ouvert 24h/24'],
      [/\bnext Today, /g, "prochain aujourd'hui, "],
      [/\bnext Tomorrow, /g, 'prochain demain, '],
      [/\bnext (Mon|Tue|Wed|Thu|Fri|Sat|Sun), /g, (m, d) => 'prochain ' + DAY3[d.toLowerCase()] + ', '],
      [/\bfull blood count\b/g, 'hémogramme complet'],
      [/\breported (\d+) days? ago\b/g, 'signalée il y a $1 jours'],
      [/\bawaiting documents\b/g, 'en attente de documents'],
      [/\b(\d+) minutes? ago\b/g, 'il y a $1 minutes'],
      [/\b1 hour ago\b/g, 'il y a 1 heure'],
      [/\b(\d+) hours ago\b/g, 'il y a $1 heures'],
      [/\b(\d+) days? ago\b/g, 'il y a $1 jours'],
      [/\byesterday\b/g, 'hier'],
      [/\b(\d+) weeks? ago\b/g, 'il y a $1 semaines'],
      [/\b(\d+) months? ago\b/g, 'il y a $1 mois'],
      [/\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\b/g, (m, d) => DAY3[d.toLowerCase()]],
      [/\b(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g, (m, n, mo) => n + ' ' + MON3[mo.toLowerCase()]],
      [/(\d)\.(\d)/g, '$1,$2'],
    ],
  };

  RULES.fr.push(
    [/^Next (Mon|Tue|Wed|Thu|Fri|Sat|Sun), (.+)$/, (m) => `Prochain ${DAY3[m[1].toLowerCase()]}, ${m[2]}`],
    [/^Next (Mon|Tue|Wed|Thu|Fri|Sat|Sun) (.+)$/, (m) => `Prochain ${DAY3[m[1].toLowerCase()]} ${m[2]}`],
    [/^(MON|TUE|WED|THU|FRI|SAT|SUN)$/, (m) => DAY3[m[1].toLowerCase().slice(0, 3)].toUpperCase().replace('.', '')],
    [/^(\d[\d,]*)\s+professionals?$/, (m) => `${m[1]} professionnels`],
    [/^(\d+)\s+pharmacies$/, (m) => `${m[1]} pharmacies`],
    [/^(\d+)\s+places$/, (m) => `${m[1]} établissements`],
    [/^(\d+)\s+reviews$/, (m) => `${m[1]} avis`],
    [/^(\d+)\s+appointments$/, (m) => `${m[1]} rendez-vous`],
    [/^(\d+)\s+waiting$/, (m) => `${m[1]} en attente`],
    [/^(\d+)\s+areas$/, (m) => `${m[1]} zones`],
    [/^\+(\d+) vs last week$/, (m) => `+${m[1]} vs semaine dernière`],
    [/^\+(\d+) this month$/, (m) => `+${m[1]} ce mois-ci`],
    [/^(\d+)\s+minutes? ago$/, (m) => `il y a ${m[1]} minutes`],
    [/^(\d+)\s+days? ago$/, (m) => `il y a ${m[1]} jours`],
    [/^(\d+)\s+hours? ago$/, (m) => `il y a ${m[1]} heures`],
    [/^([\d.]+)\s*km away$/, (m) => `à ${m[1]} km`],
  );

  function patternTranslate(key) {
    let out = null;
    const rules = RULES[lang];
    if (rules) {
      for (const [re, fn] of rules) {
        const m = key.match(re);
        if (m) { out = fn(m); break; }
      }
    }
    let base = out === null ? key : out;
    const subs = SUBS[lang];
    if (subs) subs.forEach(([re, rep]) => { base = base.replace(re, rep); });
    return base !== key ? base : null;
  }

  const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
  const SKIP = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA']);

  function translateAttributes(el) {
    ATTRS.forEach((a) => {
      const v = el.getAttribute && el.getAttribute(a);
      if (!v) return;
      const hit = dict()[v];
      if (hit && hit !== v) { el.setAttribute(a, hit); return; }
      const pat = patternTranslate(v.replace(/\s+/g, ' ').trim());
      if (pat) el.setAttribute(a, pat);
    });
  }

  function walk(root) {
    if (!root || (root.nodeType !== 1 && root.nodeType !== 9)) return;
    if (root.nodeType === 1) translateAttributes(root);
    if (root.querySelectorAll) root.querySelectorAll('*').forEach(translateAttributes);

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const edits = [];
    let n;
    while ((n = walker.nextNode())) {
      const parent = n.parentElement;
      if (!parent || SKIP.has(parent.tagName)) continue;
      if (parent.closest('[data-no-i18n]')) continue;
      const raw = n.nodeValue;
      const key = raw.replace(/\s+/g, ' ').trim();
      if (key.length < 2) continue;
      const hit = dict()[key];
      if (hit && hit !== key) { edits.push([n, raw.replace(key, hit)]); continue; }
      const pat = patternTranslate(key);
      if (pat && pat !== key) edits.push([n, raw.replace(key, pat)]);
    }
    edits.forEach(([node, value]) => { node.nodeValue = value; });
  }

  function buildSwitchers() {
    document.querySelectorAll('[data-lang-switcher]').forEach((box) => {
      const mode = box.dataset.langSwitcher;
      if (mode === 'drawer') {
        box.innerHTML = `<p>Langue</p><div class="lang-grid">${SUPPORTED.map((code) => `<button class="lang-opt" type="button" data-set-lang="${code}" aria-pressed="${code === lang}">${NAME[code]}</button>`).join('')}</div>`;
      } else {
        box.innerHTML = `<label class="lang-select"><svg aria-hidden="true"><use href="#i-globe"></use></svg>
          <span class="sr-only">Language</span>
          <select data-lang-select aria-label="Language">${SUPPORTED.map((code) => `<option value="${code}"${code === lang ? ' selected' : ''}>${NAME[code]}</option>`).join('')}</select>
          <span class="lang-current" aria-hidden="true">${SHORT[lang]}</span></label>`;
      }
    });
    document.querySelectorAll('[data-set-lang]').forEach((btn) => {
      btn.addEventListener('click', () => setLang(btn.dataset.setLang));
    });
    document.querySelectorAll('[data-lang-select]').forEach((sel) => {
      sel.addEventListener('change', () => setLang(sel.value));
    });
  }

  function setLang(code) {
    if (!SUPPORTED.includes(code) || code === lang) return;
    try { localStorage.setItem(KEY, code); } catch (e) {}
    const url = new URL(location.href);
    url.searchParams.set('lang', code);
    location.href = url.toString();
  }

  function apply() {
    walk(document.body);
    if (document.title && dict()[document.title]) document.title = dict()[document.title];
  }

  function loadDict() {
    if (lang === 'en') return Promise.resolve();
    return new Promise((resolve) => {
      const s = document.createElement('script');
      s.src = `js/i18n/${lang}.js`;
      s.onload = resolve;
      s.onerror = resolve;
      document.head.appendChild(s);
    });
  }

  window.HC_I18N_RUNTIME = { lang, t, setLang, apply, SUPPORTED };

  const start = () => {
    buildSwitchers();
    loadDict().then(() => {
      apply();
      let timer = null;
      const mo = new MutationObserver(() => {
        clearTimeout(timer);
        timer = setTimeout(apply, 40);
      });
      mo.observe(document.body, { childList: true, subtree: true });
    });
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();

// Ledgerline — concept page interactions
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const $ = id => document.getElementById(id);
  const mk = (tag, attrs, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); parent && parent.appendChild(n); return n; };
  const eur = (v, d = 2) => '€' + v.toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });

  /* ---------- Nav ---------- */
  const nav = document.querySelector('.nav'), toggle = document.querySelector('.nav__toggle');
  toggle.addEventListener('click', () => toggle.setAttribute('aria-expanded', nav.classList.toggle('open')));
  document.querySelectorAll('.nav__menu a').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));

  /* ---------- Hero chart with Month / Quarter / Year ---------- */
  const RANGES = {
    month:   { label: 'Recurring this month',   delta: '+4.2% vs last month',
               x: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
               y: [986, 1004, 1018, 1052, 1049, 1088, 1102, 1131, 1164, 1190, 1233, 1284.6] },
    quarter: { label: 'Recurring this quarter', delta: '+9.1% vs last quarter',
               x: ['Q1 25', 'Q2', 'Q3', 'Q4', 'Q1 26', 'Q2', 'Q3', 'Q4'],
               y: [2650, 2742, 2826, 2935, 3008, 3189, 3397, 3707.6] },
    year:    { label: 'Recurring this year',    delta: '+11.3% vs last year',
               x: ['2022', '2023', '2024', '2025', '2026'],
               y: [8240, 9610, 10880, 11950, 13301.6] },
  };
  const chart = $('heroChart'), axis = $('heroAxis');
  const W = 560, H = 150;
  function smooth(pts) {
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    return d;
  }
  function drawChart(key) {
    const r = RANGES[key];
    const min = Math.min(...r.y) * .9, max = Math.max(...r.y) * 1.04;
    const pts = r.y.map((v, i) => [(i / (r.y.length - 1)) * W, H - ((v - min) / (max - min)) * (H - 10) - 4]);
    chart.innerHTML = '';
    const defs = mk('defs', {}, chart);
    const g = mk('linearGradient', { id: 'areaGrad', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    mk('stop', { offset: 0, 'stop-color': '#4FE3B0', 'stop-opacity': .28 }, g);
    mk('stop', { offset: 1, 'stop-color': '#4FE3B0', 'stop-opacity': 0 }, g);
    [.25, .5, .75].forEach(f => mk('line', { x1: 0, x2: W, y1: H * f, y2: H * f, class: 'chart-grid' }, chart));
    const line = smooth(pts);
    mk('path', { d: `${line} L${W} ${H} L0 ${H}Z`, class: 'chart-area' }, chart);
    const p = mk('path', { d: line, class: 'chart-line' }, chart);
    const last = pts[pts.length - 1];
    mk('line', { x1: last[0] - 1, x2: last[0] - 1, y1: last[1], y2: H, class: 'chart-grid', style: 'stroke:rgba(79,227,176,.5);stroke-dasharray:3 3' }, chart);
    // draw-on animation
    const len = p.getTotalLength ? p.getTotalLength() : 0;
    if (len && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      p.style.strokeDasharray = len; p.style.strokeDashoffset = len;
      p.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 900, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'forwards' });
    }
    axis.innerHTML = r.x.map(l => `<span>${l}</span>`).join('');
    $('kpiLabel').textContent = r.label;
    $('kpiValue').textContent = eur(r.y[r.y.length - 1]);
    $('kpiDelta').textContent = r.delta;
    document.querySelectorAll('#rangeSeg button').forEach(b => b.classList.toggle('on', b.dataset.range === key));
  }
  document.querySelectorAll('#rangeSeg button').forEach(b => b.addEventListener('click', () => drawChart(b.dataset.range)));
  drawChart('month');

  /* ---------- Renewal calendar (December 2026 starts on a Tuesday) ---------- */
  const RENEWALS = {
    1: [['Email & docs', 86.4]], 2: [['Password manager', 36]], 3: [['Design suite', 96]], 5: [['Cloud hosting', 148.2]],
    7: [['Analytics', 19.97], ['Font licence', 25.7]], 9: [['Accounting software', 38]], 10: [['Code hosting', 84]],
    11: [['Video calls', 72]], 12: [['Error monitoring', 52]], 14: [['Domain & DNS', 14.9]], 15: [['Website builder', 46], ['Forms', 18]],
    17: [['Newsletter tool', 68]], 18: [['Stock images', 29]], 20: [['Project management', 54]], 22: [['Scheduling', 24]],
    23: [['Cloud storage', 60]], 24: [['Transcription', 30]], 27: [['Prototyping', 75]], 28: [['CRM', 120]], 30: [['Backups', 48]], 31: [['Icon library', 39.43]],
  };
  const grid = $('calGrid'), tip = $('calTip');
  grid.insertAdjacentHTML('beforeend', '<span class="day empty"></span>');
  for (let d = 1; d <= 31; d++) {
    const items = RENEWALS[d] || [];
    const sum = items.reduce((a, [, v]) => a + v, 0);
    const level = !sum ? 0 : sum < 30 ? 1 : sum < 90 ? 2 : 3;
    const cell = document.createElement('span');
    cell.className = 'day'; cell.textContent = d; cell.dataset.l = level; cell.tabIndex = items.length ? 0 : -1;
    const show = () => {
      tip.innerHTML = items.length
        ? `<b>Dec ${d}</b> · ` + items.map(([n, v]) => `${n} <span class="mono">${eur(v)}</span>`).join(' · ')
        : `<b>Dec ${d}</b> · nothing renews`;
    };
    cell.addEventListener('mouseenter', show); cell.addEventListener('focus', show);
    grid.appendChild(cell);
  }

  /* ---------- Category donut ---------- */
  const CATS = [['Design', 31, '#9C8CFF'], ['Infrastructure', 24, '#5CB8FF'], ['Communication', 14, '#4FE3B0'],
                ['Operations', 12, '#F5B84B'], ['Finance', 11, '#FF7A6B'], ['Other', 8, '#6B7684']];
  const donut = $('donut'), legend = $('legend');
  const R = 48, C = 2 * Math.PI * R;
  let offset = 0;
  const segs = CATS.map(([name, pct, color], i) => {
    const len = (pct / 100) * C;
    const c = mk('circle', { cx: 60, cy: 60, r: R, stroke: color, 'stroke-dasharray': `${Math.max(len - 2, 0)} ${C}`, 'stroke-dashoffset': -offset, 'data-i': i }, donut);
    offset += len;
    legend.insertAdjacentHTML('beforeend', `<li data-i="${i}"><i style="background:${color}"></i>${name}<span>${pct}%</span></li>`);
    return c;
  });
  const focusCat = i => {
    segs.forEach((s, j) => { s.classList.toggle('on', j === i); s.classList.toggle('dim', i !== null && j !== i); });
    const [name, pct] = CATS[i ?? 0];
    $('donutVal').textContent = pct + '%'; $('donutLab').textContent = name;
  };
  [...segs, ...legend.children].forEach(el => {
    el.addEventListener('mouseenter', () => focusCat(+el.dataset.i));
    el.addEventListener('mouseleave', () => focusCat(null));
  });
  focusCat(null);

  /* ---------- Seat audit toggles ---------- */
  const SEAT_COST = [12, 24, 29];
  const seatBtns = [...document.querySelectorAll('.seats .toggle')];
  const updateSeats = () => {
    const sum = seatBtns.reduce((a, b, i) => a + (b.classList.contains('on') ? SEAT_COST[i] : 0), 0);
    $('seatSum').textContent = eur(sum) + '/mo';
  };
  seatBtns.forEach(b => b.addEventListener('click', () => { const on = b.classList.toggle('on'); b.setAttribute('aria-pressed', on); updateSeats(); }));
  updateSeats();

  /* ---------- Savings calculator ---------- */
  const sSubs = $('sSubs'), sAvg = $('sAvg'), sTeam = $('sTeam');
  const plan = team => team <= 1 ? ['Solo', 6] : team <= 10 ? ['Team', 18] : ['Studio', 39];
  function calc() {
    [sSubs, sAvg, sTeam].forEach(s => s.style.setProperty('--p', ((s.value - s.min) / (s.max - s.min)) * 100 + '%'));
    const subs = +sSubs.value, avg = +sAvg.value, team = +sTeam.value;
    $('oSubs').textContent = subs; $('oAvg').textContent = '€' + avg; $('oTeam').textContent = team;
    const monthly = subs * avg;
    const wasteRate = .08 + Math.min(team, 20) * .004;            // 8% → 16%
    const waste = monthly * wasteRate * 12 * .7;                    // ~70% of it is realistically recoverable
    const inc = monthly * .03 * 12;
    const [pName, pCost] = plan(team);
    const save = Math.max(0, waste + inc - pCost * 12);
    const now = monthly * 12, after = now - (waste + inc) + pCost * 12;
    const weeks = save > 0 ? Math.max(1, Math.round((pCost * 12) / ((waste + inc) / 52))) : null;
    $('rSave').textContent = eur(save, 0);
    $('rPay').textContent = weeks ? `Pays for itself in about ${weeks} week${weeks > 1 ? 's' : ''}` : 'Probably not worth it yet — try the free trial anyway';
    $('vNow').textContent = eur(now, 0); $('vAfter').textContent = eur(after, 0);
    $('bAfter').style.width = Math.max(5, (after / now) * 100) + '%';
    $('rWaste').textContent = eur(waste, 0) + ' / yr';
    $('rInc').textContent = eur(inc, 0) + ' / yr';
    $('rPlan').textContent = `${pName} · €${pCost} / mo`;
  }
  [sSubs, sAvg, sTeam].forEach(s => s.addEventListener('input', calc));
  calc();

  /* ---------- Pricing billing toggle ---------- */
  const billBtns = document.querySelectorAll('.billing button');
  billBtns.forEach(b => b.addEventListener('click', () => {
    const yearly = b.dataset.bill === 'yearly';
    billBtns.forEach(x => x.classList.toggle('on', x === b));
    document.querySelectorAll('.plans .price b').forEach(p => {
      p.textContent = '€' + (yearly ? p.dataset.y : p.dataset.m);
      p.classList.remove('flash'); void p.offsetWidth; p.classList.add('flash');
    });
    $('billNote').textContent = yearly
      ? 'Billed yearly (two months free). Prices exclude VAT. All plans start with a 14-day trial.'
      : 'Billed monthly. Prices exclude VAT. All plans start with a 14-day trial.';
  }));

  /* mobile: one plan column at a time */
  const plansTable = $('plansTable');
  document.querySelectorAll('.plan-tabs button').forEach(b => b.addEventListener('click', () => {
    plansTable.dataset.show = b.dataset.show;
    document.querySelectorAll('.plan-tabs button').forEach(x => x.classList.toggle('on', x === b));
  }));

  /* ---------- Forms ---------- */
  const start = $('startForm'), sf = start.elements, msg = start.querySelector('.form__msg');
  const validEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
  document.querySelectorAll('[data-choose]').forEach(a => a.addEventListener('click', () => { sf.plan.value = a.dataset.choose; }));

  const heroForm = $('heroForm'), heroNote = $('heroNote');
  heroForm.addEventListener('submit', e => {
    e.preventDefault();
    const v = $('heroEmail').value;
    heroForm.classList.toggle('invalid', !validEmail(v));
    if (!validEmail(v)) { heroNote.className = 'hero__note'; heroNote.textContent = 'Please enter a valid work email.'; return; }
    heroNote.className = 'hero__note ok'; heroNote.textContent = 'Nice — just name your workspace below.';
    sf.email.value = v.trim();
    $('start').scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => sf.workspace.focus({ preventScroll: true }), 600);
  });
  heroForm.addEventListener('input', () => heroForm.classList.remove('invalid'));

  start.addEventListener('submit', e => {
    e.preventDefault();
    const okE = validEmail(sf.email.value), okW = sf.workspace.value.trim().length > 1;
    sf.email.classList.toggle('invalid', !okE); sf.workspace.classList.toggle('invalid', !okW);
    if (!okE || !okW) { msg.textContent = 'Please add a valid email and a workspace name.'; return; }
    const slug = sf.workspace.value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 32) || 'workspace';
    const end = new Date(); end.setDate(end.getDate() + 14);
    $('doneTitle').textContent = `${sf.workspace.value.trim()} is ready`;
    $('doneText').textContent = `Your ${sf.plan.value} trial runs until ${end.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}, with totals in ${sf.currency.value}. We’ve sent a sign-in link to ${sf.email.value.trim()}.`;
    $('doneUrl').textContent = `ledgerline.example/w/${slug}`;
    start.hidden = true; $('done').hidden = false;
  });
  start.addEventListener('input', e => { e.target.classList.remove('invalid'); msg.textContent = ''; });
})();

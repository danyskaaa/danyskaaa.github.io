// Detent D1 — concept page interactions
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const $ = id => document.getElementById(id);
  const el = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };

  /* ---------- Nav ---------- */
  const nav = document.querySelector('.nav');
  const toggle = document.querySelector('.nav__toggle');
  toggle.addEventListener('click', () => toggle.setAttribute('aria-expanded', nav.classList.toggle('open')));
  document.querySelectorAll('.nav__menu a').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));

  /* ---------- Knob renderer (shared by hero + lab) ---------- */
  let gid = 0;
  function buildKnob(svg, group, r) {
    const id = ++gid;
    const defs = el('defs', {}, svg);
    const alu = el('radialGradient', { id: 'alu' + id, cx: '38%', cy: '32%', r: '75%' }, defs);
    el('stop', { offset: '0', 'stop-color': '#F6F5F2' }, alu);
    el('stop', { offset: '.6', 'stop-color': '#CFCDC7' }, alu);
    el('stop', { offset: '1', 'stop-color': '#9C9A94' }, alu);
    const face = el('radialGradient', { id: 'face' + id, cx: '40%', cy: '35%', r: '80%' }, defs);
    el('stop', { offset: '0', 'stop-color': '#F3F2EE' }, face);
    el('stop', { offset: '1', 'stop-color': '#C4C2BB' }, face);
    const shadow = el('filter', { id: 'sh' + id, x: '-30%', y: '-30%', width: '160%', height: '160%' }, defs);
    el('feDropShadow', { dx: '0', dy: String(r * .06), stdDeviation: String(r * .07), 'flood-color': '#1B1B19', 'flood-opacity': '.35' }, shadow);

    el('circle', { r, fill: `url(#alu${id})`, filter: `url(#sh${id})` }, group);
    const knurl = el('g', {}, group);
    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * Math.PI * 2;
      el('line', { x1: Math.cos(a) * (r - 1.5), y1: Math.sin(a) * (r - 1.5), x2: Math.cos(a) * (r * .86), y2: Math.sin(a) * (r * .86), class: 'knurl' }, knurl);
    }
    el('circle', { r: r * .8, fill: `url(#face${id})`, class: 'knob-face' }, group);
    el('circle', { r: r * .62, class: 'knob-groove' }, group);
    el('circle', { r: r * .4, class: 'knob-groove' }, group);
    el('circle', { cx: 0, cy: -r * .66, r: Math.max(3, r * .045), class: 'knob-dot' }, group);
  }

  // hero: static render with outer tick ring
  const heroSvg = $('heroDial'), heroKnob = $('heroKnob');
  const ticks = el('g', {}, heroKnob);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 - Math.PI / 2, major = i % 6 === 0;
    el('line', { x1: Math.cos(a) * 178, y1: Math.sin(a) * 178, x2: Math.cos(a) * (major ? 196 : 188), y2: Math.sin(a) * (major ? 196 : 188), class: 'tick' + (major ? ' major' : '') }, ticks);
  }
  const heroRot = el('g', { transform: 'rotate(-28)' }, heroKnob);
  buildKnob(heroSvg, heroRot, 160);

  /* ---------- Lab dial ---------- */
  const labSvg = $('labDial'), labKnob = $('labKnob'), ledRing = $('ledRing');
  buildKnob(labSvg, labKnob, 116);
  const leds = [];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 - Math.PI / 2;
    leds.push(el('line', { x1: Math.cos(a) * 131, y1: Math.sin(a) * 131, x2: Math.cos(a) * 141, y2: Math.sin(a) * 141, class: 'led' }, ledRing));
  }

  const pad = n => String(n).padStart(2, '0');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const MODES = {
    timeline: {
      label: 'Timeline · playhead',
      value: s => 1728 + s,                               // 00:01:12:00 at 24 fps
      fmt: f => { f = Math.max(0, f); return `${pad(Math.floor(f / 86400))}:${pad(Math.floor(f / 1440) % 60)}:${pad(Math.floor(f / 24) % 60)}:${pad(f % 24)}`; },
      rows: [['Turn', '±1 frame'], ['Press + turn', '±1 second'], ['Press', 'Play / pause'], ['Side keys', 'Mark in · Mark out · Cut']],
      viz: (v, box) => { box.innerHTML = '<div class="frames">' + Array.from({ length: 24 }, (_, i) => `<i class="${i === ((v % 24) + 24) % 24 ? 'cur' : ''}"></i>`).join('') + '</div>'; },
    },
    colour: {
      label: 'Colour · lift wheel hue',
      value: s => ((200 + s * 3) % 360 + 360) % 360,
      fmt: h => `${String(h).padStart(3, '0')}°`,
      rows: [['Turn', '±3° hue'], ['Press', 'Next wheel: lift → gamma → gain'], ['Hold', 'Reset current wheel'], ['Side keys', 'Hue · Saturation · Luma']],
      viz: (h, box) => { box.innerHTML = `<div class="swatch" style="background:hsl(${h} 55% 52%)"></div>`; },
    },
    audio: {
      label: 'Audio · dialogue fader',
      limit: s => clamp(s, -96, 36),                       // -60 dB .. +6 dB
      value: s => -12 + clamp(s, -96, 36) * .5,
      fmt: db => `${db > 0 ? '+' : ''}${db.toFixed(1)} dB`,
      rows: [['Turn', '±0.5 dB'], ['Press', 'Mute / unmute'], ['Press + turn', 'Pan left / right'], ['Limits', 'Haptic bump at −60 and +6 dB']],
      viz: (db, box) => { box.innerHTML = `<div class="fill" style="width:${((db + 60) / 66) * 100}%"></div>`; },
      leds: db => Math.round(((db + 60) / 66) * 24),
    },
    brush: {
      label: 'Brush · size',
      limit: s => clamp(s, -38, 38),
      value: s => clamp(Math.round(24 * Math.pow(1.08, clamp(s, -38, 38))), 1, 500),
      fmt: px => `${px} px`,
      rows: [['Turn', 'Size ×1.08 per step'], ['Press + turn', 'Rotate canvas'], ['Press', 'Toggle eraser'], ['Side keys', 'Undo · Redo · Eyedropper']],
      viz: (px, box) => { const d = clamp(px / 4, 3, 40); box.innerHTML = `<div class="brushdot" style="width:${d}px;height:${d}px"></div>`; },
    },
  };

  let mode = 'timeline';
  const steps = { timeline: 0, colour: 0, audio: 0, brush: 0 };
  let partial = 0;                 // degrees of drag that haven't reached the next detent yet
  const readout = $('readout'), viz = $('viz');

  function render(bumped) {
    const m = MODES[mode], s = steps[mode], v = m.value(s);
    labKnob.setAttribute('transform', `rotate(${s * 15 + partial * .35})`);
    readout.textContent = m.fmt(v);
    m.viz(v, viz);
    const idx = ((s % 24) + 24) % 24;
    const litCount = m.leds ? m.leds(v) : -1;
    leds.forEach((l, i) => l.setAttribute('class', 'led' + (m.leds ? (i < litCount ? ' on' : '') : (i === idx ? ' on' : (i === (idx + 23) % 24 || i === (idx + 1) % 24 ? ' dim' : '')))));
    labSvg.setAttribute('aria-valuenow', s);
    labSvg.setAttribute('aria-valuetext', m.fmt(v));
    if (bumped) { readout.classList.remove('bump'); void readout.offsetWidth; readout.classList.add('bump'); }
  }
  function step(d) {
    const m = MODES[mode];
    const next = steps[mode] + d;
    const limited = m.limit ? m.limit(next) : next;
    if (limited !== next) {                                  // hit a range limit: "haptic bump"
      ledRing.animate([{ opacity: 1 }, { opacity: .2 }, { opacity: 1 }], { duration: 180 });
      return;
    }
    steps[mode] = next;
    render(true);
  }
  function setMode(next) {
    mode = next;
    document.querySelectorAll('.lab__modes button').forEach(b => b.setAttribute('aria-selected', b.dataset.mode === mode));
    $('modeLabel').textContent = MODES[mode].label;
    $('mapRows').innerHTML = MODES[mode].rows.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join('');
    render(false);
  }
  document.querySelectorAll('.lab__modes button').forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));

  /* interaction: drag, wheel, keys */
  let demo = null;
  const stopDemo = () => { if (demo) { clearInterval(demo); demo = null; $('hint').textContent = 'Drag in a circle · scroll · ← →'; } };
  const angleAt = e => {
    const r = labSvg.getBoundingClientRect();
    return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI;
  };
  let last = null;
  labSvg.addEventListener('pointerdown', e => { stopDemo(); labSvg.setPointerCapture(e.pointerId); last = angleAt(e); labSvg.focus({ preventScroll: true }); });
  labSvg.addEventListener('pointermove', e => {
    if (last === null) return;
    const a = angleAt(e);
    let d = a - last; if (d > 180) d -= 360; if (d < -180) d += 360;
    last = a; partial += d;
    while (partial >= 15) { partial -= 15; step(1); }
    while (partial <= -15) { partial += 15; step(-1); }
    render(false);
  });
  const release = () => { last = null; partial = 0; render(false); };
  labSvg.addEventListener('pointerup', release);
  labSvg.addEventListener('pointercancel', release);

  let wheelAcc = 0;
  labSvg.addEventListener('wheel', e => {
    e.preventDefault(); stopDemo();
    wheelAcc += e.deltaY;
    while (wheelAcc >= 40) { wheelAcc -= 40; step(1); }
    while (wheelAcc <= -40) { wheelAcc += 40; step(-1); }
  }, { passive: false });
  labSvg.addEventListener('keydown', e => {
    if (['ArrowRight', 'ArrowUp'].includes(e.key)) { e.preventDefault(); stopDemo(); step(1); }
    if (['ArrowLeft', 'ArrowDown'].includes(e.key)) { e.preventDefault(); stopDemo(); step(-1); }
  });

  // gentle self-demo until someone touches the dial (nice for screen recordings)
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  setMode('timeline');
  if (!reduce) {
    const pattern = [...Array(9).fill(1), 0, 0, 0, ...Array(5).fill(-1), 0, 0, 0];
    let i = 0;
    $('hint').textContent = 'Demo running — grab the dial to take over';
    demo = setInterval(() => { const d = pattern[i++ % pattern.length]; if (d) step(d); }, 210);
  }

  /* ---------- Exploded view highlight ---------- */
  const exploded = document.querySelector('.exploded');
  const highlight = n => {
    exploded.classList.toggle('focus', !!n);
    document.querySelectorAll('.layer, .parts li').forEach(x => x.classList.toggle('hl', x.dataset.part === n));
  };
  document.querySelectorAll('.layer, .parts li').forEach(x => {
    x.addEventListener('mouseenter', () => highlight(x.dataset.part));
    x.addEventListener('mouseleave', () => highlight(null));
  });

  /* ---------- Reserve form ---------- */
  const form = $('orderForm'), msg = form.querySelector('.order__msg');
  const PRICES = { 'Raw bead-blast': '€189', 'Graphite anodised': '€199' };
  form.addEventListener('change', () => { $('priceBtn').textContent = PRICES[form.querySelector('input[name=finish]:checked').value]; });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const email = form.elements.email;
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
    email.classList.toggle('invalid', !ok);
    if (!ok) { msg.className = 'order__msg err'; msg.textContent = 'Please enter a valid email so we can confirm your place.'; return; }
    let h = 0; for (const c of email.value) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const pos = 313 + (h % 40);
    const finish = form.querySelector('input[name=finish]:checked').value;
    const done = document.createElement('div');
    done.className = 'order__done';
    done.innerHTML = `Reserved: <b></b><br>Place <b>#${pos}</b> in Batch 01. Confirmation sent to <b class="em"></b>.`;
    done.querySelector('b').textContent = `D1 · ${finish}`;
    done.querySelector('.em').textContent = email.value.trim();
    msg.textContent = ''; msg.className = 'order__msg';
    form.replaceChildren(done);
  });
  form.addEventListener('input', e => e.target.classList.remove('invalid'));
})();

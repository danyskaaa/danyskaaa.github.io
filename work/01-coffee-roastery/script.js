// Copperleaf Roasters — concept page interactions
(() => {
  /* Mobile menu */
  const nav = document.querySelector('.nav');
  const toggle = document.querySelector('.nav__toggle');
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
  });
  document.querySelectorAll('.nav__menu a').forEach(a =>
    a.addEventListener('click', () => { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', false); }));

  /* Subscription builder */
  const builder = document.getElementById('builder');
  const $ = id => document.getElementById(id);
  const picked = name => builder.querySelector(`input[name="${name}"]:checked`);

  function update() {
    const roast = picked('roast'), grind = picked('grind'), size = picked('size'), freq = picked('freq');
    const price = parseFloat(roast.dataset.price) * parseFloat(size.dataset.mult) * (1 - parseFloat(freq.dataset.disc));
    $('sumRoast').textContent = roast.value;
    $('sumGrind').textContent = grind.value;
    $('sumSize').textContent = size.value;
    $('sumFreq').textContent = freq.value;
    $('sumBagName').textContent = roast.value;
    const p = $('sumPrice');
    p.textContent = '£' + price.toFixed(2);
    p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump');
  }
  builder.addEventListener('change', update);
  update();

  // carry the chosen roast into the pre-order form
  $('useSelection').addEventListener('click', () => {
    const roast = picked('roast').value;
    const select = $('po-roast');
    [...select.options].forEach(o => { o.selected = o.text === roast; });
    const notes = $('po-notes');
    if (!notes.value) notes.value = `${picked('grind').value}, ${picked('size').value}, ${picked('freq').value.toLowerCase()}`;
  });

  /* Pre-order form — simple validation + inline feedback (no network) */
  const form = $('preorderForm');
  const status = form.querySelector('.form__status');
  form.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    form.querySelectorAll('[required]').forEach(input => {
      const valid = input.type === 'email' ? /\S+@\S+\.\S+/.test(input.value) : input.value.trim().length > 1;
      input.closest('.field').classList.toggle('invalid', !valid);
      if (!valid) ok = false;
    });
    status.className = 'form__status ' + (ok ? 'ok' : 'err');
    if (!ok) { status.textContent = 'Please add your name and a valid email.'; return; }
    const first = form.elements.name.value.trim().split(' ')[0];
    status.textContent = `Thanks, ${first}! Your ${form.roast.value} is reserved — we’ll email you before roast day.`;
    form.querySelector('button').textContent = 'Reserved ✓';
    form.querySelector('button').disabled = true;
  });
  form.addEventListener('input', e => e.target.closest('.field')?.classList.remove('invalid'));
})();

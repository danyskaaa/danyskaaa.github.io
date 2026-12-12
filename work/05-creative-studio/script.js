// Halfmoon studio — concept page interactions (kept deliberately light)
(() => {
  const $ = id => document.getElementById(id);

  /* Mobile menu */
  const nav = document.querySelector('.nav');
  const toggle = document.querySelector('.nav__toggle');
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
    toggle.textContent = open ? 'Close' : 'Menu';
  });
  document.querySelectorAll('.nav__menu a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('open'); toggle.textContent = 'Menu'; toggle.setAttribute('aria-expanded', false);
  }));

  /* Brief form */
  const form = $('briefForm'), msg = form.querySelector('.brief__msg'), sent = $('sent');
  const f = form.elements;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const okName = f.fullname.value.trim().length > 1;
    const okEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value.trim());
    f.fullname.classList.toggle('invalid', !okName);
    f.email.classList.toggle('invalid', !okEmail);
    if (!okName || !okEmail) { msg.textContent = 'Please add your name and a valid email.'; return; }
    msg.textContent = '';

    const needs = [...form.querySelectorAll('input[name="need"]:checked')].map(i => i.value);
    const rows = [
      ['Needs', needs.length ? needs.join(', ') : 'To discuss'],
      ['Budget', f.budget.value],
      ['Timeline', f.timeline.value],
    ];
    if (f.company.value.trim()) rows.unshift(['Company', f.company.value.trim()]);
    const list = $('sentList');
    list.replaceChildren(...rows.map(([k, v]) => {
      const d = document.createElement('div');
      const dt = document.createElement('dt'); dt.textContent = k;
      const dd = document.createElement('dd'); dd.textContent = v;
      d.append(dt, dd); return d;
    }));
    $('sentTitle').textContent = `Thank you, ${f.fullname.value.trim().split(' ')[0]}.`;
    $('sentText').textContent = `We’ll reply to ${f.email.value.trim()} within two working days.`;
    form.hidden = true; sent.hidden = false;
  });
  form.addEventListener('input', e => e.target.classList.remove('invalid'));
  $('sentReset').addEventListener('click', () => { form.reset(); sent.hidden = true; form.hidden = false; });
})();

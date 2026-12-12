// Kinetic Room — concept page interactions
(() => {
  /* Mobile menu */
  const nav = document.querySelector('.nav');
  const toggle = document.querySelector('.nav__toggle');
  toggle.addEventListener('click', () => toggle.setAttribute('aria-expanded', nav.classList.toggle('open')));
  document.querySelectorAll('.nav__menu a').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));

  /* Formats + timetable preview */
  const FORMATS = {
    strength: {
      badge: 'Build', title: 'Strength Foundations',
      desc: 'Barbell and kettlebell fundamentals with progressive loading. Technique first, then intensity.',
      meta: ['45 min', 'All levels', 'Coach-led'],
      slots: [['Mon', '07:00', 'Nadia O.', 3], ['Tue', '18:30', 'Mateo R.', 6], ['Thu', '07:00', 'Nadia O.', 2], ['Sat', '09:30', 'Mateo R.', 5]],
    },
    mobility: {
      badge: 'Restore', title: 'Mobility Flow',
      desc: 'Joint-by-joint mobility, breathing and controlled end-range strength. The perfect partner to lifting days.',
      meta: ['45 min', 'Beginner friendly', 'Low impact'],
      slots: [['Mon', '12:15', 'Jonas L.', 7], ['Wed', '07:00', 'Jonas L.', 4], ['Fri', '12:15', 'Jonas L.', 8], ['Sun', '10:00', 'Jonas L.', 3]],
    },
    conditioning: {
      badge: 'Engine', title: 'Conditioning Intervals',
      desc: 'Short, structured intervals on bikes, rowers and kettlebells. Hard but always scalable.',
      meta: ['40 min', 'Intermediate', 'Heart-rate zones'],
      slots: [['Tue', '07:00', 'Priya S.', 2], ['Wed', '18:30', 'Priya S.', 5], ['Fri', '07:00', 'Priya S.', 1], ['Sat', '11:00', 'Priya S.', 6]],
    },
    recovery: {
      badge: 'Reset', title: 'Sunday Recovery',
      desc: 'Guided stretching, soft-tissue work and breathwork to close out the training week.',
      meta: ['50 min', 'All levels', 'Mats provided'],
      slots: [['Thu', '19:30', 'Jonas L.', 6], ['Sun', '17:00', 'Jonas L.', 4]],
    },
  };
  const tabs = document.querySelectorAll('.tabs button');
  const info = document.getElementById('formatInfo');
  const table = document.getElementById('timetable');

  function show(key) {
    const f = FORMATS[key];
    document.getElementById('fBadge').textContent = f.badge;
    document.getElementById('fTitle').textContent = f.title;
    document.getElementById('fDesc').textContent = f.desc;
    document.getElementById('fMeta').innerHTML = f.meta.map(m => `<li>${m}</li>`).join('');
    table.innerHTML = f.slots.map(([day, time, coach, spots]) => `
      <li>
        <span class="day">${day}</span>
        <span><span class="time">${time}</span> · ${f.title}<br><span class="coach-name">with ${coach}</span></span>
        <span class="avail ${spots <= 2 ? 'low' : ''}">${spots} ${spots === 1 ? 'spot' : 'spots'} left</span>
      </li>`).join('');
    [info, table].forEach(el => { el.classList.remove('fade-in'); void el.offsetWidth; el.classList.add('fade-in'); });
    tabs.forEach(t => t.setAttribute('aria-selected', t.dataset.format === key));
  }
  tabs.forEach(t => t.addEventListener('click', () => show(t.dataset.format)));
  show('strength');

  /* Trial form */
  const form = document.getElementById('trialForm');
  const status = form.querySelector('.status');
  const toast = document.getElementById('toast');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = form.elements.name, email = form.elements.email;
    const okName = name.value.trim().length > 1;
    const okEmail = /\S+@\S+\.\S+/.test(email.value);
    name.classList.toggle('invalid', !okName);
    email.classList.toggle('invalid', !okEmail);
    if (!okName || !okEmail) {
      status.className = 'status err';
      status.textContent = 'Add your first name and a valid email to book.';
      return;
    }
    status.className = 'status';
    status.textContent = '';
    const time = form.querySelector('input[name="time"]:checked').value;
    toast.textContent = `Nice one, ${name.value.trim()}! We’ll confirm a ${time} ${form.format.value.toLowerCase()} session by email.`;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 4200);
    form.querySelector('button').textContent = 'Request sent ✓';
  });
  form.addEventListener('input', e => e.target.classList.remove('invalid'));
})();

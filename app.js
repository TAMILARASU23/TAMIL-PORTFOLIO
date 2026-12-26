{
const $ = id => document.getElementById(id);
const all = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Mobile menu
const setMenu = open => { $('menu').classList.toggle('open', open); $('burger').setAttribute('aria-expanded', open); };
$('burger').addEventListener('click', () => setMenu(!$('menu').classList.contains('open')));
$('menu').addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

// Role line in the hero
const roles = [...$('roll').children];
let role = 0;
if (!calm) setInterval(() => {
  const old = roles[role];
  role = (role + 1) % roles.length;
  old.className = 'off';
  roles[role].className = 'on';
  setTimeout(() => { if (old.className === 'off') { old.style.transition = 'none'; old.className = ''; old.offsetWidth; old.style.transition = ''; } }, 700);
}, 2800);

// Progress bar, current menu item and the experience line
const links = all('.menu a:not(.btn)');
const parts = links.map(a => document.querySelector(a.getAttribute('href')));
const time = $('time'), line = time.querySelector('u'), jobs = all('.job');
let due = false;
const onScroll = () => {
  due = false;
  const h = document.documentElement, view = innerHeight;
  $('bar').style.transform = `scaleX(${h.scrollTop / Math.max(1, h.scrollHeight - view)})`;
  $('nav').classList.toggle('on', h.scrollTop > 20);
  let now = -1;
  parts.forEach((p, i) => { if (p.getBoundingClientRect().top < view * 0.4) now = i; });
  if ($('contact').getBoundingClientRect().top < view * 0.4) now = -1;
  links.forEach((a, i) => a.classList.toggle('on', i === now));
  const r = time.getBoundingClientRect();
  line.style.transform = `scaleY(${calm ? 1 : Math.min(1, Math.max(0, (view * 0.65 - r.top) / r.height))})`;
  jobs.forEach(j => j.classList.toggle('hit', calm || j.getBoundingClientRect().top < view * 0.65));
};
addEventListener('scroll', () => { if (!due) { due = true; requestAnimationFrame(onScroll); } }, { passive: true });
addEventListener('resize', onScroll);
onScroll();

// Numbers count up once
const count = el => {
  const to = +el.dataset.n, end = el.dataset.s || '', t0 = performance.now();
  const step = t => {
    const k = Math.min(1, (t - t0) / 1400);
    el.textContent = Math.round(to * (1 - (1 - k) ** 3)) + end;
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};

// Show things as they scroll into view
const seen = new IntersectionObserver(list => list.forEach(e => {
  if (!e.isIntersecting) return;
  seen.unobserve(e.target);
  e.target.classList.add('see');
  if (!calm) e.target.querySelectorAll('[data-n]').forEach(count);
}), { threshold: 0.12 });
all('.rv').forEach(el => seen.observe(el));
const flow = new IntersectionObserver(list => { if (list[0].isIntersecting) { $('steps').classList.add('go'); flow.disconnect(); } }, { threshold: 0.25 });
flow.observe($('steps'));

// Marketplace filter: cards slide to their new place
const cards = [...$('mk').children];
$('filters').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  [...$('filters').children].forEach(x => x.setAttribute('aria-pressed', x === b));
  const before = new Map(cards.filter(c => !c.hidden).map(c => [c, c.getBoundingClientRect()]));
  cards.forEach(c => { c.classList.add('see'); c.hidden = b.dataset.f !== 'all' && c.dataset.k !== b.dataset.f; });
  if (calm) return;
  cards.filter(c => !c.hidden).forEach(c => {
    const a = before.get(c), z = c.getBoundingClientRect();
    c.animate(a ? [{ transform: `translate(${a.left - z.left}px,${a.top - z.top}px)` }, { transform: 'none' }]
                : [{ opacity: 0, transform: 'scale(.85)' }, { opacity: 1, transform: 'none' }],
      { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
  });
});

// Contact form: one button sends email through Web3Forms, the other opens WhatsApp
const PHONE = '919487676941';
const form = $('form'), say = $('say');
const waLink = () => {
  const d = new FormData(form), row = (n, v) => v ? `${n}: ${v}\n` : '';
  return `https://wa.me/${PHONE}?text=` + encodeURIComponent(
    `Hi Tamilarasu, I am ${d.get('name')}.\n` + row('Topic', d.get('topic')) + row('Email', d.get('email')) + row('Phone', d.get('phone')) + `\n${d.get('message')}`);
};
const tell = (text, bad, links = []) => {
  say.className = bad ? 'w bad' : 'w'; say.textContent = text;
  if (!links.length) return;
  const row = document.createElement('span');
  links.forEach(([name, url]) => {
    const a = document.createElement('a');
    a.href = url; a.textContent = name;
    if (url.startsWith('https')) { a.target = '_blank'; a.rel = 'noopener'; }
    row.append(a);
  });
  say.append(row);
};
form.addEventListener('submit', async e => {
  e.preventDefault();
  if (form.dataset.preview) return tell('Preview only: the message is sent directly by email on the live website.');
  const btn = $('send'), text = btn.querySelector('span'), old = text.textContent;
  btn.disabled = true; text.textContent = 'Sending'; say.textContent = '';
  let why = 'Could not reach the email service. Check your internet or ad blocker.';
  try {
    const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) });
    const reply = await r.json().catch(() => ({}));
    if (!r.ok || reply.success === false) { why = reply.message ? `The email service said: ${reply.message}.` : 'The email service did not accept the message.'; throw 0; }
    form.reset(); tell('Email sent. I will reply soon.');
  } catch {
    tell(`The email was not sent. ${why} Please try again.`, true);
  }
  btn.disabled = false; text.textContent = old;
});
$('wa').addEventListener('click', () => {
  if (!$('fName').reportValidity() || !$('fMsg').reportValidity()) return;
  const url = waLink();
  try { window.open(url, '_blank', 'noopener'); } catch {}
  tell('Press send in WhatsApp to finish. If it did not open, use this:', false, [['Open WhatsApp', url]]);
});

// Opening screen: counts to 100, then slides up. Starts only when the page is loaded and visible. A click skips it
const root = document.documentElement, opening = $('open');
let opened = false;
const enter = quick => {
  if (opened) return;
  opened = true;
  root.classList.remove('lock'); root.classList.add('ready');
  if (quick) return opening.remove();
  opening.classList.add('out');
  setTimeout(() => opening.remove(), 900);
};
if (calm) enter(true);
else {
  root.classList.add('lock');
  opening.addEventListener('click', () => enter(true));
  let started = false;
  const play = () => {
    if (started || opened || document.hidden) return;
    started = true;
    const t0 = performance.now(), LONG = 1800;
    const step = t => {
      if (opened) return;
      const k = Math.min(1, Math.max(0, (t - t0) / LONG)), v = k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2;
      $('fill').style.width = v * 100 + '%';
      $('pct').textContent = Math.round(v * 100) + '%';
      if (k < 1) return requestAnimationFrame(step);
      setTimeout(enter, 250);
    };
    requestAnimationFrame(step);
  };
  const soon = () => setTimeout(play, 350);
  if (document.readyState === 'complete') soon(); else { addEventListener('load', soon); setTimeout(play, 3000); }
  document.addEventListener('visibilitychange', play);
}
}

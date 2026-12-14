/* V5 : comportement des variantes de composants de l'accueil (2026-12-14), voir assets/variantes.css. */
{
const still = location.search.includes('static') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* écrans illustrés : l'animation se lance quand l'écran entre à l'écran */
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); seen.unobserve(e.target) } }), { threshold: .35 });
$$('[data-vx-once] .tl-v').forEach(v => seen.observe(v));
$$('.sk-cols').forEach(c => $$('i', c).forEach((b, i) => { b.style.transitionDelay = (.3 + i * .07) + 's' }));

/* outils C : onglets qui défilent seuls jusqu'au premier clic */
$$('[data-vt-tabs]').forEach(box => {
  const tabs = $$('.vt-tab', box), txt = $$('.vt-txt>div', box), scr = $$('.vx-scr .tl-v', box);
  let cur = 0, tm, started = false;
  const go = i => {
    cur = i;
    [tabs, txt, scr].forEach(l => l.forEach((el, j) => el.classList.toggle('on', j === i)));
    tabs.forEach((t, j) => t.setAttribute('aria-selected', j === i));
    clearTimeout(tm);
    if (!still && !box.hasAttribute('data-tabs-paused')) tm = setTimeout(() => go((cur + 1) % tabs.length), 6000);
  };
  tabs.forEach((t, i) => t.addEventListener('click', () => { box.setAttribute('data-tabs-paused', ''); go(i) }));
  new IntersectionObserver(es => { if (!started && es[0].isIntersecting) { started = true; go(0) } }, { threshold: .3 }).observe(box);
});

/* outils D : l'écran suit le bloc de texte au centre de l'écran */
$$('[data-vt-sticky]').forEach(box => {
  const items = $$('.vt-st-i', box), scr = $$('.vt-st-s .tl-v', box);
  const pick = i => { items.forEach((el, j) => el.classList.toggle('on', j === i)); scr.forEach((el, j) => el.classList.toggle('on', j === i)) };
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) pick(items.indexOf(e.target)) }), { rootMargin: '-45% 0px -45% 0px' });
  items.forEach(el => io.observe(el));
  pick(0);
});

/* « Que vous gériez 1 site ou 10 000 » : itérations ([data-cf-it]), même comportement que l'original (assets/hero.js) */
$$('[data-cf-it]').forEach(box => {
  const cs = [...box.children], ds = $$('.cf-dots i', box.parentNode); let cur = 0, user = false, lock = 0, ht;
  const go = i => { if (i === cur) return; cur = i; lock = Date.now() + 250; cs.forEach((c, j) => c.classList.toggle('on', j === i)); ds.forEach((d, j) => d.classList.toggle('on', j === i)) };
  cs.forEach((c, i) => {
    c.addEventListener('mouseenter', () => { user = true; clearTimeout(ht); (function h() { const w = lock - Date.now(); if (w > 0 && cur !== i) { ht = setTimeout(h, w); return } if (c.matches(':hover')) go(i) })() });
    c.addEventListener('click', () => { user = true; clearTimeout(ht); go(i) });
    c.addEventListener('focus', () => go(i));
  });
  box.addEventListener('mouseleave', () => { user = false; clearTimeout(ht) });
  if (!still) { const io = new IntersectionObserver(e => { if (e[0].isIntersecting) { io.disconnect(); setInterval(() => { if (!user) go((cur + 1) % cs.length) }, 4500) } }, { threshold: .6 }); io.observe(box) }
  const lw = () => { const n = cs.length, g = 16, tot = box.clientWidth - g * (n - 1); box.style.setProperty('--lw', (tot * 1.9 / (n - 1 + 1.9)) + 'px') };
  lw(); addEventListener('resize', lw);
});

/* simulateurs : [data-sim] > input[data-k=s|h|c], sorties [data-o] */
const f = n => Math.round(n).toLocaleString('fr-FR').replace(/\s/g, ' ');
$$('[data-sim]').forEach(box => {
  const k = n => box.querySelector('[data-k=' + n + ']'), s = k('s'), h = k('h'), c = k('c');
  const count = box.querySelector('#site-count');
  const steps = $$('.vs-stepper button', box);
  const set = (o, t) => $$('[data-o=' + o + ']', box).forEach(e => { e.textContent = t });
  const up = () => {
    const S = +s.value, H = +h.value, C = +c.value;
    if (count && count.value !== s.value) count.value = s.value;
    steps.forEach(btn => { btn.disabled = btn.dataset.step === '-1' ? S <= +s.min : S >= +s.max });
    [s, h, c].forEach(r => r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min) * 100) + '%'));
    set('s', f(S)); set('sl', S > 1 ? 'sites' : 'site'); set('h', f(H) + ' h'); set('c', C + ' €');
    set('th', f(S * H) + ' h'); set('eu', f(S * H * C) + ' €'); set('ps', f(H * C) + ' €');
    $$('[data-set]', box).forEach(b => b.setAttribute('aria-pressed', +b.dataset.set === S));
    try { sessionStorage.setItem('ez-sim', JSON.stringify({ sites: S })) } catch (e) {}
  };
  /* crans : 11 repères sous chaque curseur, allumés jusqu'à la valeur */
  const ticks = box.hasAttribute('data-ticks') ? [s, h, c].map(r => { const t = document.createElement('div'); t.className = 'vs-ticks'; t.setAttribute('aria-hidden', 'true'); t.innerHTML = '<i></i>'.repeat(11); r.after(t); return [r, [...t.children]] }) : [];
  const lit = () => ticks.forEach(([r, l]) => { const p = (r.value - r.min) / (r.max - r.min); l.forEach((i, j) => i.classList.toggle('on', j / 10 <= p + 1e-9)) });
  [s, h, c].forEach(r => r.addEventListener('input', lit));
  [s, h, c].forEach(r => r.addEventListener('input', up));
  // Le curseur applique ses bornes et son pas à toutes les saisies.
  const setSites = value => {
    s.value = value;
    s.dispatchEvent(new Event('input', { bubbles: true }));
  };
  if (count) {
    const selectCount = () => count.select();
    count.addEventListener('focus', () => {
      selectCount();
      count.addEventListener('click', selectCount, { once: true });
    });
    count.addEventListener('input', () => {
      if (count.value !== '') setSites(count.value);
    });
    count.addEventListener('blur', () => { count.value = s.value });
    count.addEventListener('keydown', e => {
      if (e.key === 'Enter') count.blur();
    });
    steps.forEach(btn => btn.addEventListener('click', () => setSites(+s.value + +btn.dataset.step)));
  }
  $$('[data-set]', box).forEach(b => b.addEventListener('click', () => setSites(b.dataset.set)));
  up(); lit();
});

/* créneaux : même calendrier que demo.html (jours ouvrés, fériés exclus, créneaux tirés du jour) */
const BASE = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00'];
const HOL = ['2026-12-25', '2027-01-01', '2027-04-05', '2027-05-01', '2027-05-08', '2027-05-13', '2027-05-24'];
const key = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const slotsOf = d => { let s = d.getFullYear() * 400 + d.getMonth() * 31 + d.getDate(); const r = () => (s = s * 16807 % 2147483647) / 2147483647; return BASE.filter(() => r() > .42) };
const href = d => 'demo.html#' + d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
const nextDays = n => {
  const out = [], d = new Date(); d.setHours(0, 0, 0, 0);
  while (out.length < n) { d.setDate(d.getDate() + 1); if (d.getDay() % 6 && !HOL.includes(key(d)) && slotsOf(d).length) out.push(new Date(d)) }
  return out;
};
const wd = (d, o) => d.toLocaleDateString('fr-FR', o);
const A = '<svg class="ico" aria-hidden="true"><use href="#arrow"/></svg>';

/* B : agenda des cinq prochains jours ouvrés */
$$('[data-week]').forEach(box => {
  box.innerHTML = '<div class="vc-wh"><b>Démo personnalisée</b><span>30 minutes · heure de Paris</span></div><div class="vc-cols">' +
    nextDays(5).map(d => '<div class="vc-col"><span>' + wd(d, { weekday: 'short' }) + '<b>' + d.getDate() + '</b></span>' +
      slotsOf(d).slice(0, 3).map(t => '<a href="' + href(d) + '">' + t + '</a>').join('') + '</div>').join('') +
    '</div><a class="vc-all" href="demo.html">Voir tous les créneaux →</a>';
});

/* C : choix du jour puis de l'heure */
$$('[data-pick]').forEach(box => {
  const days = nextDays(6), dEl = box.querySelector('.vc-days'), tEl = box.querySelector('.vc-times'), go = box.querySelector('.vc-go');
  let day = 0, time = null;
  const draw = () => {
    dEl.innerHTML = days.map((d, i) => '<button type="button" aria-pressed="' + (i === day) + '" data-i="' + i + '"><span>' + wd(d, { weekday: 'short' }) + '</span><b>' + d.getDate() + '</b>' + wd(d, { month: 'short' }) + '</button>').join('');
    tEl.innerHTML = slotsOf(days[day]).map(t => '<button type="button" aria-pressed="' + (t === time) + '">' + t + '</button>').join('');
    if (time) { go.removeAttribute('aria-disabled'); go.href = href(days[day]); go.innerHTML = 'Réserver ' + wd(days[day], { weekday: 'long', day: 'numeric', month: 'long' }) + ' à ' + time + ' ' + A }
    else { go.setAttribute('aria-disabled', 'true'); go.removeAttribute('href'); go.textContent = 'Choisissez un créneau' }
  };
  dEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { day = +b.dataset.i; time = null; draw() } });
  tEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { time = b.textContent; draw() } });
  draw();
});

/* D : le prochain créneau libre */
$$('[data-next]').forEach(box => {
  const d = nextDays(1)[0], t = slotsOf(d)[0], tomorrow = new Date(); tomorrow.setHours(0, 0, 0, 0); tomorrow.setDate(tomorrow.getDate() + 1);
  box.querySelector('[data-next-d]').textContent = (d.getTime() === tomorrow.getTime() ? 'Demain, ' + wd(d, { weekday: 'long', day: 'numeric', month: 'long' }) : wd(d, { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^./, c => c.toUpperCase()));
  box.querySelector('[data-next-t]').textContent = t;
  box.querySelector('[data-next-a]').href = href(d);
});
}

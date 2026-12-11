/* Hero de l'accueil : composition abstraite aux couleurs d'Eezytrace, posée en mosaïque (tessera.js),
   en ambiance « ciel » (blanc lumineux, halos cyan) ; par-dessus, en verre clair (liquid glass), trois cartes
   Relever → Alerter → Piloter, chacune avec une petite animation de ce qu'elle dit, puis les chiffres clés qui défilent. Au téléphone, les cartes passent une à une. */
{
const band = document.querySelector('.tv-root .tv-band');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (band) {
  /* la composition « ciel » : fond blanc lumineux, halos cyan, une touche de jaune, des vagues à peine marquées */
  const W = 2048, H = 1024, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  x.fillStyle = '#f6fafc'; x.fillRect(0, 0, W, H);
  [[.2, .78, .42, '20,180,216', .42], [.55, .22, .45, '185,233,244', .9], [.86, .62, .38, '20,180,216', .28], [.4, .1, .3, '255,255,255', .95], [.7, .95, .3, '230,247,251', .9], [.86, .84, .1, '255,201,60', .6], [.08, .15, .3, '236,248,252', .9]]
    .forEach(([cx, cy, r, rgb, a]) => { const g = x.createRadialGradient(cx * W, cy * H, 0, cx * W, cy * H, r * W); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); x.fillStyle = g; x.fillRect(0, 0, W, H) });
  for (let k = 0; k < 7; k++) {
    x.beginPath();
    for (let px = 0; px <= W; px += 16) { const py = H * (.12 + k * .13) + Math.sin(px / W * 6.3 + k * 1.3) * 60 + Math.sin(px / W * 15 + k) * 18; px ? x.lineTo(px, py) : x.moveTo(px, py) }
    x.strokeStyle = 'rgba(10,28,46,' + (.025 + (k % 3) * .0125) + ')'; x.lineWidth = 10 + k * 3; x.stroke();
  }
  const m = document.createElement('canvas'); m.width = 256; m.height = 128;
  const mx = m.getContext('2d'); mx.fillStyle = '#777'; mx.fillRect(0, 0, 256, 128);
  window.Tessera.mount(band, { texture: c, mask: m, tile: 1, drift: true });

  /* animations des cartes */
  const temp = band.querySelector('[data-temp]');
  const alert = band.querySelector('[data-alert]');
  const bars = [...band.querySelectorAll('[data-rank] i')];
  const AL = [['bad', 'Alerte · chambre froide à 6,8 °C'], ['warn', 'Action corrective assignée'], ['ok', 'Action corrective clôturée']];
  const T = [3.1, 2.9, 3.0, 2.8, 3.2, 2.9];
  let n = 0;
  const tick = () => {
    n++;
    if (temp) temp.textContent = T[n % T.length].toLocaleString('fr-FR', { minimumFractionDigits: 1 }) + ' °C';
    if (alert) { const a = AL[n % 3]; alert.dataset.s = a[0]; alert.lastChild.textContent = a[1] }
    bars.forEach((b, i) => { const v = i === 4 ? 38 + (n % 3) * 6 : 72 + ((n * 7 + i * 13) % 26); b.style.width = v + '%' });
  };
  tick();

  /* au téléphone, une carte à la fois */
  const steps = [...band.querySelectorAll('.tv-step')], dots = [...band.querySelectorAll('.tv-dots button')];
  let cur = 0;
  const show = i => { cur = i; steps.forEach((s, j) => s.classList.toggle('on', j === i)); dots.forEach((d, j) => d.setAttribute('aria-pressed', j === i)) };
  dots.forEach((d, i) => d.addEventListener('click', () => show(i)));
  show(0);
  if (!reduce) {
    setInterval(tick, 1800);
    setInterval(() => { if (getComputedStyle(band.querySelector('.tv-dots')).display !== 'none') show((cur + 1) % steps.length) }, 4500);
  }

  /* chiffres clés : ils défilent jusqu'à leur valeur une fois la mosaïque posée */
  band.querySelectorAll('.tv-figs b').forEach((b, i) => {
    const to = +b.dataset.to, pre = b.dataset.pre || '', suf = b.dataset.suf || '';
    const fmt = v => pre + Math.round(v).toLocaleString('fr-FR').replace(/\s/g, '\u00a0') + suf;
    if (reduce) { b.textContent = fmt(to); return }
    b.textContent = fmt(0);
    const t0 = performance.now() + 2300 + i * 150;
    const step = now => { const u = Math.min(1, Math.max(0, (now - t0) / 1400)); b.textContent = fmt(to * (1 - (1 - u) ** 3)); if (u < 1) requestAnimationFrame(step) };
    requestAnimationFrame(step);
  });

  /* au téléphone, les points des étapes se placent au-dessus des chiffres */
  const figs = band.querySelector('.tv-figs');
  new ResizeObserver(() => band.style.setProperty('--figs-h', figs.offsetHeight + 'px')).observe(figs);
}
}

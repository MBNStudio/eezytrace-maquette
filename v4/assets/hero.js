/* Cartes Relever, Alerter, Piloter et chiffres clés sous la cuisine 3D. */
{
const band = document.querySelector('.tv-root .tv-band');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (band) {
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

  /* chiffres clés : ils défilent jusqu'à leur valeur à l’arrivée sur la page */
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

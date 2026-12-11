{
const I = n => '<svg class="ico" aria-hidden="true"><use href="assets/icons.svg#' + n + '"/></svg>';
const page = document.body.dataset.page || '';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* bandeau de maquette, navigation, pied de page */
const nav = [['plateforme.html', 'Plateforme', 'plateforme'], ['restauration-collective.html', 'Secteurs', 'secteur'], ['etude-de-cas-areas.html', 'Clients', 'client'], ['offres.html', 'Offres', 'offres']];
document.body.insertAdjacentHTML('afterbegin',
  '<header class="nav" id="nav"><div class="wrap"><a class="logo" href="index.html" aria-label="Eezytrace, accueil"><img src="assets/eezytrace-logo.png" alt="Eezytrace" width="172" height="30"></a>' +
  '<ul id="menu">' + nav.map(n => '<li><a href="' + n[0] + '"' + (n[2] === page ? ' class="on" aria-current="page"' : '') + '>' + n[1] + '</a></li>').join('') + '<li class="m-only"><a href="https://manager.eezytrace.com">Se connecter</a></li></ul>' +
  '<div class="nav-r"><a class="login" href="https://manager.eezytrace.com">Se connecter</a>' +
  '<a class="nav-cta" href="demo.html">Réserver une démo <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9L9 3M4 3h5v5"/></svg></a>' +
  '<button class="burger" id="burger" type="button" aria-label="Ouvrir le menu" aria-expanded="false">' + I('menu') + '</button></div></div></header>');

document.body.insertAdjacentHTML('beforeend',
  '<footer class="foot"><div class="wrap"><div class="foot-g">' +
  '<div><img src="assets/eezytrace-logo.png" alt="Eezytrace" width="172" height="30"><p style="margin:20px 0 8px;max-width:30ch;color:#c4d3e1">Pilotez votre sécurité alimentaire. Protégez votre marque.</p><p style="margin:0">Eeworx SAS · Patio de l\'Alta, 365 chemin du Camp de Sarlier, 13400 Aubagne</p></div>' +
  '<div><h4>Plateforme</h4><a href="plateforme.html#terrain">Application terrain</a><a href="plateforme.html#manager">Espace Manager</a><a href="plateforme.html#score">Eezytrace Score</a><a href="plateforme.html#integrations">Matériel et intégrations</a><a href="plateforme.html#dsi">Sécurité et DSI</a></div>' +
  '<div><h4>Secteurs</h4><a href="restauration-collective.html">Restauration collective</a><a href="restauration-collective.html#sous-secteurs">Scolaire, Ehpad, hôpitaux</a><a href="etude-de-cas-areas.html">Voyage et loisirs</a></div>' +
  '<div><h4>Eezytrace</h4><a href="etude-de-cas-areas.html">Études de cas</a><a href="offres.html">Offres</a><a href="demo.html">Réserver une démo</a><a href="https://manager.eezytrace.com">Espace Manager</a></div>' +
  '</div><div class="foot-b"><span>© 2026 Eeworx · Eezytrace</span><span>Maquette non contractuelle réalisée par MBN Studio. Aucune donnée n\'est envoyée depuis ces pages.</span></div></div></footer>');

const navEl = document.getElementById('nav');
const burger = document.getElementById('burger');
burger.addEventListener('click', () => { const o = navEl.classList.toggle('open'); burger.setAttribute('aria-expanded', o); burger.innerHTML = I(o ? 'close' : 'menu'); });
const onScroll = () => navEl.classList.toggle('sc', scrollY > 8);
addEventListener('scroll', onScroll, { passive: true }); onScroll();

/* onglets : [data-tabs] > [role=tablist] button + [role=tabpanel] */
document.querySelectorAll('[data-tabs]').forEach(box => {
  const tabs = [...box.querySelectorAll('[role=tab]')], panels = [...box.querySelectorAll('[role=tabpanel]')];
  const set = i => {
    tabs.forEach((t, j) => { t.setAttribute('aria-selected', i === j); t.tabIndex = i === j ? 0 : -1 });
    panels.forEach((p, j) => { p.hidden = i !== j });
    box.dispatchEvent(new CustomEvent('tab', { detail: i }));
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => { set(i); box.dataset.user = '1' });
    t.addEventListener('keydown', e => {
      const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (k) { e.preventDefault(); const n = (i + k + tabs.length) % tabs.length; set(n); tabs[n].focus(); box.dataset.user = '1' }
    });
  });
  set(Math.max(0, tabs.findIndex(t => t.getAttribute('aria-selected') === 'true')));
  box._set = set;
  if (box.hasAttribute('data-auto') && !reduce) {
    let n = 0; const iv = setInterval(() => { if (box.dataset.user) return clearInterval(iv); n = (n + 1) % tabs.length; set(n) }, +box.dataset.auto || 5000);
  }
});

/* réseau de sites animé (accueil, plateforme) */
document.querySelectorAll('[data-grid]').forEach(g => {
  const n = +g.dataset.grid, seed0 = +(g.dataset.seed || 7);
  let s = seed0; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  const st = Array.from({ length: n }, () => { const r = rnd(); return r < .06 ? 'bad' : r < .17 ? 'warn' : 'ok' });
  g.innerHTML = st.map((c, i) => '<i class="' + c + '" title="Site ' + String(i + 1).padStart(3, '0') + '"></i>').join('');
  if (reduce) return;
  const cells = g.children;
  setInterval(() => {
    const i = Math.floor(rnd() * n), c = cells[i];
    const cur = c.className.replace(' ping', '');
    const next = cur === 'bad' ? 'warn' : cur === 'warn' ? (rnd() < .7 ? 'ok' : 'bad') : (rnd() < .12 ? 'warn' : 'ok');
    c.className = next + ' ping';
    setTimeout(() => c.classList.remove('ping'), 1400);
  }, 650);
});

window.EZ = { I, reduce };
}

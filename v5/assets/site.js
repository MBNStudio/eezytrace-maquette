{
const I = n => '<svg class="ico" aria-hidden="true"><use href="#' + n + '"/></svg>';
const page = document.body.dataset.page || '';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* bandeau de maquette, navigation, pied de page */
const P = 'plateforme.html', S = 'restauration-collective.html', X = 'https://www.eezytrace.com';
const L = (h, t, d) => '<a href="' + h + '"><b>' + t + '</b>' + (d ? '<small>' + d + '</small>' : '') + '</a>';
const menus = {
  fonc: '<div class="mm-cols c4">' +
    '<div><p class="mm-h">Application HACCP</p>' + [['#terrain','Autocontrôles'],['#terrain','Traçabilité'],['#terrain','Relevés de température'],['#terrain','Contrôle à réception'],['#terrain','Plan de nettoyage et désinfection'],['#terrain','Liaisons froides et chaudes'],['#terrain','Fonctionnalités illimitées']].map(x => L(P + x[0], x[1])).join('') + '</div>' +
    '<div><p class="mm-h">Pilotage</p>' + [['#manager','Tableaux Monosite'],['#manager','Tableaux Multisites'],['#manager','Explore'],['#score','Scoring']].map(x => L(P + x[0], x[1])).join('') + '</div>' +
    '<div><p class="mm-h">Accompagnement</p>' + [['','Customer Success Manager'],['','Formations'],['','Eezytrace Academy']].map(x => L(P + x[0], x[1])).join('') + '</div>' +
    '<div class="mm-more"><p class="mm-h">Et bien plus...</p>' + [['Paramétrage sur-mesure',''],['Pilotage, Analyse et Aide à la prise de décisions',''],['Une équipe à vos côtés',''],['Capteurs, imprimantes, objets connectés...','#integrations'],['API & Intégrations','#integrations'],['Module Audit','']].map(x => L(P + x[1], x[0])).join('') + '</div></div>',
  sect: '<div class="mm-cols c2"><div><p class="mm-h">Restauration collective</p>' + L(S, 'Tous domaines') +
    [['Scolaire et universitaire','Cantines scolaires'],['Mairies et Collectivités','Cantines institutionnelles'],['Ehpad et Maisons de retraite','Ehpad, maisons de retraite'],['Hôpitaux','Hôpitaux, maisons de santé'],['Entreprises','Entreprises, administrations'],['Établissements pénitentiaires','Prisons, centres de détention, pénitenciers']].map(x => L(S + '#sous-secteurs', x[0], x[1])).join('') + '</div>' +
    '<div><p class="mm-h">Autres secteurs</p>' + [['Restauration commerciale','Restaurants, brasseries, café-restaurant'],['Restauration en hôtellerie','Hôtels'],['Métiers de bouche','Boulangeries'],['Industrie','Sites de production, usines'],['Stations-service','Pompes à essence, boutiques, restaurants'],['Grande distribution','Supermarchés, commerces de proximité']].map(x => L(S, x[0], x[1])).join('') + '</div></div>'
};
const nav = [['fonc', 'Fonctionnalités', 'plateforme', P], ['sect', 'Secteurs', 'secteur', S], ['', 'Visite guidée', 'visite', 'visite.html'], ['', 'Offres', 'offres', 'offres.html']];
document.body.insertAdjacentHTML('afterbegin',
  '<header class="nav" id="nav"><div class="wrap"><a class="logo" href="index.html" aria-label="Eezytrace, accueil"><img src="assets/eezytrace-logo.png" alt="Eezytrace" width="172" height="30"></a>' +
  '<ul id="menu"><span class="mi" aria-hidden="true"></span>' + nav.map(n => '<li><a href="' + n[3] + '"' + (n[0] ? ' data-mm="' + n[0] + '"' : '') + (n[2] === page ? ' class="on" aria-current="page"' : '') + '>' + n[1] + (n[0] ? '<svg class="chev" viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>' : '') + '</a></li>').join('') + '<li class="m-only"><a href="https://manager.eezytrace.com">Se connecter</a></li></ul>' +
  '<div class="nav-r"><a class="login" href="https://manager.eezytrace.com">Se connecter</a>' +
  '<a class="nav-cta" href="demo.html">Demander une démo <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9L9 3M4 3h5v5"/></svg></a>' +
  '<button class="burger" id="burger" type="button" aria-label="Ouvrir le menu" aria-expanded="false">' + I('ico-menu') + '</button></div></div>' +
  '<div class="mm" id="mm" aria-hidden="true"><div class="mm-box"><div class="mm-in">' + Object.keys(menus).map(k => '<div class="mm-p" data-p="' + k + '">' + menus[k] + '</div>').join('') + '</div></div></div></header>');

const F = (h, t) => '<a href="' + h + '">' + t + '</a>';
document.body.insertAdjacentHTML('beforeend',
  '<footer class="foot"><div class="wrap"><div class="foot-g f5">' +
  '<div><img src="assets/eezytrace-logo.png" alt="Eezytrace" width="172" height="30"><p style="margin:20px 0 8px;max-width:30ch;color:#c4d3e1">Pilotez votre Sécurité Alimentaire. Protégez votre marque.</p></div>' +
  '<div><h4>Fonctionnalités</h4>' + F(P + '#terrain', 'Application HACCP') + F(P + '#manager', 'Pilotage') + F(P, 'Accompagnement') + F(P + '#score', 'Eezytrace Score') + F(P + '#integrations', 'API & Intégrations') + '</div>' +
  '<div><h4>Secteurs</h4>' + F(S, 'Restauration collective') + F(S, 'Restauration commerciale') + F(S, 'Restauration en hôtellerie') + F(S, 'Stations-service') + F(S, 'Grande distribution') + '</div>' +
  '<div><h4>Ressources</h4>' + F(X + '/ressources', 'Centre de ressources') + F(X + '/ressources/blog', 'Blog') + F(X + '/ressources/guides', 'Guides') + F('etude-de-cas-areas.html', 'Témoignages et Études de cas') + F(X + '/ressources/bibliotheque', "Bibliothèque d'autocontrôles") + F(X + '/ressources/partenaires-techniques', 'Partenaires matériel') + F(X + '/ressources/api', 'API') + F(X + '/ressources/faq', 'FAQ') + '</div>' +
  '<div><h4>L\'entreprise</h4>' + F(X + '/ressources/eeworx', 'À propos') + F(X + '/ressources/blog', 'Actualité') + F('demo.html', 'Contact') + F('offres.html', 'Offres') + F('https://manager.eezytrace.com', 'Connexion Espace Manager') + '</div>' +
  '</div><div class="foot-b"><span>Copyright © 2026 Eeworx Tous droits réservés</span><span>Maquette non contractuelle réalisée par MBN Studio. Aucune donnée n\'est envoyée depuis ces pages.</span></div></div></footer>');

/* méga-menu : un seul panneau qui se redimensionne et fait glisser son contenu d'un onglet à l'autre */
{
  const mm = document.getElementById('mm'), box = mm.querySelector('.mm-box'), menu = document.getElementById('menu'), mi = menu.querySelector('.mi');
  const items = [...menu.querySelectorAll('a[data-mm]')], panes = [...mm.querySelectorAll('.mm-p')], order = Object.keys(menus);
  let cur = null, t;
  const pill = a => { if (!a) { mi.style.opacity = 0; return } mi.style.opacity = 1; mi.style.width = a.offsetWidth + 'px'; mi.style.transform = 'translateX(' + a.parentNode.offsetLeft + 'px)' };
  const open = (k, a) => {
    clearTimeout(t);
    const p = panes.find(x => x.dataset.p === k), prev = cur;
    panes.forEach(x => { const d = order.indexOf(x.dataset.p) - order.indexOf(k); x.classList.toggle('on', x === p); x.style.transform = x === p ? 'none' : 'translateX(' + (d < 0 ? -60 : 60) + 'px)' });
    const W = box._W || (box._W = Math.max.apply(null, panes.map(x => x.offsetWidth)) + 24); box.style.width = W + 'px'; box.style.height = p.offsetHeight + 'px';
    const w = W, R = mm.getBoundingClientRect(), r = a.getBoundingClientRect(), sc = mm.offsetWidth / (R.width || 1), vw = mm.offsetWidth, cx = (r.left + r.width / 2 - R.left) * sc; const cta = navEl.querySelector('.nav-cta'), cr = cta ? (cta.getBoundingClientRect().right - R.left) * sc : vw - 16; box.style.setProperty('--ax', Math.max(w / 2 + 16, cr - w / 2) + 'px');
    mm.classList.add('open'); mm.classList.toggle('morph', !!prev); cur = k; items.forEach(i => i.classList.toggle('hot', i === a)); pill(a);
  };
  const shut = () => { mm.classList.remove('open', 'morph'); cur = null; items.forEach(i => i.classList.remove('hot')) };
  const close = () => { t = setTimeout(() => { shut(); if (!menu.matches(':hover')) pill(menu.querySelector('a.on')) }, 120) };
  items.forEach(a => { a.addEventListener('mouseenter', () => matchMedia('(min-width: 961px)').matches && open(a.dataset.mm, a)); a.addEventListener('focus', () => open(a.dataset.mm, a)); });
  menu.querySelectorAll('a:not([data-mm])').forEach(a => a.addEventListener('mouseenter', () => { clearTimeout(t); shut(); pill(a) }));
  menu.addEventListener('mouseleave', close); mm.addEventListener('mouseenter', () => clearTimeout(t)); mm.addEventListener('mouseleave', close);
  addEventListener('keydown', e => { if (e.key === 'Escape') close() });
  addEventListener('load', () => pill(menu.querySelector('a.on')));
  const q = new URLSearchParams(location.search).get('mm'); if (q) setTimeout(() => open(q, items.find(i => i.dataset.mm === q)), 100); setTimeout(() => pill(menu.querySelector('a.on')), 50);
}

const navEl = document.getElementById('nav');
const burger = document.getElementById('burger');
burger.addEventListener('click', () => { const o = navEl.classList.toggle('open'); burger.setAttribute('aria-expanded', o); burger.innerHTML = I(o ? 'close' : 'ico-menu'); });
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
(function(){var n=document.getElementById('nav');if(!n)return;document.documentElement.style.setProperty('--nav-h',n.offsetHeight+'px');function f(){n.classList.toggle('scrolled',scrollY>8)}f();addEventListener('scroll',f,{passive:true})})();

/* arrivée sur une page : toujours en haut, sauf ancre explicite */
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
if (!location.hash) { window.scrollTo(0, 0); addEventListener('load', () => window.scrollTo(0, 0)); }

/* V5 (2026-12-14) : on ne travaille que l'accueil, la visite guidée et les offres.
   Les autres liens (menu, pied de page, contenus) restent affichés mais ne mènent nulle part ;
   toute demande de démo s'ouvre dans une fenêtre, sans quitter la page (tiroir depuis le bas sur mobile). */
(function () {
  const root = document.documentElement;
  if (root.classList.contains('embed')) return;
  const OK = /^(index|visite|offres|demo)\.html([?#]|$)|^#/;
  const off = () => document.querySelectorAll('a[href]').forEach(a => {
    // Le sélecteur de maquettes reste actif, même vers les pages absentes de la V5.
    if (a.closest('.mq-ver') || OK.test(a.getAttribute('href'))) return;
    a.removeAttribute('href');
    a.classList.add('off');
  });
  off(); addEventListener('DOMContentLoaded', off); addEventListener('load', off);
  document.body.insertAdjacentHTML('beforeend', '<dialog class="bk-dlg" id="bk-dlg" aria-label="Demander une démo"><span class="bk-grip" aria-hidden="true"></span><button class="bk-x" type="button" aria-label="Fermer"><svg class="ico" aria-hidden="true"><use href="#close"/></svg></button><iframe title="Demander une démo" src="about:blank"></iframe></dialog>');
  const dlg = document.getElementById('bk-dlg'), frame = dlg.querySelector('iframe');
  const close = () => dlg.open && dlg.close();
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="demo.html"]'); if (!a || !dlg.showModal) return;
    e.preventDefault();
    const h = a.getAttribute('href'), i = h.indexOf('#');
    frame.src = 'demo.html?embed' + (i > -1 ? h.slice(i) : '');
    const nav = document.getElementById('nav'); if (nav && nav.classList.contains('open')) document.getElementById('burger').click();
    /* la page est mise à l'échelle (zoom de la V3) : la fenêtre, elle, s'affiche à l'échelle 1 (clics justes dans le cadre) */
    dlg.style.zoom = 1 / (parseFloat(root.style.zoom) || 1);
    dlg.showModal();
  });
  dlg.querySelector('.bk-x').onclick = close;
  dlg.addEventListener('click', e => { if (e.target === dlg) close() });
  dlg.addEventListener('close', () => { frame.src = 'about:blank'; dlg.style.transform = '' });
  addEventListener('message', e => { if (e.data === 'ez-close-booking') close() });
  /* tiroir mobile : on le tire vers le bas pour le fermer */
  const grip = dlg.querySelector('.bk-grip'); let y0 = null;
  grip.addEventListener('pointerdown', e => { y0 = e.clientY; dlg.classList.add('drag'); grip.setPointerCapture(e.pointerId) });
  grip.addEventListener('pointermove', e => { if (y0 !== null) dlg.style.transform = 'translateY(' + Math.max(0, e.clientY - y0) + 'px)' });
  grip.addEventListener('pointerup', e => { const d = e.clientY - y0; y0 = null; dlg.classList.remove('drag'); dlg.style.transform = ''; if (d > 90) close() });
})();

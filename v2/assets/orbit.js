{
/* Hero « orbite » : échelle de la scène, anneau de panneaux courbes autour de la vidéo, bouton pause. */
const root = document.getElementById('oh');
if (root) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (navigator.webdriver || reduce) root.classList.add('still');

  /* échelle : la scène fait 1440 px de large ; au téléphone, on cadre la zone de l'anneau (860 px) */
  const scale = () => {
    const w = root.clientWidth;
    root.style.setProperty('--oh-s', String(w / 1440));
    root.style.setProperty('--oh-m', String(w / 860));
  };
  const ro = new ResizeObserver(scale); ro.observe(root); scale();

  /* longueur des traits qui relient les cartes à la vidéo */
  root.querySelectorAll('.lines .base').forEach(p => p.style.setProperty('--len', Math.ceil(p.getTotalLength())));

  /* anneau : [angle, arc, y, hauteur, type, contenu] ; chaque panneau est découpé en lamelles posées sur un cylindre */
  const CHECK = '<svg viewBox="0 0 12 12" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 6.3l2.3 2.3 4.7-5"/></svg>';
  const P = [
    [-18.1, 33.5, -34.3, 84.2, 'card', ['ic-c', 'Autocontrôles', '100+ types paramétrables.']],
    [-4.9, 29.2, 102, 74.5, 'card', ['ic-n', 'Relevés', 'Sondes connectées.']],
    [47.3, 38.9, 43.6, 74.1, 'card', ['ic-s', 'Alertes', 'Le bon responsable prévenu.']],
    [-41.5, 29.6, 86.4, 89.7, 'card', ['ic-b', 'Traçabilité', 'Photo ou QR code.']],
    [44.3, 29, 157.6, 75.6, 'card', ['ic-t', 'Nettoyage', 'Plans de nettoyage.']],
    [-103.8, 24, -30, 92, 'card', ['ic-t', 'Score', 'Sites à risque.']],
    [112.6, 20.8, -22, 90, 'card', ['ic-c', 'API', 'Ouvertes.', 'dark']],
    [-105.2, 26, 90.9, 73, 'card', ['ic-s', 'DLC', 'Calculées seules.']],
    [-127.3, 16, 72.5, 78, 'stat', ['18', 'langues']],
    [115.5, 25, 120, 70, 'card', ['ic-r', 'Audits', "Plans d'action."]],
    [150, 22, -30, 92, 'card', ['ic-b', 'Suivi', 'En temps réel.']],
    [178, 26, 70, 84, 'card', ['ic-n', 'Academy', 'Équipes formées.']],
    [-150, 22, -25, 100, 'stat', ['80 M', 'contrôles par an']],
    [-175, 18, 150, 50, 'stat', ['50+', 'nouveautés par an']]
  ];
  const inner = (k, x, W, H) => {
    if (k === 'card') return '<div class="pn ' + (x[3] === 'dark' ? 'drk' : 'glass') + '" style="width:' + W + 'px;height:' + H + 'px"><div class="ct"><i class="' + x[0] + '">' + CHECK + '</i><b style="top:' + (H / 2 - 21) + 'px">' + x[1] + '</b><small style="top:' + (H / 2 + 4) + 'px">' + x[2] + '</small></div></div>';
    if (k === 'stat') return '<div class="pn glass stat" style="width:' + W + 'px;height:' + H + 'px"><div class="ct"><b style="top:' + (H / 2 - 18) + 'px">' + x[0] + '</b><small style="top:' + (H / 2 + 7) + 'px">' + x[1] + '</small></div></div>';
    if (k === 'tile') return '<div class="pn tile" style="width:' + W + 'px;height:' + H + 'px;background-image:url(assets/img/' + x + '.jpg)"></div>';
    return '<div class="pn ' + k + '" style="width:' + W + 'px;height:' + H + 'px"></div>';
  };
  const spin = root.querySelector('.spin');
  const R = 339, MAXSTEP = 1.7, SPEED = 360 / 46, rad = Math.PI / 180;
  const path = document.createElement('div');
  path.className = 'path';
  path.style.cssText = 'width:' + 2 * (R + 3) + 'px;height:' + 2 * (R + 3) + 'px;left:' + -(R + 3) + 'px;top:' + -(R + 3) + 'px;transform:translateY(-52px) rotateX(90deg)';
  spin.parentNode.insertBefore(path, spin);
  const panels = P.map(p => {
    const [phi, arc, y, H, k] = p, n = Math.ceil(arc / MAXSTEP), d = arc / n;
    const W = R * arc * rad, slice = W / n, chord = 2 * R * Math.sin(d * rad / 2) + 1.2;
    const el = document.createElement('div');
    el.className = 'pnl';
    let html = '';
    for (let i = 0; i < n; i++) {
      const a = phi - arc / 2 + d * (i + .5);
      html += '<div class="st" style="width:' + chord.toFixed(2) + 'px;height:' + H + 'px;left:' + (-chord / 2).toFixed(2) + 'px;top:' + (y - H / 2) + 'px;transform:rotateY(' + a.toFixed(3) + 'deg) translateZ(' + (R * Math.cos(d * rad / 2)).toFixed(2) + 'px)"><div style="position:absolute;top:0;left:' + (-(i * slice) - (chord - slice) / 2).toFixed(2) + 'px">' + inner(k, p[5], W.toFixed(1), H) + '</div></div>';
    }
    el.innerHTML = html;
    spin.appendChild(el);
    return { el, phi, back: null };
  });
  const place = a => {
    spin.style.transform = 'rotateY(' + a.toFixed(2) + 'deg)';
    panels.forEach(p => { const b = Math.cos((p.phi + a) * rad) < 0.02; if (b !== p.back) { p.back = b; p.el.classList.toggle('bk', b) } });
  };
  place(0);
  if (!root.classList.contains('still')) {
    const t0 = performance.now();
    let on = true;
    const io = new IntersectionObserver(e => { on = e[0].isIntersecting }); io.observe(root);
    const f = now => { if (on) place((now - t0) / 1000 * SPEED); requestAnimationFrame(f) };
    requestAnimationFrame(f);
  }

  /* vidéo : arrêtée si l'utilisateur réduit les animations */
  const v = document.getElementById('hv');
  if (reduce) { v.removeAttribute('autoplay'); v.pause() }
}
}

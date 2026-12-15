/* Thèmes de la maquette : quatre propositions, deux claires et deux sombres, choisies dans la pastille « Thème » en bas à droite.
   Chargé dans <head> pour poser le thème avant l'affichage. Le choix est gardé d'une page à l'autre ;
   un lien peut l'imposer : index.html?theme=nuit (signature, lagon, nuit, carbone).
   Les couleurs sont dans themes.css (et site.css pour Signature). */
(() => {
  const THEMES = [
    ['signature', 'Signature', 'light', 'Blanc et marine, la base actuelle'],
    ['lagon', 'Lagon', 'light', 'Le cyan du logo en grands aplats'],
    ['nuit', 'Nuit', 'dark', 'Marine profond, salle de contrôle'],
    ['carbone', 'Carbone', 'dark', 'Graphite neutre, le plus sobre']
  ];
  const KEY = 'ez-theme', root = document.documentElement;
  const find = id => THEMES.find(t => t[0] === id);
  const read = () => { try { return localStorage.getItem(KEY) } catch (e) { return null } };
  const apply = t => {
    root.dataset.theme = t[0]; root.dataset.mode = t[2];
    document.querySelectorAll('.th-o').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === t[0]));
    const n = document.querySelector('.th-b b'); if (n) n.textContent = t[1];
  };
  const asked = find(new URLSearchParams(location.search).get('theme'));
  const save = id => { try { localStorage.setItem(KEY, id) } catch (e) { /* navigation privée : le choix ne vaut que pour la page */ } };
  if (asked) save(asked[0]);
  apply(asked || find(read()) || THEMES[0]);
  /* les autres onglets et la fenêtre de réservation suivent */
  addEventListener('storage', e => { if (e.key === KEY && find(e.newValue)) apply(find(e.newValue)) });

  const pick = id => {
    const t = find(id); save(id);
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return apply(t);
    root.classList.add('th-fade');
    document.startViewTransition(() => apply(t)).finished.finally(() => root.classList.remove('th-fade'));
  };
  addEventListener('DOMContentLoaded', () => {
    if (new URLSearchParams(location.search).has('embed')) return;
    const group = (m, l) => '<p>' + l + '</p>' + THEMES.filter(t => t[2] === m).map(t =>
      '<button type="button" class="th-o" data-id="' + t[0] + '"><span class="th-v" data-theme="' + t[0] + '" aria-hidden="true"><i></i><i></i><i></i></span><span><b>' + t[1] + '</b><small>' + t[3] + '</small></span></button>').join('');
    document.body.insertAdjacentHTML('beforeend', '<div class="th"><div class="th-p" id="th-p" role="group" aria-label="Thèmes de couleur" hidden>' + group('light', 'Clair') + group('dark', 'Sombre') +
      '</div><button type="button" class="th-b" aria-expanded="false" aria-controls="th-p"><span aria-hidden="true"></span>Thème <b></b></button></div>');
    const box = document.querySelector('.th'), panel = box.querySelector('.th-p'), btn = box.querySelector('.th-b');
    const toggle = o => { panel.hidden = !o; btn.setAttribute('aria-expanded', o) };
    apply(find(root.dataset.theme));
    btn.addEventListener('click', () => toggle(panel.hidden));
    /* le panneau reste ouvert après un choix, pour comparer les thèmes à la suite */
    panel.addEventListener('click', e => { const b = e.target.closest('.th-o'); if (b) pick(b.dataset.id) });
    document.addEventListener('click', e => { if (!box.contains(e.target)) toggle(false) });
    addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { toggle(false); btn.focus() } });
  });
})();

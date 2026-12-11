/* Sélecteur de version de la maquette (V1 à V4), en pastille en bas à gauche.
   Ne s'affiche que sur mbnstudio.github.io/eezytrace-maquette/ : ailleurs (copie claude.ai, fichiers locaux), rien.
   Garde la page en cours quand elle existe dans la version visée (V2 à V4 ont les mêmes pages).
   Pour l'ajouter à une version : <script src="assets/versions.js"></script> avant </body>. */
{
const BASE = '/eezytrace-maquette/';
const V = [['V1', ''], ['V2', 'v2/'], ['V3', 'v3/'], ['V4', 'v4/']];
const SAME = ['index.html', 'plateforme.html', 'restauration-collective.html', 'offres.html', 'etude-de-cas-areas.html', 'demo.html'];
const path = location.pathname;
if (location.hostname === 'mbnstudio.github.io' && path.startsWith(BASE)) {
  const rest = path.slice(BASE.length);
  const cur = (V.slice(1).find(v => rest.startsWith(v[1])) || V[0])[0];
  const file = rest.split('/').pop() || 'index.html';
  const href = v => BASE + v[1] + (v[1] && SAME.includes(file) && cur !== 'V1' ? (file === 'index.html' ? '' : file) : '');
  const css = '.mq-ver{position:fixed;z-index:9999;left:14px;bottom:14px;display:flex;align-items:center;gap:2px;padding:4px 4px 4px 12px;border-radius:999px;background:rgba(255,255,255,.94);box-shadow:0 0 0 1px rgba(10,28,46,.1),0 12px 30px -14px rgba(5,18,32,.55);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);font:500 12px/1 Inter,system-ui,sans-serif;color:#5d6f82}' +
    '.mq-ver span{margin-right:6px}.mq-ver a{display:grid;place-items:center;min-width:36px;height:30px;padding:0 10px;border-radius:999px;color:#0a1c2e;text-decoration:none;font-weight:600}' +
    '.mq-ver a:hover{background:#eef3f6}.mq-ver a[aria-current]{background:#0a1c2e;color:#fff}' +
    '.mq-ver a:focus-visible{outline:3px solid #ffc93c;outline-offset:2px}@media print{.mq-ver{display:none}}';
  document.head.insertAdjacentHTML('beforeend', '<style>' + css + '</style>');
  document.body.insertAdjacentHTML('beforeend', '<nav class="mq-ver" aria-label="Versions de la maquette"><span>Maquette</span>' +
    V.map(v => '<a href="' + href(v) + '"' + (v[0] === cur ? ' aria-current="page"' : '') + '>' + v[0] + '</a>').join('') + '</nav>');
}
}

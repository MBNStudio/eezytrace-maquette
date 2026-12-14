/* Sélecteur de version de la maquette (V1 à V6), en pastille en bas à gauche.
   S'affiche en ligne (mbnstudio.github.io/eezytrace-maquette/, dossiers / v2/ v3/ v4/ v5/ v6/)
   et en local dans le repo client-eezytrace (dossiers maquette/ maquette-v2/ maquette-v3/ maquette-v4/ maquette-v5/ maquette-v6/,
   ouverts en fichier ou par un petit serveur) ; ailleurs (copie claude.ai), rien.
   Garde la page en cours quand elle existe dans la version visée (visite guidée dès la V3, étude TotalEnergies en V3 et V6 ; la V5 n'a que l'accueil, la visite guidée et les offres).
   Pour l'ajouter à une version : <script src="assets/versions.js"></script> avant </body>. */
{
const SAME = ['index.html', 'plateforme.html', 'restauration-collective.html', 'offres.html', 'etude-de-cas-areas.html', 'demo.html', 'visite.html'];
const path = decodeURIComponent(location.pathname);
let base = '', dirs = null, local = false, rest = '';
const on = path.indexOf('/eezytrace-maquette/');
const loc = path.match(/^(.*\/)(maquette(?:-v\d)?)\/(.*)$/);
if (location.hostname === 'mbnstudio.github.io' && on === 0) {
  base = '/eezytrace-maquette/'; dirs = ['', 'v2/', 'v3/', 'v4/', 'v5/', 'v6/']; rest = path.slice(base.length);
} else if (loc && (location.protocol === 'file:' || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname))) {
  base = loc[1]; dirs = ['maquette/', 'maquette-v2/', 'maquette-v3/', 'maquette-v4/', 'maquette-v5/', 'maquette-v6/']; rest = loc[2] + '/' + loc[3]; local = true;
}
if (dirs) {
  const V = ['V1', 'V2', 'V3', 'V4', 'V5', 'V6'].map((n, i) => [n, dirs[i]]);
  const cur = (V.slice(1).find(v => rest.startsWith(v[1])) || V[0])[0];
  const file = rest.split('/').pop() || 'index.html';
  // en fichier local, un dossier ne s'ouvre pas sur son index.html : on nomme toujours la page
  const ONLY = { 'visite.html': ['V3', 'V4', 'V5', 'V6'], 'etude-de-cas-totalenergies.html': ['V3', 'V6'] };
  // la V5 ne travaille que l'accueil, la visite guidée et les offres
  const HAS = { V5: ['index.html', 'visite.html', 'offres.html'] };
  const page = v => v[0] !== 'V1' && cur !== 'V1' && (SAME.includes(file) || ONLY[file]) && (!ONLY[file] || ONLY[file].includes(v[0])) && (!HAS[v[0]] || HAS[v[0]].includes(file)) ? file : 'index.html';
  const href = v => base + v[1] + (local ? page(v) : page(v) === 'index.html' ? '' : page(v));
  const css = '.mq-ver{position:fixed;z-index:9999;left:14px;bottom:14px;display:flex;align-items:center;gap:2px;padding:4px 4px 4px 12px;border-radius:999px;background:rgba(255,255,255,.94);box-shadow:0 0 0 1px rgba(10,28,46,.1),0 12px 30px -14px rgba(5,18,32,.55);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);font:500 12px/1 Inter,system-ui,sans-serif;color:#5d6f82}' +
    '.mq-ver span{margin-right:6px}.mq-ver a{display:grid;place-items:center;min-width:36px;height:30px;padding:0 10px;border-radius:999px;color:#0a1c2e;text-decoration:none;font-weight:600}' +
    '.mq-ver a:hover{background:#eef3f6}.mq-ver a[aria-current]{background:#0a1c2e;color:#fff}' +
    '.mq-ver a:focus-visible{outline:3px solid #ffc93c;outline-offset:2px}@media(max-width:420px){.mq-ver{padding:4px}.mq-ver span{display:none}}@media print{.mq-ver{display:none}}';
  document.head.insertAdjacentHTML('beforeend', '<style>' + css + '</style>');
  document.body.insertAdjacentHTML('beforeend', '<nav class="mq-ver" aria-label="Versions de la maquette"><span>' + (local ? 'Local' : 'Maquette') + '</span>' +
    V.map(v => '<a href="' + encodeURI(href(v)) + '"' + (v[0] === cur ? ' aria-current="page"' : '') + '>' + v[0] + '</a>').join('') + '</nav>');
  // Sur téléphone, le choix de version reste accessible sans masquer les indicateurs.
  const right=document.querySelector('.nav .nav-r');
  if (right && cur==='V6') {
    document.head.insertAdjacentHTML('beforeend','<style>.mq-select{display:none}@media(max-width:760px){.mq-ver{display:none}.nav .nav-r{gap:10px}.mq-select{display:block;flex:none;color:#123048;background:#edf6fb;border:1px solid #d5e6f0;font:650 12px Inter,system-ui;border-radius:20px;padding:8px 6px;max-width:62px}}@media(max-width:570px){.nav .nav-cta{display:none}}</style>');
    const sel=document.createElement('select');
    sel.setAttribute('aria-label','Version de la maquette');
    sel.className='mq-select';
    V.forEach(v=>sel.add(new Option(v[0],encodeURI(href(v)),false,v[0]===cur)));
    sel.onchange=()=>location.assign(sel.value);
    addEventListener('pageshow',()=>sel.selectedIndex=V.findIndex(v=>v[0]===cur));
    right.insertBefore(sel,right.querySelector('.burger'));
  }
}
}

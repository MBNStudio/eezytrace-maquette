/* Bascule entre les deux hero de l'accueil, en bas à gauche : « KPI » depuis le bouclier 3D (index.html), « 3D » depuis les indicateurs (kpi.html).
   S'affiche en ligne (mbnstudio.github.io) et en local ; ailleurs (copie claude.ai), rien. */
if (document.body.dataset.page === 'home' && (location.protocol === 'file:' || /^(mbnstudio\.github\.io|localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname))) {
  const kpi = /\/kpi\.html$/.test(location.pathname);
  document.body.insertAdjacentHTML('beforeend', '<a class="mq-ver" href="' + (kpi ? 'index.html' : 'kpi.html') + '" aria-label="' + (kpi ? 'Voir le hero avec le bouclier 3D' : 'Voir le hero avec les indicateurs') + '">' + (kpi ? '3D' : 'KPI') + '</a>');
}

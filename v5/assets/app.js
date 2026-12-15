/* Interface de démonstration de l'application HACCP (maquette, données fictives) */
(function () {
  var root = document.getElementById('app'); if (!root) return;
  var I = function (n) { return '<svg class="ico" aria-hidden="true"><use href="#' + n + '"/></svg>' };
  const guide = document.querySelector('.tour-intro');
  let onGuideChange = () => {};
  function guideStep(title, hint, target) {
    if (!guide) return;
    guide.querySelector('h1').textContent = title;
    guide.querySelector('p').textContent = hint;
    const previous = root.querySelector('.tour-focus');
    if (previous) previous.classList.remove('tour-focus');
    if (target) target.classList.add('tour-focus');
    onGuideChange();
  }

  function updateGuide() {
    switch (cur) {
      case 'r1': {
        const next = $$('#a-qs .a-cnn').find(group => !group.querySelector('.on'));
        const items = ['le transport', 'les emballages', 'l’étiquetage'];
        const hint = next ? 'Pour ' + items[next.dataset.q] + ', choisissez C (conforme), NC (non conforme) ou NA (non applicable).'
                          : 'Passez à la mesure des températures.';
        return guideStep('1 / 4 · Contrôle à réception', hint, next || $('#a-n1'));
      }
      case 'r2':
        if (!$('#a-n2').disabled) return guideStep('2 / 4 · Température', nc ? 'Déclarez la non-conformité pour traiter l’écart.' : 'La mesure est conforme. Passez à l’étiquette.', $('#a-n2'));
        return guideStep('2 / 4 · Température', 'Lancez la mesure ou simulez un écart de température.', $('#a-mes'));
      case 'nc':
        return $('#a-nn').disabled
          ? guideStep('Traitement de l’écart', 'Choisissez une action corrective sur la tablette.', $('.a-acts'))
          : guideStep('Traitement de l’écart', 'Sélectionnez « Continuer » pour enregistrer votre choix.', $('#a-nn'));
      case 'r3':
        return $('#a-n3').disabled
          ? guideStep('3 / 4 · Traçabilité', 'Photographiez l’étiquette pour extraire les informations du produit.', $('#a-scanb'))
          : guideStep('3 / 4 · Traçabilité', 'Vérifiez les données puis sélectionnez « Continuer ».', $('#a-n3'));
      case 'r4':
        return $('#a-ok').disabled
          ? guideStep('4 / 4 · Signature', 'Tracez une signature dans le cadre avec votre souris ou votre doigt.', sig)
          : guideStep('4 / 4 · Signature', 'Clôturez le contrôle pour terminer la visite.', $('#a-ok'));
      case 'end':
        return guideStep('Contrôle terminé', 'Revenez aux tâches du jour pour explorer les autres fonctionnalités.', $('[data-v=end] [data-home]'));
      default:
        guideStep('Exploration libre', 'Retrouvez le contrôle à réception dans les tâches du jour.');
    }
  }

  var state = { done: {} };
  var tasks = [
    ['rec', 'Contrôle à réception', 'Livraison produits frais · à faire maintenant', 'truck', '#0a7c99', 'todo'],
    ['tmp', 'Relevés de température', 'Capteurs connectés · 6 enceintes', 'thermo', '#14b4d8', 'todo'],
    ['net', 'Plan de nettoyage et désinfection', 'Zone de production · fin de service', 'spray', '#109e78', 'late'],
    ['tra', 'Traçabilité', 'Étiquettes et lots du jour', 'tag', '#7c4fc0', 'wait'],
    ['hui', 'Contrôle des huiles de friture', 'Friteuse 1 et 2', 'flame', '#e8930c', 'wait']
  ];
  var chip = { todo: '<span class="a-chip c-todo">À faire</span>', late: '<span class="a-chip c-late">En retard</span>', wait: '<span class="a-chip c-wait">Plus tard</span>', ok: '<span class="a-chip c-ok">' + I('check') + 'Fait</span>' };

  root.innerHTML =
    '<aside class="a-side"><div class="a-brand"><img src="assets/eezytrace-logo.png" alt="Eezytrace"></div>' +
    '<div class="a-site">Site<b>Cuisine centrale</b></div><nav class="a-nav">' +
    '<button data-nav="home" class="on">' + I('clipboard') + 'Tâches du jour<span class="n" id="a-n">3</span></button>' +
    '<button data-nav="tmp">' + I('thermo') + 'Températures</button>' +
    '<button data-nav="net">' + I('spray') + 'Nettoyage</button>' +
    '<button data-nav="hist">' + I('chart') + 'Historique</button></nav>' +
    '<div class="a-user"><i>EC</i><div><b>Équipe cuisine</b>Identification par code</div></div><div class="a-sync">Synchronisé</div></aside>' +
    '<main class="a-main">' +
    // accueil
    '<section class="a-v out" data-v="home"><div class="a-hd"><div><h2>Tâches du jour</h2><p>Ce qui reste à réaliser s\'affiche sur la tablette.</p></div></div>' +
    '<div class="a-kpis"><div class="a-k"><small>Autocontrôles réalisés</small><b id="a-pc">2 / 7</b><div class="pb"><i id="a-pb" style="--w:28%"></i></div></div><div class="a-k"><small>Non-conformités</small><b id="a-nc">0</b></div><div class="a-k"><small>Alertes</small><b id="a-al">1</b></div></div>' +
    '<div class="a-list"><div class="a-lh">À réaliser<span>Touchez une tâche pour la commencer</span></div><div id="a-tasks"></div></div></section>' +
    // réception 1 : vérifications
    '<section class="a-v on" data-v="r1"><div class="a-hd"><button class="a-back" data-home>' + I('chev-l') + '</button><div><h2>Contrôle à réception</h2><p>Étape 1 sur 4 · Vérification du transport et des emballages</p></div></div><div class="a-steps"><i class="d"></i><i></i><i></i><i></i></div>' +
    '<div class="a-card" id="a-qs"></div><div class="a-foot"><small>Répondez à chaque point : C conforme, NC non conforme, NA non applicable</small><button class="a-btn" id="a-n1" disabled>Mesure des températures ' + I('arrow') + '</button></div></section>' +
    // réception 2 : sonde
    '<section class="a-v" data-v="r2"><div class="a-hd"><button class="a-back" data-to="r1">' + I('chev-l') + '</button><div><h2>Mesure des températures</h2><p>Étape 2 sur 4 · Sonde connectée</p></div></div><div class="a-steps"><i class="d"></i><i class="d"></i><i></i><i></i></div>' +
    '<div class="a-probe"><div class="a-gauge"><svg viewBox="0 0 240 240"><circle cx="120" cy="120" r="110" class="t"/><circle cx="120" cy="120" r="110" class="v" id="a-gv"/></svg><div class="r"><b id="a-gt">--</b><small id="a-gs">Placez la sonde à cœur</small></div></div>' +
    '<div class="a-th"><div><span>Produit</span><b>Produits laitiers frais</b></div><div><span>Seuil attendu</span><b>0 à 4 °C</b></div><div><span>Calcul</span><b>automatique à la saisie</b></div><div class="a-alert" id="a-alt">' + I('bell') + 'Hors seuil : la non-conformité est déclenchée automatiquement.</div>' +
    '<div style="display:flex;gap:10px;margin-top:6px"><button class="a-btn cy" id="a-mes">' + I('thermo') + 'Lancer la mesure</button><button class="a-btn gh" id="a-mes2">Simuler un écart</button></div></div></div>' +
    '<div class="a-foot"><small>Les valeurs attendues sont contrôlées à la saisie.</small><button class="a-btn" id="a-n2" disabled>Étiquette ' + I('arrow') + '</button></div></section>' +
    // réception 3 : étiquette IA
    '<section class="a-v" data-v="r3"><div class="a-hd"><button class="a-back" data-to="r2">' + I('chev-l') + '</button><div><h2>Reconnaissance d\'étiquettes par IA</h2><p>Étape 3 sur 4 · La photo de l\'étiquette est lue automatiquement</p></div></div><div class="a-steps"><i class="d"></i><i class="d"></i><i class="d"></i><i></i></div>' +
    '<div class="a-scan" id="a-scan"><span class="a-corner tl"></span><span class="a-corner tr"></span><span class="a-corner bl"></span><span class="a-corner br"></span><div class="a-lbl"><b>Produit laitier frais</b>LOT 24-118-B<br>À consommer jusqu\'au 18/12<br>Conserver entre 0 et 4 °C<div class="bc"></div></div><span class="a-beam"></span></div>' +
    '<div class="a-fields"><div class="a-f" data-f><small>Produit</small><b>Produit laitier frais</b></div><div class="a-f" data-f><small>Numéro de lot</small><b>24-118-B</b></div><div class="a-f" data-f><small>DLC</small><b>18/12</b></div><div class="a-f" data-f><small>Conservation</small><b>0 à 4 °C</b></div></div>' +
    '<div class="a-foot"><button class="a-btn cy" id="a-scanb">' + I('search') + 'Photographier l\'étiquette</button><button class="a-btn" id="a-n3" disabled>Continuer ' + I('arrow') + '</button></div></section>' +
    // non-conformité
    '<section class="a-v" data-v="nc"><div class="a-hd"><button class="a-back" data-to="r2">' + I('chev-l') + '</button><div><h2>Déclaration de non-conformité</h2><p>Une non-conformité se déclare en quelques secondes depuis le terrain</p></div><span class="sp a-chip c-late" id="a-ncw">Température élevée</span></div>' +
    '<div class="a-card"><b>Choisir une action corrective prédéfinie</b><div class="a-acts"><button data-a="Refus">' + '<b>Refus</b><small>La livraison est refusée</small></button><button data-a="Retour"><b>Retour</b><small>Retour au fournisseur</small></button><button data-a="Tri"><b>Tri</b><small>Tri des produits concernés</small></button></div>' +
    '<div class="a-opt"><label><input type="checkbox" id="a-pho"> Ajouter une photo <span class="a-ph" id="a-phv"></span></label><label><input type="checkbox" checked> Envoyer automatiquement un e-mail au fournisseur concerné</label></div></div>' +
    '<div class="a-foot"><small>Chaque écart est documenté avec précision.</small><button class="a-btn" id="a-nn" disabled>Continuer ' + I('arrow') + '</button></div></section>' +
    // signature
    '<section class="a-v" data-v="r4"><div class="a-hd"><button class="a-back" data-to="r3">' + I('chev-l') + '</button><div><h2>Validation par signature</h2><p>Étape 4 sur 4 · Signature à l\'écran, avec identification de l\'opérateur</p></div></div><div class="a-steps"><i class="d"></i><i class="d"></i><i class="d"></i><i class="d"></i></div>' +
    '<div class="a-sum"><div><small>Vérifications</small><b id="a-s1">3 conformes</b></div><div><small>Température</small><b id="a-s2">3,2 °C</b></div><div><small>Lot</small><b>24-118-B</b></div></div>' +
    '<div class="a-sig" id="a-sig"><canvas></canvas><span>Signez ici avec le doigt</span></div>' +
    '<div class="a-foot"><button class="a-btn gh" id="a-clr">Effacer</button><button class="a-btn cy" id="a-ok" disabled>' + I('check') + 'Clôturer le contrôle</button></div></section>' +
    // fin
    '<section class="a-v" data-v="end"><div class="a-done"><span class="tk">' + I('check') + '</span><h3>Contrôle à réception enregistré</h3><p>Tous les éléments sont enregistrés, horodatés et accessibles à tout moment.</p><div class="a-sync" style="justify-content:center">Synchronisation automatique des données</div><button class="a-btn" data-home style="margin-top:14px">Retour aux tâches du jour</button></div></section>' +
    // températures
    '<section class="a-v" data-v="tmp"><div class="a-hd"><button class="a-back" data-home>' + I('chev-l') + '</button><div><h2>Relevés de température</h2><p>Les températures remontent automatiquement des capteurs</p></div><span class="sp a-chip c-late">1 alerte</span></div><div class="a-enc" id="a-enc"></div>' +
    '<div class="a-alert on" style="margin-top:14px">' + I('bell') + 'Alerte de dérive : Vitrine réfrigérée. Touchez l\'enceinte pour déclarer l\'action corrective.</div></section>' +
    // nettoyage
    '<section class="a-v" data-v="net"><div class="a-hd"><button class="a-back" data-home>' + I('chev-l') + '</button><div><h2>Plan de nettoyage et désinfection</h2><p>Chaque zone et surface est déclarée avec sa fréquence attendue</p></div><span class="sp a-chip c-todo" id="a-zc">0 / 6</span></div><div class="a-zones" id="a-zones"></div>' +
    '<div class="a-foot"><small>Ce qui n\'a pas été fait se voit immédiatement.</small><button class="a-btn" id="a-zok" disabled>' + I('check') + 'Clôturer</button></div></section>' +

    // traçabilité
    '<section class="a-v" data-v="tra"><div class="a-hd"><button class="a-back" data-home>' + I('chev-l') + '</button><div><h2>Traçabilité</h2><p>Vos équipes scannent le produit, les données remontent seules</p></div></div>' +
    '<div class="a-tra"><div class="a-scan sm" id="t-scan"><span class="a-corner tl"></span><span class="a-corner tr"></span><span class="a-corner bl"></span><span class="a-corner br"></span><div class="a-bcode"><div class="bc"></div><small>EAN13</small></div><span class="a-beam"></span></div>' +
    '<div class="a-card"><div class="a-fields one"><div class="a-f" data-tf><small>Produit</small><b>Préparation du jour</b></div><div class="a-f" data-tf><small>Numéro de lot généré</small><b>L-1211-07</b></div><div class="a-f" data-tf><small>Date d\'ouverture</small><b>Aujourd\'hui</b></div><div class="a-f" data-tf><small>DLC secondaire calculée</small><b>J+3</b></div><div class="a-f" data-tf><small>Allergènes</small><b>Lait, œuf</b></div></div></div></div>' +
    '<div class="a-foot"><button class="a-btn cy" id="t-scanb">' + I('search') + 'Scanner le code-barres</button><button class="a-btn" id="t-print" disabled>' + I('printer') + 'Imprimer l\'étiquette</button></div><div class="a-print" id="t-lbl"><b>Préparation du jour</b><span>Lot L-1211-07 · DLC J+3</span><span>Allergènes : lait, œuf</span><div class="bc"></div></div></section>' +
    // huiles
    '<section class="a-v" data-v="hui"><div class="a-hd"><button class="a-back" data-home>' + I('chev-l') + '</button><div><h2>Contrôle des huiles de friture</h2><p>Le suivi de la qualité des bains est intégré aux autocontrôles</p></div></div>' +
    '<div class="a-fry"><button class="a-fr" data-fr="1"><span>' + I('flame') + '</span><b>Friteuse 1</b><small>Dernier changement : hier</small></button><button class="a-fr" data-fr="2"><span>' + I('flame') + '</span><b>Friteuse 2</b><small>Dernier changement : il y a 4 jours</small></button></div>' +
    '<div class="a-card" id="h-q" style="margin-top:12px;opacity:.35;pointer-events:none"><div class="a-q"><span><b>Aspect et odeur du bain</b><small>Couleur, fumée, odeur</small></span><span class="a-cnn" data-h="a"><button class="c">C</button><button class="nc">NC</button><button class="na">NA</button></span></div><div class="a-q"><span><b>Mesure des composés polaires</b><small>Alerte au seuil de remplacement</small></span><span class="a-cnn" data-h="b"><button class="c">C</button><button class="nc">NC</button><button class="na">NA</button></span></div></div>' +
    '<div class="a-alert" id="h-alt">' + I('bell') + 'Seuil de remplacement atteint : changement d\'huile à planifier.</div>' +
    '<div class="a-foot"><small id="h-s">Choisissez une friteuse</small><button class="a-btn" id="h-ok" disabled>' + I('check') + 'Enregistrer</button></div></section>' +
    // historique
    '<section class="a-v" data-v="hist"><div class="a-hd"><button class="a-back" data-home>' + I('chev-l') + '</button><div><h2>Historique</h2><p>Tous les enregistrements restent accessibles, avec des filtres avancés</p></div></div><div class="a-tbl" id="a-hist"></div></section>' +
    '<div class="a-toast" id="a-toast">' + I('check') + '<span></span></div></main>';

  var $ = function (s) { return root.querySelector(s) }, $$ = function (s) { return [].slice.call(root.querySelectorAll(s)) };
  var cur = 'home', order = ['home', 'r1', 'r2', 'r3', 'nc', 'r4', 'end', 'tmp', 'net', 'tra', 'hui', 'hist'];
  function go(v) {
    $$('.a-v').forEach(function (x) { var k = x.dataset.v; x.inert = k !== v; x.classList.toggle('on', k === v); x.classList.toggle('out', order.indexOf(k) < order.indexOf(v) && k !== v) });
    cur = v; var nv = { home: 'home', tmp: 'tmp', net: 'net', hist: 'hist' }[v] || 'home';
    $$('.a-nav button').forEach(function (b) { b.classList.toggle('on', b.dataset.nav === nv) });
    updateGuide();
    if (v === 'home') renderTasks(); if (v === 'hist') renderHist();
  }
  function toast(t) { var e = $('#a-toast'); e.querySelector('span').textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function () { e.classList.remove('on') }, 2200) }
  root.addEventListener('click', function (e) {
    if (e.target.closest('a')) e.preventDefault();
    var b = e.target.closest('[data-nav],[data-home],[data-to],[data-task]'); if (!b) return;
    if (b.dataset.nav) go(b.dataset.nav); else if (b.hasAttribute('data-home')) go('home'); else if (b.dataset.to) go(b.dataset.to);
    else { var k = b.dataset.task; if (k === 'rec') { resetRec(); go('r1') } else if (k === 'tmp' || k === 'net') go(k); else if (k === 'tra') { resetTra(); go('tra') } else if (k === 'hui') { resetHui(); go('hui') } }
  });

  function renderTasks() {
    var n = 0, d = 2;
    $('#a-tasks').innerHTML = tasks.map(function (t) {
      var st = state.done[t[0]] ? 'ok' : t[5]; if (st !== 'ok' && st !== 'wait') n++; if (st === 'ok') d++;
      return '<button class="a-t' + (st === 'ok' ? ' done' : '') + (t[0] === 'rec' && st !== 'ok' ? ' next' : '') + '" data-task="' + t[0] + '" style="--c:' + t[4] + '"><span class="ti' + (t[0] === 'rec' && st !== 'ok' ? ' a-pulse' : '') + '">' + I(t[3]) + '</span><span><b>' + t[1] + '</b><small>' + t[2] + '</small></span>' + chip[st] + '<span class="go">' + I('arrow') + '</span></button>'
    }).join('');
    $('#a-n').textContent = n; $('#a-n').style.display = n ? '' : 'none';
    $('#a-pc').textContent = d + ' / 7'; $('#a-pb').style.setProperty('--w', Math.round(d / 7 * 100) + '%');
  }

  // réception
  var qs = [['Vérification du transport', 'Propreté des camions, conformité ATP, conditions d\'hygiène'], ['Inspection des emballages', 'Intégrité, absence de souillures, conformité visuelle'], ['Étiquetage des produits', 'Nom du produit, DLC/DDM, numéro de lot, mentions obligatoires']];
  $('#a-qs').innerHTML = qs.map(function (q, i) { return '<div class="a-q"><span><b>' + q[0] + '</b><small>' + q[1] + '</small></span><span class="a-cnn" data-q="' + i + '"><button class="c">C</button><button class="nc">NC</button><button class="na">NA</button></span></div>' }).join('');
  var ans = {}, temp = null, nc = false, action = null;
  $$('.a-cnn').forEach(function (g) { g.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; g.querySelectorAll('button').forEach(function (x) { x.classList.remove('on') }); b.classList.add('on'); ans[g.dataset.q] = b.className.split(' ')[0]; $('#a-n1').disabled = Object.keys(ans).length < 3; updateGuide() }) });
  $('#a-n1').addEventListener('click', function () { go('r2') });
  function measure(target) {
    var gv = $('#a-gv'), gt = $('#a-gt'), gs = $('#a-gs'), t0 = null, from = 9;
    $('#a-alt').classList.remove('on'); gs.textContent = 'Mesure en cours…'; $('#a-n2').disabled = true;
    guideStep('2 / 4 · Température', 'La sonde mesure la température du produit…');
    function f(ts) { if (!t0) t0 = ts; var k = Math.min(1, (ts - t0) / 1600), e = 1 - Math.pow(1 - k, 3), v = from + (target - from) * e;
      gt.textContent = v.toFixed(1).replace('.', ',') + ' °C'; var p = Math.max(0, Math.min(1, v / 12)); gv.setAttribute('stroke-dasharray', (518 * p) + ' 691'); gv.style.stroke = v > 4 ? '#e0464b' : '#14b4d8';
      if (k < 1) requestAnimationFrame(f); else done() }
    function done() { temp = target; nc = target > 4; if (nc) { gs.textContent = 'Non conforme'; gs.style.color = '#c23338'; $('#a-alt').classList.add('on'); $('#a-n2').innerHTML = 'Déclarer la non-conformité ' + I('arrow') } else { gs.textContent = 'Conforme'; gs.style.color = '#0b7d5f'; gv.style.stroke = '#109e78'; $('#a-n2').innerHTML = 'Étiquette ' + I('arrow') } $('#a-n2').disabled = false; if (cur === 'r2') updateGuide() }
    requestAnimationFrame(f);
  }
  $('#a-mes').addEventListener('click', function () { measure(3.2) });
  $('#a-mes2').addEventListener('click', function () { measure(7.6) });
  $('#a-n2').addEventListener('click', function () { go(nc ? 'nc' : 'r3') });
  $$('.a-acts button').forEach(function (b) { b.addEventListener('click', function () { $$('.a-acts button').forEach(function (x) { x.classList.remove('on') }); b.classList.add('on'); action = b.dataset.a; $('#a-nn').disabled = false; updateGuide() }) });
  $('#a-pho').addEventListener('change', function () { $('#a-phv').classList.toggle('on', this.checked) });
  $('#a-nn').addEventListener('click', function () { toast('Non-conformité enregistrée · e-mail fournisseur envoyé'); go('r3') });
  $('#a-scanb').addEventListener('click', function () {
    guideStep('3 / 4 · Traçabilité', 'Lecture des informations sur l’étiquette…');
    var s = $('#a-scan'), fs = $$('[data-f]'); s.classList.remove('run'); void s.offsetWidth; s.classList.add('run'); fs.forEach(function (f) { f.classList.remove('ok') });
    fs.forEach(function (f, i) { setTimeout(function () { f.classList.add('ok') }, 900 + i * 350) });
    setTimeout(function () { $('#a-n3').disabled = false; if (cur === 'r3') updateGuide() }, 900 + fs.length * 350);
  });
  $('#a-n3').addEventListener('click', function () {
    var c = Object.keys(ans).filter(function (k) { return ans[k] === 'c' }).length;
    $('#a-s1').textContent = c + (c > 1 ? ' conformes' : ' conforme') + (c < 3 ? ' · ' + (3 - c) + ' autre' + (3 - c > 1 ? 's' : '') : '');
    $('#a-s2').textContent = (temp || 3.2).toFixed(1).replace('.', ',') + ' °C' + (nc ? ' · ' + action : '');
    go('r4');
  });
  // signature
  var sig = $('#a-sig'), cv = sig.querySelector('canvas'), ctx = cv.getContext('2d'), drawing = false, inked = 0;
  function sz() { cv.width = sig.clientWidth; cv.height = sig.clientHeight; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.strokeStyle = '#0b1d2e' }
  function pt(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height] }
  sig.addEventListener('pointerdown', function (e) { if (!cv.width) sz(); drawing = true; var p = pt(e); ctx.beginPath(); ctx.moveTo(p[0], p[1]); sig.querySelector('span').style.display = 'none'; sig.setPointerCapture(e.pointerId) });
  sig.addEventListener('pointermove', function (e) { if (!drawing) return; var p = pt(e); ctx.lineTo(p[0], p[1]); ctx.stroke(); if (++inked === 13) { $('#a-ok').disabled = false; updateGuide() } });
  sig.addEventListener('pointerup', function () { drawing = false });
  $('#a-clr').addEventListener('click', function () { sz(); inked = 0; $('#a-ok').disabled = true; updateGuide(); sig.querySelector('span').style.display = '' });
  $('#a-ok').addEventListener('click', function () { state.done.rec = 1; if (nc) $('#a-nc').textContent = '1'; go('end') });
  function resetRec() { ans = {}; temp = null; nc = false; action = null; $$('.a-cnn button,.a-acts button').forEach(function (x) { x.classList.remove('on') }); ['#a-n1', '#a-n2', '#a-n3', '#a-nn', '#a-ok'].forEach(function (s) { $(s).disabled = true }); $('#a-gt').textContent = '--'; $('#a-gs').textContent = 'Placez la sonde à cœur'; $('#a-gs').style.color = ''; $('#a-gv').setAttribute('stroke-dasharray', '0 691'); $('#a-alt').classList.remove('on'); $$('[data-f]').forEach(function (f) { f.classList.remove('ok') }); if (cv.width) sz(); inked = 0; sig.querySelector('span').style.display = '' }

  // températures
  var enc = [['Chambre froide positive', '2,4 °C', 0], ['Chambre froide négative', '-19,6 °C', 0], ['Vitrine réfrigérée', '6,1 °C', 1], ['Cellule de refroidissement', '3,0 °C', 0], ['Réfrigérateur cuisine', '3,4 °C', 0], ['Congélateur', '-21,2 °C', 0]];
  $('#a-enc').innerHTML = enc.map(function (e) { var h = [5, 6, 5, 7, 6, 5, 6, 5, 6, e[2] ? 14 : 6]; return '<button class="a-e' + (e[2] ? ' bad' : '') + '"><small>' + I('sensor') + e[0] + '</small><b>' + e[1] + '</b><span class="spk">' + h.map(function (x) { return '<i style="height:' + x * 2 + 'px"></i>' }).join('') + '</span></button>' }).join('');
  $$('.a-e.bad').forEach(function (b) { b.addEventListener('click', function () { $('#a-ncw').textContent = 'Vitrine réfrigérée · 6,1 °C'; nc = true; go('nc') }) });
  // nettoyage
  var zones = [['Plan de travail', 'Quotidienne', 'linear-gradient(135deg,#d9dee3,#aab4bd)'], ['Trancheuse', 'Après chaque usage', 'linear-gradient(135deg,#c8ced4,#8c97a1)'], ['Chambre froide', 'Hebdomadaire', 'linear-gradient(135deg,#dfe8ee,#b9c9d4)'], ['Sols cuisine', 'Quotidienne', 'linear-gradient(135deg,#d6d0c4,#a69d8c)'], ['Hotte', 'Mensuelle', 'linear-gradient(135deg,#cfd3d6,#9aa1a7)'], ['Plonge', 'Quotidienne', 'linear-gradient(135deg,#dde3e8,#b0bcc6)']];
  $('#a-zones').innerHTML = zones.map(function (z) { return '<button class="a-z"><span class="zp" style="--g:' + z[2] + '"></span><span><b>' + z[0] + '</b><small>' + z[1] + '</small></span><span class="ck">' + I('check') + '</span></button>' }).join('');
  $$('.a-z').forEach(function (z) { z.addEventListener('click', function () { z.classList.toggle('on'); var n = $$('.a-z.on').length; $('#a-zc').textContent = n + ' / 6'; $('#a-zok').disabled = n < 6 }) });
  $('#a-zok').addEventListener('click', function () { state.done.net = 1; toast('Plan de nettoyage clôturé'); go('home') });

  // traçabilité
  function resetTra() { $$('[data-tf]').forEach(function (f) { f.classList.remove('ok') }); $('#t-print').disabled = true; $('#t-lbl').classList.remove('on') }
  $('#t-scanb').addEventListener('click', function () { var s = $('#t-scan'), fs = $$('[data-tf]'); s.classList.remove('run'); void s.offsetWidth; s.classList.add('run'); fs.forEach(function (f, i) { f.classList.remove('ok'); setTimeout(function () { f.classList.add('ok') }, 700 + i * 250) }); setTimeout(function () { $('#t-print').disabled = false }, 700 + fs.length * 250) });
  $('#t-print').addEventListener('click', function () { var l = $('#t-lbl'); l.classList.remove('on'); void l.offsetWidth; l.classList.add('on'); state.done.tra = 1; toast('Étiquette imprimée · lot enregistré') });
  // huiles
  var fr = null, ha = {};
  function resetHui() { fr = null; ha = {}; $$('.a-fr').forEach(function (x) { x.classList.remove('on') }); $('#h-q').style.opacity = .35; $('#h-q').style.pointerEvents = 'none'; $$('#h-q .a-cnn button').forEach(function (x) { x.classList.remove('on') }); $('#h-alt').classList.remove('on'); $('#h-ok').disabled = true; $('#h-s').textContent = 'Choisissez une friteuse' }
  $$('.a-fr').forEach(function (b) { b.addEventListener('click', function () { $$('.a-fr').forEach(function (x) { x.classList.remove('on') }); b.classList.add('on'); fr = b.dataset.fr; $('#h-q').style.opacity = 1; $('#h-q').style.pointerEvents = 'auto'; $('#h-s').textContent = 'Friteuse ' + fr + ' : répondez aux deux points' }) });
  $$('#h-q .a-cnn').forEach(function (g) { g.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; g.querySelectorAll('button').forEach(function (x) { x.classList.remove('on') }); b.classList.add('on'); ha[g.dataset.h] = b.className.split(' ')[0]; $('#h-alt').classList.toggle('on', ha.b === 'nc'); $('#h-ok').disabled = Object.keys(ha).length < 2 }) });
  $('#h-ok').addEventListener('click', function () { state.done.hui = 1; if (ha.b === 'nc' || ha.a === 'nc') $('#a-nc').textContent = String(+$('#a-nc').textContent + 1); toast('Contrôle des huiles enregistré'); go('home') });
  // compteurs et éléments de la barre latérale
  root.addEventListener('click', function (e) {
    var k = e.target.closest('.a-k'); if (k) { var i = $$('.a-k').indexOf(k); go(i === 2 ? 'tmp' : 'hist') }
    if (e.target.closest('.a-site')) toast('Site : Cuisine centrale');
    if (e.target.closest('.a-user')) toast('Identification de l\'opérateur par code d\'accès');
    if (e.target.closest('.a-sync')) toast('Données synchronisées automatiquement');
    if (e.target.closest('.a-tr:not(.h)')) toast('Enregistrement horodaté, consultable depuis l\'Espace Manager');
  });
  function renderHist() {
    var r = [['Contrôle à réception', 'Équipe cuisine', state.done.rec ? 'Maintenant' : '—', state.done.rec ? (nc ? 'NC' : 'Conforme') : 'À faire'], ['Plan de nettoyage', 'Équipe cuisine', state.done.net ? 'Maintenant' : 'Hier', 'Conforme'], ['Relevés de température', 'Capteurs', 'Il y a 5 min', 'Alerte'], ['Traçabilité', 'Équipe cuisine', 'Ce matin', 'Conforme'], ['Contrôle des huiles de friture', 'Équipe cuisine', 'Hier', 'Conforme']];
    var c = { 'Conforme': 'c-ok', 'NC': 'c-late', 'Alerte': 'c-late', 'À faire': 'c-todo' };
    $('#a-hist').innerHTML = '<div class="a-tr h"><span>Autocontrôle</span><span>Opérateur</span><span>Date</span><span>Statut</span></div>' + r.map(function (x) { return '<div class="a-tr"><b>' + x[0] + '</b><span>' + x[1] + '</span><span>' + x[2] + '</span><span class="a-chip ' + c[x[3]] + '">' + x[3] + '</span></div>' }).join('');
  }
  renderTasks();
  resetRec();
  go('r1');

  // La démonstration suit la même cible que le guide manuel. Chaque réponse
  // ou fin de mesure déclenche la suite, sans minuterie globale du parcours.
  function startTour() {
    const toggle = document.getElementById('tour-toggle');
    let automatic = true, visible = false, waiting = true, timer, cue;
    const inTour = () => ['r1', 'r2', 'nc', 'r3', 'r4'].includes(cur);
    function schedule() {
      clearTimeout(timer);
      if (cue) cue.classList.remove('tour-cue');
      if (!inTour()) automatic = false;
      toggle.textContent = waiting ? 'Mode auto' : automatic ? 'Pause' : inTour() ? 'Reprendre' : 'Rejouer';
      if (!automatic || !visible || document.hidden || document.querySelector('dialog[open]')) return;

      const target = $('.a-v.on .tour-focus');
      if (!target) return; // mesure ou lecture en cours
      cue = target.querySelector('button.c, button[data-a]') || target;
      if (!waiting) cue.classList.add('tour-cue');
      timer = setTimeout(() => {
        if (waiting) {
          waiting = false;
          toggle.textContent = 'Pause';
        }
        if (target === sig) {
          // Un simple signe de validation pour cette démonstration fictive.
          sz();
          sig.querySelector('span').style.display = 'none';
          ctx.beginPath();
          ctx.moveTo(cv.width / 2 - 48, 80);
          ctx.lineTo(cv.width / 2 - 12, 118);
          ctx.lineTo(cv.width / 2 + 54, 46);
          ctx.stroke();
          $('#a-ok').disabled = false;
          updateGuide();
        } else {
          cue.click();
        }
      }, waiting ? 5000 : target.matches('.a-cnn') ? 1100 : 2100);
    }
    function takeOver() {
      if (!automatic) return;
      waiting = false;
      automatic = false;
      schedule();
    }
    root.addEventListener('pointerdown', takeOver, true);
    root.addEventListener('keydown', takeOver, true);
    root.addEventListener('click', e => { if (e.isTrusted) takeOver() }, true);
    toggle.addEventListener('click', () => {
      if (!inTour()) {
        resetRec();
        go('r1');
      }
      automatic = waiting || !automatic;
      waiting = false;
      schedule();
    });
    onGuideChange = schedule;
    document.addEventListener('visibilitychange', schedule);
    document.querySelectorAll('dialog').forEach(dialog =>
      new MutationObserver(schedule).observe(dialog, {attributes:true, attributeFilter:['open']}));
    new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .5;
      schedule();
    }, {threshold:.5}).observe(root);
  }

  // projection de l'interface dans l'écran de la photo (coins mesurés sur l'image, en proportion)
  var host = root.parentNode, W = 980, H = 711;
  var Q = [[.2950,.2342],[.7044,.2308],[.7103,.7595],[.2904,.7595]]; // haut-gauche, haut-droite, bas-droite, bas-gauche
  function adj(m){return [m[4]*m[8]-m[5]*m[7],m[2]*m[7]-m[1]*m[8],m[1]*m[5]-m[2]*m[4],m[5]*m[6]-m[3]*m[8],m[0]*m[8]-m[2]*m[6],m[2]*m[3]-m[0]*m[5],m[3]*m[7]-m[4]*m[6],m[1]*m[6]-m[0]*m[7],m[0]*m[4]-m[1]*m[3]]}
  function mul(a,b){var c=[];for(var i=0;i<3;i++)for(var j=0;j<3;j++){var s=0;for(var k=0;k<3;k++)s+=a[3*i+k]*b[3*k+j];c[3*i+j]=s}return c}
  function mv(m,v){return [m[0]*v[0]+m[1]*v[1]+m[2]*v[2],m[3]*v[0]+m[4]*v[1]+m[5]*v[2],m[6]*v[0]+m[7]*v[1]+m[8]*v[2]]}
  function basis(p){var m=[p[0][0],p[1][0],p[2][0],p[0][1],p[1][1],p[2][1],1,1,1],v=mv(adj(m),[p[3][0],p[3][1],1]);return mul(m,[v[0],0,0,0,v[1],0,0,0,v[2]])}
  function fit(){
    var w=host.clientWidth,h=host.clientHeight;if(!w)return;
    var d=Q.map(function(q){return [q[0]*w,q[1]*h]}),s=[[0,0],[W,0],[W,H],[0,H]];
    var t=mul(basis(d),adj(basis(s)));for(var i=0;i<9;i++)t[i]/=t[8];
    root.style.transform='matrix3d('+[t[0],t[3],0,t[6],t[1],t[4],0,t[7],0,0,1,0,t[2],t[5],0,t[8]].join(',')+')';
  }
  fit(); addEventListener('resize', fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(host);
  if (guide) startTour();
})();

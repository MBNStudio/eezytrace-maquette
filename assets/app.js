(function(){
var LOGO='https://cdn.prod.website-files.com/60b34b345cb1116f087f5e93/67ceaf89871421280711a02b_logo_ezt_blue1%202000x403.png';
var page=document.body.dataset.page||'';
var STATIC=/[?&]static/.test(location.search);var reduce=STATIC||matchMedia('(prefers-reduced-motion:reduce)').matches;if(STATIC)document.documentElement.classList.add('static');
/* ---------- coque : bandeau, navigation, pied de page ---------- */
var nav=[['solutions.html','Solutions','solutions'],['secteur.html','Secteurs','secteur'],['cas-clients.html','Cas clients','cas'],['simulateur.html','Simulateurs','simulateur'],['securite.html','Sécurité','securite'],['modeles.html','Ressources','modeles']];
document.body.insertAdjacentHTML('afterbegin','<div class="banner"><b>Maquette de travail</b> · réalisée par MBN Studio pour Eeworx · données de démonstration, chiffres revendiqués à valider</div>'+
'<header class="nav"><div class="wrap"><a class="logo" href="index.html"><img src="'+LOGO+'" alt="Eezytrace"></a><ul id="menu">'+
nav.map(function(n){return '<li><a href="'+n[0]+'"'+(n[2]===page?' class="on"':'')+'>'+n[1]+'</a></li>'}).join('')+
'</ul><a class="btn btn-p" href="demo.html" style="padding:11px 20px">Réserver une démo</a><button class="burger" id="bg" aria-label="Menu">☰</button></div></header>');
document.body.insertAdjacentHTML('beforeend','<footer><div class="wrap"><div><img src="'+LOGO+'" alt="Eezytrace"><p>Pilotez votre sécurité alimentaire. Protégez votre marque.</p></div>'+
'<div><h4>Plateforme</h4><a href="solutions.html">Nos solutions</a><a href="solutions.html#score">Eezytrace Score</a><a href="securite.html">Sécurité et hébergement</a><a href="simulateur.html">Simulateurs</a></div>'+
'<div><h4>Secteurs</h4><a href="secteur.html">Restauration collective</a><a href="secteur.html">Restauration commerciale</a><a href="secteur.html">Stations-service</a><a href="secteur.html">Distribution</a></div>'+
'<div><h4>Ressources</h4><a href="cas-clients.html">Cas clients</a><a href="modeles.html">Modèles à télécharger</a><a href="demo.html">Réserver une démo</a></div>'+
'<div class="copy">© Eeworx · Maquette de travail non contractuelle, non destinée au référencement. Marques et références citées : propriété de leurs détenteurs.</div></div></footer>');
document.getElementById('bg').onclick=function(){document.getElementById('menu').classList.toggle('open')};

/* ---------- kit d'interface de l'application (données fictives) ---------- */
function bars(list){return list.map(function(r,i){return '<div class="rk" style="--i:'+i+'"><span>'+r[0]+'</span><div class="bar"><i class="'+(r[3]||'')+'" style="--w:'+r[1]+'%;--i:'+i+'"></i></div><b>'+r[2]+'</b></div>'}).join('')}
var UI={
dash:function(){var t='';for(var i=0;i<48;i++){t+='<span class="tile'+(i===31?' r':(i===11||i===26||i===40?' a':''))+'" style="--i:'+i+'"></span>'}
return '<div class="ui big"><div class="ui-bar"><i></i><i></i><i></i><span>Pilotage · Réseau de 48 sites</span></div><div class="ui-body"><div class="kpis"><div class="kpi"><small>Sites conformes</small><b class="g"><span data-count="94">0</span> %</b></div><div class="kpi"><small>Non-conformités ouvertes</small><b class="r"><span data-count="12">0</span></b></div><div class="kpi"><small>Contrôles du jour</small><b><span data-count="1284">0</span></b></div></div><div class="tiles">'+t+'</div>'+
'<div class="alertl"><div class="al" style="--i:0"><i style="background:var(--red)"></i><span><b>Site 32</b> · température hors plage, action assignée</span></div><div class="al" style="--i:1"><i style="background:var(--orange)"></i><span><b>Site 11</b> · 2 contrôles de réception en retard</span></div><div class="al" style="--i:2"><i style="background:var(--green)"></i><span><b>Site 07</b> · audit validé</span></div></div></div><div class="ui-note">Données de démonstration</div></div>'},
tablet:function(){return '<div class="tablet"><div class="screen"><div class="app-h"><b>Relevés de température</b><span>Site 17 · Cuisine</span></div>'+
'<div class="row"><div class="nm">Chambre froide 1<small>Plage 0 à 4 °C</small></div><div class="val"><b data-count="3.2" data-dec="1">0</b> °C<i class="chip ok">Conforme</i></div></div>'+
'<div class="row"><div class="nm">Congélateur<small>Plage −22 à −18 °C</small></div><div class="val"><b>−19,6</b> °C<i class="chip ok">Conforme</i></div></div>'+
'<div class="row"><div class="nm">Vitrine réfrigérée<small>Plage 0 à 4 °C</small></div><div class="val"><b data-count="9.1" data-dec="1">0</b> °C<i class="chip bad late">Hors plage</i></div></div>'+
'<div class="toast">Alerte envoyée au responsable · action corrective ouverte</div><div class="app-btn"><span class="g">Photo</span><span class="p">Valider le relevé</span></div></div></div>'},
score:function(){return '<div class="ui"><div class="ui-bar"><i></i><i></i><i></i><span>Eezytrace Score</span></div><div class="ui-body"><div class="score-top"><div class="ring" style="--p:.87"><svg width="130" height="130" viewBox="0 0 130 130"><circle class="bg" cx="65" cy="65" r="50"/><circle class="fg" cx="65" cy="65" r="50"/></svg><div class="v"><span data-count="87">0</span><small>Score réseau</small></div></div><div><b style="color:var(--navy);font-size:15px">Les sites à risque ressortent seuls</b><p style="margin:6px 0 0">Le score est calculé en continu à partir des relevés, retards et non-conformités.</p></div></div><div class="rank">'+
bars([['Site 32',94,'94','g'],['Site 07',91,'91',''],['Site 21',84,'84',''],['Site 11',72,'72','o'],['Site 17',61,'61','o']])+'</div></div><div class="ui-note">Données de démonstration</div></div>'},
explore:function(){return '<div class="ui"><div class="ui-bar"><i></i><i></i><i></i><span>Eezytrace Explore · Points de friction</span></div><div class="ui-body"><b style="color:var(--navy)">Non-conformités sur 30 jours</b><svg class="chart" viewBox="0 0 300 130" preserveAspectRatio="none"><defs><linearGradient id="ga" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#13b6d3" stop-opacity=".28"/><stop offset="1" stop-color="#13b6d3" stop-opacity="0"/></linearGradient></defs><path class="area" d="M0,30 L40,38 L80,34 L120,52 L160,60 L200,78 L240,84 L300,100 L300,130 L0,130 Z"/><path class="line" d="M0,30 L40,38 L80,34 L120,52 L160,60 L200,78 L240,84 L300,100"/></svg><div class="rank" style="margin-top:6px">'+
bars([['Températures',38,'38 %','c'],['Réceptions',24,'24 %','c'],['Nettoyage',17,'17 %','c'],['DLC',11,'11 %','c']])+'</div></div><div class="ui-note">Données de démonstration</div></div>'},
audit:function(){var it=['Affichage des allergènes','Traçabilité des produits','Plan de nettoyage appliqué','Températures conformes','Formation à jour'];
return '<div class="ui"><div class="ui-bar"><i></i><i></i><i></i><span>Audit · Site 24</span></div><div class="ui-body"><div class="todo">'+it.map(function(t,i){return '<div class="td" style="--i:'+i+'"><i style="--i:'+i+'"></i>'+t+'</div>'}).join('')+'<div class="td x"><i></i>Contrôle des huiles de friture <span class="chip warn">Écart</span></div></div><div class="toast" style="opacity:1;transform:none;margin:14px 0 0;background:#eefbf2;border-color:#bfe9cc;color:var(--green-d)">Plan d’action créé · échéance sous 7 jours</div></div><div class="ui-note">Données de démonstration</div></div>'},
academy:function(){return '<div class="ui"><div class="ui-bar"><i></i><i></i><i></i><span>Academy · Formations des équipes</span></div><div class="ui-body"><div class="courses">'+
[['Hygiène des mains',96],['Réception des marchandises',78],['Allergènes',54]].map(function(c,i){return '<div class="cs"><div><b>'+c[0]+'</b><span>'+c[1]+' % des équipes formées</span></div><div class="bar"><i class="'+(c[1]>90?'g':c[1]>70?'':'o')+'" style="--w:'+c[1]+'%;--i:'+i+'"></i></div></div>'}).join('')+'</div></div><div class="ui-note">Données de démonstration</div></div>'}
};
document.querySelectorAll('[data-ui]').forEach(function(el){el.outerHTML=UI[el.dataset.ui]()});

/* ---------- révélation au défilement et compteurs ---------- */
function count(el){if(el._c)return;el._c=1;var to=+el.dataset.count,dec=+(el.dataset.dec||0),suf=el.dataset.suf||'',t0=null,d=reduce?1:1600;
function f(t){if(t0===null)t0=t;var p=Math.min(1,Math.max(0,(t-t0)/d)),v=to*(1-Math.pow(1-p,3));el.textContent=v.toLocaleString('fr-FR',{minimumFractionDigits:dec,maximumFractionDigits:dec})+suf;if(p<1)requestAnimationFrame(f)}requestAnimationFrame(f)}
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;e.target.classList.add('in');if(e.target.dataset.count)count(e.target);io.unobserve(e.target)})},{threshold:.18});
function watch(root){(root||document).querySelectorAll('.rv,.ui,.tablet,[data-count]').forEach(function(el){if(!el._w){el._w=1;io.observe(el)}})}watch();
if(STATIC){document.querySelectorAll('.rv,.ui,.tablet').forEach(function(e){e.classList.add('in')});document.querySelectorAll('[data-count]').forEach(count)}

/* ---------- onglets ---------- */
document.querySelectorAll('[data-tabs]').forEach(function(box){var b=box.querySelectorAll('.tabs button'),p=box.querySelectorAll('.panel');
 b.forEach(function(x,i){x.onclick=function(){b.forEach(function(y){y.classList.remove('on')});p.forEach(function(y){y.classList.remove('on')});x.classList.add('on');p[i].classList.add('on');
  p[i].querySelectorAll('.ui,.tablet').forEach(function(u){u.classList.remove('in');void u.offsetWidth;requestAnimationFrame(function(){u.classList.add('in')})});
  p[i].querySelectorAll('[data-count]').forEach(function(c){c._c=0;count(c)})}})});

/* ---------- calculateur de gain de temps ---------- */
var r1=document.getElementById('r1');
if(r1){var r2=document.getElementById('r2'),r3=document.getElementById('r3');
 function calc(){var s=+r1.value,h=+r2.value,c=+r3.value,hrs=s*h*300;
 document.getElementById('o1').textContent=s.toLocaleString('fr-FR');document.getElementById('o2').textContent=String(h).replace('.',',')+' h';document.getElementById('o3').textContent=c+' €';
 document.getElementById('hrs').textContent=Math.round(hrs).toLocaleString('fr-FR')+' h';document.getElementById('res').textContent=Math.round(hrs*c).toLocaleString('fr-FR')+' €';
 var e=document.getElementById('etp');if(e)e.textContent=(hrs/1607).toFixed(1).replace('.',',')+' équivalents temps plein'}
 [r1,r2,r3].forEach(function(r){r.oninput=calc});calc()}

/* ---------- autodiagnostic ---------- */
var qz=document.getElementById('quiz');
if(qz){qz.onsubmit=function(e){e.preventDefault();var tot=0,n=0;qz.querySelectorAll('.q').forEach(function(q){var c=q.querySelector('input:checked');if(c){tot+=+c.value;n++}});
 var out=document.getElementById('qout');if(n<5){out.innerHTML='<p>Répondez aux 5 questions pour obtenir votre score.</p>';return}
 var sc=Math.round(tot/10*100),msg=sc>=80?'Votre maîtrise est solide : l’enjeu est de la maintenir sur tous les sites.':sc>=50?'Des écarts existent : les sites les moins bien tenus échappent probablement à votre vue.':'Plusieurs risques ne sont pas couverts : un pilotage centralisé réduirait nettement votre exposition.';
 out.innerHTML='<div class="ring" style="--p:'+(sc/100)+';margin:0 auto 18px"><svg width="130" height="130" viewBox="0 0 130 130"><circle class="bg" cx="65" cy="65" r="50"/><circle class="fg" cx="65" cy="65" r="50"/></svg><div class="v"><span>'+sc+'</span><small>sur 100</small></div></div><p style="text-align:center"><b style="color:var(--navy)">'+msg+'</b></p><p style="text-align:center"><a class="btn btn-p" href="demo.html">En parler en démo</a></p><p class="note" style="text-align:center">Maquette : questionnaire indicatif, le rapport détaillé serait envoyé par email.</p>';
 var o=out.querySelector('.ring');o.classList.remove('in');requestAnimationFrame(function(){requestAnimationFrame(function(){o.parentNode.classList.add('in')})})}}

/* ---------- filtres (cas clients, modèles) ---------- */
document.querySelectorAll('[data-filter]').forEach(function(box){var chips=box.querySelectorAll('.chips button'),items=box.querySelectorAll('[data-cat]');
 chips.forEach(function(c){c.onclick=function(){chips.forEach(function(x){x.classList.remove('on')});c.classList.add('on');var k=c.dataset.k;items.forEach(function(i){i.style.display=(k==='all'||i.dataset.cat.split(' ').indexOf(k)>-1)?'':'none'})}})});

/* ---------- téléchargement d'un modèle (simulé) ---------- */
var md=document.getElementById('modal');
if(md){document.querySelectorAll('[data-dl]').forEach(function(b){b.onclick=function(e){e.preventDefault();document.getElementById('mname').textContent=b.dataset.dl;md.classList.add('on')}});
 document.getElementById('mclose').onclick=function(){md.classList.remove('on')};md.onclick=function(e){if(e.target===md)md.classList.remove('on')};
 document.getElementById('mform').onsubmit=function(e){e.preventDefault();document.getElementById('mbox').innerHTML='<div class="done"><div class="tick">✓</div><h3>Modèle envoyé (simulation)</h3><p>Dans la version réelle, le fichier arrive par email et le contact est créé dans HubSpot.</p><button class="btn btn-o" onclick="document.getElementById(\'modal\').classList.remove(\'on\')">Fermer</button></div>'}}

/* ---------- prise de rendez-vous ---------- */
var days=document.getElementById('days');
if(days){var d=new Date();d.setHours(0,0,0,0);do{d.setDate(d.getDate()+1)}while(d.getDay()===0||d.getDay()===6);
 var times=['09:30','10:30','11:30','14:00','15:00','16:00'],chosen=null,out='';
 for(var k=0;k<5;k++){var lab=d.toLocaleDateString('fr-FR',{weekday:'short'}),num=d.toLocaleDateString('fr-FR',{day:'numeric',month:'short'}),full=d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
  out+='<div class="day"><h4>'+lab+'<b>'+num+'</b></h4>'+times.map(function(t,j){var taken=((k*7+j*3)%5===0);return '<button class="slot" data-v="'+full+' à '+t+'"'+(taken?' disabled':'')+'>'+t+'</button>'}).join('')+'</div>';
  do{d.setDate(d.getDate()+1)}while(d.getDay()===0||d.getDay()===6)}
 days.innerHTML=out;var sel=document.getElementById('sel'),go=document.getElementById('go');
 days.onclick=function(e){var b=e.target.closest('.slot');if(!b||b.disabled)return;days.querySelectorAll('.slot').forEach(function(x){x.classList.remove('on')});b.classList.add('on');chosen=b.dataset.v;sel.textContent='Créneau choisi : '+chosen+' · 30 min · visio';go.disabled=false};
 document.getElementById('f').onsubmit=function(e){e.preventDefault();if(!chosen)return;
  document.getElementById('book').innerHTML='<div class="done"><div class="tick">✓</div><h3>Démo réservée (simulation)</h3><p>'+chosen+'<br>Une invitation serait envoyée à votre adresse professionnelle et ajoutée à l’agenda du commercial.</p><p class="note">Maquette : aucune donnée n’est envoyée.</p></div>'}}
})();

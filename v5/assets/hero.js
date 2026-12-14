(function(){
  var hx=document.querySelector('.hx');if(!hx)return;
  function top(){var z=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--z'))||1;hx.style.setProperty('--hx-top',Math.max(0,hx.offsetTop)+'px')}
  top();addEventListener('resize',top);addEventListener('load',top);
  var cards=[].slice.call(hx.querySelectorAll('.gc-card'));if(!cards.length)return;
  var still=matchMedia('(prefers-reduced-motion: reduce)').matches||location.search.indexOf('static')>-1;
  /* compteurs : la valeur affichée est celle du site, l'animation part de zéro */
  function count(el){var txt=el.textContent;var m=txt.match(/(\d[\d ]*)/g);if(!m||still)return;var nums=m.map(function(x){return +x.replace(/\s/g,'')}),t0=null;
    function f(ts){if(!t0)t0=ts;var k=Math.min(1,(ts-t0)/1300),e=1-Math.pow(1-k,3),i=0;el.textContent=txt.replace(/(\d[\d ]*)/g,function(){var n=nums[i++];return String(Math.round(n*e))});if(k<1)requestAnimationFrame(f);else el.textContent=txt}
    requestAnimationFrame(f)}
  if(still){cards.forEach(function(c){c.classList.add('in')});return}
  /* on attend que polices et images soient chargées pour démarrer sur une page au repos */
  function start(){
    cards.forEach(function(c){var b=c.querySelector('.gc-big');b.style.minWidth=b.offsetWidth+'px'});
    requestAnimationFrame(function(){requestAnimationFrame(function(){
      cards.forEach(function(c,i){c.classList.add('in');setTimeout(function(){count(c.querySelector('.gc-big'))},150+i*120)});
      
    })});
  }
  var go=function(){(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(start)};
  if(document.readyState==='complete')go();else addEventListener('load',go);
  /* après l'entrée : léger flottement, surbrillance qui passe d'une carte à l'autre, ou sur la carte survolée */
  var n=0,hov=null,box=hx.querySelector('.gc');
  function hi(c){cards.forEach(function(x){x.classList.toggle('hi',x===c)})}
  setTimeout(function(){box.classList.add('float');setInterval(function(){if(hov)return;hi(cards[n%cards.length]);n++},3000)},2200);
  cards.forEach(function(c,i){c.addEventListener('mouseenter',function(){hov=c;hi(c);n=i+1});c.addEventListener('mouseleave',function(){hov=null})});
})();
(function(){var els=document.querySelectorAll('.rv');if(!('IntersectionObserver' in window)||location.search.indexOf('static')>-1){els.forEach(function(e){e.classList.add('in')});return}
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.15});els.forEach(function(e){io.observe(e)})})();
(function(){var box=document.querySelector('[data-cf]');if(!box)return;var cs=[].slice.call(box.children),ds=[].slice.call(box.parentNode.querySelectorAll('.cf-dots i')),cur=0,user=false,lock=0,ht;
function go(i){if(i===cur)return;cur=i;lock=Date.now()+250;cs.forEach(function(c,j){c.classList.toggle('on',j===i)});ds.forEach(function(d,j){d.classList.toggle('on',j===i)})}
/* survol : on attend que le curseur se pose, et on ignore les survols pendant que les cartes changent de largeur (sinon elles se renvoient la main et tremblent) */
cs.forEach(function(c,i){c.addEventListener('mouseenter',function(){user=true;clearTimeout(ht);(function h(){var w=lock-Date.now();if(w>0&&cur!==i){ht=setTimeout(h,w);return}if(c.matches(':hover'))go(i)})()});c.addEventListener('click',function(){user=true;clearTimeout(ht);go(i)});c.addEventListener('focus',function(){go(i)})});
box.addEventListener('mouseleave',function(){user=false;clearTimeout(ht)});
if(location.search.indexOf('static')<0&&!matchMedia('(prefers-reduced-motion: reduce)').matches){var io2=new IntersectionObserver(function(e){if(e[0].isIntersecting){io2.disconnect();setInterval(function(){if(!user)go((cur+1)%cs.length)},4500)}},{threshold:.6});io2.observe(box)}})();
(function(){var box=document.querySelector('[data-cf]');if(!box)return;function lw(){var n=box.children.length,g=16,tot=box.clientWidth-g*(n-1);box.style.setProperty('--lw',(tot*1.9/(n-1+1.9))+'px')}lw();addEventListener('resize',lw)})();
(function(){var tl=document.querySelector('[data-tl]');if(!tl)return;var it=[].slice.call(tl.querySelectorAll('.tl-i')),vs=[].slice.call(tl.querySelectorAll('.tl-v')),cur=0,tm,still=location.search.indexOf('static')>-1||matchMedia('(prefers-reduced-motion: reduce)').matches;
function go(i){cur=i;it.forEach(function(b,j){b.classList.toggle('on',j===i)});vs.forEach(function(v,j){v.classList.toggle('on',j===i)});clearTimeout(tm);if(!still&&!tl.hasAttribute('data-paused'))tm=setTimeout(function(){go((cur+1)%it.length)},3500)}
it.forEach(function(b,i){b.addEventListener('click',function(){if(b.classList.contains('on')&&tl.hasAttribute('data-paused')){location.href=b.dataset.href;return}tl.setAttribute('data-paused','');go(i)})});
tl.querySelectorAll('.sk-cols i').forEach(function(c,i){c.style.transitionDelay=(.3+i*.07)+'s'});
if(still)tl.setAttribute('data-paused','');
var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){go(0);io.disconnect()}},{threshold:.3});io.observe(tl);})();
(function(){var f=document.querySelector('.sim-f');if(!f)return;function r(){f.style.setProperty('--s',f.clientWidth/1000)}r();addEventListener('resize',r)})();

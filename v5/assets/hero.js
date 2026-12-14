/* Les chiffres restent lisibles pendant le tracé des graphiques. */
(() => {
  const section = document.querySelector('.hx');
  if (!section) return;
  const lines = section.querySelector('.silk g');
  for (let i=0; i<49; i++) {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', 'M-90 '+(828+i*5)+' C460 '+(668+i*8)+' 639 '+(1010-i*10)+' 886 '+(558+i*3)+' S1340 '+(126+i*14)+' 1700 '+(68+i*4));
    p.setAttribute('stroke-width', i%6===0 ? 1.65 : .85);
    lines.append(p);
  }
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  if(motion.matches || location.search.includes('static')) return;
  for (const card of section.querySelectorAll('.gc-card')) {
    card.addEventListener('pointermove',ev=>{
      if(ev.pointerType!=='mouse'||motion.matches)return;
      const r=card.getBoundingClientRect();
      const x=(ev.clientX-r.left)/r.width-.5, y=(ev.clientY-r.top)/r.height-.5;
      card.style.setProperty('--tilt-x',(-y*10)+'deg');
      card.style.setProperty('--tilt-y',(x*10)+'deg');
    });
    card.addEventListener('pointerleave',()=>{card.style.removeProperty('--tilt-x');card.style.removeProperty('--tilt-y')});
  }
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

(function(){
  var hx=document.querySelector('.hx');if(!hx)return;
  function top(){hx.style.setProperty('--hx-top',Math.max(0,hx.getBoundingClientRect().top+window.scrollY)+'px')}
  top();addEventListener('resize',top);addEventListener('load',top);
  var cards=[].slice.call(hx.querySelectorAll('.gc-card'));if(!cards.length)return;
  var still=matchMedia('(prefers-reduced-motion: reduce)').matches||location.search.indexOf('static')>-1;
  /* compteurs : la valeur affichée est celle du site, l'animation part de zéro */
  function count(el){var txt=el.textContent,m=txt.match(/(\d[\d ]*)/g);if(!m||still)return;var nums=m.map(function(x){return +x.replace(/\s/g,'')}),t0=null;
    function f(ts){if(!t0)t0=ts;var k=Math.min(1,(ts-t0)/1300),e=1-Math.pow(1-k,3),i=0;el.textContent=txt.replace(/(\d[\d ]*)/g,function(){var n=nums[i++];return String(Math.round(n*e))});if(k<1)requestAnimationFrame(f);else el.textContent=txt}
    requestAnimationFrame(f)}
  if(still){cards.forEach(function(c){c.classList.add('in')});return}
  requestAnimationFrame(function(){cards.forEach(function(c,i){c.classList.add('in');setTimeout(function(){count(c.querySelector('.gc-big'))},350+i*160)})});
  /* reflet qui passe de carte en carte */
  var n=0;setInterval(function(){cards.forEach(function(c){c.classList.remove('hi')});void cards[0].offsetWidth;cards[n%cards.length].classList.add('hi');n++},3200);
})();
(function(){var els=document.querySelectorAll('.rv');if(!('IntersectionObserver' in window)||location.search.indexOf('static')>-1){els.forEach(function(e){e.classList.add('in')});return}
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.15});els.forEach(function(e){io.observe(e)})})();

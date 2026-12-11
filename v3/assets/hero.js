(function(){
  var hx=document.querySelector('.hx');if(!hx)return;
  function top(){hx.style.setProperty('--hx-top',Math.max(0,hx.getBoundingClientRect().top+window.scrollY)+'px')}
  top();addEventListener('resize',top);addEventListener('load',top);
  var hv=hx.querySelector('.hv'),fg=hv.querySelector('.fg'),t=hv.querySelector('.hv-gauge b'),st=hv.querySelector('.hv-st'),
      steps=hv.querySelectorAll('.hv-step'),sc=hv.querySelector('.hv-score'),dl=hv.querySelector('.hv-delta');
  var cur=3.2;
  function temp(to,ms){var from=cur,t0=null;function f(ts){if(!t0)t0=ts;var k=Math.min(1,(ts-t0)/ms),e=1-Math.pow(1-k,3);cur=from+(to-from)*e;t.textContent=cur.toFixed(1).replace('.',',')+'°';fg.style.strokeDasharray=(Math.min(10,Math.max(0,cur))/10*212)+' 283';if(k<1)requestAnimationFrame(f)}requestAnimationFrame(f)}
  function set(i,cls){steps.forEach(function(s,j){s.classList.toggle('on',j<=i);s.classList.toggle('done',j<i||cls==='all')})}
  function seq(){
    hv.classList.remove('bad','flip');set(-1);st.textContent='Conforme';temp(3.2,600);
    setTimeout(function(){temp(7.8,1400)},1200);
    setTimeout(function(){hv.classList.add('bad');st.textContent='Non conforme';set(0)},2600);
    setTimeout(function(){set(1)},4000);
    setTimeout(function(){set(2);hv.classList.remove('bad');st.textContent='Conforme';temp(3.4,1400)},5800);
    setTimeout(function(){set(2,'all');},7400);
    setTimeout(function(){hv.classList.add('flip');setTimeout(kpis,2100)},9600);
  }
  function kpis(){hv.querySelectorAll('.ap-kpi b').forEach(function(b){var to=+b.dataset.to,t0=null;function f(ts){if(!t0)t0=ts;var k=Math.min(1,(ts-t0)/900);b.textContent=Math.round(to*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)}requestAnimationFrame(f)})}
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||location.search.indexOf('static')>-1){temp(3.4,1);set(2,'all');;if(location.search.indexOf('back')>-1){hv.classList.add('flip');hv.querySelectorAll('.ap-kpi b').forEach(function(b){b.textContent=b.dataset.to})}return}
  seq();setInterval(seq,16500);
})();
(function(){var els=document.querySelectorAll('.rv');if(!('IntersectionObserver' in window)||location.search.indexOf('static')>-1){els.forEach(function(e){e.classList.add('in')});return}
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.15});els.forEach(function(e){io.observe(e)})})();

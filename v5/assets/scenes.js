(() => {
  const home = document.querySelector('.hx');
  // Les deux parties de la marque, retracées sur eezytrace-mark-w.png (556 × 644).
  const mark = `
    M48 477 C13 439 0 392 0 341 Q-2 186 16 114 Q21 89 47 79
    L250 5 Q278 -5 306 5 L509 79 Q534 88 540 115 Q552 167 554 244
    Q554 253 546 253 H421 Q414 253 413 245 L410 221 Q408 208 394 203
    L293 164 Q278 158 263 164 L162 203 Q148 208 146 222
    Q134 353 155 385 Q159 392 153 398 L61 478 Q54 484 48 477 Z
    M121 537 L211 456 Q217 450 224 455 Q267 483 278 483
    Q290 483 309 471 C380 431 411 399 414 341 Q414 332 423 332
    H545 Q554 332 554 341 C550 469 462 540 304 636
    Q278 651 252 636 Q181 593 121 549 Q115 544 121 537 Z`;
  function shield() {
    const layers = 38;
    const face = '8ff7ff 49e5f6 13c6e4 09a8dc 057cce';
    const side = 'ffffff 0cb9e1 0243a3 00dcfd 034fd1 002e76 04dffa';
    const rim = 'ffffff 97f9ff ffffff 13faff a9fbff';
    const gradient = (name,colors,x=0,y=1) =>
      `<linearGradient id="shield-${name}" x2="${x}" y2="${y}">${colors.split(' ').map((color,i,a)=>
        `<stop offset="${i/(a.length-1)}" stop-color="#${color}"/>`).join('')}</linearGradient>`;
    const fill = name => `url(#shield-${name})`;
    const shape = (paint,attrs='')=>`<use href="#shield-mark" fill="${fill(paint)}" ${attrs}/>`;
    return `<div class="depth"><svg viewBox="-125 -80 806 830" aria-hidden="true">
      <defs>
        <path id="shield-mark" d="${mark}"/>
        <clipPath id="shield-clip"><use href="#shield-mark"/></clipPath>
        ${gradient('face',face,.42,.9)}
        ${gradient('edge',side,.13,1)}
        ${gradient('rim',rim,.78,.65)}
        <radialGradient id="shield-light">
          <stop stop-color="white" stop-opacity=".48"/>
          <stop offset="1" stop-color="white" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <g class="emblem">
        ${Array.from({length:layers},(_,i)=>shape('edge',`transform="translate(${(layers-i)*1.65} ${(layers-i)*.65})" stroke="${fill('edge')}" stroke-width="3"`)).join('')}
        ${shape('face',`stroke="${fill('rim')}" stroke-width="11" stroke-linejoin="round"`)}
        <g clip-path="${fill('clip')}">
          <ellipse cx="215" cy="170" rx="265" ry="215" fill="url(#shield-light)"/>
          <path d="M-20 435Q136 253 580 145V-10H-20Z" fill="white" opacity=".14"/>
        </g>
      </g>
    </svg></div>`;
  }
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const still = location.search.includes('static');
  const art = home.querySelector('.art');
  home.classList.toggle('still',still);
  art.innerHTML = '<div class="shield-glow"></div>' + shield();

  // La zone de survol reste fixe, même quand le bouclier pivote.
  const limit = value => Math.max(-1, Math.min(1, value));
  art.addEventListener('pointermove', event => {
    if (still || motion.matches || event.pointerType !== 'mouse') return;
    const rect = art.getBoundingClientRect();
    const x = limit((event.clientX - rect.left - rect.width / 2) / (rect.width * .35));
    const y = limit((event.clientY - rect.top - rect.height / 2) / (rect.height * .4));
    art.classList.add('tracking');
    art.style.setProperty('--pitch', -y * 8 + 'deg');
    art.style.setProperty('--yaw', x * 11 + 'deg');
  });
  function resetTilt() {
    art.classList.remove('tracking');
    art.style.removeProperty('--pitch');
    art.style.removeProperty('--yaw');
  }
  art.addEventListener('pointerleave', resetTilt);
  art.addEventListener('pointercancel', resetTilt);
  window.addEventListener('blur', resetTilt);
  motion.addEventListener('change', resetTilt);
})();

/* Mosaïque WebGL2 (d'après le composant Tessera Vista Hero) : une image se compose en tuiles, du gros au fin,
   en balayage décalé ; sous le pointeur, une loupe affine les tuiles et montre l'image nette.
   Tessera.mount(band, { texture: <canvas>, mask: <canvas>, tile: 1, drift: true }) rend une fonction d'arrêt.
   texture : l'image (toile) ; mask : blanc = zone qui scintille ; drift : cadrage qui glisse lentement. */
{
const VERT = "#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const FRAG =
  "#version 300 es\nprecision highp float;" +
  "uniform sampler2D uTex;uniform sampler2D uSea;uniform vec2 uRes;uniform vec4 uRect;uniform float uCell;uniform float uTime;uniform float uIntro;uniform vec3 uLens;uniform float uTexel;out vec4 o;" +
  "float h(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7)))*43758.5453);}" +
  "vec2 uvOf(vec2 p){return uRect.xy+p/uRes*uRect.zw;}" +
  "vec3 cellCol(vec2 p,float s){vec2 c=(floor(p/s)+.5)*s;return textureLod(uTex,uvOf(c),max(0.,log2(s*uTexel)-1.)).rgb;}" +
  "float stitchA(vec2 p,float s){vec2 q=mod(p,s);float g=max(1.,floor(s*.12));float ga=s<2.5?.93:s<3.5?.82:.62;return mix(ga,1.,step(q.x,s-g)*step(q.y,s-g));}" +
  "float weave(vec2 p,float s){float g=max(1.,floor(s*.12));vec2 q=mod(p,s)/(s-g);float x=min(abs(q.x-q.y),abs(q.x+q.y-1.));return (.5-smoothstep(0.,.42,x))*smoothstep(3.,6.,s);}" +
  "void main(){vec2 p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);" +
  "float c8=uCell*16.;vec2 id8=floor(p/c8);" +
  "float delay=.25+(id8.x*c8/uRes.x)*1.15+(id8.y*c8/uRes.y)*.25+h(id8)*.4;" +
  "float lvl=4.-clamp((uIntro-delay)*2.4,0.,4.);" +
  "float d=length(p-uLens.xy);float R=uLens.z;float on=step(.5,R);" +
  "lvl+=on*smoothstep(R*.5,R*.74,d)*(1.-smoothstep(R*.74,R,d));" +
  "float tw=on*(1.-smoothstep(R*.44,R*.6,d));" +
  "float L0=floor(lvl);float f=smoothstep(0.,1.,lvl-L0);" +
  "float s0=uCell*exp2(L0);float s1=s0*2.;" +
  "vec3 col=mix(cellCol(p,s0),cellCol(p,s1),f);" +
  "float a=mix(stitchA(p,s0),stitchA(p,s1),f);" +
  "float wv=mix(weave(p,s0),weave(p,s1),f);" +
  "vec2 id0=floor(p/s0);float j=(h(id0)-.5)*.07*(1.-f);" +
  "vec2 uv=uvOf((id0+.5)*s0);float m=texture(uSea,uv).r;float ph=h(id0+7.31)*6.2831;" +
  "float w=sin(uTime*.42+uv.x*16.-uv.y*46.+ph*.6);float sp=pow(max(0.,sin(uTime*.37+ph*11.)),90.);" +
  "col*=1.+wv*.09+j;col+=m*(w*.04+sp*.14)*vec3(.72,.88,1.);" +
  "vec3 tc=textureLod(uTex,uvOf(p),max(0.,log2(uTexel))).rgb;" +
  "float rest=.45*(1.-clamp(lvl,0.,1.));col=mix(col,tc,max(tw,rest));a=mix(a,1.,max(tw,rest));" +
  "a*=smoothstep(0.,.55,uIntro-h(id8)*.25);" +
  "o=vec4(clamp(col,0.,1.)*a,a);}";

const mount = (band, opt) => {
  const { texture, mask } = opt, tile = opt.tile || 1;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  band.appendChild(canvas);
  const fallback = () => { canvas.remove(); texture.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover'; band.appendChild(texture); return () => texture.remove() };
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: false, alpha: true });
  if (!gl) return fallback();
  const sh = (type, s) => { const x = gl.createShader(type); gl.shaderSource(x, s); gl.compileShader(x); return x };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return fallback();
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(prog, n);
  const u = { res: U('uRes'), rect: U('uRect'), cell: U('uCell'), time: U('uTime'), intro: U('uIntro'), lens: U('uLens'), texel: U('uTexel') };
  gl.uniform1i(U('uTex'), 0);
  gl.uniform1i(U('uSea'), 1);
  const upload = (unit, src, mip) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    if (mip) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR) }
    else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };
  upload(0, texture, true);
  upload(1, mask, false);
  const TW = texture.width, TH = texture.height, imgAspect = TW / TH;

  let raf = 0, alive = true, visible = true, W = 1, H = 1, dpr = 1, cell = 2;
  const t0 = performance.now();
  const lens = { x: 0, y: 0, r: 0, tx: 0, ty: 0, tr: 0, user: false };

  const draw = () => {
    const t = (performance.now() - t0) / 1000, dr = opt.drift && !reduced;
    const A = W / H;
    let sx = 1, sy = 1;
    if (A > imgAspect) sy = imgAspect / A; else sx = A / imgAspect;
    const fx = .5 + (dr ? .2 * Math.sin(t * .05) : 0), fy = .5 + (dr ? .25 * Math.sin(t * .07 + 1) : 0);
    const x0 = Math.min(Math.max(fx - sx / 2, 0), 1 - sx), y0 = Math.min(Math.max(fy - sy / 2, 0), 1 - sy);
    gl.viewport(0, 0, W, H);
    gl.uniform2f(u.res, W, H);
    gl.uniform4f(u.rect, x0, y0, sx, sy);
    gl.uniform1f(u.cell, cell);
    gl.uniform1f(u.texel, Math.max(TW * sx / W, TH * sy / H));
    gl.uniform1f(u.time, reduced ? 0 : t);
    gl.uniform1f(u.intro, reduced ? 99 : t);
    gl.uniform3f(u.lens, lens.x * dpr, lens.y * dpr, lens.r * dpr);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const size = () => {
    const r = band.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = Math.max(1, Math.round(r.width * dpr)); H = Math.max(1, Math.round(r.height * dpr));
    canvas.width = W; canvas.height = H;
    cell = Math.max(2, Math.round(tile * dpr));
    draw();
  };
  const lensR = () => Math.min(170, Math.max(80, band.getBoundingClientRect().height * .34));
  let last = t0;
  const loop = () => {
    raf = 0;
    if (!alive) return;
    const now = performance.now(), dt = Math.min(.05, (now - last) / 1000); last = now;
    const t = (now - t0) / 1000;
    if (!lens.user && !reduced) { // une loupe traverse une fois l'image, une fois les tuiles posées
      const k = (t - 2.9) / 3.2;
      if (k > 0 && k < 1) {
        const r = band.getBoundingClientRect();
        lens.tx = r.width * (.3 + .36 * k); lens.ty = r.height * (.52 - .08 * Math.sin(k * Math.PI));
        lens.tr = k < .8 ? lensR() : 0;
        if (lens.r < 1) { lens.x = lens.tx; lens.y = lens.ty }
      } else lens.tr = 0;
    }
    const e = reduced ? 1 : 1 - Math.exp(-dt * 7);
    lens.x += (lens.tx - lens.x) * e; lens.y += (lens.ty - lens.y) * e;
    lens.r += (lens.tr - lens.r) * (reduced ? 1 : 1 - Math.exp(-dt * 5));
    draw();
    if (visible && !reduced) raf = requestAnimationFrame(loop);
  };
  const kick = () => { if (!raf && alive) raf = requestAnimationFrame(loop) };
  const onMove = e => {
    const r = band.getBoundingClientRect();
    lens.user = true; lens.tx = e.clientX - r.left; lens.ty = e.clientY - r.top;
    if (lens.r < 1) { lens.x = lens.tx; lens.y = lens.ty }
    lens.tr = lensR(); kick();
  };
  const onLeave = () => { lens.tr = 0; kick() };
  const onUp = e => { if (e.pointerType !== 'mouse') onLeave() };
  const ev = [['pointermove', onMove], ['pointerdown', onMove], ['pointerleave', onLeave], ['pointerup', onUp], ['pointercancel', onLeave]];
  ev.forEach(([n, f]) => band.addEventListener(n, f));
  const ro = new ResizeObserver(size); ro.observe(band);
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) kick() }); io.observe(band);
  size(); kick();
  return () => {
    alive = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
    ev.forEach(([n, f]) => band.removeEventListener(n, f));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    canvas.remove();
  };
};

window.Tessera = { mount };
}

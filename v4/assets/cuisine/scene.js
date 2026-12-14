/* Cuisine Eezytrace • géométrie, caméra et relevés de démonstration */
(() => {
  const root = document.querySelector(".ez-hero");
  if (!root) return;
  const T = window.EezyThree;
  const $ = (q) => root.querySelector(q),
    all = (q) => [...root.querySelectorAll(q)];
  const tags = all(".ez-tag"),
    stage = $(".ez-stage"),
    motion = $("#ez-motion");
  function selectTag(current) {
    tags.forEach((b) =>
      b.setAttribute(
        "aria-expanded",
        b === current && b.getAttribute("aria-expanded") !== "true",
      ),
    );
  }
  document.addEventListener("click", (e) =>
    selectTag(tags.find((b) => b.contains(e.target))),
  );
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") selectTag(null);
  });
  const pins = all(".ez-pin"),
    paths = all(".ez-lines path");
  let coords = [
    [0.198, 0.33],
    [0.667, 0.437],
    [0.476, 0.647],
  ];
  function place() {
    stage.classList.remove("ez-loading");
    const { offsetWidth: w, offsetHeight: h } = stage;
    tags.forEach((b, i) => {
      const x = coords[i][0] * w,
        y = coords[i][1] * h;
      pins[i].style.left = x + "px";
      pins[i].style.top = y + "px";
      const endX =
        b.offsetLeft + b.offsetWidth * (i === 0 ? 0.55 : i === 1 ? 0.15 : 0.85);
      const endY = b.offsetTop + b.offsetHeight * (i === 2 ? 0.35 : 0.65);
      const delta = Math.min(Math.abs(endX - x), Math.abs(y - endY) * 0.62);
      const cornerX = x + Math.sign(endX - x) * delta,
        cornerY = y + Math.sign(endY - y) * delta;
      paths[i].setAttribute(
        "d",
        Math.abs(endX - x) < Math.abs(y - endY)
          ? `M${x} ${y} L${x} ${endY - Math.sign(endY - y) * Math.abs(endX - x)} ${endX} ${endY}`
          : `M${x} ${y} L${cornerX} ${cornerY} ${endX} ${endY}`,
      );
    });
  }
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = reduce.matches,
    visible = true,
    lost = false,
    refresh = () => {};
  function updateButton() {
    const label = paused ? "Lancer l’animation" : "Mettre l’animation en pause";
    motion.setAttribute("aria-label", label);
    motion.title = label;
    motion
      .querySelector("use")
      .setAttribute("href", paused ? "#ez-play" : "#ez-pause");
    stage.classList.toggle("ez-paused", paused);
  }
  updateButton();
  motion.onclick = () => {
    paused = !paused;
    updateButton();
    refresh();
  };
  reduce.addEventListener("change", () => {
    paused = reduce.matches;
    updateButton();
    refresh();
  });
  new ResizeObserver(() => {
    place();
    refresh();
  }).observe(stage);
  document.fonts.ready.then(place);
  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    refresh();
  }).observe(stage);
  const canvas = $("canvas"),
    poster = $(".ez-poster");
  function fallback() {
    lost = true;
    canvas.style.display = "none";
    if (poster) poster.style.visibility = "visible";
    stage.classList.add("ez-paused");
    motion.style.display = "none";
    $(".ez-viewport").style.cursor = "auto";
    coords = [
      [0.25859, 0.36954],
      [0.67227, 0.40247],
      [0.4189, 0.60085],
    ];
    place();
  }
  canvas.addEventListener("webglcontextlost", fallback);
  try {
    init();
  } catch (e) {
    console.warn("Aperçu fixe", e);
    fallback();
  }
  function init() {
    if (
      !T ||
      !canvas.getContext("webgl2", {
        alpha: true,
        antialias: false,
        powerPreference: "low-power",
      })
    )
      return fallback();
    const renderer = new T.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      powerPreference: "low-power",
    });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    const scene = new T.Scene(),
      camera = new T.OrthographicCamera(-5, 5, 3.8, -3.8, 0.1, 45);
    scene.add(kitchen());
    const key = new T.DirectionalLight(0xfff4e3, 2.13);
    key.position.set(4, 9, 5);
    key.castShadow = true;
    Object.assign(key.shadow.camera, {
      left: -5,
      right: 5,
      bottom: -5,
      top: 5,
      near: 1,
      far: 23,
    });
    key.shadow.mapSize.set(1536, 1536);
    key.shadow.bias = -0.0002;
    key.shadow.normalBias = 0.012;
    scene.add(key, new T.HemisphereLight(0xf6fcff, 0xaac7f2, 1.71));
    const rim = new T.DirectionalLight(0xc3ebff, 1.38);
    rim.position.set(-5, 5, -2);
    scene.add(rim);
    const warm = new T.PointLight(0xffc258, 1.45, 2, 1.6);
    warm.position.set(0.56, 2.13, -1.52);
    scene.add(warm);
    const wash = new T.PointLight(0x9fe5ff, 0.76, 1.6, 1.4);
    wash.position.set(-2.28, 1.61, -1.35);
    scene.add(wash);
    // Small billows above the pot
    const mistCanvas = document.createElement("canvas");
    mistCanvas.width = mistCanvas.height = 64;
    const cx = mistCanvas.getContext("2d"),
      g = cx.createRadialGradient(32, 32, 1, 32, 32, 32);
    g.addColorStop(0, "#fff");
    g.addColorStop(1, "#ffffff00");
    cx.fillStyle = g;
    cx.fillRect(0, 0, 64, 64);
    const smokeTex = new T.CanvasTexture(mistCanvas);
    const steam = Array.from({ length: 11 }, () => {
      const s = new T.Sprite(
        new T.SpriteMaterial({
          map: smokeTex,
          transparent: true,
          opacity: 0.35,
          depthWrite: false,
        }),
      );
      scene.add(s);
      return s;
    });
    // Screen-space contact shading with orthographic depth
    const target = new T.WebGLRenderTarget(1, 1, {
      depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
      samples: 4,
    });
    const screen = new T.Scene(),
      ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const uniforms = {
      beauty: { value: target.texture },
      zmap: { value: target.depthTexture },
      size: { value: new T.Vector2() },
      world: { value: new T.Vector2() },
    };
    screen.add(
      new T.Mesh(
        new T.PlaneGeometry(2, 2),
        new T.ShaderMaterial({
          uniforms,
          vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
          fragmentShader: `
 uniform sampler2D beauty,zmap;
 uniform vec2 size,world;
 varying vec2 v;
 float z(vec2 p){return textureLod(zmap,p,0.).r*44.9;}
 void main(){
  vec4 raw=texture2D(beauty,v);
  if(raw.a==0.){gl_FragColor=vec4(0.);return;}
  float depth=z(v);
  vec2 stepv=1./size;
  float px=world.x*stepv.x;
  vec2 x=vec2(stepv.x,0.),y=vec2(0.,stepv.y);
  float a=depth-z(v+x),b=z(v-x)-depth,c=depth-z(v+y),d=z(v-y)-depth;
  vec3 norm=normalize(vec3(abs(a)<abs(b)?-a:-b,abs(c)<abs(d)?-c:-d,px));
  float shade=0.;
  float phi=6.283*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  vec2 dir=vec2(cos(phi),sin(phi));
  for(int i=1;i<=28;i++){
   float t=float(i)/28.;
   float r=px*1.6+t*t*.63;
   vec2 offset=dir*r;
   vec3 delta=vec3(offset,depth-z(v+offset/world));
   float l=length(delta);
   shade+=max(0.,dot(norm,delta)/l-.095)*(1.-smoothstep(.0,.85,l));
   dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
  }
  vec3 col=raw.rgb*max(vec3(.21),1.-shade/28.*vec3(3.1,2.85,2.55));
  gl_FragColor=vec4(col/raw.a,raw.a);
  #include <colorspace_fragment>
  gl_FragColor.rgb*=raw.a;
 }`,
        }),
      ),
    );
    let elapsed = 0,
      previous = 0,
      frameId = 0,
      drag = null,
      spin = 0,
      turn = 0,
      px = 0,
      py = 0,
      dx = 0,
      dy = 0;
    let zoom = 0,
      aim = 0,
      lift = 0,
      slow = 0,
      degraded = false;
    const points = [
      new T.Vector3(-1.61, 2.65, 1.97),
      new T.Vector3(0.94, 1.61, -1.68),
      new T.Vector3(0.25, 1.096, 1.7),
    ];
    const vp = $(".ez-viewport");
    vp.onpointerdown = (e) => {
      drag = { x: e.clientX, spin };
      vp.setPointerCapture(e.pointerId);
    };
    vp.onpointerup = vp.onpointercancel = () => {
      drag = null;
    };
    vp.ondblclick = () => {
      spin = 0;
      refresh();
    };
    stage.onpointermove = (e) => {
      if (drag) {
        spin = T.MathUtils.clamp(
          drag.spin - ((e.clientX - drag.x) / stage.offsetWidth) * 1.23,
          -0.39,
          0.42,
        );
        refresh();
      }
      if (e.pointerType === "touch" || paused) return;
      const r = stage.getBoundingClientRect();
      px = (e.clientX - r.left) / r.width - 0.5;
      py = (e.clientY - r.top) / r.height - 0.5;
    };
    stage.onpointerleave = () => {
      px = py = 0;
    };
    function animate(now) {
      frameId = 0;
      if (!visible || lost) return;
      if (!paused && previous && now - previous < 31) {
        frameId = requestAnimationFrame(animate);
        return;
      }
      const dt = previous ? Math.min(0.1, (now - previous) * 0.001) : 0;
      previous = now;
      const width = stage.offsetWidth,
        height = stage.offsetHeight;
      slow = !paused && dt > 0.07 ? slow + 1 : 0;
      if (slow >= 9 && !degraded) {
        degraded = true;
        target.dispose();
        target.samples = 0;
        target.depthTexture = new T.DepthTexture(1, 1, T.UnsignedIntType);
        uniforms.zmap.value = target.depthTexture;
      }
      const res = degraded
          ? Math.min(1.35, 750 / width)
          : Math.min(
              2.3,
              Math.max(1.45, devicePixelRatio * 1.21),
              1500 / width,
            ),
        w = Math.round(width * res),
        h = Math.round(height * res);
      if (canvas.width !== w || canvas.height !== h) {
        renderer.setSize(w, h, false);
        target.setSize(w, h);
        uniforms.size.value.set(w, h);
      }
      if (!paused) {
        const active = tags.findIndex(
          (b) => b.getAttribute("aria-expanded") === "true",
        );
        const f = 1 - Math.exp(-dt * 4.4);
        elapsed += dt;
        dx += (px - dx) * f;
        dy += (py - dy) * f;
        aim += (([0.33, -0.28, 0.069][active] || 0) - aim) * f;
        zoom += ((active === -1 ? 0 : 1) - zoom) * f;
        lift += (([0.012, -0.018, 0.032][active] || 0) - lift) * f;
      }
      turn += (spin - turn) * (paused ? 1 : 1 - Math.exp(-dt * 10));
      const yaw = T.MathUtils.clamp(
        0.651 +
          (Math.sin(elapsed * 0.49) * 0.11 + dx * 0.23 + turn) * (1 - zoom) +
          aim,
        0.21,
        1.22,
      );
      const pitch =
        0.503 +
        (Math.sin(elapsed * 0.79) * 0.013 + dy * 0.089) * (1 - zoom) +
        lift;
      const focus =
        1.165 + zoom * 0.17 + Math.sin(elapsed * 1.19) * 0.037 * (1 - zoom);
      camera.position.set(
        16 * Math.sin(yaw) * Math.cos(pitch),
        focus + 16 * Math.sin(pitch),
        16 * Math.cos(yaw) * Math.cos(pitch),
      );
      const upper =
        (3.25 - focus) * Math.cos(pitch) +
        (3.1 * Math.sin(yaw) + 2.6 * Math.cos(yaw)) * Math.sin(pitch);
      const lower =
        (focus + 0.54) * Math.cos(pitch) +
        (3.22 * Math.sin(yaw) + 2.69 * Math.cos(yaw)) * Math.sin(pitch);
      const span = Math.max(
        10.25 - 0.52 * zoom,
        (2 * (Math.max(upper, lower) + 0.034) * w) / h,
      );
      camera.left = -span / 2;
      camera.right = span / 2;
      camera.top = (span * h) / w / 2;
      camera.bottom = -camera.top;
      uniforms.world.value.set(span, (span * h) / w);
      camera.lookAt(0, focus, 0);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      steam.forEach((s, i) => {
        const k = (elapsed * 0.53 + i * 0.091) % 1;
        s.position.set(
          0.937 + Math.sin(7 * k + i) * 0.132,
          1.55 + k * 0.79,
          -1.676 + Math.cos(i) * 0.089,
        );
        s.scale.setScalar(0.186 + 0.32 * k);
        s.material.opacity = 0.45 * Math.sin(k * Math.PI);
      });
      coords = points.map((point) => {
        const p = point.clone().project(camera);
        return [0.5 + 0.5 * p.x, 0.5 - 0.5 * p.y];
      });
      place();
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      renderer.render(screen, ortho);
      if (poster) poster.style.visibility = "hidden";
      if (!paused) frameId = requestAnimationFrame(animate);
    }
    refresh = () => {
      if (!frameId && !lost && visible)
        frameId = requestAnimationFrame(animate);
    };
    refresh();
  }

  function kitchen() {
    const { RoundedBoxGeometry, mergeGeometries } = T;
    const world = new T.Group(),
      parts = new Map(),
      pi = Math.PI,
      half = pi / 2;
    let parent = world,
      seed = 192;
    const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const steel = 0xc0d4e5,
      nickel = 0x8caac3,
      chrome = 0xe6f3fd,
      coal = 0x16283f,
      rim = 0x425469,
      white = 0xfaffff,
      navy = 0x134d8d,
      blue = 0x087bce,
      aqua = 0x07c2d4,
      oak = 0xefab61,
      leaf = 0x60b834;
    function obj(geo, c, x, y, z, rx = 0, ry = 0, rz = 0) {
      const m = new T.Mesh(geo, null);
      m.position.set(x, y, z);
      m.rotation.set(rx, ry, rz);
      parent.add(m);
      if (!parts.has(c)) parts.set(c, []);
      parts.get(c).push(m);
      return m;
    }
    const box = (x, y, z, w, h, d, c, r = 0.018, rx = 0, ry = 0, rz = 0) =>
      obj(
        r
          ? new RoundedBoxGeometry(w, h, d, r > 0.055 ? 3 : 1, r)
          : new T.BoxGeometry(w, h, d),
        c,
        x,
        y,
        z,
        rx,
        ry,
        rz,
      );
    const cyl = (x, y, z, r, h, c, rb = r, rx = 0, rz = 0) =>
      obj(
        new T.CylinderGeometry(r, rb, h, r > 0.11 ? 32 : 16),
        c,
        x,
        y,
        z,
        rx,
        0,
        rz,
      );
    const ball = (x, y, z, w, h, d, c) =>
      obj(new T.SphereGeometry(1, 14, 10), c, x, y, z);
    function oval(x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0) {
      const m = ball(x, y, z, w, h, d, c);
      m.scale.set(w, h, d);
      m.rotation.set(rx, ry, rz);
      return m;
    }
    function pipe(points, r, c) {
      return obj(
        new T.TubeGeometry(
          new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p))),
          18,
          r,
          9,
        ),
        c,
        0,
        0,
        0,
      );
    }
    const tor = (x, y, z, r, t, c) =>
      obj(new T.TorusGeometry(r, t, 8, 36), c, x, y, z, half);
    function area(x, z, rot, fn) {
      const old = parent,
        g = new T.Group();
      g.position.set(x, 0, z);
      g.rotation.y = rot;
      old.add(g);
      parent = g;
      fn();
      parent = old;
    }
    function plinth(y, w, h, d, rad, c) {
      const x = w / 2,
        z = d / 2,
        t = new T.Shape();
      t.moveTo(-x + rad, -z);
      t.lineTo(x - rad, -z);
      t.quadraticCurveTo(x, -z, x, -z + rad);
      t.lineTo(x, z - rad);
      t.quadraticCurveTo(x, z, x - rad, z);
      t.lineTo(-x + rad, z);
      t.quadraticCurveTo(-x, z, -x, z - rad);
      t.lineTo(-x, -z + rad);
      t.quadraticCurveTo(-x, -z, -x + rad, -z);
      obj(
        new T.ExtrudeGeometry(t, {
          depth: h,
          bevelSegments: 4,
          bevelSize: 0.034,
          bevelThickness: 0.033,
        }),
        c,
        0,
        y,
        0,
        -half,
      );
    }
    plinth(-0.48, 6.2, 0.12, 5.15, 0.28, 0x2081bf);
    plinth(-0.33, 6.31, 0.04, 5.26, 0.3, aqua);
    plinth(-0.23, 6.4, 0.15, 5.35, 0.32, 0xc0e6fa);
    plinth(-0.09, 6.36, 0.055, 5.31, 0.31, 0xe6f3fd);
    // Porcelain floor and tiled splashbacks
    for (let i = -3; i <= 3; i++)
      box(i * 0.79, 0.002, 0, 0.014, 0.003, 5.2, 0xbfdaeb, 0);
    for (let i = -3; i <= 3; i++)
      box(0, 0.002, i * 0.74, 6.31, 0.003, 0.014, 0xbfdaeb, 0);
    function wall(w) {
      box(0, 1.56, 0, w, 3.2, 0.17, 0x94c3e1, 0.055);
      for (let i = 0; i < Math.round(w / 0.47); i++)
        for (let j = 0; j < 7; j++) {
          let pitch = (w - 0.08) / Math.round(w / 0.47);
          box(
            -w / 2 + 0.04 + pitch * (i + 0.5),
            0.227 + j * 0.447,
            0.076,
            pitch - 0.01,
            0.438,
            0.064,
            j === 0 ? steel : 0xeff9ff,
            0.01,
          );
        }
      box(0, 3.15, 0, w + 0.01, 0.06, 0.215, 0xd4eafa, 0.03);
    }
    area(0, -2.47, 0, () => wall(6.11));
    area(-2.965, 0.04, half, () => wall(5.04));
    function herbs(x, y, z, s = 1) {
      cyl(x, y + 0.13 * s, z, 0.17 * s, 0.26 * s, white, 0.13 * s);
      cyl(x, y + 0.267 * s, z, 0.15 * s, 0.02, 0x584023);
      for (let i = 0; i < 19; i++) {
        const a = i * 2.4,
          l = 0.06 + rng() * 0.16,
          b = 0.23 + rng() * 0.42;
        oval(
          x + Math.cos(a) * l * s,
          y + (0.26 + b * 0.3) * s,
          z + Math.sin(a) * l * s,
          0.075 * s,
          b * 0.5 * s,
          0.057 * s,
          [0x62b92c, 0x358e33, 0x9ecf29, 0x237937][i % 4],
          0,
          -a,
          -l * 4,
        );
      }
    }
    function plates(x, y, z, r, n) {
      for (let i = 0; i < n; i++) {
        cyl(x, y + 0.034 + i * 0.049, z, r, 0.058, white, r * 0.7);
        tor(x, y + 0.066 + i * 0.049, z, r * 0.95, 0.014, white);
      }
    }
    function jar(x, y, z, r, h, c, lid = oak) {
      cyl(x, y + h / 2, z, r, h, c);
      cyl(x, y + h + 0.027, z, r * 1.03, 0.055, lid);
      cyl(x, y + h * 0.54, z, r * 1.015, h * 0.28, white);
    }
    function bottle(x, y, z, c) {
      cyl(x, y + 0.17, z, 0.078, 0.34, c);
      cyl(x, y + 0.37, z, 0.035, 0.08, c, 0.078);
      cyl(x, y + 0.47, z, 0.032, 0.13, c);
      cyl(x, y + 0.539, z, 0.038, 0.045, coal);
      cyl(x, y + 0.2, z, 0.08, 0.14, 0xffefd7);
    }
    function unit(x, w, n, c) {
      box(x, 0.52, 0, w, 0.91, 1, steel, 0.035);
      box(x, 0.095, 0, w - 0.11, 0.19, 0.84, rim);
      for (let i = 0; i < n; i++) {
        let a = x - w / 2 + (w / n) * (i + 0.5);
        box(a, 0.526, 0.511, w / n - 0.021, 0.863, 0.068, c, 0.025);
        box(a, 0.814, 0.565, (w / n) * 0.55, 0.044, 0.065, chrome, 0.016);
      }
      box(x, 1, 0, w + 0.03, 0.114, 1.1, chrome, 0.027);
    }
    // Cold storage and washing
    area(-2.29, 1.405, half, () => {
      for (let a of [-0.77, 0.77])
        for (let b of [-0.39, 0.39]) cyl(a, 0.078, b, 0.056, 0.156, rim);
      box(0, 1.5, 0, 1.974, 2.77, 1.12, steel, 0.081);
      box(0, 1.3, 0.554, 1.906, 2.32, 0.074, rim, 0.03);
      for (let i of [-1, 1]) {
        box(i * 0.479, 1.306, 0.607, 0.933, 2.264, 0.122, chrome, 0.042);
        box(i * 0.112, 1.39, 0.7, 0.074, 0.84, 0.105, rim, 0.025);
        box(i * 0.112, 1.39, 0.747, 0.061, 0.814, 0.045, steel, 0.022);
      }
      box(0, 2.659, 0.578, 1.91, 0.384, 0.132, nickel, 0.038);
      box(-0.582, 2.667, 0.652, 0.486, 0.186, 0.035, coal, 0.023);
      for (let i = 0; i < 3; i++)
        box(
          -0.71 + i * 0.085,
          2.665,
          0.673,
          0.045,
          0.086,
          0.016,
          0x33fff0,
          0.004,
        );
      for (let i = 0; i < 11; i++)
        box(-0.108 + i * 0.09, 2.67, 0.65, 0.031, 0.218, 0.019, rim, 0.008);
      box(0.55, 2.207, 0.679, 0.45, 0.124, 0.019, blue, 0.01);
      box(0.55, 2.207, 0.69, 0.32, 0.022, 0.01, white, 0);
    });
    area(-2.345, -0.966, half, () => {
      unit(0, 2.677, 3, blue);
      box(-0.32, 1.07, 0, 1.12, 0.04, 0.73, nickel, 0.025);
      box(-0.32, 1.09, 0, 1, 0.03, 0.62, rim, 0.03);
      pipe(
        [
          [-0.32, 1.04, -0.377],
          [-0.32, 1.56, -0.377],
          [-0.32, 1.657, -0.268],
          [-0.32, 1.63, -0.066],
          [-0.32, 1.48, -0.048],
        ],
        0.037,
        steel,
      );
      cyl(-0.12, 1.14, -0.38, 0.05, 0.16, chrome);
      box(-0.12, 1.212, -0.33, 0.038, 0.042, 0.163, steel);
      bottle(0.472, 1.055, -0.29, aqua);
      herbs(0.917, 1.056, -0.21, 0.85);
      for (let j = 0; j < 2; j++) {
        let y = 1.896 + j * 0.64;
        box(0.362, y, -0.273, 1.93, 0.079, 0.477, steel, 0.025);
        for (let i of [-0.38, 1.1])
          box(i, y - 0.11, -0.44, 0.05, 0.2, 0.08, nickel);
        if (j === 0) {
          plates(0.93, y + 0.04, -0.25, 0.214, 5);
          plates(0.34, y + 0.04, -0.25, 0.21, 4);
          jar(-0.215, y + 0.04, -0.25, 0.143, 0.26, 0xd3edfa);
        } else {
          herbs(-0.271, y + 0.04, -0.26, 0.72);
          for (let i = 0; i < 4; i++)
            jar(
              0.196 + i * 0.29,
              y + 0.04,
              -0.275,
              0.114,
              0.27 + i * 0.035,
              [0xffb345, white, 0x7dbad1, white][i],
            );
        }
      }
    });
    // Stainless steel cooking line
    area(0.32, -1.815, 0, () => {
      unit(-1.295, 1.4, 2, nickel);
      unit(1.86, 1.606, 2, blue);
      box(0.235, 0.565, 0, 1.64, 0.98, 1.045, steel, 0.055);
      box(0.235, 0.495, 0.536, 1.516, 0.651, 0.044, coal, 0.03);
      box(0.235, 0.453, 0.559, 1.3, 0.389, 0.034, rim, 0.024);
      box(0.235, 0.748, 0.626, 1.398, 0.066, 0.094, chrome, 0.028);
      for (let i = 0; i < 6; i++) {
        cyl(-0.387 + i * 0.25, 0.938, 0.554, 0.078, 0.076, coal, 0.078, half);
        cyl(-0.387 + i * 0.25, 0.938, 0.601, 0.051, 0.035, nickel, 0.051, half);
      }
      box(0.235, 1.056, 0, 1.66, 0.08, 1.061, coal, 0.037);
      for (let x of [-0.165, 0.635])
        for (let z of [-0.249, 0.249]) {
          cyl(x, 1.103, z, 0.211, 0.027, rim);
          tor(x, 1.125, z, 0.166, 0.018, x > 0 ? 0xff8224 : nickel);
        }
      // Hood, grease baffles and rail
      box(0.235, 2.909, -0.26, 1.19, 0.7, 0.486, steel, 0.05);
      box(0.235, 2.616, -0.041, 2.064, 0.259, 0.954, steel, 0.052);
      box(0.235, 2.468, 0.012, 2.23, 0.243, 1.203, chrome, 0.044);
      box(0.235, 2.418, 0.609, 2.151, 0.06, 0.028, nickel, 0.011);
      box(1.036, 2.5, 0.617, 0.219, 0.06, 0.02, coal, 0.01);
      for (let i = 0; i < 3; i++)
        cyl(0.985 + i * 0.05, 2.5, 0.637, 0.015, 0.022, aqua, 0.015, half);
      box(0.235, 2.339, 0, 2.08, 0.031, 0.95, rim);
      for (let i = 0; i < 20; i++)
        box(-0.71 + i * 0.1, 2.307, 0, 0.051, 0.048, 0.87, steel);
      box(0.235, 2.298, 0.479, 1.96, 0.041, 0.067, 0xffefb5);
      box(0.23, 2.024, -0.386, 1.659, 0.046, 0.054, rim);
      for (let i = 0; i < 5; i++) {
        let x = -0.411 + i * 0.283;
        box(x, 1.847, -0.337, 0.033, 0.419, 0.03, coal);
        if (i % 2 === 0) oval(x, 1.589, -0.325, 0.085, 0.118, 0.043, nickel);
        else box(x, 1.589, -0.325, 0.154, 0.185, 0.042, rim, 0.026);
      }
      cyl(0.616, 1.344, 0.124, 0.346, 0.413, steel, 0.328);
      tor(0.616, 1.55, 0.124, 0.336, 0.021, chrome);
      cyl(0.616, 1.548, 0.124, 0.305, 0.017, 0xe88430);
      for (let i of [-1, 1])
        box(0.616 + i * 0.393, 1.451, 0.124, 0.191, 0.064, 0.117, coal, 0.027);
      cyl(-0.237, 1.2, 0.17, 0.299, 0.11, rim, 0.242);
      box(-0.3, 1.238, 0.647, 0.087, 0.054, 0.46, coal, 0.023, 0, -0.153);
      bottle(-1.044, 1.058, -0.26, 0x6a9221);
      bottle(-1.294, 1.058, -0.258, 0xf6a621);
      herbs(-1.686, 1.057, -0.159, 0.844);
      box(1.95, 2.493, -0.293, 1.478, 0.094, 0.5, steel);
      plates(1.53, 2.542, -0.262, 0.201, 4);
      plates(2.02, 2.542, -0.262, 0.202, 5);
      herbs(2.483, 2.541, -0.28, 0.685);
      for (let i = 0; i < 2; i++)
        box(
          1.677 + i * 0.315,
          1.411,
          -0.322 + i * 0.077,
          0.51,
          0.728 - i * 0.117,
          0.067,
          i ? 0xf9c381 : oak,
          0.033,
          -0.135,
          0,
          i * 0.1,
        );
      cyl(2.364, 1.223, -0.222, 0.139, 0.341, white);
      for (let i = 0; i < 4; i++) {
        let x = 2.27 + i * 0.065;
        box(
          x,
          1.53,
          -0.214,
          0.031,
          0.514,
          0.034,
          i % 2 ? oak : rim,
          0.012,
          0,
          0,
          (1.5 - i) * 0.152,
        );
        oval(
          x + (i - 1.5) * 0.032,
          1.78,
          -0.214,
          0.051,
          0.097,
          0.04,
          i % 2 ? oak : rim,
        );
      }
    });
    // Central prep island
    area(0.682, 1.09, 0, () => {
      for (let x of [-1.297, 1.297])
        for (let z of [-0.495, 0.495]) {
          cyl(x, 0.535, z, 0.055, 1.044, nickel);
          cyl(x, 0.05, z, 0.056, 0.1, coal);
        }
      box(0, 0.209, 0, 2.748, 0.114, 1.119, steel, 0.043);
      box(0, 0.814, 0, 2.786, 0.36, 1.147, navy, 0.035);
      for (let i = 0; i < 3; i++) {
        box(-0.917 + i * 0.917, 0.814, 0.583, 0.897, 0.327, 0.072, blue, 0.028);
        box(-0.917 + i * 0.917, 0.868, 0.635, 0.55, 0.036, 0.066, chrome);
      }
      box(0, 1.041, 0, 2.98, 0.14, 1.32, white, 0.05);
      plates(-0.845, 0.27, 0.112, 0.309, 6);
      plates(-0.167, 0.27, 0.083, 0.281, 5);
      box(0.706, 0.409, 0.022, 0.869, 0.28, 0.817, aqua, 0.036);
      box(0.706, 0.501, 0.022, 0.893, 0.068, 0.836, 0x4fe0ec, 0.025);
      box(-0.158, 1.147, 0.11, 1.246, 0.073, 0.752, oak, 0.037);
      for (let i = 0; i < 3; i++) {
        const x = -0.511 + i * 0.204,
          z = 0.06 + (i % 2) * 0.184;
        oval(x, 1.294, z, 0.128, 0.116, 0.128, 0xff4021);
        for (let j = 0; j < 3; j++)
          oval(x, 1.405, z, 0.064, 0.02, 0.018, leaf, 0, j * 1.05);
      }
      for (let i = 0; i < 3; i++) {
        cyl(
          0.206,
          1.268,
          0.294 - i * 0.135,
          0.077,
          0.356,
          0xff8616,
          0.021,
          0,
          1.49,
        );
        oval(0.423, 1.278, 0.293 - i * 0.135, 0.081, 0.029, 0.045, leaf);
      }
      cyl(-1.091, 1.263, -0.105, 0.292, 0.302, white, 0.153);
      for (let i = 0; i < 13; i++)
        oval(
          -1.099 + (rng() - 0.5) * 0.397,
          1.441 + rng() * 0.093,
          -0.098 + (rng() - 0.5) * 0.374,
          0.112,
          0.146,
          0.094,
          [0x65b823, 0x348e2d, 0xafdc18][i % 3],
          0,
          0,
          rng() * 2,
        );
      // Countertop tablet
      box(0.966, 1.145, -0.169, 0.546, 0.069, 0.327, nickel, 0.035);
      box(0.966, 1.282, -0.189, 0.137, 0.336, 0.052, rim);
      box(0.966, 1.493, -0.101, 0.709, 0.54, 0.064, coal, 0.041, -0.367);
      box(0.966, 1.503, -0.059, 0.634, 0.457, 0.018, 0xf0ffff, 0.009, -0.367);
      for (let i = 0; i < 3; i++) {
        box(
          0.757,
          1.615 - i * 0.112,
          -0.084 + i * 0.043,
          0.073,
          0.064,
          0.01,
          i ? 0x00c596 : blue,
          0,
          -0.367,
        );
        box(
          1.012,
          1.615 - i * 0.112,
          -0.084 + i * 0.043,
          0.313,
          0.033,
          0.012,
          i ? nickel : blue,
          0,
          -0.367,
        );
      }
    });
    world.updateMatrixWorld(true);
    const group = new T.Group();
    for (let [c, meshes] of parts) {
      const metal = [steel, nickel, chrome, rim].includes(c);
      const mat = new T.MeshPhongMaterial({
        color: c,
        specular: metal ? 0x657785 : 0x222632,
        shininess: metal ? 24 : 42,
      });
      if ([0xffefb5, 0x33fff0, 0xff8224, aqua].includes(c)) {
        mat.emissive.setHex(c);
        mat.emissiveIntensity = 0.55;
      }
      if (metal)
        mat.onBeforeCompile = (s) => {
          s.fragmentShader = s.fragmentShader.replace(
            "#include <opaque_fragment>",
            `
   float pos=vViewPosition.x*1.8-vViewPosition.y*.63+normal.z;
   outgoingLight*=.92+.135*sin(pos*1.7)+.095*cos(pos*3.1);
   outgoingLight+=vec3(.16,.18,.2)*pow(1.-abs(normal.z),3.);
   #include <opaque_fragment>`,
          );
        };
      const geo = mergeGeometries(
        meshes.map((m) => {
          let g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry;
          g.deleteAttribute("uv");
          return g.applyMatrix4(m.matrixWorld);
        }),
      );
      const mesh = new T.Mesh(geo, mat);
      mesh.castShadow = mesh.receiveShadow = true;
      group.add(mesh);
    }
    // Ground contact shadows beneath the worktops
    const sheet = document.createElement("canvas");
    sheet.width = sheet.height = 128;
    const ctx = sheet.getContext("2d");
    ctx.filter = "blur(12px)";
    ctx.fillStyle = "#21395e";
    ctx.fillRect(22, 22, 84, 84);
    const texture = new T.CanvasTexture(sheet);
    texture.colorSpace = T.SRGBColorSpace;
    for (let [x, z, w, d, a] of [
      [0.68, 1.09, 4.23, 2.16, 0.33],
      [-2.15, 0, 2.4, 6, 0.31],
      [0.59, -1.48, 5.9, 2.33, 0.32],
    ]) {
      const plane = new T.Mesh(
        new T.PlaneGeometry(w, d),
        new T.MeshBasicMaterial({
          map: texture,
          transparent: true,
          opacity: a,
          depthWrite: false,
        }),
      );
      plane.rotation.x = -half;
      plane.position.set(x, 0.009, z);
      group.add(plane);
    }
    return group;
  }
})();

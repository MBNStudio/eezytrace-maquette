/* Réseau Eezytrace. Données de démonstration, indépendantes du cas Areas. */
(() => {
  const root = document.querySelector(".net-map");
  if (!root) return;
  const $ = (q) => root.querySelector(q),
    sites = [...root.querySelectorAll(".net-sites button")],
    steps = [...root.querySelectorAll(".net-sequence button")];
  const stories = [
    [
      ["3,2 °C", "Relevé automatique", "Chambre froide à 3,2 °C"],
      ["6,8 °C", "Écart de température", "Responsable alerté à 6,8 °C"],
      ["En cours", "Action corrective", "Contrôle du froid en cours"],
      ["3,2 °C", "Retour à la normale", "Relevé de 3,2 °C archivé"],
    ],
    [
      ["12 / 13", "Plan de nettoyage", "12 zones contrôlées sur 13"],
      ["1 retard", "Rappel envoyé", "Une zone reste à nettoyer"],
      ["En cours", "Tâche attribuée", "L’équipe intervient"],
      ["13 / 13", "Nettoyage validé", "Les 13 contrôles sont archivés"],
    ],
    [
      ["24 lots", "Traçabilité des lots", "24 lots enregistrés"],
      ["1 DLC", "Date limite proche", "Un lot à vérifier en rayon"],
      ["En cours", "Retrait en cours", "L’équipe a reçu la consigne"],
      ["Validé", "Retrait confirmé", "Justificatif enregistré"],
    ],
    [
      ["12 colis", "Contrôle à réception", "12 colis à vérifier"],
      ["1 écart", "Emballage endommagé", "Responsable prévenu"],
      ["En cours", "Action corrective", "Un colis refusé à réception"],
      ["Clôturé", "Preuve archivée", "Photo jointe au contrôle"],
    ],
  ];
  const names = sites.map((b) => b.getAttribute("aria-label"));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)"),
    play = $(".net-play"),
    view = $(".net-view");
  const duration = 4.2;
  let paused = reduce.matches,
    active = 0,
    step = 0,
    progress = 0,
    hover = -1,
    elapsed = 0,
    visible = true,
    last = 0,
    raf = 0,
    draw = null,
    mx = 0,
    my = 0;
  function refresh() {
    if (visible && !raf) raf = requestAnimationFrame(loop);
  }
  function show() {
    const [reading, title, detail] = stories[active][step];
    root.dataset.step = step;
    $(".net-text strong").textContent = title;
    $(".net-text span").textContent = names[active] + " · " + detail;
    $(".net-sign use").setAttribute(
      "href",
      "#n-" +
        (step === 0 && active !== 0
          ? "task"
          : ["thermo", "bell", "task", "proof"][step]),
    );
    sites.forEach((b, i) => {
      b.setAttribute("aria-pressed", i === active);
      b.setAttribute(
        "aria-label",
        names[i] + (i === active ? " · " + title + " · " + detail : ""),
      );
      b.querySelector("use").setAttribute(
        "href",
        i === active && (step === 1 || step === 2) ? "#n-alert" : "#n-check",
      );
      b.querySelector("b").textContent = i === active ? reading : "";
      b.title = names[i];
    });
    steps.forEach((b, i) => {
      b.setAttribute("aria-pressed", step === i);
      b.classList.toggle("passed", i < step);
    });
    play.setAttribute(
      "aria-label",
      paused ? "Lancer l’animation" : "Mettre l’animation en pause",
    );
    play.title = play.getAttribute("aria-label");
    play
      .querySelector("use")
      .setAttribute("href", paused ? "#n-play" : "#n-pause");
    refresh();
  }
  sites.forEach((b, i) => {
    b.onclick = () => {
      active = i;
      step = 0;
      progress = 0;
      show();
    };
    b.onpointerenter = () => (hover = i);
    b.onpointerleave = () => (hover = -1);
  });
  steps.forEach(
    (b, i) =>
      (b.onclick = () => {
        step = i;
        progress = 0;
        show();
      }),
  );
  play.onclick = () => {
    paused = !paused;
    last = 0;
    show();
  };
  reduce.addEventListener("change", () => {
    paused = reduce.matches;
    last = 0;
    show();
  });
  view.onpointermove = (e) => {
    if (paused || e.pointerType === "touch") return;
    const r = view.getBoundingClientRect();
    mx = (e.clientX - r.left) / r.width - 0.5;
    my = (e.clientY - r.top) / r.height - 0.5;
  };
  view.onpointerleave = () => (mx = my = 0);
  let prevProgress = -1;
  function loop(now) {
    raf = 0;
    if (!visible) return;
    if (!paused && last && now - last < 31) {
      refresh();
      return;
    }
    const dt = last ? Math.min(0.2, (now - last) / 1000) : 0;
    last = now;
    if (!paused) {
      elapsed += dt;
      progress += dt / duration;
      if (progress >= 1) {
        progress -= 1;
        step = (step + 1) % 4;
        if (!step) active = (active + 1) % 4;
        show();
      }
    }
    const shown = paused ? Math.max(0.15, progress) : progress;
    if (shown !== prevProgress) {
      $(".net-sequence").style.setProperty("--progress", shown);
      prevProgress = shown;
    }
    if (draw) draw(dt);
    if (!paused) refresh();
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    last = 0;
    refresh();
  }).observe(root);
  new ResizeObserver(refresh).observe(view);
  const T = window.EezyThree,
    canvas = $("canvas"),
    poster = $(".net-still");
  function fallback() {
    draw = null;
    poster.style.visibility = "visible";
    canvas.hidden = true;
    canvas.style.display = "none";
    sites.forEach((b) => b.removeAttribute("style"));
  }
  canvas.addEventListener("webglcontextlost", fallback);
  show();
  if (
    !T ||
    !canvas.getContext("webgl2", {
      alpha: true,
      antialias: false,
      powerPreference: "low-power",
    })
  )
    return fallback();
  try {
    draw = setup();
  } catch (err) {
    console.warn("Version statique", err);
    fallback();
  }
  function setup() {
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
      camera = new T.OrthographicCamera(-6, 6, 4, -4, 0.1, 45);
    const models = makeNetwork(scene);
    const key = new T.DirectionalLight(0xfff7ea, 2.24);
    key.position.set(-5, 12, 6);
    key.castShadow = true;
    Object.assign(key.shadow.camera, {
      left: -8,
      right: 8,
      bottom: -8,
      top: 8,
      near: 1,
      far: 31,
    });
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.bias = -0.00022;
    key.shadow.normalBias = 0.018;
    scene.add(key, new T.HemisphereLight(0xf5fcff, 0xa4c6ff, 1.77));
    const rim = new T.DirectionalLight(0xc3ebff, 1.65);
    rim.position.set(6, 5, -4);
    scene.add(rim);
    const target = new T.WebGLRenderTarget(1, 1, {
      depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
      samples: 2,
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
  for(int i=1;i<=20;i++){
   float t=float(i)/20.;
   float r=px*1.6+t*t*.41;
   vec2 offset=dir*r;
   vec3 delta=vec3(offset,depth-z(v+offset/world));
   float l=length(delta);
   shade+=max(0.,dot(norm,delta)/l-.095)*(1.-smoothstep(.0,.6,l));
   dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
  }
  vec3 col=raw.rgb*max(vec3(.21),1.-shade/20.*vec3(3.1,2.85,2.55));
  gl_FragColor=vec4(col/raw.a,raw.a);
  #include <colorspace_fragment>
  gl_FragColor.rgb*=raw.a;
 }`,
        }),
      ),
    );

    const pt = new T.Vector3();
    let dx = 0,
      dy = 0,
      slow = 0,
      degraded = false;
    return (dt) => {
      const width = view.clientWidth,
        height = view.clientHeight;
      if (!width || !height) return;
      slow = !paused && dt > 0.07 ? slow + 1 : 0;
      if (slow >= 10 && !degraded) {
        degraded = true;
        target.dispose();
        target.samples = 0;
        target.depthTexture = new T.DepthTexture(1, 1, T.UnsignedIntType);
        uniforms.zmap.value = target.depthTexture;
      }
      const scale = degraded
        ? Math.min(1.48, 820 / width)
        : Math.min(2.4, Math.max(1.48, devicePixelRatio * 1.17), 1550 / width);
      const w = Math.round(width * scale),
        h = Math.round(height * scale);
      if (canvas.width !== w || canvas.height !== h) {
        renderer.setSize(w, h, false);
        target.setSize(w, h);
        uniforms.size.value.set(w, h);
      }
      if (!paused) {
        const f = 1 - Math.exp(-dt * 4);
        dx += (mx - dx) * f;
        dy += (my - dy) * f;
      }
      const t = elapsed;
      models.update(t, active, step, dt, hover, paused || !dt);
      const yaw = 0.044 * Math.sin(t * 0.49) + dx * 0.146,
        pitch = 0.58 + Math.sin(t * 0.56) * 0.012 + dy * 0.062;
      const span = 12.68,
        focus = 0.71;
      camera.position.set(
        18 * Math.sin(yaw) * Math.cos(pitch),
        focus + 18 * Math.sin(pitch),
        18 * Math.cos(yaw) * Math.cos(pitch),
      );
      camera.left = -span / 2;
      camera.right = span / 2;
      camera.top = (span * h) / w / 2;
      camera.bottom = -camera.top;
      uniforms.world.value.set(span, (span * h) / w);
      camera.lookAt(0, focus, 0);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      models.sites.forEach(({ x, z, root }, i) => {
        pt.set(x, root.position.y + [0.82, 1.1, 0.84, 0.83][i], z).project(
          camera,
        );
        sites[i].style.left = 50 + pt.x * 50 + "%";
        sites[i].style.top = 50 - pt.y * 50 + "%";
      });
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      renderer.render(screen, ortho);
      poster.style.visibility = "hidden";
    };
  }
  function makeNetwork(scene) {
    const PI = Math.PI,
      half = PI / 2,
      V = T.Vector3;
    const white = 0xfaffff,
      silver = 0xccdfef,
      metal = 0x8eabc8,
      navy = 0x113363,
      blue = 0x0876e2,
      cyan = 0x06c3d6,
      teal = 0x0096b8,
      glass = 0x296199,
      sky = 0x81dffa,
      black = 0x122840,
      orange = 0xff7730,
      red = 0xff5030,
      wood = 0xdb8744,
      green = 0x12aa80;
    const materials = new Map();
    function mat(c) {
      if (!materials.has(c)) {
        const shiny = [glass, sky, navy, blue, metal].includes(c);
        const m = new T.MeshPhongMaterial({
          color: c,
          specular: shiny ? 0x545e68 : 0x252731,
          shininess: shiny ? 33 : 15,
        });
        if (c === glass || c === sky)
          m.onBeforeCompile = (s) => {
            s.fragmentShader = s.fragmentShader.replace(
              "#include <opaque_fragment>",
              `
      float refl=sin(vViewPosition.x*5.-vViewPosition.y*2.+normal.x*3.);
      outgoingLight+=vec3(.06,.17,.23)*pow(.5+.5*refl,2.)+vec3(.09,.12,.17)*pow(1.-abs(normal.z),2.);
      #include <opaque_fragment>`,
            );
          };
        materials.set(c, m);
      }
      return materials.get(c);
    }
    function add(parent, g, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
      const o = new T.Mesh(g, typeof c === "number" ? mat(c) : c);
      o.position.set(x, y, z);
      o.rotation.set(rx, ry, rz);
      parent.add(o);
      return o;
    }
    function group(parent, x, y, z, yaw = 0) {
      const g = new T.Group();
      g.position.set(x, y, z);
      g.rotation.y = yaw;
      parent.add(g);
      return g;
    }
    function box(g, x, y, z, w, h, d, c, r = 0.021, rx = 0, ry = 0, rz = 0) {
      return add(
        g,
        r
          ? new T.RoundedBoxGeometry(w, h, d, r > 0.07 ? 3 : 1, r)
          : new T.BoxGeometry(w, h, d),
        c,
        x,
        y,
        z,
        rx,
        ry,
        rz,
      );
    }
    function cyl(g, x, y, z, r, h, c, rb = r, rx = 0, rz = 0, n = 28) {
      return add(g, new T.CylinderGeometry(r, rb, h, n), c, x, y, z, rx, 0, rz);
    }
    function ring(g, x, y, z, r, t, c) {
      return add(g, new T.TorusGeometry(r, t, 8, 80), c, x, y, z, half);
    }
    function ball(g, x, y, z, w, h, d, c) {
      const p = add(g, new T.SphereGeometry(1, 16, 10), c, x, y, z);
      p.scale.set(w, h, d);
      return p;
    }
    function cable(g, pts, r, c) {
      return add(
        g,
        new T.TubeGeometry(
          new T.CatmullRomCurve3(pts.map((p) => new V(...p))),
          28,
          r,
          8,
        ),
        c,
      );
    }
    function plate(g, w, d, r, y, h, c, b = 0.035) {
      const s = new T.Shape(),
        x = w / 2,
        z = d / 2;
      s.moveTo(-x + r, -z);
      s.lineTo(x - r, -z);
      s.quadraticCurveTo(x, -z, x, -z + r);
      s.lineTo(x, z - r);
      s.quadraticCurveTo(x, z, x - r, z);
      s.lineTo(-x + r, z);
      s.quadraticCurveTo(-x, z, -x, z - r);
      s.lineTo(-x, -z + r);
      s.quadraticCurveTo(-x, -z, -x + r, -z);
      return add(
        g,
        new T.ExtrudeGeometry(s, {
          depth: h,
          bevelSegments: 4,
          bevelSize: b,
          bevelThickness: b,
        }),
        c,
        0,
        y,
        0,
        -half,
      );
    }
    // Regrouper les volumes fixes pour limiter le travail de la carte graphique.
    function batch(g) {
      g.updateWorldMatrix(true, true);
      const inv = g.matrixWorld.clone().invert(),
        data = new Map();
      g.traverse((o) => {
        if (!o.isMesh) return;
        let geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry;
        geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld));
        geo.deleteAttribute("uv");
        if (!data.has(o.material)) data.set(o.material, []);
        data.get(o.material).push(geo);
      });
      g.clear();
      for (const [m, gs] of data) {
        const mesh = add(g, T.mergeGeometries(gs), m);
        mesh.castShadow = mesh.receiveShadow = true;
      }
    }
    function tree(g, x, z, s = 1, tall = false) {
      const p = group(g, x, 0, z);
      p.scale.setScalar(s);
      cyl(p, 0, 0.24, 0, 0.046, 0.48, 0x956545);
      ball(
        p,
        0,
        0.62,
        0,
        tall ? 0.177 : 0.278,
        tall ? 0.52 : 0.32,
        tall ? 0.177 : 0.273,
        tall ? 0x04aa83 : 0x20bb86,
      );
      if (!tall) {
        ball(p, -0.13, 0.53, 0.06, 0.212, 0.244, 0.22, 0x059967);
        ball(p, 0.107, 0.722, 0.05, 0.198, 0.238, 0.19, 0x5dcc55);
      }
    }
    function hedge(g, x, z, w, c = 0x49bd71) {
      box(g, x, 0.082, z, w, 0.16, 0.253, white, 0.04);
      box(g, x, 0.217, z, w * 0.94, 0.22, 0.209, c, 0.086);
    }
    function vent(g, x, y, z, s = 1) {
      const p = group(g, x, y, z);
      p.scale.setScalar(s);
      box(p, 0, 0.093, 0, 0.55, 0.186, 0.39, silver);
      cyl(p, 0, 0.193, 0, 0.144, 0.012, navy);
      ring(p, 0, 0.199, 0, 0.132, 0.012, metal);
      for (let i = -2; i <= 2; i++)
        box(p, 0, 0.209, i * 0.043, 0.23, 0.012, 0.013, metal, 0);
    }
    function vehicle(parent, x, z, yaw, kind) {
      const p = group(parent, x, 0, z, yaw),
        truck = kind === "truck",
        van = kind === "van";
      const color = truck ? blue : van ? white : 0xff9a0b;
      box(p, 0, 0.189, 0, 0.49, 0.207, 1.005, color, 0.069);
      box(p, 0, 0.346, 0.05, 0.454, 0.215, 0.636, glass, 0.064);
      box(p, 0, 0.455, 0.047, 0.439, 0.052, 0.494, color, 0.031);
      box(p, 0, 0.351, 0.117, 0.459, 0.203, 0.039, color);
      if (truck || van) {
        box(p, 0, 0.377, -0.198, 0.534, 0.52, 0.76, white, 0.047);
        box(p, 0, 0.311, -0.197, 0.542, 0.076, 0.755, truck ? cyan : teal);
        box(p, 0, 0.394, 0.43, 0.478, 0.139, 0.136, color, 0.035);
        if (van) {
          box(p, 0, 0.655, 0.058, 0.27, 0.055, 0.094, blue);
          box(p, 0.274, 0.486, -0.2, 0.018, 0.042, 0.163, teal);
          box(p, 0.274, 0.486, -0.2, 0.016, 0.155, 0.044, teal);
        } else {
          box(p, 0, 0.61, 0.189, 0.39, 0.151, 0.146, silver);
          box(p, 0, 0.62, 0.264, 0.321, 0.069, 0.015, navy);
        }
      }
      for (const a of [-1, 1]) {
        for (const b of [-1, 1]) {
          cyl(
            p,
            a * 0.238,
            0.119,
            b * 0.313,
            0.115,
            0.069,
            black,
            0.115,
            0,
            half,
          );
          cyl(
            p,
            a * 0.274,
            0.119,
            b * 0.313,
            0.061,
            0.012,
            silver,
            0.061,
            0,
            half,
          );
        }
        box(p, a * 0.156, 0.225, 0.502, 0.114, 0.057, 0.024, 0xfff9cd);
      }
      box(p, 0, 0.138, 0.502, 0.291, 0.045, 0.02, navy);
      return p;
    }
    // Les quatre établissements sont dessinés à la même échelle de maquette.
    function bistro(g) {
      box(g, -0.062, 0.689, -0.26, 2.25, 1.34, 1.51, 0xffe6c6, 0.065);
      box(g, -0.062, 0.568, 0.51, 2.14, 0.984, 0.067, glass, 0.013);
      box(g, -0.062, 0.55, 0.555, 2.17, 0.063, 0.071, navy);
      for (let i = 0; i < 6; i++)
        box(g, -1.092 + i * 0.411, 0.549, 0.56, 0.05, 1.051, 0.055, navy);
      box(g, -0.061, 0.12, 0.556, 2.2, 0.135, 0.086, navy);
      box(g, -0.064, 0.537, 0.568, 0.412, 1.031, 0.066, wood);
      box(g, -0.064, 0.618, 0.601, 0.332, 0.765, 0.045, glass);
      for (const z of [-0.65, 0.016])
        box(g, 1.073, 0.565, z, 0.051, 0.837, 0.511, glass);
      box(g, -0.061, 1.337, -0.264, 2.393, 0.122, 1.633, navy, 0.046);
      box(g, -0.061, 1.417, -0.264, 2.269, 0.063, 1.536, silver);
      vent(g, -0.644, 1.442, -0.504, 0.86);
      box(g, 0.4, 1.494, -0.423, 0.739, 0.072, 0.647, glass);
      for (let i = -1; i < 2; i++)
        box(g, 0.4 + i * 0.223, 1.539, -0.423, 0.018, 0.012, 0.626, sky, 0);
      for (let i = 0; i < 13; i++) {
        const x = -1.108 + i * 0.174,
          c = i % 2 ? white : red;
        box(g, x, 1.115, 0.738, 0.178, 0.065, 0.593, c, 0.014, 0.366);
        box(g, x, 0.945, 1.002, 0.177, 0.146, 0.069, c, 0.033);
      }
      for (let x of [-0.694, 0.55]) {
        cyl(g, x, 0.307, 0.929, 0.203, 0.05, wood);
        cyl(g, x, 0.154, 0.929, 0.029, 0.297, navy);
        for (let s of [-1, 1]) {
          box(g, x + s * 0.255, 0.171, 0.98, 0.15, 0.037, 0.157, orange);
          box(g, x + s * 0.314, 0.252, 0.98, 0.035, 0.181, 0.151, orange);
          cyl(g, x + s * 0.255, 0.082, 0.98, 0.021, 0.16, navy);
        }
      }
      const sign = group(g, -0.064, 1.534, 0.537);
      cyl(sign, 0, 0, 0, 0.308, 0.085, red, 0.308, half);
      cyl(sign, 0, 0, 0.041, 0.271, 0.022, white, 0.271, half);
      for (const x of [-0.072, 0.075])
        box(sign, x, -0.043, 0.071, 0.032, 0.272, 0.024, red);
      for (let i = -1; i <= 1; i++)
        box(sign, -0.072 + 0.048 * i, 0.097, 0.073, 0.023, 0.139, 0.022, red);
      box(sign, -0.072, 0.03, 0.072, 0.12, 0.029, 0.019, red);
      ovalSpoon();
      function ovalSpoon() {
        ball(sign, 0.075, 0.09, 0.076, 0.065, 0.089, 0.019, red);
      }
      tree(g, -1.405, -0.483, 1.07, true);
      tree(g, 1.292, 0.462, 1.08);
      hedge(g, -1.326, 0.556, 0.459);
      hedge(g, 1.292, -0.63, 0.468);
    }
    function clinic(g) {
      box(g, -0.302, 1.037, -0.35, 1.522, 2.036, 1.448, white, 0.07);
      box(g, 0.853, 0.759, -0.329, 0.843, 1.49, 1.322, white, 0.056);
      for (let i = 0; i < 4; i++) {
        box(
          g,
          -0.31,
          0.338 + i * 0.456,
          -0.35,
          1.543,
          0.262,
          1.477,
          glass,
          0.023,
        );
        if (i < 3)
          box(g, 0.849, 0.314 + i * 0.445, -0.334, 0.867, 0.242, 1.345, glass);
      }
      for (let i = 0; i < 5; i++)
        box(g, -1.029 + i * 0.369, 1.014, 0.386, 0.033, 1.966, 0.044, white);
      for (let i = 0; i < 4; i++)
        box(g, -1.077, 1.035, -0.986 + 0.411 * i, 0.033, 1.943, 0.053, white);
      for (let i = 0; i < 3; i++)
        box(g, 0.494 + i * 0.36, 0.759, 0.334, 0.036, 1.465, 0.041, white);
      box(g, -0.288, 2.043, -0.35, 1.691, 0.128, 1.583, silver, 0.032);
      box(g, 0.86, 1.494, -0.334, 0.935, 0.098, 1.44, cyan);
      box(g, -0.292, 1.252, 0.433, 0.562, 1.913, 0.249, white, 0.044);
      box(g, -0.292, 1.867, 0.575, 0.464, 0.154, 0.067, teal);
      box(g, -0.292, 1.867, 0.575, 0.154, 0.474, 0.067, teal);
      box(g, -0.292, 0.333, 0.529, 0.787, 0.629, 0.143, glass);
      box(g, -0.292, 0.659, 0.683, 1.146, 0.092, 0.776, cyan);
      for (let s of [-1, 1])
        cyl(g, -0.292 + s * 0.49, 0.312, 0.965, 0.023, 0.621, metal);
      vent(g, -0.58, 2.118, -0.553, 0.95);
      vent(g, 0.83, 1.548, -0.53, 0.71);
      vehicle(g, 0.786, 0.811, -0.26, "van").scale.setScalar(0.82);
      tree(g, -1.32, 0.031, 1.14);
      tree(g, 1.394, -0.677, 0.864, true);
      hedge(g, -1.086, 0.876, 0.744);
    }
    function station(g) {
      box(g, -0.04, 0.537, -0.75, 2.39, 1.041, 0.782, white, 0.032);
      box(g, -0.031, 0.481, -0.349, 2.181, 0.791, 0.028, glass);
      for (let x = -0.994; x < 1; x += 0.356)
        box(g, x, 0.48, -0.327, 0.037, 0.81, 0.065, silver);
      box(g, -0.03, 1.036, -0.748, 2.515, 0.159, 0.901, navy, 0.036);
      for (let i of [-1, 1]) {
        const x = i * 0.82;
        box(g, x, 0.705, 0.395, 0.153, 1.383, 0.155, white);
        box(g, x, 0.088, 0.569, 0.492, 0.122, 0.786, silver, 0.053);
        box(g, x, 0.405, 0.649, 0.308, 0.55, 0.263, blue, 0.034);
        box(g, x, 0.522, 0.65, 0.318, 0.212, 0.269, white);
        box(g, x, 0.528, 0.794, 0.221, 0.1, 0.036, navy);
        cable(
          g,
          [
            [x + 0.12, 0.54, 0.667],
            [x + 0.223, 0.418, 0.694],
            [x + 0.196, 0.181, 0.766],
            [x + 0.139, 0.26, 0.778],
            [x + 0.138, 0.424, 0.779],
          ],
          0.016,
          navy,
        );
      }
      box(g, 0, 1.416, 0.383, 2.627, 0.187, 1.258, blue, 0.053);
      box(g, 0, 1.514, 0.383, 2.632, 0.062, 1.269, orange, 0.026);
      box(g, 0, 1.568, 0.383, 2.617, 0.072, 1.256, white, 0.042);
      for (let i = 0; i < 6; i++)
        box(
          g,
          -1.009 + i * 0.399,
          1.612,
          0.39,
          0.366,
          0.021,
          0.82,
          glass,
          0.008,
        );
      vehicle(g, -0.055, 0.622, 0.058, "car");
      box(g, -1.364, 0.603, 0.806, 0.409, 1.167, 0.167, white, 0.054);
      box(g, -1.364, 0.98, 0.814, 0.424, 0.423, 0.177, blue, 0.036);
      cyl(g, -1.364, 0.975, 0.902, 0.135, 0.02, orange, 0.135, half);
      for (let i = 0; i < 3; i++)
        box(
          g,
          -1.364,
          0.307 + i * 0.153,
          0.889,
          0.316,
          0.078,
          0.028,
          i === 2 ? orange : navy,
        );
      tree(g, 1.394, -0.38, 1.05);
      tree(g, -1.394, -0.586, 0.99, true);
      hedge(g, 1.354, 0.728, 0.34);
    }
    function warehouse(g) {
      box(g, -0.094, 0.678, -0.345, 2.388, 1.33, 1.506, white, 0.061);
      box(g, -0.094, 1.318, -0.345, 2.529, 0.139, 1.612, blue, 0.032);
      box(g, -0.094, 1.398, -0.345, 2.429, 0.04, 1.529, silver);
      for (let i = -1; i <= 1; i++)
        vent(g, -0.045 + i * 0.666, 1.417, -0.612, 0.87);
      for (let i = 0; i < 2; i++) {
        let x = -0.694 + i * 1.133;
        box(g, x, 0.463, 0.427, 0.965, 0.91, 0.093, navy, 0.026);
        box(g, x, 0.441, 0.481, 0.831, 0.823, 0.055, i ? glass : metal);
        for (let j = 0; j < 7; j++)
          box(g, x, 0.074 + j * 0.122, 0.51, 0.815, 0.025, 0.02, silver, 0.007);
      }
      box(g, -0.094, 1.043, 0.546, 2.45, 0.085, 0.452, cyan);
      box(g, 0.789, 1.239, 0.454, 0.456, 0.061, 0.022, blue);
      for (let i = 0; i < 3; i++)
        box(g, -1.289, 0.846, -0.814 + 0.462 * i, 0.041, 0.366, 0.362, glass);
      vehicle(g, 0.565, 0.804, 0.573, "truck").scale.setScalar(1.047);
      for (const [x, y, z] of [
        [-0.939, 0.16, 0.79],
        [-0.512, 0.16, 0.833],
        [-0.815, 0.483, 0.739],
      ]) {
        box(g, x, y, z, 0.366, 0.311, 0.331, 0xe89e4a, 0.02);
        box(g, x, y, z, 0.06, 0.318, 0.336, 0xffdf98, 0.008);
      }
      tree(g, 1.349, -0.69, 1.196, true);
      tree(g, 1.366, -0.055, 0.808);
      hedge(g, -1.43, 0.234, 0.312);
    }
    const positions = [
      [-3.49, -3.15, -0.53],
      [3.47, -3.14, 0.55],
      [-3.55, 3.54, -0.54],
      [3.53, 3.54, 0.59],
    ];
    // Ombres diffuses des îlots sur le plan
    const shade = document.createElement("canvas");
    shade.width = shade.height = 256;
    const sc = shade.getContext("2d");
    sc.fillStyle = "#17568c";
    sc.filter = "blur(19px)";
    sc.fillRect(49, 45, 158, 166);
    const shadowTex = new T.CanvasTexture(shade);
    shadowTex.colorSpace = T.SRGBColorSpace;
    function shadow(p, w, d, y, opacity) {
      return add(
        p,
        new T.PlaneGeometry(w, d),
        new T.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          opacity,
          depthWrite: false,
        }),
        0.052,
        y,
        0.094,
        -half,
      );
    }
    const sites = positions.map(([x, z, a], i) => {
      const anchor = group(scene, x, 0, z, a);
      const root = group(anchor, 0, 0, 0);
      const layer = new T.MeshPhongMaterial({
        color: 0x1bc8e8,
        emissive: 0x0784c4,
        emissiveIntensity: 0.42,
      });
      plate(root, 3.23, 2.61, 0.337, -0.322, 0.064, 0x78b5dd);
      plate(root, 3.298, 2.678, 0.337, -0.226, 0.036, layer, 0.022);
      plate(root, 3.316, 2.708, 0.362, -0.154, 0.12, white, 0.036);
      [bistro, clinic, station, warehouse][i](root);
      batch(root);
      shadow(anchor, 5.67, 4.489, -0.586, 0.295);
      return { anchor, root, layer, x, z };
    });
    // Socle central et logo Eezytrace en volume
    const base = group(scene, 0, 0, 0.22, 0.78);
    const hub = group(base, 0, 0, 0);
    const coreGlow = new T.MeshPhongMaterial({
      color: 0x05f1ff,
      emissive: 0x00bcd9,
      emissiveIntensity: 0.86,
    });
    plate(hub, 2.35, 2.35, 0.482, -0.36, 0.129, 0x237ec3, 0.062);
    plate(hub, 2.376, 2.376, 0.476, -0.211, 0.053, coreGlow, 0.041);
    plate(hub, 2.456, 2.456, 0.509, -0.095, 0.272, 0x0b598f, 0.074);
    plate(hub, 2.472, 2.472, 0.514, 0.042, 0.021, coreGlow, 0.016);
    plate(hub, 2.451, 2.451, 0.51, 0.24, 0.124, white, 0.062);
    cyl(hub, 0, 0.441, 0, 1.071, 0.041, 0xc3ebff, 1.071, 0, 0, 72);
    ring(hub, 0, 0.474, 0, 1.025, 0.021, 0x15c7f1);
    cyl(hub, 0, 0.471, 0, 0.946, 0.039, white, 0.946, 0, 0, 72);
    ring(hub, 0, 0.514, 0, 0.756, 0.012, cyan);
    batch(hub);
    shadow(base, 4.58, 4.58, -0.59, 0.48);
    const badge = group(scene, 0, 1.593, 0.228);
    const logoMat = new T.MeshPhongMaterial({
      color: 0x04c3de,
      specular: 0x77deff,
      shininess: 29,
    });
    logoMat.onBeforeCompile = (s) => {
      s.fragmentShader = s.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
   float h=clamp((-vViewPosition.y+0.76)*.52,0.,1.);
   outgoingLight*=mix(vec3(.18,.36,.83),vec3(.8,1.22,1.1),h);
   float band=sin(5.*vViewPosition.x-3.*vViewPosition.y);
   outgoingLight+=vec3(.09,.21,.23)*pow(.5+.5*band,6.);
   #include <opaque_fragment>`,
      );
    };
    const form = new T.Shape();
    form.moveTo(-0.69, -0.47);
    form.quadraticCurveTo(-0.86, -0.3, -0.86, -0.072);
    form.lineTo(-0.86, 0.607);
    form.quadraticCurveTo(-0.86, 0.753, -0.725, 0.803);
    form.lineTo(-0.083, 1.036);
    form.quadraticCurveTo(0, 1.068, 0.083, 1.036);
    form.lineTo(0.725, 0.803);
    form.quadraticCurveTo(0.86, 0.753, 0.86, 0.612);
    form.lineTo(0.86, 0.298);
    form.lineTo(0.468, 0.298);
    form.lineTo(0.468, 0.364);
    form.quadraticCurveTo(0.468, 0.441, 0.397, 0.469);
    form.lineTo(0.053, 0.605);
    form.quadraticCurveTo(0, 0.625, -0.053, 0.605);
    form.lineTo(-0.398, 0.469);
    form.quadraticCurveTo(-0.468, 0.441, -0.468, 0.357);
    form.lineTo(-0.468, -0.095);
    form.quadraticCurveTo(-0.468, -0.168, -0.426, -0.21);
    form.closePath();
    const bottom = new T.Shape();
    bottom.moveTo(-0.453, -0.712);
    bottom.lineTo(-0.176, -0.439);
    bottom.quadraticCurveTo(-0.019, -0.583, 0.106, -0.48);
    bottom.lineTo(0.366, -0.267);
    bottom.quadraticCurveTo(0.473, -0.179, 0.473, -0.04);
    bottom.lineTo(0.473, -0.01);
    bottom.lineTo(0.858, -0.01);
    bottom.quadraticCurveTo(0.875, -0.345, 0.645, -0.556);
    bottom.lineTo(0.164, -0.965);
    bottom.quadraticCurveTo(0, -1.108, -0.163, -0.965);
    bottom.closePath();
    const symbol = add(
      badge,
      new T.ExtrudeGeometry([form, bottom], {
        depth: 0.264,
        bevelThickness: 0.045,
        bevelSize: 0.038,
        bevelSegments: 5,
        curveSegments: 18,
      }),
      [logoMat, mat(0x058dbc)],
      0,
      0,
      -0.132,
    );
    symbol.castShadow = false;
    badge.scale.setScalar(0.94);
    const halo = new T.MeshBasicMaterial({
      color: 0x08d8ff,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
    });
    const pulse = ring(scene, 0, 0.516, 0.22, 0.83, 0.021, halo);
    const paths = sites.map(({ x, z }, i) => {
      const curve = new T.CatmullRomCurve3([
        new V(x, -0.219, z),
        new V(0.77 * x, -0.237, 0.77 * z),
        new V(0.49 * x, -0.169, 0.49 * z + 0.13),
        new V(0.23 * x, -0.09, 0.23 * z + 0.22),
        new V(0, -0.066, 0.22),
      ]);
      const wire = new T.MeshBasicMaterial({ color: 0x0aabd6 });
      add(
        scene,
        new T.TubeGeometry(curve, 48, 0.083, 12),
        new T.MeshPhongMaterial({ color: 0xf7ffff }),
      );
      add(scene, new T.TubeGeometry(curve, 48, 0.033, 10), wire, 0, 0.079, 0);
      const dots = Array.from({ length: 6 }, (_, n) =>
        ball(
          scene,
          0,
          0,
          0,
          0.107 - n * 0.012,
          0.107 - n * 0.012,
          0.107 - n * 0.012,
          n === 0 ? new T.MeshBasicMaterial({ color: 0xffffff }) : wire,
        ),
      );
      return { curve, dots, wire };
    });
    const location = new V();
    const radar = ring(
      scene,
      0,
      -0.478,
      0,
      1.92,
      0.023,
      new T.MeshBasicMaterial({
        color: 0x00b8ed,
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
      }),
    );
    function update(t, active, state, dt, hover, still) {
      const s = still ? 1 : 1 - Math.exp(-dt * 5);
      sites.forEach(({ root, layer }, i) => {
        const selected = i === active,
          alert = selected && (state === 1 || state === 2);
        const lift =
          (selected ? 0.18 : 0) +
          (i === hover ? 0.09 : 0) +
          0.033 * Math.sin(t * 1.19 + i);
        root.position.y += (lift - root.position.y) * s;
        layer.color.setHex(alert ? 0xff7c12 : 0x0cccdf);
        layer.emissive.setHex(alert ? 0xff7211 : 0x008ecb);
        layer.emissiveIntensity = selected
          ? 1.12 + 0.24 * Math.cos(t * 4.5)
          : 0.21;
        const { curve, dots, wire } = paths[i];
        wire.color.setHex(alert ? 0xff8815 : selected ? 0x0083ec : 0x04b8cc);
        for (const [n, dot] of dots.entries()) {
          const f =
            0.24 +
            0.54 *
              ((t * (selected ? 0.75 : 0.43) +
                i * 0.27 +
                0.46 -
                n * 0.038 +
                1) %
                1);
          curve.getPoint(state === 2 && selected ? 1 - f : f, location);
          dot.position.copy(location);
          dot.position.y += 0.12;
          dot.visible = f > 0.26 && f < 0.77;
        }
      });
      badge.position.y = 1.727 + Math.sin(t * 1.76) * 0.086;
      badge.rotation.set(
        -0.332 + 0.045 * Math.cos(t),
        -0.296 + 0.39 * Math.sin(t * 0.86),
        -0.045 + 0.035 * Math.sin(t * 0.94),
        "YXZ",
      );
      const phase = (t * 0.54) % 1;
      radar.position.set(sites[active].x, -0.478, sites[active].z);
      radar.material.color.setHex(
        state === 1 || state === 2 ? 0xff8616 : 0x02b5e7,
      );
      radar.scale.setScalar(0.91 + 0.37 * phase);
      radar.material.opacity = 0.52 * Math.sin(phase * Math.PI);
      pulse.scale.setScalar(0.62 + phase * 0.75);
      halo.opacity = 0.72 * (1 - phase);
    }
    return { update, sites };
  }
})();

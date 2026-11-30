/* Holograma do OHTO, implementação própria inspirada no movimento do Halovane (HorizonX).
   Esferas facetadas brotam do projetor como um brilho âmbar, sobem e esfriam até formar o polvo.
   De tempos em tempos a figura se desfaz numa nuvem e se refaz na logo do OHTO em 3D (o O com o rosto),
   e volta. O cursor espalha os pontos e deixa um rastro que acende e some. Three.js (MIT).
   Desempenho: até 16 mil pontos (9 mil no celular), uma só passada de desenho e resolução limitada. */
(() => {
  'use strict';
  // Contornos da logo oficial (ohto-symbol.svg, viewBox 3 4 94 71): o O e o rosto (olhos e boca).
  const LOGO_O = 'M92.99 37.59L92.90 35.05L92.72 32.92L92.45 31.00L92.08 29.21L91.63 27.54L91.09 25.96L90.46 24.45L89.74 23.03L88.93 21.67L88.04 20.38L87.06 19.16L86.53 18.57L85.42 17.44L84.22 16.37L83.59 15.87L82.26 14.89L80.85 13.98L79.35 13.14L77.77 12.35L76.94 11.99L75.23 11.30L73.42 10.68L71.52 10.12L69.53 9.62L67.42 9.19L65.20 8.83L62.85 8.53L60.32 8.30L57.57 8.13L54.45 8.03L52.61 8.01L47.39 8.01L43.93 8.07L41.02 8.21L38.39 8.41L37.15 8.53L34.80 8.83L32.58 9.19L30.47 9.62L28.48 10.12L26.58 10.68L24.77 11.30L23.06 11.99L22.23 12.35L20.65 13.14L19.15 13.98L17.74 14.89L16.41 15.87L15.17 16.90L14.01 18.00L12.94 19.16L11.96 20.38L11.07 21.67L10.26 23.03L9.89 23.73L9.21 25.20L8.63 26.74L8.13 28.36L7.92 29.21L7.55 31.00L7.28 32.92L7.10 35.05L7.05 36.24L7.01 37.59L7.01 41.41L7.05 42.76L7.18 45.04L7.41 47.06L7.72 48.91L8.13 50.64L8.63 52.26L9.21 53.80L9.89 55.27L10.65 56.66L11.50 57.98L12.44 59.24L13.47 60.43L14.58 61.56L15.78 62.63L16.41 63.13L17.74 64.11L19.15 65.02L20.65 65.86L22.23 66.65L23.90 67.36L25.66 68.02L27.51 68.61L29.46 69.14L31.51 69.60L33.67 70.00L35.96 70.33L38.39 70.59L41.02 70.79L43.93 70.93L47.39 70.99L50.00 71.00L52.61 70.99L56.07 70.93L58.98 70.79L61.61 70.59L62.85 70.47L65.20 70.17L67.42 69.81L69.53 69.38L70.54 69.14L72.49 68.61L74.34 68.02L76.10 67.36L76.94 67.01L78.57 66.26L80.11 65.45L81.57 64.57L82.94 63.63L84.22 62.63L85.42 61.56L86.53 60.43L87.56 59.24L88.50 57.98L89.35 56.66L89.74 55.97L90.46 54.55L91.09 53.04L91.63 51.46L91.87 50.64L92.28 48.91L92.45 48.00L92.72 46.08L92.82 45.04L92.95 42.76L92.99 41.41ZM74.99 41.00L74.95 42.70L74.85 44.04L74.71 45.22L74.52 46.28L74.29 47.27L74.00 48.18L73.67 49.04L73.09 50.23L72.64 50.97L72.14 51.67L71.60 52.32L70.70 53.24L70.03 53.80L68.95 54.57L67.75 55.27L66.89 55.69L65.50 56.25L64.50 56.58L63.44 56.88L62.32 57.14L61.12 57.37L59.84 57.56L58.46 57.72L56.96 57.84L54.32 57.96L52.03 58.00L47.97 58.00L45.68 57.96L43.86 57.89L42.27 57.79L40.83 57.65L39.51 57.47L37.68 57.14L36.56 56.88L35.50 56.58L34.50 56.25L33.56 55.89L32.67 55.48L31.84 55.05L31.05 54.57L30.31 54.07L29.63 53.52L28.99 52.94L28.40 52.32L27.86 51.67L27.13 50.61L26.71 49.85L26.33 49.04L25.85 47.73L25.48 46.28L25.21 44.65L25.09 43.40L25.02 41.92L25.01 38.00L25.09 35.60L25.29 33.78L25.48 32.72L25.71 31.73L26.00 30.82L26.33 29.96L26.71 29.15L27.13 28.39L27.60 27.68L28.12 27.00L28.69 26.36L29.30 25.76L29.97 25.20L31.05 24.43L31.84 23.95L32.67 23.52L33.56 23.11L34.50 22.75L35.50 22.42L36.56 22.12L37.68 21.86L38.88 21.63L40.16 21.44L41.54 21.28L43.86 21.11L45.68 21.04L47.97 21.00L52.03 21.00L54.32 21.04L56.14 21.11L57.73 21.21L59.17 21.35L60.49 21.53L62.32 21.86L63.98 22.26L65.50 22.75L66.44 23.11L67.33 23.52L68.56 24.18L69.32 24.67L70.03 25.20L70.70 25.76L71.31 26.36L72.14 27.33L72.64 28.03L73.09 28.77L73.67 29.96L74.15 31.27L74.52 32.72L74.79 34.35L74.95 36.30L74.99 38.00Z';
  const LOGO_FACE = 'M34.22 36.20L34.79 35.36L35.57 34.71L36.50 34.29L37.50 34.15L38.50 34.29L39.43 34.71L40.21 35.36L40.78 36.20L41.16 37.41L41.49 38.00L42.03 38.42L42.69 38.61L43.36 38.53L43.96 38.19L44.38 37.65L44.56 37.00L44.48 36.32L43.92 34.67L42.81 33.02L41.29 31.74L39.47 30.93L37.50 30.65L35.53 30.93L33.71 31.74L32.19 33.02L31.08 34.67L30.52 36.32L30.44 37.00L30.62 37.65L31.04 38.19L31.64 38.53L32.31 38.61L32.97 38.42L33.51 38.00L33.84 37.41ZM59.79 35.36L60.57 34.71L61.50 34.29L62.50 34.15L63.50 34.29L64.43 34.71L65.21 35.36L65.78 36.20L66.16 37.41L66.49 38.00L67.03 38.42L67.69 38.61L68.36 38.53L68.96 38.19L69.38 37.65L69.56 37.00L69.48 36.32L68.92 34.67L67.81 33.02L66.29 31.74L64.47 30.93L62.50 30.65L60.53 30.93L58.71 31.74L57.19 33.02L56.08 34.67L55.52 36.32L55.44 37.00L55.62 37.65L56.04 38.19L56.64 38.53L57.31 38.61L57.97 38.42L58.51 38.00L58.84 37.41L59.22 36.20ZM52.15 45.12L51.11 45.55L50.00 45.70L48.89 45.55L47.85 45.12L46.96 44.44L46.17 43.38L45.72 43.00L45.17 42.81L44.59 42.85L44.06 43.11L43.68 43.55L43.49 44.11L43.53 44.69L43.79 45.22L44.84 46.56L46.35 47.72L48.11 48.45L50.00 48.70L51.89 48.45L53.65 47.72L55.16 46.56L56.21 45.22L56.47 44.69L56.51 44.11L56.32 43.55L55.94 43.11L55.41 42.85L54.83 42.81L54.28 43.00L53.83 43.38L53.04 44.44Z';
  const parsePath = d => d.split('Z').filter(s => s.trim()).map(s => s.replace(/^M/, '').split('L').map(p => p.trim().split(/\s+/).map(Number)));
  const inside = (poly, x, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };

  // Amostra a logo em 3D: frente, verso e paredes do O (espessura), e o rosto como relevo dentro do furo.
  function sampleLogo(n, rnd) {
    const [outer, inner] = parsePath(LOGO_O), face = parsePath(LOGO_FACE);
    const S = 1 / 24, cx = 50, cy = 39.5, depth = .3, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), isFace = new Float32Array(n);
    const map = (x, y) => [(x - cx) * S, -(y - cy) * S + .25];
    const edges = poly => { const e = []; let L = 0; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); e.push([a, b, L, l]); L += l; } return { e, L }; };
    const walls = [edges(outer), edges(inner)], faceEdges = face.map(edges);
    const onEdge = ({ e, L }) => { let d = rnd() * L, k = 0; while (k < e.length - 1 && d > e[k][2] + e[k][3]) k++; const [a, b, s, l] = e[k], u = l ? (d - s) / l : 0; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, -(b[1] - a[1]) / (l || 1), (b[0] - a[0]) / (l || 1)]; };
    for (let i = 0; i < n; i++) {
      const r = rnd(); let x, y, z, nx = 0, ny = 0, nz = 1, f = 0;
      if (r < .22) { // rosto: preenchido, um pouco à frente do furo
        f = 1; const poly = face[rnd() < .5 ? (rnd() < .5 ? 0 : 1) : 2];
        let px, py; do { px = 30 + rnd() * 40; py = 30 + rnd() * 19; } while (!inside(poly, px, py));
        [x, y] = map(px, py); z = (rnd() - .5) * .16 + .05;
        if (rnd() < .3) { const [ex, ey] = onEdge(faceEdges[face.indexOf(poly)]); [x, y] = map(ex, ey); }
      } else if (r < .74) { // frente e verso do O
        let px, py; do { px = 7 + rnd() * 86; py = 8 + rnd() * 63; } while (!inside(outer, px, py) || inside(inner, px, py));
        [x, y] = map(px, py); const front = rnd() < .62; z = front ? depth : -depth; nz = front ? 1 : -1;
      } else { // paredes de fora e de dentro, com a borda arredondada
        const w = rnd() < .62 ? 0 : 1, [ex, ey, enx, eny] = onEdge(walls[w]);
        [x, y] = map(ex, ey); const a = (rnd() - .5) * Math.PI; z = Math.sin(a) * depth;
        const sgn = w === 0 ? 1 : -1, c = Math.cos(a); nx = enx * sgn * c; ny = -eny * sgn * c; nz = Math.sin(a);
        x += nx * .02; y += ny * .02;
      }
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
      const l = Math.hypot(nx, ny, nz) || 1; nor[i * 3] = nx / l; nor[i * 3 + 1] = ny / l; nor[i * 3 + 2] = nz / l; isFace[i] = f;
    }
    return { pos, nor, isFace };
  }

  window.createPortfolioGraphics = function ({ holoCanvas, holoStage, geometry }) {
    const T = window.THREE; if (!T || !geometry) return null;
    let renderer;
    try { renderer = new T.WebGLRenderer({ canvas: holoCanvas, alpha: true, antialias: false, powerPreference: 'high-performance' }); }
    catch (_) { document.documentElement.classList.add('graphics-fallback'); return null; }
    document.documentElement.classList.add('graphics-ready');
    renderer.setClearColor(0x000000, 0);
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(34, 1, .1, 100);
    camera.position.set(0, .35, 9.4); camera.lookAt(0, .1, 0);
    const root = new T.Group(); scene.add(root);
    const figure = new T.Group(); root.add(figure);

    /* ---------- partículas: subconjunto da escultura + alvo da logo ---------- */
    const src = geometry.attributes, total = src.position.count, small = window.matchMedia('(max-width: 760px)').matches;
    const target = small ? 9000 : 16000, stride = Math.max(1, Math.floor(total / target));
    const n = Math.floor(total / stride), g = new T.BufferGeometry();
    const pick = (name, size) => { const a = src[name].array, o = new Float32Array(n * size); for (let i = 0; i < n; i++) for (let k = 0; k < size; k++) o[i * size + k] = a[i * stride * size + k]; return o; };
    g.setAttribute('position', new T.BufferAttribute(pick('position', 3), 3));
    g.setAttribute('normal', new T.BufferAttribute(pick('normal', 3), 3));
    g.setAttribute('color', new T.BufferAttribute(pick('color', 3), 3));
    for (const a of ['part', 'along', 'feature', 'pointScale']) g.setAttribute(a, new T.BufferAttribute(pick(a, 1), 1));
    let seed = 4021; const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
    const logo = sampleLogo(n, rnd), rand = new Float32Array(n * 4);
    for (let i = 0; i < n * 4; i++) rand[i] = rnd();
    g.setAttribute('aLogo', new T.BufferAttribute(logo.pos, 3));
    g.setAttribute('aLogoN', new T.BufferAttribute(logo.nor, 3));
    g.setAttribute('aFace', new T.BufferAttribute(logo.isFace, 1));
    g.setAttribute('aRand', new T.BufferAttribute(rand, 4));

    const TRAIL = 8;
    const uniforms = {
      uTime: { value: 0 }, uMix: { value: 1 }, uIntro: { value: 0 }, uFrom: { value: 0 }, uTo: { value: 0 },
      uDpr: { value: 1 }, uTrail: { value: Array.from({ length: TRAIL }, () => new T.Vector3(9, 9, 0)) }
    };
    const vertex = `
      attribute float part; attribute float along; attribute float feature; attribute float pointScale;
      attribute vec3 color; attribute vec3 aLogo; attribute vec3 aLogoN; attribute float aFace; attribute vec4 aRand;
      uniform float uTime, uMix, uIntro, uFrom, uTo, uDpr; uniform vec3 uTrail[${TRAIL}];
      varying vec3 vColor; varying float vWarm; varying float vTrail;
      vec3 ohto(vec3 p){
        float swim = sin(uTime*.9);
        if(part<.5 && feature>.5 && feature<1.5){ float blink = 1.-.9*pow(max(0.,cos(uTime*1.11+2.)),40.); p.y = .30+(p.y-.30)*blink; }
        float s = 1.-.035*swim; p.x*=s; p.z*=s; p.y = .62+(p.y-.62)*(1.+.045*swim);
        if(part>.5){
          float arm = part-1., u = along, ang = arm*.785398+.392699;
          vec2 dir = vec2(cos(ang),sin(ang)), side = vec2(-dir.y,dir.x);
          float fr = smoothstep(0.,.6,u), ph = arm*1.71;
          float wave = sin(uTime*(.62+arm*.037)+u*5.7+ph), second = sin(uTime*.37-u*4.1+ph*1.31);
          float curl = sin(u*5.5+ph+uTime*.31)*u*u;
          vec2 off = side*fr*(wave*.26+second*.16) + dir*(u*.20*swim+curl*.30);
          p.x += off.x; p.z += off.y; p.y += fr*(second*.20+wave*.07) - u*u*.16*swim;
        }
        return p;
      }
      vec3 pose(float id){
        if(id < .5) return ohto(position);
        vec3 q = aLogo; q.y += .05*sin(uTime*.9);                      // a logo respira junto com o polvo
        if(aFace > .5 && q.y > .25) q.y = .45 + (q.y - .45)*(1. - .85*pow(max(0.,cos(uTime*1.11+2.)),40.)); // os olhos piscam
        return q;
      }
      vec3 poseNormal(float id){ return id > .5 ? aLogoN : normal; }
      void main(){
        vec3 pf = pose(uFrom), pt = pose(uTo);
        float d = aRand.x*.38 + clamp((pt.y+1.8)/4.,0.,1.)*.12;
        float t = smoothstep(d, d+.58, uMix), bump = sin(3.14159*t);
        vec3 p = mix(pf, pt, t);
        vec3 nz = vec3(sin(p.y*3.1+uTime*1.7+aRand.y*6.28), sin(p.z*2.7+uTime*1.3+aRand.z*6.28), sin(p.x*2.9+uTime*1.9+aRand.w*6.28));
        p += nz*(.62*bump) + vec3(0., .32*bump, 0.) + nz*.012;
        float warm = bump*clamp(length(pt-pf)/1.4, .25, 1.);
        float di = clamp((p.y+1.9)/3.8,0.,1.)*.55 + aRand.z*.12;
        float e = smoothstep(di, di+.38, uIntro), rise = sin(3.14159*e);
        vec3 base = vec3((aRand.y-.5)*.35, -2.05 + aRand.w*.15, (aRand.z-.5)*.35);
        p = mix(base, p, e) + nz*.35*rise;
        warm = max(warm, max(1.-e, 0.)*.95 + rise*.55);
        vec3 nrm = normalize(normalMatrix*normalize(mix(poseNormal(uFrom), poseNormal(uTo), t) + 1e-4));
        vec4 mv = modelViewMatrix*vec4(p,1.);
        vec4 clip = projectionMatrix*mv;
        float trail = 0.; vec2 ndc = clip.xy/clip.w;
        for(int k=0;k<${TRAIL};k++){
          vec2 dd = ndc - uTrail[k].xy; float l = length(dd);
          float f = pow(max(0., 1.-l/.24), 2.)*uTrail[k].z;
          if(l > .0001) clip.xy += dd/l*f*.075*clip.w;
          trail += f;
        }
        float light = .5 + .5*max(dot(nrm, normalize(vec3(-.45,.7,1.))),0.);
        vec3 pearl = vec3(.97,.95,.92), violet = vec3(.72,.58,1.);
        float faceMix = mix(uFrom > .5 ? aFace : 0., uTo > .5 ? aFace : 0., t);
        vec3 base3 = mix(mix(pearl, color*1.2, .22), violet, faceMix);
        vColor = base3*light; vWarm = clamp(warm,0.,1.); vTrail = clamp(trail,0.,1.5);
        gl_Position = clip;
        gl_PointSize = clamp(uDpr*pointScale*(1.+vWarm*.4)*34./(-mv.z), 1.4, 8.);
      }`;
    const frag = `
      varying vec3 vColor; varying float vWarm; varying float vTrail;
      void main(){
        vec2 uv = gl_PointCoord*2.-1.; float r2 = dot(uv,uv); if(r2>1.) discard;
        vec3 N = vec3(uv.x, -uv.y, sqrt(1.-r2));
        N = normalize(floor(N*2.6+.5)/2.6 + N*.35);
        float sh = .5 + .5*max(dot(N, normalize(vec3(-.4,.6,.8))), 0.);
        vec3 amber = vec3(1., .76, .28), green = vec3(.39,.9,.76);
        vec3 c = mix(vColor*sh, amber*(1.15+.35*sh), vWarm) + green*vTrail*.5;
        gl_FragColor = vec4(c, 1.);
      }`;
    const points = new T.Points(g, new T.ShaderMaterial({ uniforms, vertexShader: vertex, fragmentShader: frag, depthTest: true, depthWrite: true }));
    points.frustumCulled = false; figure.add(points);
    holoCanvas.dataset.particles = String(n); holoCanvas.dataset.model = 'halo-projector-logo';

    /* ---------- projetor: anéis de luz e parede de pontos (geometria leve) ---------- */
    function ringArcs(y, radius, gap, op) {
      const grp = new T.Group();
      for (const s of [0, Math.PI]) for (const [tube, o] of [[.02, op], [.09, op * .14]]) {
        const m = new T.Mesh(new T.TorusGeometry(radius, tube, 6, 64, Math.PI - gap), new T.MeshBasicMaterial({ color: 0xf3e8ff, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false }));
        m.rotation.x = Math.PI / 2; m.rotation.z = s + gap / 2; m.position.y = y; grp.add(m);
      }
      return grp;
    }
    root.add(ringArcs(-2.25, 2.05, .26, 1)); root.add(ringArcs(2.85, 2.05, .26, .8));
    const wallCount = small ? 700 : 1400, wall = new Float32Array(wallCount * 3);
    for (let i = 0; i < wallCount; i++) { const a = rnd() * Math.PI * 2; wall[i * 3] = Math.cos(a) * 2.25; wall[i * 3 + 1] = (rnd() - .5) * 5.6 + .3; wall[i * 3 + 2] = Math.sin(a) * 2.25; }
    const wg = new T.BufferGeometry(); wg.setAttribute('position', new T.BufferAttribute(wall, 3));
    root.add(new T.Points(wg, new T.PointsMaterial({ color: 0xd9c9ff, size: .03, transparent: true, opacity: .4, blending: T.AdditiveBlending, depthWrite: false })));

    /* ---------- interação ---------- */
    const trail = Array.from({ length: TRAIL }, () => ({ x: 9, y: 9, t: -1e9, s: 0 })); let trailIndex = 0, lastTrail = 0, lastX = 0, lastY = 0;
    let yaw = 0, drag = null;
    holoStage.addEventListener('pointermove', e => {
      const r = holoCanvas.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1, y = 1 - (e.clientY - r.top) / r.height * 2;
      if (drag) { yaw += (e.clientX - drag.x) * .008; drag.x = e.clientX; document.dispatchEvent(new Event('portfolio:graphics-change')); return; }
      const now = performance.now(); if (now - lastTrail < 34) return;
      const speed = Math.min(1, Math.hypot(x - lastX, y - lastY) * 9); lastX = x; lastY = y; lastTrail = now;
      trail[trailIndex] = { x, y, t: now, s: .45 + speed * .7 }; trailIndex = (trailIndex + 1) % TRAIL;
      document.dispatchEvent(new Event('portfolio:graphics-change'));
    }, { passive: true });
    holoStage.addEventListener('pointerdown', e => { if (e.target.closest('button') || e.pointerType === 'touch') return; drag = { x: e.clientX }; holoStage.setPointerCapture?.(e.pointerId); });
    const release = () => { drag = null; }; holoStage.addEventListener('pointerup', release); holoStage.addEventListener('pointercancel', release);
    document.getElementById('holo-left')?.addEventListener('click', () => { yaw -= Math.PI / 6; document.dispatchEvent(new Event('portfolio:graphics-change')); });
    document.getElementById('holo-right')?.addEventListener('click', () => { yaw += Math.PI / 6; document.dispatchEvent(new Event('portfolio:graphics-change')); });

    /* ---------- formas: polvo e logo ---------- */
    const POSES = 2, MORPH = 2600, HOLD = 6500;
    let current = 0, morphStart = -1e9, introStart = null, lastManual = -1e9, clock = 0, lastT = 0, sway = 0;
    const buttons = [...document.querySelectorAll('[data-pose]')];
    function setPose(id, manual) {
      if (id === current && clock - morphStart > MORPH) return;
      uniforms.uFrom.value = current; uniforms.uTo.value = id; current = id; morphStart = clock;
      if (manual) lastManual = clock;
      buttons.forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.pose) === id)));
      holoCanvas.dataset.pose = String(id);
      document.dispatchEvent(new Event('portfolio:graphics-change'));
    }
    buttons.forEach(b => b.addEventListener('click', () => setPose(Number(b.dataset.pose), true)));
    document.addEventListener('keydown', e => {
      if (!holoStage.matches(':hover') && !holoStage.contains(document.activeElement)) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); setPose((current + 1) % POSES, true); }
    });

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.3), r = holoCanvas.getBoundingClientRect();
      if (!r.width || !r.height) return;
      uniforms.uDpr.value = dpr; renderer.setPixelRatio(dpr); renderer.setSize(r.width, r.height, false);
      camera.aspect = r.width / r.height; camera.position.z = camera.aspect < .85 ? 11.2 : 9.4; camera.updateProjectionMatrix();
    }
    function drawHolo(ms, delta, paused) {
      clock = ms; const t = ms * .001;
      if (introStart === null) { introStart = paused ? ms - 1e6 : ms; morphStart = introStart + 3200 - MORPH; }
      uniforms.uTime.value = t;
      uniforms.uIntro.value = Math.min(1, (ms - introStart) / 3200);
      if (!paused && uniforms.uIntro.value >= 1 && ms - morphStart > MORPH + HOLD && ms - lastManual > HOLD * 1.6) setPose((current + 1) % POSES, false);
      uniforms.uMix.value = Math.min(1, (ms - morphStart) / MORPH);
      const now = performance.now();
      trail.forEach((p, i) => { const age = (now - p.t) / 1500; uniforms.uTrail.value[i].set(p.x, p.y, age < 1 ? p.s * (1 - age) * (1 - age) : 0); });
      // balanço suave em vez de giro completo, para o rosto da logo ficar sempre de frente
      if (!drag && !paused) sway += Math.min(.1, Math.max(0, t - lastT)); lastT = t;
      root.rotation.y = Math.sin(sway * .38) * .62 + yaw;
      figure.position.y = Math.sin(t * .8) * .05;
      renderer.render(scene, camera);
    }
    return { resize, drawHolo, destroy() { renderer.dispose(); } };
  };
})();

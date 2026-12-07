/* Holograma do OHTO em partículas simuladas na GPU (prévia).
   Cada ponto guarda posição e velocidade em texturas (ping-pong); por quadro, uma mola puxa o ponto
   até a forma atual (polvo ou logo), o cursor empurra e faz redemoinho, e um ruído leve dá vida.
   Formas: polvo procedural (mesmas proporções do ohto-model.js) e logo oficial (ohto-symbol.svg).
   Requer THREE (r149) global e WebGL2 com textura float/half-float renderizável. Three.js (MIT). */
(() => {
  'use strict';

  // Contornos da logo oficial (ohto-symbol.svg, viewBox 3 4 94 71): o O e o rosto (olhos e boca).
  const LOGO_O = 'M92.99 37.59L92.90 35.05L92.72 32.92L92.45 31.00L92.08 29.21L91.63 27.54L91.09 25.96L90.46 24.45L89.74 23.03L88.93 21.67L88.04 20.38L87.06 19.16L86.53 18.57L85.42 17.44L84.22 16.37L83.59 15.87L82.26 14.89L80.85 13.98L79.35 13.14L77.77 12.35L76.94 11.99L75.23 11.30L73.42 10.68L71.52 10.12L69.53 9.62L67.42 9.19L65.20 8.83L62.85 8.53L60.32 8.30L57.57 8.13L54.45 8.03L52.61 8.01L47.39 8.01L43.93 8.07L41.02 8.21L38.39 8.41L37.15 8.53L34.80 8.83L32.58 9.19L30.47 9.62L28.48 10.12L26.58 10.68L24.77 11.30L23.06 11.99L22.23 12.35L20.65 13.14L19.15 13.98L17.74 14.89L16.41 15.87L15.17 16.90L14.01 18.00L12.94 19.16L11.96 20.38L11.07 21.67L10.26 23.03L9.89 23.73L9.21 25.20L8.63 26.74L8.13 28.36L7.92 29.21L7.55 31.00L7.28 32.92L7.10 35.05L7.05 36.24L7.01 37.59L7.01 41.41L7.05 42.76L7.18 45.04L7.41 47.06L7.72 48.91L8.13 50.64L8.63 52.26L9.21 53.80L9.89 55.27L10.65 56.66L11.50 57.98L12.44 59.24L13.47 60.43L14.58 61.56L15.78 62.63L16.41 63.13L17.74 64.11L19.15 65.02L20.65 65.86L22.23 66.65L23.90 67.36L25.66 68.02L27.51 68.61L29.46 69.14L31.51 69.60L33.67 70.00L35.96 70.33L38.39 70.59L41.02 70.79L43.93 70.93L47.39 70.99L50.00 71.00L52.61 70.99L56.07 70.93L58.98 70.79L61.61 70.59L62.85 70.47L65.20 70.17L67.42 69.81L69.53 69.38L70.54 69.14L72.49 68.61L74.34 68.02L76.10 67.36L76.94 67.01L78.57 66.26L80.11 65.45L81.57 64.57L82.94 63.63L84.22 62.63L85.42 61.56L86.53 60.43L87.56 59.24L88.50 57.98L89.35 56.66L89.74 55.97L90.46 54.55L91.09 53.04L91.63 51.46L91.87 50.64L92.28 48.91L92.45 48.00L92.72 46.08L92.82 45.04L92.95 42.76L92.99 41.41ZM74.99 41.00L74.95 42.70L74.85 44.04L74.71 45.22L74.52 46.28L74.29 47.27L74.00 48.18L73.67 49.04L73.09 50.23L72.64 50.97L72.14 51.67L71.60 52.32L70.70 53.24L70.03 53.80L68.95 54.57L67.75 55.27L66.89 55.69L65.50 56.25L64.50 56.58L63.44 56.88L62.32 57.14L61.12 57.37L59.84 57.56L58.46 57.72L56.96 57.84L54.32 57.96L52.03 58.00L47.97 58.00L45.68 57.96L43.86 57.89L42.27 57.79L40.83 57.65L39.51 57.47L37.68 57.14L36.56 56.88L35.50 56.58L34.50 56.25L33.56 55.89L32.67 55.48L31.84 55.05L31.05 54.57L30.31 54.07L29.63 53.52L28.99 52.94L28.40 52.32L27.86 51.67L27.13 50.61L26.71 49.85L26.33 49.04L25.85 47.73L25.48 46.28L25.21 44.65L25.09 43.40L25.02 41.92L25.01 38.00L25.09 35.60L25.29 33.78L25.48 32.72L25.71 31.73L26.00 30.82L26.33 29.96L26.71 29.15L27.13 28.39L27.60 27.68L28.12 27.00L28.69 26.36L29.30 25.76L29.97 25.20L31.05 24.43L31.84 23.95L32.67 23.52L33.56 23.11L34.50 22.75L35.50 22.42L36.56 22.12L37.68 21.86L38.88 21.63L40.16 21.44L41.54 21.28L43.86 21.11L45.68 21.04L47.97 21.00L52.03 21.00L54.32 21.04L56.14 21.11L57.73 21.21L59.17 21.35L60.49 21.53L62.32 21.86L63.98 22.26L65.50 22.75L66.44 23.11L67.33 23.52L68.56 24.18L69.32 24.67L70.03 25.20L70.70 25.76L71.31 26.36L72.14 27.33L72.64 28.03L73.09 28.77L73.67 29.96L74.15 31.27L74.52 32.72L74.79 34.35L74.95 36.30L74.99 38.00Z';
  const LOGO_FACE = 'M34.22 36.20L34.79 35.36L35.57 34.71L36.50 34.29L37.50 34.15L38.50 34.29L39.43 34.71L40.21 35.36L40.78 36.20L41.16 37.41L41.49 38.00L42.03 38.42L42.69 38.61L43.36 38.53L43.96 38.19L44.38 37.65L44.56 37.00L44.48 36.32L43.92 34.67L42.81 33.02L41.29 31.74L39.47 30.93L37.50 30.65L35.53 30.93L33.71 31.74L32.19 33.02L31.08 34.67L30.52 36.32L30.44 37.00L30.62 37.65L31.04 38.19L31.64 38.53L32.31 38.61L32.97 38.42L33.51 38.00L33.84 37.41ZM59.79 35.36L60.57 34.71L61.50 34.29L62.50 34.15L63.50 34.29L64.43 34.71L65.21 35.36L65.78 36.20L66.16 37.41L66.49 38.00L67.03 38.42L67.69 38.61L68.36 38.53L68.96 38.19L69.38 37.65L69.56 37.00L69.48 36.32L68.92 34.67L67.81 33.02L66.29 31.74L64.47 30.93L62.50 30.65L60.53 30.93L58.71 31.74L57.19 33.02L56.08 34.67L55.52 36.32L55.44 37.00L55.62 37.65L56.04 38.19L56.64 38.53L57.31 38.61L57.97 38.42L58.51 38.00L58.84 37.41L59.22 36.20ZM52.15 45.12L51.11 45.55L50.00 45.70L48.89 45.55L47.85 45.12L46.96 44.44L46.17 43.38L45.72 43.00L45.17 42.81L44.59 42.85L44.06 43.11L43.68 43.55L43.49 44.11L43.53 44.69L43.79 45.22L44.84 46.56L46.35 47.72L48.11 48.45L50.00 48.70L51.89 48.45L53.65 47.72L55.16 46.56L56.21 45.22L56.47 44.69L56.51 44.11L56.32 43.55L55.94 43.11L55.41 42.85L54.83 42.81L54.28 43.00L53.83 43.38L53.04 44.44Z';

  const TIERS = [388, 300, 200];          // lado da textura: 150 544, 90 000 e 40 000 pontos
  const MORPH = 2600, HOLD = 6500, INTRO = 3200;
  const warnLog = msg => console.warn('[holo] ' + msg + ' Mostrando a imagem do palco no lugar da animação.');

  /* ---------------- formas ---------------- */
  const parsePath = d => d.split('Z').filter(s => s.trim()).map(s => s.replace(/^M/, '').split('L').map(p => p.trim().split(/\s+/).map(Number)));
  const inside = (poly, x, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const bbox = poly => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of poly) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [a, b, c - a, d - b]; };

  // Logo em 3D: frente, verso e paredes do O (espessura) e o rosto em relevo dentro do furo.
  function sampleLogo(n, rnd) {
    const [outer, inner] = parsePath(LOGO_O), face = parsePath(LOGO_FACE), faceBox = face.map(bbox);
    const S = 1 / 24, cx = 50, cy = 39.5, depth = .3, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), isFace = new Float32Array(n);
    const mapX = x => (x - cx) * S, mapY = y => -(y - cy) * S + .25;
    const edges = poly => { const e = []; let L = 0; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); e.push([a, b, L, l]); L += l; } return { e, L }; };
    const walls = [edges(outer), edges(inner)], faceEdges = face.map(edges);
    const onEdge = ({ e, L }) => { const d = rnd() * L; let lo = 0, hi = e.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (d > e[m][2] + e[m][3]) lo = m + 1; else hi = m; } const [a, b, s, l] = e[lo], u = l ? (d - s) / l : 0; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, -(b[1] - a[1]) / (l || 1), (b[0] - a[0]) / (l || 1)]; };
    for (let i = 0; i < n; i++) {
      const r = rnd(); let x, y, z, nx = 0, ny = 0, nz = 1, f = 0;
      if (r < .22) {
        f = 1; const k = rnd() < .5 ? (rnd() < .5 ? 0 : 1) : 2, poly = face[k], [bx, by, bw, bh] = faceBox[k];
        let px, py; do { px = bx + rnd() * bw; py = by + rnd() * bh; } while (!inside(poly, px, py));
        if (rnd() < .3) { const q = onEdge(faceEdges[k]); px = q[0]; py = q[1]; }
        x = mapX(px); y = mapY(py); z = (rnd() - .5) * .16 + .05;
      } else if (r < .74) {
        let px, py; do { px = 7 + rnd() * 86; py = 8 + rnd() * 63; } while (!inside(outer, px, py) || inside(inner, px, py));
        x = mapX(px); y = mapY(py); const front = rnd() < .62; z = front ? depth : -depth; nz = front ? 1 : -1;
      } else {
        const w = rnd() < .62 ? 0 : 1, [ex, ey, enx, eny] = onEdge(walls[w]);
        x = mapX(ex); y = mapY(ey); const a = (rnd() - .5) * Math.PI, sgn = w === 0 ? 1 : -1, c = Math.cos(a);
        z = Math.sin(a) * depth; nx = enx * sgn * c; ny = -eny * sgn * c; nz = Math.sin(a);
        x += nx * .02; y += ny * .02;
      }
      const l = Math.hypot(nx, ny, nz) || 1;
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
      nor[i * 3] = nx / l; nor[i * 3 + 1] = ny / l; nor[i * 3 + 2] = nz / l; isFace[i] = f;
    }
    return { pos, nor, isFace };
  }

  // Polvo procedural: cabeça (Fibonacci), manto, oito braços com ventosas e rosto (olhos e boca).
  // Mesmas curvas e proporções do ohto-model.js, com a quantidade multiplicada por `scale`.
  function sampleOcto(T, scale, rnd) {
    const P = [], N = [], C = [], part = [], along = [], feat = [], size = [];
    const V = T.Vector3, TAU = Math.PI * 2, rx = 1.19, ry = 1.15, rz = 1.04;
    const add = (v, no, pt, t, kind, br, sz) => {
      P.push(v.x, v.y, v.z); N.push(no.x, no.y, no.z); part.push(pt); along.push(t); feat.push(kind); size.push(sz);
      const side = Math.min(1, Math.max(0, v.x / 3 + .5)), b = br * (.73 + rnd() * .27);
      if (kind === 1 || kind === 2) C.push(.88 * b, .80 * b, b); else C.push((.36 + .34 * side) * b, (.36 + .18 * (1 - side)) * b, (.75 + .25 * side) * b);
    };
    const curves = [];
    for (let arm = 0; arm < 8; arm++) {
      const a = TAU * arm / 8 + Math.PI / 8, dx = Math.cos(a), dz = Math.sin(a);
      curves.push(new T.CatmullRomCurve3([[.36, -.32], [.66, -.65], [1.03, -.96], [1.40, -1.19], [1.48, -1.48], [1.32, -1.61], [1.15, -1.54], [1.18, -1.38]].map(([r, y]) => new V(r * dx, y, r * dz))));
    }
    const roots = curves.map(c => c.getPoint(.13));
    const inHead = v => (v.x / rx) ** 2 + ((v.y - .62) / ry) ** 2 + (v.z / rz) ** 2 < .99;
    const armRadius = t => .255 * Math.pow(1 - t, .6) + .045;
    const v = new V(), no = new V();
    const headCount = Math.round(34000 * scale), golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < headCount; i++) {
      const u = 1 - 2 * (i + .5) / headCount, a = golden * i, r = Math.sqrt(1 - u * u), nx = Math.cos(a) * r, nz = Math.sin(a) * r;
      const org = 1 + .007 * Math.sin(a * 5 + u * 11) * Math.sin(u * 23);
      v.set(nx * rx * org, .62 + u * ry * org, nz * rz * org);
      if (v.y < -.36) continue;
      if (v.y < -.22 && roots.some(q => v.distanceToSquared(q) < .04)) continue;
      no.set(nx / rx, u / ry, nz / rz).normalize();
      const contour = Math.abs(Math.sin(Math.acos(u) * 30)) < .08 || Math.abs(Math.sin(a * 12)) < .055;
      add(v, no, 0, (u + 1) / 2, 0, .58 + rnd() * .25 + (contour ? .45 : 0), contour ? 1.08 : .80 + rnd() * .3);
    }
    for (let i = 0, m = Math.round(4400 * scale); i < m; i++) {
      const t = rnd(), a = rnd() * TAU, r = .54 - .10 * Math.sin(Math.PI * t) + .13 * t + .025 * Math.cos(a * 8) * t * t, dr = -.10 * Math.PI * Math.cos(Math.PI * t) + .13;
      v.set(Math.cos(a) * r * 1.14, -.36 - t * .33, Math.sin(a) * r); no.set(Math.cos(a) / 1.14, dr / .33, Math.sin(a)).normalize();
      add(v, no, 0, t, 0, .68 + rnd() * .24, .85);
    }
    const ringPts = Math.max(12, Math.round(30 * Math.sqrt(scale))), rings = Math.round(14 * Math.sqrt(scale));
    for (let arm = 0; arm < 8; arm++) {
      const curve = curves[arm], fr = curve.computeFrenetFrames(120, false), pt = new V();
      for (let i = 0, m = Math.round(5200 * scale); i < m; i++) {
        const t = rnd(), seg = Math.min(119, Math.floor(t * 120)), th = rnd() * TAU;
        no.copy(fr.normals[seg]).multiplyScalar(Math.cos(th)).addScaledVector(fr.binormals[seg], Math.sin(th)).normalize();
        curve.getPoint(t, v).addScaledVector(no, armRadius(t) * (1 + .035 * Math.sin(t * 55 + th * 4)));
        if (inHead(v)) continue;
        const stria = Math.abs(Math.sin(th * 8)) < .13 || Math.abs(Math.sin(t * 110)) < .12;
        add(v, no, arm + 1, t, 0, (stria ? 1.12 : .73) + rnd() * .2, .80 + rnd() * .35);
      }
      for (let ring = 0; ring < rings; ring++) for (let row = -1; row <= 1; row += 2) {
        const t = .19 + ring * .049 * 14 / rings, seg = Math.min(119, Math.floor(t * 120));
        const side = fr.normals[seg], under = fr.binormals[seg], down = under.y < 0 ? under.clone() : under.clone().negate();
        const radius = armRadius(t), origin = curve.getPoint(t, pt).addScaledVector(down, radius * .95).addScaledVector(side, row * radius * .35);
        for (let k = 0; k < ringPts; k++) {
          const a = TAU * k / ringPts, rr = .046 * (1 - t * .65);
          v.copy(origin).addScaledVector(side, Math.cos(a) * rr).addScaledVector(fr.tangents[seg], Math.sin(a) * rr);
          if (!inHead(v)) add(v, down, arm + 1, t, 3, .95, .72);
        }
      }
    }
    const frontZ = (x, y) => rz * Math.sqrt(Math.max(.02, 1 - (x / rx) ** 2 - ((y - .62) / ry) ** 2));
    const expression = (cx, cy, ax, ay, s, e, kind, count) => {
      for (let i = 0; i < count; i++) {
        const a = s + (e - s) * rnd(), tube = rnd() * TAU, th = .014 + rnd() * .008;
        const x = cx + ax * Math.cos(a) + Math.cos(tube) * th, y = cy + ay * Math.sin(a) + Math.sin(tube) * th, z = frontZ(x, y) + .018;
        v.set(x, y, z); no.set(x / (rx * rx), (y - .62) / (ry * ry), z / (rz * rz)).normalize();
        add(v, no, 0, cy, kind, .86 + rnd() * .14, .9);
      }
    };
    const ec = Math.round(1700 * scale); // rosto com o dobro de pontos do original, para marcar bem com 150k
    expression(-.44, .25, .165, .13, 0, Math.PI, 1, ec); expression(.44, .25, .165, .13, 0, Math.PI, 1, ec); expression(0, .02, .205, .12, Math.PI, TAU, 2, ec);
    return { P, N, C, part, along, feat, size, count: part.length };
  }

  // Monta todas as tabelas para n pontos (embaralhadas: os primeiros k formam uma amostra uniforme).
  function buildData(T, n) {
    let seed = 4021; const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
    let scale = n / 78000 * 1.08, o = sampleOcto(T, scale, rnd);
    if (o.count < n) { scale *= n / o.count * 1.03; o = sampleOcto(T, scale, rnd); }
    const perm = new Uint32Array(o.count); for (let i = 0; i < o.count; i++) perm[i] = i;
    for (let i = o.count - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)), t = perm[i]; perm[i] = perm[j]; perm[j] = t; }
    const logo = sampleLogo(n, rnd);
    const octo = new Float32Array(n * 4), info = new Float32Array(n * 4), logoT = new Float32Array(n * 4), rand = new Float32Array(n * 4);
    const aN = new Float32Array(n * 3), aLN = logo.nor, aCol = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const s = perm[i % o.count], j = i >= o.count ? .004 : 0;
      for (let k = 0; k < 3; k++) { octo[i * 4 + k] = o.P[s * 3 + k] + (rnd() - .5) * j; aN[i * 3 + k] = o.N[s * 3 + k]; aCol[i * 3 + k] = o.C[s * 3 + k]; logoT[i * 4 + k] = logo.pos[i * 3 + k]; }
      octo[i * 4 + 3] = o.part[s];
      info[i * 4] = o.along[s]; info[i * 4 + 1] = o.feat[s]; info[i * 4 + 2] = o.size[s]; info[i * 4 + 3] = logo.isFace[i];
      for (let k = 0; k < 4; k++) rand[i * 4 + k] = rnd();
    }
    return { octo, info, logo: logoT, rand, aN, aLN, aCol, n };
  }

  /* ---------------- shaders ---------------- */
  const COMMON = `
    #define PI 3.14159265
    uniform sampler2D tOcto, tInfo, tLogo, tRand;
    uniform float uTime, uMix, uFrom, uTo, uIntro;
    vec3 ohto(vec3 p, float part, float along, float feature){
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
    vec3 logoPose(vec3 q, float face){
      q.y += .05*sin(uTime*.9);
      if(face>.5 && q.y>.25) q.y = .45+(q.y-.45)*(1.-.85*pow(max(0.,cos(uTime*1.11+2.)),40.));
      return q;
    }
    float targetY(vec4 O, vec4 L){ return uTo<.5 ? O.y : L.y; }
    float morphT(vec4 O, vec4 L, vec4 R){
      float d = R.x*.30 + clamp((targetY(O,L)+1.8)/4.,0.,1.)*.12;
      return smoothstep(d, d+.58, uMix);
    }
    float introE(vec4 O, vec4 L, vec4 R){
      float di = clamp((targetY(O,L)+1.9)/3.8,0.,1.)*.55 + R.z*.12;
      return smoothstep(di, di+.38, uIntro);
    }`;

  const SIM_VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;

  // Velocidade: mola até o alvo + cursor (empurrão, redemoinho, arrasto) + ruído curl ambiente.
  // Com SNAP, escreve direto a posição-alvo (início, movimento reduzido).
  const SIM_VEL = COMMON + `
    varying vec2 vUv;
    uniform sampler2D tPos, tVel;
    uniform float uDt, uK, uC, uAmb, uMouseS, uMouseR, uMouseSp;
    uniform vec3 uRayO, uRayD, uMouseV;
    vec3 curl1(vec3 p, float t){
      float a = p.y+t, b = p.z*1.3-t*.7, c = p.z*1.1+t*.8, d = p.x*.9+t*.5, e = p.x*1.2-t*.6, f = p.y*1.05+t*.9;
      float xdy = cos(a)*cos(b), xdz = -1.3*sin(a)*sin(b);
      float ydz = 1.1*cos(c)*cos(d), ydx = -.9*sin(c)*sin(d);
      float zdx = 1.2*cos(e)*cos(f), zdy = -1.05*sin(e)*sin(f);
      return vec3(zdy-ydz, xdz-zdx, ydx-xdy);
    }
    vec3 curl(vec3 p, float t){ return curl1(p,t) + .5*curl1(p.zxy*2.13+vec3(1.7,9.2,3.3), t*1.3); }
    void main(){
      vec4 O = texture2D(tOcto,vUv), I = texture2D(tInfo,vUv), L = texture2D(tLogo,vUv), R = texture2D(tRand,vUv);
      vec3 po = ohto(O.xyz, O.w, I.x, I.y), pl = logoPose(L.xyz, I.w);
      vec3 pf = uFrom<.5 ? po : pl, pt = uTo<.5 ? po : pl;
      float t = morphT(O,L,R), bump = abs(uFrom-uTo) > .5 ? sin(PI*t) : 0.;  // sem troca de forma, sem nuvem
      vec3 tg = mix(pf, pt, t);
      vec3 nz = vec3(sin(tg.y*3.1+uTime*1.7+R.y*6.28), sin(tg.z*2.7+uTime*1.3+R.z*6.28), sin(tg.x*2.9+uTime*1.9+R.w*6.28));
      tg += nz*(.62*bump) + vec3(0., .32*bump, 0.);
      float e = introE(O,L,R), rise = sin(PI*e);
      float ba = R.z*6.2832, br = .55*sqrt(R.y);                         // disco sobre o projetor (não um bloco)
      vec3 base = vec3(cos(ba)*br, -2.12+R.w*.06, sin(ba)*br);
      tg = mix(base, tg, e) + nz*.35*rise;
    #ifdef SNAP
      gl_FragColor = vec4(tg, 1.);
    #else
      vec4 P = texture2D(tPos,vUv), V = texture2D(tVel,vUv);
      vec3 acc = uK*(tg-P.xyz) - uC*V.xyz + curl(P.xyz*1.7, uTime*.35)*uAmb;
      vec3 w = P.xyz - uRayO; vec3 rad = w - uRayD*dot(w,uRayD); float r = length(rad);
      float f = exp(-r*r/(uMouseR*uMouseR))*uMouseS;
      if(f > .002){
        vec3 rd = r > 1e-4 ? rad/r : vec3(0.);
        float sp = uMouseSp;
        acc += f*( rd*(3.2 + 5.*sp) + cross(uRayD, rd)*(2.4*sp) + uMouseV*4.5 + curl(P.xyz*4.3, uTime*1.7)*(2.*sp) );
      }
      vec3 v = V.xyz + acc*uDt; float vl = length(v); if(vl > 9.) v *= 9./vl;
      float ex = max(V.w*exp(-uDt*1.3), clamp(f*(.12 + uMouseSp*.55), 0., 1.));
      gl_FragColor = vec4(v, ex);
    #endif
    }`;

  const SIM_POS = `
    varying vec2 vUv; uniform sampler2D tPos, tVel; uniform float uDt;
    void main(){ vec4 P = texture2D(tPos,vUv), V = texture2D(tVel,vUv); gl_FragColor = vec4(P.xyz + V.xyz*uDt, 1.); }`;

  // Copia o estado para uma textura menor (troca de qualidade sem salto visual).
  const SIM_COPY = `
    uniform sampler2D tSrc; uniform float uSrc, uDst;
    void main(){ vec2 c = floor(gl_FragCoord.xy); float i = c.y*uDst + c.x; vec2 s = vec2(mod(i,uSrc), floor(i/uSrc)); gl_FragColor = texture2D(tSrc, (s+.5)/uSrc); }`;

  const DRAW_VERT = COMMON + `
    attribute vec3 aN; attribute vec3 aLN; attribute vec3 aCol;
    uniform sampler2D tPos, tVel; uniform float uDpr, uSize, uTheme; uniform vec3 uInk;
    varying vec3 vColor; varying float vWarm; varying float vEx; varying float vSeed; varying float vLight; varying float vFace;
    void main(){
      vec2 ref = position.xy;
      vec4 P = texture2D(tPos,ref), V = texture2D(tVel,ref), O = texture2D(tOcto,ref), I = texture2D(tInfo,ref), L = texture2D(tLogo,ref), R = texture2D(tRand,ref);
      float t = morphT(O,L,R), bump = sin(PI*t);
      float warm = abs(uFrom-uTo) > .5 ? bump*clamp(length(O.xyz-L.xyz)/1.4,.25,1.) : 0.;
      float e = introE(O,L,R); warm = max(warm, (1.-e)*.95 + sin(PI*e)*.55);
      vec3 nrm = normalize(normalMatrix*normalize(mix(uFrom<.5 ? aN : aLN, uTo<.5 ? aN : aLN, t) + 1e-4));
      vec4 mv = modelViewMatrix*vec4(P.xyz,1.);
      gl_Position = projectionMatrix*mv;
      float ndl = max(dot(nrm, normalize(vec3(-.45,.7,1.))), 0.);
      float light = .30 + .85*ndl*ndl + .12*ndl;                       // mais contraste entre luz e sombra
      vec3 violet = vec3(.663,.545,1.);                                  // violeta #a98bff no rosto (tema escuro)
      float octoFace = (I.y > .5 && I.y < 2.5) ? 1. : 0.;               // olhos e boca do polvo
      float faceMix = mix(uFrom>.5 ? I.w : octoFace, uTo>.5 ? I.w : octoFace, t);
      vColor = mix(mix(uInk, aCol*1.25, .32)*light, violet*(.95 + .45*ndl), faceMix);
      vLight = ndl; vFace = faceMix;
      vWarm = clamp(warm,0.,1.); vEx = clamp(V.w,0.,1.); vSeed = R.y;
      // no claro, tinta sobre papel: pontos um pouco maiores e com tamanho mínimo maior para ler bem
      float themeK = mix(1., 1.15, uTheme);
      gl_PointSize = clamp(uDpr*I.z*themeK*(1. + faceMix*mix(.75, .35, uTheme) + vWarm*.4 + vEx*.25)*uSize/(-mv.z), mix(1., 1.35, uTheme)*uDpr, 7.*uDpr);
    }`;
  const DRAW_FRAG = `
    uniform vec3 uInk, uAccent; uniform float uTheme;   // uTheme: 0 = escuro, 1 = claro
    varying vec3 vColor; varying float vWarm; varying float vEx; varying float vSeed; varying float vLight; varying float vFace;
    void main(){
      vec2 uv = gl_PointCoord*2.-1.; float r2 = dot(uv,uv); if(r2 > 1.) discard;
      vec3 N = vec3(uv.x, -uv.y, sqrt(1.-r2));
      N = normalize(floor(N*2.6+.5)/2.6 + N*.35);
      float lamb = max(dot(N, normalize(vec3(-.4,.6,.8))), 0.), sh = .42 + .58*lamb;
      vec3 c;
      if(uTheme < .5){
        // escuro: pontos de luz; urucum #ff6a3d e âmbar #ffc247 no calor, violeta no rastro
        vec3 urucum = vec3(1.,.416,.239), amber = vec3(1.,.761,.278);
        vec3 heat = mix(urucum, amber, clamp(vSeed*.8 + sh*.4 - .1, 0., 1.))*(1.05 + .35*sh);
        vec3 trail = mix(uAccent*1.55 + vec3(.08), urucum*1.1, smoothstep(.55, 1., vEx));
        c = mix(vColor*sh, heat, vWarm);
        c = mix(c, trail*(.75 + .45*sh), clamp(vEx*.8, 0., .85));
      } else {
        // claro: pontos de tinta; a sombra escurece e a luz clareia (sombreamento invertido)
        float tone = clamp(vLight*.65 + lamb*.35, 0., 1.);
        vec3 body = mix(uInk, mix(uInk, vec3(.96,.94,.90), .5), tone*.85);
        vec3 face = uAccent*(.85 + .3*tone);
        c = mix(body, face, vFace);
        c = mix(c, vec3(.851,.282,.122)*(.9 + .2*lamb), vWarm);        // urucum #d9481f
        c = mix(c, uAccent*(.8 + .35*lamb), clamp(vEx*.85, 0., .85));
      }
      gl_FragColor = vec4(c, 1.);
    }`;

  /* ---------------- motor ---------------- */
  function start() {
    const canvas = document.getElementById('holo');
    if (!canvas) return;
    const stage = document.getElementById('holo-stage') || canvas.parentElement;
    const warn = msg => { stage.dataset.holo = 'failed'; stage.classList.remove('is-live'); warnLog(msg); };
    const T = window.THREE;
    if (!T) { warn('three.js não está disponível.'); return; }

    // Sonda num canvas à parte: se faltar recurso, o canvas do palco fica intocado.
    const probe = document.createElement('canvas').getContext('webgl2');
    if (!probe) { warn('WebGL2 indisponível.'); return; }
    const canFloat = !!probe.getExtension('EXT_color_buffer_float'), canHalf = canFloat || !!probe.getExtension('EXT_color_buffer_half_float');
    probe.getExtension('WEBGL_lose_context')?.loseContext();
    if (!canHalf) { warn('sem textura float renderizável.'); return; }

    let renderer;
    try { renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance' }); }
    catch (_) { warn('não foi possível criar o contexto WebGL.'); return; }
    if (!renderer.capabilities.isWebGL2) { renderer.dispose(); warn('WebGL2 indisponível.'); return; }
    const gl = renderer.getContext();
    const rtOpts = type => ({ type, format: T.RGBAFormat, minFilter: T.NearestFilter, magFilter: T.NearestFilter, wrapS: T.ClampToEdgeWrapping, wrapT: T.ClampToEdgeWrapping, depthBuffer: false, stencilBuffer: false, generateMipmaps: false });
    const works = type => { const rt = new T.WebGLRenderTarget(2, 2, rtOpts(type)); renderer.setRenderTarget(rt); const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; renderer.setRenderTarget(null); rt.dispose(); return ok; };
    const simType = canFloat && works(T.FloatType) ? T.FloatType : works(T.HalfFloatType) ? T.HalfFloatType : null;
    if (simType === null) { renderer.dispose(); warn('sem textura float renderizável.'); return; }
    renderer.setClearColor(0x000000, 0);
    canvas.dataset.precision = simType === T.FloatType ? 'float' : 'half';
    stage.style.touchAction = 'pan-y';

    const mqSmall = window.matchMedia('(max-width: 760px)'), mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let tier = (mqSmall.matches || (navigator.hardwareConcurrency || 8) <= 4) ? 2 : 0, locked = false, reduced = mqReduce.matches;
    let data = buildData(T, TIERS[tier] ** 2);

    /* cena */
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(34, 1, .1, 100);
    camera.position.set(0, .35, 9.4); camera.lookAt(0, .1, 0);
    const root = new T.Group(), figure = new T.Group(); scene.add(root); root.add(figure);

    const U = {
      tOcto: { value: null }, tInfo: { value: null }, tLogo: { value: null }, tRand: { value: null }, tPos: { value: null }, tVel: { value: null },
      uTime: { value: 0 }, uMix: { value: 1 }, uFrom: { value: 0 }, uTo: { value: 0 }, uIntro: { value: reduced ? 1 : 0 },
      uDt: { value: .016 }, uK: { value: 24 }, uC: { value: 2 * .52 * Math.sqrt(24) }, uAmb: { value: .32 },
      uMouseS: { value: 0 }, uMouseR: { value: .55 }, uMouseSp: { value: 0 },
      uRayO: { value: new T.Vector3(0, 0, 50) }, uRayD: { value: new T.Vector3(0, 0, -1) }, uMouseV: { value: new T.Vector3() },
      uDpr: { value: 1 }, uSize: { value: 30 },
      uInk: { value: new T.Color(0xf5eee2) }, uAccent: { value: new T.Color(0x6a35e8) }, uTheme: { value: 0 }
    };
    const simMat = (frag, defines) => new T.ShaderMaterial({ uniforms: U, vertexShader: SIM_VERT, fragmentShader: frag, defines: defines || {}, depthTest: false, depthWrite: false });
    const matVel = simMat(SIM_VEL), matSnap = simMat(SIM_VEL, { SNAP: 1 }), matPos = simMat(SIM_POS);
    const copyU = { tSrc: { value: null }, uSrc: { value: 1 }, uDst: { value: 1 } };
    const matCopy = new T.ShaderMaterial({ uniforms: copyU, vertexShader: SIM_VERT, fragmentShader: SIM_COPY, depthTest: false, depthWrite: false });
    const simScene = new T.Scene(), simCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new T.Mesh(new T.PlaneGeometry(2, 2), matVel);
    quad.frustumCulled = false; simScene.add(quad);
    const pass = (mat, rt) => { quad.material = mat; renderer.setRenderTarget(rt); renderer.render(simScene, simCam); };

    const drawMat = new T.ShaderMaterial({ uniforms: U, vertexShader: DRAW_VERT, fragmentShader: DRAW_FRAG, depthTest: true, depthWrite: true });
    const points = new T.Points(new T.BufferGeometry(), drawMat); points.frustumCulled = false; figure.add(points);

    let pos = null, vel = null, texs = [];
    const dataTex = (arr, s) => { const t = new T.DataTexture(arr.subarray(0, s * s * 4), s, s, T.RGBAFormat, T.FloatType); t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; return t; };

    function buildTier(next) {
      const s = TIERS[next], n = s * s, old = pos && { pos, vel, s: TIERS[tier] };
      texs.forEach(t => t.dispose());
      texs = [dataTex(data.octo, s), dataTex(data.info, s), dataTex(data.logo, s), dataTex(data.rand, s)];
      [U.tOcto.value, U.tInfo.value, U.tLogo.value, U.tRand.value] = texs;
      pos = [new T.WebGLRenderTarget(s, s, rtOpts(simType)), new T.WebGLRenderTarget(s, s, rtOpts(simType))];
      vel = [new T.WebGLRenderTarget(s, s, rtOpts(simType)), new T.WebGLRenderTarget(s, s, rtOpts(simType))];
      if (old && old.s < s) { [...old.pos, ...old.vel].forEach(rt => rt.dispose()); }
      if (old && old.s >= s) {
        copyU.uSrc.value = old.s; copyU.uDst.value = s;
        copyU.tSrc.value = old.pos[0].texture; pass(matCopy, pos[0]);
        copyU.tSrc.value = old.vel[0].texture; pass(matCopy, vel[0]);
        [...old.pos, ...old.vel].forEach(rt => rt.dispose());
      } else {
        pass(matSnap, pos[0]);
        renderer.setRenderTarget(vel[0]); renderer.clear(true, false, false);
      }
      renderer.setRenderTarget(null);
      const ref = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { ref[i * 3] = (i % s + .5) / s; ref[i * 3 + 1] = (Math.floor(i / s) + .5) / s; }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(ref, 3));
      g.setAttribute('aN', new T.BufferAttribute(data.aN.subarray(0, n * 3), 3));
      g.setAttribute('aLN', new T.BufferAttribute(data.aLN.subarray(0, n * 3), 3));
      g.setAttribute('aCol', new T.BufferAttribute(data.aCol.subarray(0, n * 3), 3));
      points.geometry.dispose(); points.geometry = g;
      U.tPos.value = pos[0].texture; U.tVel.value = vel[0].texture;
      tier = next; U.uSize.value = 30 * Math.pow(16000 / n, .3);
      canvas.dataset.particles = String(n); canvas.dataset.tier = String(next);
    }

    /* projetor: anéis de luz e parede de pontos */
    const ringMats = [];
    const ringArcs = (y, radius, gap, op) => {
      const grp = new T.Group();
      for (const s of [0, Math.PI]) for (const [tube, o, glow] of [[.02, op, false], [.09, op * .14, true]]) {
        const mat = new T.MeshBasicMaterial({ color: 0xf3e8ff, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false });
        mat.userData = { base: o, glow }; ringMats.push(mat);
        const m = new T.Mesh(new T.TorusGeometry(radius, tube, 6, 64, Math.PI - gap), mat);
        m.rotation.x = Math.PI / 2; m.rotation.z = s + gap / 2; m.position.y = y; grp.add(m);
      }
      return grp;
    };
    root.add(ringArcs(-2.25, 2.05, .26, 1)); root.add(ringArcs(2.85, 2.05, .26, .8));
    let ws = 77; const wr = () => { ws = (Math.imul(ws, 1664525) + 1013904223) >>> 0; return ws / 4294967296; };
    const wallCount = mqSmall.matches ? 700 : 1400, wall = new Float32Array(wallCount * 3);
    for (let i = 0; i < wallCount; i++) { const a = wr() * Math.PI * 2; wall[i * 3] = Math.cos(a) * 2.25; wall[i * 3 + 1] = (wr() - .5) * 5.6 + .3; wall[i * 3 + 2] = Math.sin(a) * 2.25; }
    const wg = new T.BufferGeometry(); wg.setAttribute('position', new T.BufferAttribute(wall, 3));
    const wallMat = new T.PointsMaterial({ color: 0xd9c9ff, size: .03, transparent: true, opacity: .4, blending: T.AdditiveBlending, depthWrite: false });
    root.add(new T.Points(wg, wallMat));

    /* tema: claro ou escuro, lido do <html> (data-theme) ou do sistema; troca só cores e materiais */
    const mqDark = window.matchMedia('(prefers-color-scheme: dark)'); // sem preferência = claro, como o CSS da página
    const cssColor = (name, fallback) => {
      const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
      const c = new T.Color(fallback);
      if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v) || /^(rgb|hsl)a?\(/i.test(v)) c.setStyle(v); // outros formatos: fica o padrão
      return c;
    };
    function applyTheme() {
      const t = document.documentElement.dataset.theme, light = t === 'light' || (t !== 'dark' && !mqDark.matches);
      U.uTheme.value = light ? 1 : 0;
      U.uInk.value.copy(cssColor('--holo-ink', light ? '#1b1d33' : '#f5eee2'));
      U.uAccent.value.copy(cssColor('--holo-accent', '#6a35e8'));
      for (const m of ringMats) {
        if (light) { m.color.copy(m.userData.glow ? U.uAccent.value : U.uAccent.value.clone().lerp(U.uInk.value, .35)); m.opacity = m.userData.base * (m.userData.glow ? .5 : .55); m.blending = T.NormalBlending; }
        else { m.color.set(0xf3e8ff); m.opacity = m.userData.base; m.blending = T.AdditiveBlending; }
        m.needsUpdate = true;
      }
      if (light) { wallMat.color.copy(U.uInk.value); wallMat.opacity = .22; wallMat.blending = T.NormalBlending; }
      else { wallMat.color.set(0xd9c9ff); wallMat.opacity = .4; wallMat.blending = T.AdditiveBlending; }
      wallMat.needsUpdate = true;
      canvas.dataset.theme = light ? 'light' : 'dark';
    }
    applyTheme();
    new MutationObserver(() => { applyTheme(); if (!running) draw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
    mqDark.addEventListener?.('change', () => { applyTheme(); if (!running) draw(); });

    /* ponteiro: lido em todo pointermove; suavizado e derivado por quadro */
    const ptr = { ndc: new T.Vector2(), has: false, inside: false, fresh: true };
    const raycaster = new T.Raycaster(), plane = new T.Plane(), hit = new T.Vector3(), sm = new T.Vector3(), prev = new T.Vector3(), vSm = new T.Vector3(), inst = new T.Vector3();
    const camDir = new T.Vector3(), center = new T.Vector3(), inv = new T.Matrix4(), invRot = new T.Matrix3(), tmp = new T.Vector3();
    let mouseS = 0, yaw = 0, drag = null;
    const readPointer = e => {
      const r = canvas.getBoundingClientRect(); if (!r.width) return;
      ptr.ndc.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ptr.has = true;
    };
    stage.addEventListener('pointermove', e => {
      readPointer(e); ptr.inside = true;
      if (drag && e.pointerId === drag.id) { yaw += (e.clientX - drag.x) * .008; drag.x = e.clientX; if (!running) draw(); }
    }, { passive: true });
    stage.addEventListener('pointerenter', e => { readPointer(e); ptr.inside = true; ptr.fresh = true; }, { passive: true });
    stage.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch' || !drag) ptr.inside = false; }, { passive: true });
    stage.addEventListener('pointerdown', e => {
      if (e.target.closest('button, a, input, select, textarea')) return;
      readPointer(e); ptr.inside = true;
      if (e.pointerType === 'touch') { ptr.fresh = true; return; }
      drag = { id: e.pointerId, x: e.clientX }; stage.setPointerCapture?.(e.pointerId);
    });
    const release = e => { if (drag && e.pointerId === drag.id) drag = null; if (e.pointerType === 'touch') ptr.inside = false; };
    stage.addEventListener('pointerup', release); stage.addEventListener('pointercancel', release);

    function updatePointer(dt) {
      figure.getWorldPosition(center); camera.getWorldDirection(camDir); plane.setFromNormalAndCoplanarPoint(camDir, center);
      if (ptr.has) {
        raycaster.setFromCamera(ptr.ndc, camera);
        if (raycaster.ray.intersectPlane(plane, hit)) {
          if (ptr.fresh) { sm.copy(hit); prev.copy(hit); vSm.set(0, 0, 0); ptr.fresh = false; }
          sm.lerp(hit, 1 - Math.exp(-dt * 22));
          inst.subVectors(sm, prev).divideScalar(Math.max(dt, 1e-3)); prev.copy(sm);
          vSm.lerp(inst, 1 - Math.exp(-dt * 14));
        }
      }
      if (!ptr.inside) vSm.multiplyScalar(Math.exp(-dt * 4));
      const goal = ptr.inside && ptr.has ? (drag ? .3 : 1) : 0;
      mouseS += (goal - mouseS) * (1 - Math.exp(-dt * (goal > mouseS ? 8 : 3.5)));
      inv.copy(figure.matrixWorld).invert(); invRot.setFromMatrix4(inv);
      U.uRayO.value.copy(camera.position).applyMatrix4(inv);
      U.uRayD.value.copy(tmp.copy(sm).applyMatrix4(inv)).sub(U.uRayO.value).normalize();
      U.uMouseV.value.copy(vSm).applyMatrix3(invRot);
      U.uMouseS.value = mouseS; U.uMouseSp.value = Math.min(vSm.length() / 2.5, 2.4);
    }

    /* formas: polvo e logo */
    const buttons = [...document.querySelectorAll('[data-pose]')];
    let current = 0, morphStart = INTRO - MORPH, lastManual = -1e9, clock = 0, sway = 0;
    const markButtons = () => { buttons.forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.pose) === current))); canvas.dataset.holoPose = String(current); };
    function setPose(id, manual) {
      id = Number(id) === 1 ? 1 : 0;
      if (manual) lastManual = clock;
      if (id === current && clock - morphStart > MORPH) return;
      U.uFrom.value = current; U.uTo.value = id; current = id; morphStart = clock;
      markButtons();
      if (reduced) { U.uMix.value = 1; U.uFrom.value = id; snapAll(); draw(); }
    }
    // Botões dentro do palco: a página avisa pelo evento "holo:pose" (detail = número ou { pose }).
    // Botões fora do palco (página de teste, por exemplo) são ouvidos direto. Assim a troca não se repete.
    stage.addEventListener('holo:pose', e => { const d = e.detail; setPose(d && typeof d === 'object' ? d.pose : d, true); });
    buttons.filter(b => !stage.contains(b)).forEach(b => b.addEventListener('click', () => setPose(b.dataset.pose, true)));
    document.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      if (!stage.matches(':hover') && !stage.contains(document.activeElement)) return;
      e.preventDefault(); setPose((current + 1) % 2, true);
    });

    function resize() {
      const r = stage.getBoundingClientRect(); if (!r.width || !r.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      U.uDpr.value = dpr * Math.min(1.35, Math.max(.75, r.height / 620));
      renderer.setPixelRatio(dpr); renderer.setSize(r.width, r.height, false);
      camera.aspect = r.width / r.height; camera.updateProjectionMatrix(); frame3d();
      if (!running) draw();
    }
    // Enquadramento: procura a menor distância em que os dois anéis do projetor cabem inteiros
    // (com folga de 6%), para qualquer razão de aspecto do palco.
    const ringPts = []; for (const y of [-2.25, 2.85]) for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; ringPts.push(new T.Vector3(Math.cos(a) * 2.16, y, Math.sin(a) * 2.16)); }
    const pv = new T.Vector3();
    function placeCam(d) { camera.position.set(0, .3 + d * .027, d); camera.lookAt(0, .3, 0); camera.updateMatrixWorld(); }
    function fits(d) { placeCam(d); for (const p of ringPts) { pv.copy(p).project(camera); if (Math.abs(pv.x) > .94 || Math.abs(pv.y) > .94) return false; } return true; }
    function frame3d() {
      let lo = 6, hi = 40;
      for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (fits(m)) hi = m; else lo = m; }
      placeCam(hi); canvas.dataset.camera = hi.toFixed(2);
    }
    canvas.style.width = '100%'; canvas.style.height = '100%';

    function place() {
      root.rotation.y = (reduced ? 0 : Math.sin(sway * .38) * .62) + yaw;
      figure.position.y = reduced ? 0 : Math.sin(U.uTime.value * .8) * .05;
      scene.updateMatrixWorld();
    }
    // Quadro parado antes da intro começar: esconde os pontos (estão todos no projetor) e mostra só os anéis.
    function draw() { place(); points.visible = !(clock === 0 && !introSkipped && !reduced); renderer.setRenderTarget(null); renderer.render(scene, camera); points.visible = true; }
    // Se o palco começa fora da tela, a intro não toca: a forma já aparece pronta quando ele entrar.
    let introSkipped = false;
    function skipIntro() { if (introSkipped || reduced || clock > 0) return; introSkipped = true; U.uIntro.value = 1; U.uMix.value = 1; morphStart = -MORPH; snapAll(); canvas.dataset.intro = 'skipped'; }
    function snapAll() { pass(matSnap, pos[0]); renderer.setRenderTarget(vel[0]); renderer.clear(true, false, false); renderer.setRenderTarget(null); U.tPos.value = pos[0].texture; U.tVel.value = vel[0].texture; }

    function step(dt) {
      U.uDt.value = dt;
      U.tPos.value = pos[0].texture; U.tVel.value = vel[0].texture; pass(matVel, vel[1]);
      U.tVel.value = vel[1].texture; pass(matPos, pos[1]);
      pos.reverse(); vel.reverse();
      U.tPos.value = pos[0].texture; U.tVel.value = vel[0].texture;
      renderer.setRenderTarget(null);
    }

    /* laço: só com o palco visível, aba ativa e sem movimento reduzido */
    // Com IntersectionObserver, o laço só começa depois da primeira resposta dele.
    let visible = !('IntersectionObserver' in window), running = false, raf = 0, last = 0, win = { sum: 0, n: 0, t: 0, warm: true };
    function frame(now) {
      raf = 0; if (!running) return; raf = requestAnimationFrame(frame);
      const real = now - last; last = now;
      const dt = Math.min(Math.max(real, 1), 33) / 1000;
      clock += dt * 1000; U.uTime.value = clock / 1000;
      U.uIntro.value = introSkipped ? 1 : Math.min(1, clock / INTRO);
      if (U.uIntro.value >= 1 && clock - morphStart > MORPH + HOLD && clock - lastManual > HOLD * 1.6) setPose((current + 1) % 2, false);
      U.uMix.value = Math.min(1, (clock - morphStart) / MORPH);
      if (!drag) sway += dt;
      place(); updatePointer(dt); step(dt); renderer.render(scene, camera);
      if (real < 250) { win.sum += real; win.n++; win.t += real; }
      if (win.t >= 2000) {
        const avg = win.sum / win.n; canvas.dataset.frameMs = avg.toFixed(1);
        if (!win.warm && !locked && avg > 22 && tier < TIERS.length - 1) { buildTier(tier + 1); win.warm = true; }
        else win.warm = false;
        win.sum = win.n = win.t = 0;
      }
    }
    function sync() {
      const want = visible && !document.hidden && !reduced;
      if (want && !running) { running = true; last = performance.now(); win = { sum: 0, n: 0, t: 0, warm: true }; ptr.fresh = true; raf = requestAnimationFrame(frame); }
      else if (!want && running) { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }
    }
    function applyReduced() {
      reduced = mqReduce.matches;
      if (reduced) { U.uIntro.value = 1; U.uMix.value = 1; U.uFrom.value = U.uTo.value = current; U.uTime.value = 0; mouseS = U.uMouseS.value = 0; snapAll(); }
      sync(); if (!running) draw();
    }

    buildTier(tier);
    U.tPos.value = pos[0].texture; U.tVel.value = vel[0].texture;
    markButtons();
    new ResizeObserver(resize).observe(stage); resize();
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; if (!visible) { skipIntro(); draw(); } sync(); }).observe(stage);
    document.addEventListener('visibilitychange', sync);
    mqReduce.addEventListener?.('change', applyReduced);
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); running = false; if (raf) cancelAnimationFrame(raf); raf = 0; visible = false; console.warn('[holo] o navegador descartou o contexto gráfico; animação parada.'); });
    if (reduced) applyReduced(); else sync();
    stage.dataset.holo = 'ready'; stage.classList.add('is-live');

    window.ohtoHolo = {
      setPose: id => setPose(id, true),
      // quality() informa; quality(0|1|2) fixa o degrau (150k/90k/40k) e desliga o ajuste automático; quality('auto') religa.
      quality(level) {
        if (level === 'auto') locked = false;
        else if (level !== undefined) { const t = Math.max(0, Math.min(TIERS.length - 1, level | 0)); locked = true;
          if (TIERS[t] ** 2 > data.n) { // subir de degrau: gera as formas no tamanho maior e recomeça das posições-alvo
            data = buildData(T, TIERS[t] ** 2); [...pos, ...vel].forEach(rt => rt.dispose()); pos = vel = null; buildTier(t);
            U.tPos.value = pos[0].texture; U.tVel.value = vel[0].texture; if (!running) draw();
          } else if (t !== tier) { buildTier(t); if (!running) draw(); } }
        return { tier, particles: TIERS[tier] ** 2, auto: !locked, frameMs: Number(canvas.dataset.frameMs) || null, precision: canvas.dataset.precision };
      }
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();

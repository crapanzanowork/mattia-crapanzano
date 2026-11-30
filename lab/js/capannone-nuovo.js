// Capannone della nuova pianta (approvata il 30/11/2026, _Lavori in corso/Prova lab 3D Higgsfield/pianta-nuova):
// edificio 40 x 20 m (In luce a sinistra, atrio al centro, In soccorso a destra) + garage 10 x 12 m annesso a destra in fondo.
// Coordinate in metri: x da -20 (sinistra) a 20 (destra), z da -10 (fondo) a 10 (ingresso), y in alto.
// Solo l'edificio (pavimenti, pareti, finestre, passaggi, soffitto, luci): gli arredi si aggiungono dopo, zona per zona.
import * as THREE from 'three';

export const PIANTA = {
  W: 46, D: 26, H: 9,                       // allargato il 30/11: In luce e In soccorso 17,5 m, tutto 6 m più profondo
  luce: [-23, -5.5], atrio: [-5.5, 5.5], soccorso: [5.5, 23],
  garage: { x: [23, 33], z: [-11, -1.5], h: 6 },   // profondo 9,5 m come il garage di prima: i mezzi e gli attrezzi ci stanno uguali
  passaggio: [-2, 2], hPassaggio: 4,          // varchi atrio -> ali (z)
  cinema: [-5, 1.5], limbo: { x: -15.5, z: 6 },  // dove la parete sinistra e la facciata non hanno finestre (telo del cinema, fondale del limbo)
  ingresso: [-2.5, 2.5], hIngresso: 5,        // saracinesca sulla facciata (x)
  portaGarage: [-10, -6.5], hPortaGarage: 3.2, // da In cura al garage (z, sul muro x = 23)
  finestra: { davanzale: 1, alto: 3.2, larga: 2, passo: 4, margine: 1.5 },
};

export function capannone(scene, { tl, mobile = false, sole: conSole = true }) {
  const P = PIANTA, { W, D, H } = P, X0 = -W / 2, X1 = W / 2, Z0 = -D / 2, Z1 = D / 2;
  const TM = f => mobile ? f.replace(/^tex\//, 'tex-mobile/') : f;
  const T = (f, rep = [1, 1], srgb = true) => { const t = tl.load(TM(f)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const pbr = (n, rep, extra = {}) => new THREE.MeshStandardMaterial(mobile ? { map: T(`tex/${n}_diffuse.jpg`, rep), ...extra } : { map: T(`tex/${n}_diffuse.jpg`, rep), normalMap: T(`tex/${n}_nor_gl.jpg`, rep, false), roughnessMap: T(`tex/${n}_rough.jpg`, rep, false), ...extra });
  const sporco = T('tex/hf_sporco_pareti.jpg', [1, 1], false);
  // lo sporco scurisce anche la luce diretta (di serie l'aoMap tocca solo quella d'ambiente)
  const conSporco = m => { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <aomap_fragment>', '#include <aomap_fragment>\n#ifdef USE_AOMAP\nreflectedLight.directDiffuse *= ambientOcclusion; reflectedLight.directSpecular *= ambientOcclusion;\n#endif'); }; m.customProgramCacheKey = () => 'sporco'; return m; };

  const M = {
    lamiera: pbr('corrugated_iron_02', [1, 1], { color: 0x9a9ea5, metalness: .3, roughness: 1 }),
    esterno: pbr('corrugated_iron_02', [1, 1], { color: 0xf2f3f4, metalness: .1, roughness: .6 }),   // pannelli coibentati grigio chiaro, nervature orizzontali
    zoccolo: pbr('hangar_concrete_floor', [10, .5], { color: 0x7d7c79, roughness: 1 }),
    soffitto: new THREE.MeshStandardMaterial({ color: 0x17181b, roughness: .9 }),
    acciaio: new THREE.MeshStandardMaterial({ color: 0x1b1c1f, metalness: .8, roughness: .42 }),
    telaio: new THREE.MeshStandardMaterial({ color: 0x232427, metalness: .6, roughness: .5 }),
    vetro: new THREE.MeshPhysicalMaterial({ color: 0xcfe0ee, roughness: .05, transmission: .9, transparent: true, opacity: .25, depthWrite: false }),
    led: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xf3f6ff, emissiveIntensity: 3 }),
    asfalto: pbr('asphalt_floor', [60, 60], { color: 0x55575b, roughness: .95 }),
    portone: pbr('painted_metal_shutter', [2, 1.4], { color: 0x3b3e44, metalness: .6, roughness: 1 }),
  };
  const out = { M, luci: { led: [], sole: null } };
  const mesh = (geo, mat, x, y, z, ry = 0, cast = true, recv = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = cast; m.receiveShadow = recv; scene.add(m); return m; };
  const box = (w, h, d, mat, x, y, z, ry = 0, cast = true) => mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z, ry, cast);
  // lamiera ripetuta in base alla misura (1 ripetizione ogni 2,4 m) con lo sporco (una ripetizione ogni ~9 m)
  const matParete = (w, h, base = M.lamiera) => { const m = base.clone(); const orizz = base === M.esterno; ['map', 'normalMap', 'roughnessMap'].forEach(k => { if (m[k]) { m[k] = m[k].clone(); if (orizz) { m[k].rotation = Math.PI / 2; m[k].repeat.set(h / 1.2, w / 2.4); } else m[k].repeat.set(w / 2.4, h / 2.4); m[k].needsUpdate = true; } });
    m.aoMap = sporco.clone(); m.aoMap.repeat.set(Math.max(1, Math.round(w / 9)), 1); m.aoMap.needsUpdate = true; m.aoMapIntensity = .85; return conSporco(m); };

  // ---------------------------------------------------------------- pavimenti: cemento da studio a sinistra e al centro, d'officina a destra e nel garage
  const piano = (x0, x1, z0, z1, mat) => { const m = mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), mat, (x0 + x1) / 2, 0, (z0 + z1) / 2, 0, false, true); m.rotation.x = -Math.PI / 2; return m; };
  const pav = (f, w, d) => new THREE.MeshStandardMaterial({ map: T(f, [w / 12, d / 12]), ...(mobile ? {} : { normalMap: T('tex/smooth_concrete_floor_nor_gl.jpg', [w / 3.8, d / 3.8], false), roughnessMap: T('tex/smooth_concrete_floor_rough.jpg', [w / 3.8, d / 3.8], false), normalScale: new THREE.Vector2(.4, .4) }), roughness: .55, envMapIntensity: 1.25 });
  out.pavimenti = {
    studio: piano(X0, P.soccorso[0], Z0, Z1, pav('tex/hf_pavimento_studio.jpg', 25.5, D)),
    officina: piano(P.soccorso[0], X1, Z0, Z1, pav('tex/hf_pavimento_officina.jpg', 14.5, D)),
    garage: piano(P.garage.x[0], P.garage.x[1], P.garage.z[0], P.garage.z[1], pbr('hangar_concrete_floor', [3, 3.6], { color: 0x8a8884, roughness: .9 })),
  };
  piano(-80, 80, -80, 80, M.asfalto).position.y = -.02;
  // ombre di contatto calcolate in Blender su tutta la pianta (blender/ombre-pavimento.py -> tex/ombre_nuova.jpg, rettangolo x -23..33, z -13..13):
  // ogni pavimento ne usa il suo pezzo. Si rifanno se si spostano gli arredi.
  const OB = [-23, 33, -13, 13];
  const ombre = (m, x0, x1, z0, z1) => { const t = T('tex/ombre_nuova.jpg', [1, 1], false); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    t.repeat.set((x1 - x0) / (OB[1] - OB[0]), (z1 - z0) / (OB[3] - OB[2])); t.offset.set((x0 - OB[0]) / (OB[1] - OB[0]), (OB[3] - z1) / (OB[3] - OB[2]));
    m.material.aoMap = t; m.material.aoMapIntensity = 1; conSporco(m.material); m.material.customProgramCacheKey = () => 'pavimento-ombre'; m.material.needsUpdate = true; };
  ombre(out.pavimenti.studio, X0, P.soccorso[0], Z0, Z1); ombre(out.pavimenti.officina, P.soccorso[0], X1, Z0, Z1); ombre(out.pavimenti.garage, P.garage.x[0], P.garage.x[1], P.garage.z[0], P.garage.z[1]);

  // ---------------------------------------------------------------- muri: un muro è una lastra con dei buchi (finestre, passaggi, porte)
  // muro lungo l'asse "u" da u0 a u1; fori = [[a, b, y0, y1], ...] in coordinate u
  function muro({ u0, u1, h, fori = [], asse, fisso, spessore = .25, esterno = false, finestre = false }) {
    const pezzi = []; const xs = [u0, u1, ...fori.flatMap(f => [f[0], f[1]])].sort((a, b) => a - b);
    for (let i = 0; i < xs.length - 1; i++) {
      const a = xs[i], b = xs[i + 1]; if (b - a < 1e-3) continue; const c = (a + b) / 2;
      const buchi = fori.filter(f => f[0] <= c && c <= f[1]).map(f => [f[2], f[3]]).sort((p, q) => p[0] - q[0]);
      let y = 0; for (const [y0, y1] of buchi) { if (y0 > y) pezzi.push([a, b, y, y0]); y = Math.max(y, y1); } if (y < h) pezzi.push([a, b, y, h]);
    }
    for (const [a, b, y0, y1] of pezzi) {
      const w = b - a, hh = y1 - y0, c = (a + b) / 2;
      const m = asse === 'x' ? box(w, hh, spessore, matParete(w, hh), c, (y0 + y1) / 2, fisso) : box(spessore, hh, w, matParete(w, hh), fisso, (y0 + y1) / 2, c);
      m.material = [m.material, m.material, m.material, m.material, m.material, m.material];
    }
    if (esterno) for (const [a, b, y0, y1] of pezzi) {   // rivestimento esterno più scuro
      const w = b - a, hh = y1 - y0, c = (a + b) / 2, s = esterno * (spessore / 2 + .01);
      const p = asse === 'x' ? mesh(new THREE.PlaneGeometry(w, hh), matParete(w, hh, M.esterno), c, (y0 + y1) / 2, fisso + s, s > 0 ? 0 : Math.PI) : mesh(new THREE.PlaneGeometry(w, hh), matParete(w, hh, M.esterno), fisso + s, (y0 + y1) / 2, c, s > 0 ? Math.PI / 2 : -Math.PI / 2);
    }
    for (const f of fori) if (f[4] === 'finestra') finestra(asse, fisso, f[0], f[1], f[2], f[3], spessore);
  }
  function finestra(asse, fisso, a, b, y0, y1, sp) {   // telaio in acciaio, montante centrale e vetro
    const w = b - a, c = (a + b) / 2, add = (lx, ly, lz, px, py) => asse === 'x' ? box(lx, ly, lz, M.telaio, px, py, fisso, 0, false) : box(lz, ly, lx, M.telaio, fisso, py, px, 0, false);
    add(w, .08, sp + .04, c, y0 + .04); add(w, .08, sp + .04, c, y1 - .04); add(.08, y1 - y0, sp + .04, a + .04, (y0 + y1) / 2); add(.08, y1 - y0, sp + .04, b - .04, (y0 + y1) / 2);
    add(.05, y1 - y0, sp + .02, c, (y0 + y1) / 2); add(w, .05, sp + .02, c, y0 + (y1 - y0) * .62);
    const v = asse === 'x' ? mesh(new THREE.PlaneGeometry(w, y1 - y0), M.vetro, c, (y0 + y1) / 2, fisso, 0, false, false) : mesh(new THREE.PlaneGeometry(w, y1 - y0), M.vetro, fisso, (y0 + y1) / 2, c, Math.PI / 2, false, false);
    v.renderOrder = 2;
  }
  // finestre da 2 m centrate in ogni tratto tra due incroci, ad almeno 1,5 m dagli angoli
  const F = P.finestra;
  const fila = (u0, u1) => { const L = u1 - u0 - 2 * F.margine, n = Math.max(0, Math.floor((L + (F.passo - F.larga)) / F.passo)); if (!n) return [];
    const tot = n * F.larga + (n - 1) * (F.passo - F.larga), s = u0 + (u1 - u0 - tot) / 2; return Array.from({ length: n }, (_, i) => [s + i * F.passo, s + i * F.passo + F.larga, F.davanzale, F.alto, 'finestra']); };
  const [L0, L1] = P.luce, [S0] = P.soccorso, G = P.garage;

  // fondo (z = -10): finestre in In luce e In soccorso, niente dietro lo schermo dell'atrio
  muro({ u0: X0, u1: X1, h: H, asse: 'x', fisso: Z0 - .125, esterno: -1, fori: [...fila(L0, L1), ...fila(S0, X1)] });
  // sinistra: finestre nel tratto della scrivania e tra il cinema e il limbo (niente dietro il telo né sul fondale)
  muro({ u0: Z0, u1: Z1, h: H, asse: 'z', fisso: X0 - .125, esterno: -1, fori: [...fila(Z0, P.cinema[0]), ...fila(P.cinema[1], P.limbo.z)] });
  // destra di In soccorso: porta per il garage in fondo, finestre nel tratto davanti
  muro({ u0: Z0, u1: Z1, h: H, asse: 'z', fisso: X1 + .125, esterno: 1, fori: [[P.portaGarage[0], P.portaGarage[1], 0, P.hPortaGarage], ...fila(G.z[1], Z1)] });
  // facciata: ingresso al centro, finestre davanti a In soccorso; a sinistra il murale (niente finestre)
  muro({ u0: X0, u1: X1, h: H, asse: 'x', fisso: Z1 + .125, esterno: 1, fori: [[P.ingresso[0], P.ingresso[1], 0, P.hIngresso], ...fila(S0, X1)] });
  // pareti tra atrio e ali, a tutta altezza, con il passaggio di 4 m
  for (const x of [L1, S0]) muro({ u0: Z0, u1: Z1, h: H, asse: 'z', fisso: x, spessore: .2, fori: [[P.passaggio[0], P.passaggio[1], 0, P.hPassaggio]] });
  // garage: fondo, lato esterno con finestre, davanti con due portoni da 3,5 m
  muro({ u0: G.x[0], u1: G.x[1], h: G.h, asse: 'x', fisso: G.z[0] - .125, esterno: -1, fori: fila(G.x[0], G.x[1]) });
  muro({ u0: G.z[0], u1: G.z[1], h: G.h, asse: 'z', fisso: G.x[1] + .125, esterno: 1, fori: fila(G.z[0], G.z[1]) });
  const portoni = [[23.3, 27.9], [28.1, 32.7]];   // davanti alle due corsie (vigili del fuoco 25,6 e ambulanza 30,4): i portoni sezionali sono sollevati
  muro({ u0: G.x[0], u1: G.x[1], h: G.h, asse: 'x', fisso: G.z[1] + .125, esterno: 1, fori: portoni.map(([a, b]) => [a, b, 0, 4.5]) });
  box(G.x[1] - G.x[0] + .5, .3, G.z[1] - G.z[0] + .5, M.soffitto, (G.x[0] + G.x[1]) / 2, G.h + .15, (G.z[0] + G.z[1]) / 2);

  // ---------------------------------------------------------------- esterno: zoccolo in cemento prefabbricato (1,2 m) e fascia di coronamento in alto
  const cemento = pbr('hangar_concrete_floor', [1, 1], { color: 0xb3afa8, roughness: .95 });
  const fascia = new THREE.MeshStandardMaterial({ color: 0x2d3033, metalness: .5, roughness: .45 });
  const giro = (x0, z0, x1, z1, h, y, sp, mat) => { const L = Math.hypot(x1 - x0, z1 - z0), m = mat.clone(); if (m.map) ['map', 'normalMap', 'roughnessMap'].forEach(k => { if (m[k]) { m[k] = m[k].clone(); m[k].repeat.set(L / 3, h / 3); } });
    const b = box(L, h, sp, m, (x0 + x1) / 2, y, (z0 + z1) / 2, -Math.atan2(z1 - z0, x1 - x0)); return b; };
  const perimetro = [[X0, Z0, X1, Z0, -1], [X0, Z0, X0, Z1, -1], [X0, Z1, P.ingresso[0], Z1, 1], [P.ingresso[1], Z1, X1, Z1, 1], [X1, G.z[1], X1, Z1, 1],
    [G.x[0], G.z[0], G.x[1], G.z[0], -1], [G.x[1], G.z[0], G.x[1], G.z[1], 1]];
  for (const [x0, z0, x1, z1, s] of perimetro) { const ox = z0 === z1 ? 0 : s * .29, oz = z0 === z1 ? s * .29 : 0;
    giro(x0 + ox, z0 + oz, x1 + ox, z1 + oz, 1.2, .6, .1, cemento); }
  for (const [x0, z0, x1, z1, s] of [[X0, Z0, X1, Z0, -1], [X0, Z0, X0, Z1, -1], [X0, Z1, X1, Z1, 1], [X1, G.z[1], X1, Z1, 1]]) { const ox = z0 === z1 ? 0 : s * .3, oz = z0 === z1 ? s * .3 : 0;
    giro(x0 + ox, z0 + oz, x1 + ox, z1 + oz, .55, H - .2, .14, fascia); }
  for (const [x0, z0, x1, z1, s] of [[G.x[0], G.z[0], G.x[1], G.z[0], -1], [G.x[1], G.z[0], G.x[1], G.z[1], 1], [G.x[0], G.z[1], G.x[1], G.z[1], 1]]) { const ox = z0 === z1 ? 0 : s * .3, oz = z0 === z1 ? s * .3 : 0;
    giro(x0 + ox, z0 + oz, x1 + ox, z1 + oz, .45, G.h - .15, .14, fascia); }
  // ---------------------------------------------------------------- tetto: soletta scura e travi in acciaio ogni 4 m
  box(W + .5, .3, D + .5, M.soffitto, 0, H + .15, 0);
  for (let x = X0 + 2; x < X1; x += 4) box(.3, .6, D, M.acciaio, x, H - .3, 0);
  for (const z of [-5, 0, 5]) box(W, .25, .2, M.acciaio, 0, H - .7, z);
  // zoccolo in cemento lungo i muri esterni
  box(W, .5, .05, M.zoccolo, 0, .25, Z0 + .03, 0, false); box(.05, .5, D, M.zoccolo, X0 + .03, .25, 0, 0, false);

  // ---------------------------------------------------------------- luci: file di LED lungo il capannone (come le plafoniere industriali) + sole dalle finestre
  for (const [x0, x1, n] of [[L0, L1, 3], [P.atrio[0], P.atrio[1], 2], [S0, X1, 3], [G.x[0], G.x[1], 2]]) {
    const zMin = x0 === G.x[0] ? G.z[0] + 1 : Z0 + 1.2, zMax = x0 === G.x[0] ? G.z[1] - 1 : Z1 - 1.2, y = x0 === G.x[0] ? G.h - .3 : 7;
    for (let i = 0; i < n; i++) {
      const x = x0 + (x1 - x0) * (i + .5) / n, len = zMax - zMin, zc = (zMin + zMax) / 2;
      mesh(new THREE.BoxGeometry(.12, .04, len), M.led, x, y, zc, 0, false, false);
      box(.03, H - y, .03, M.acciaio, x, (H + y) / 2, zMin + .5, 0, false); box(.03, H - y, .03, M.acciaio, x, (H + y) / 2, zMax - .5, 0, false);   // tiranti
      // sui telefoni una sola luce per zona (quella centrale, più larga e più forte): meno calcoli, stessa luce d'insieme
      if (!mobile || i === Math.floor(n / 2)) { const l = new THREE.RectAreaLight(0xf2f5ff, mobile ? 7 * n : 7, mobile ? (x1 - x0) * .6 : .5, len); l.position.set(mobile ? (x0 + x1) / 2 : x, y - .03, zc); l.rotation.x = -Math.PI / 2; scene.add(l); out.luci.led.push(l); }
    }
  }
  const cielo = new THREE.HemisphereLight(0xcfe0ff, 0x4a463f, .45); const sole = new THREE.DirectionalLight(0xfff1dc, 2.6); sole.position.set(-28, 30, 22); sole.target.position.set(0, 0, 0);
  if (conSole) scene.add(cielo, sole, sole.target);   // nel laboratorio sole e cielo li gestisce main.js (giorno e notte)
  sole.castShadow = true; sole.shadow.mapSize.set(mobile ? 2048 : 4096, mobile ? 2048 : 4096); const c = sole.shadow.camera; c.left = -36; c.right = 36; c.top = 26; c.bottom = -26; c.near = 5; c.far = 90; sole.shadow.bias = -.0004; sole.shadow.normalBias = .03;
  out.luci.sole = sole; out.luci.cielo = cielo;

  // ---------------------------------------------------------------- facciata: pensilina sopra l'ingresso (l'insegna sta sul tetto: insegnaTetto)
  box(P.ingresso[1] - P.ingresso[0] + 2.4, .14, 1.7, M.acciaio, 0, 5.55, Z1 + 1.1);
  mesh(new THREE.BoxGeometry(P.ingresso[1] - P.ingresso[0] + 2, .02, .06), M.led, 0, 5.47, Z1 + 1.8, 0, false, false);
  return out;
}

// Insegna sul tetto: logo e lettere scatolate (modelli/su-misura/insegna-tetto.glb, fatto da blender/insegna.py) su un telaio in acciaio,
// con le facce che si illuminano (il logo con il gradiente del brand) e un alone di luce sulla struttura dietro.
export async function insegnaTetto(scene, gltf, { scala = .82, y = PIANTA.H + .55, z = PIANTA.D / 2 - .6 } = {}) {
  const g = await gltf('modelli/su-misura/insegna-tetto.glb'); const o = g.scene;
  const metallo = new THREE.MeshStandardMaterial({ color: 0x1d1e22, metalness: .7, roughness: .35 });
  const bianco = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff4e6).multiplyScalar(1.8), toneMapped: false });
  const viola = new THREE.Color(0xc85cff).multiplyScalar(1.25), blu = new THREE.Color(0x6f80ff).multiplyScalar(1.25);   // poco sopra 1: si accende senza sbiadire nel bianco
  o.traverse(m => { if (!m.isMesh) return;
    if (m.name.startsWith('fianco')) { m.material = metallo; m.castShadow = true; return; }
    if (m.name === 'faccia_logo') {   // gradiente dall'alto (viola) al basso (blu), come nel logo
      const p = m.geometry.attributes.position; m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, c = new Float32Array(p.count * 3), t = new THREE.Color();
      for (let i = 0; i < p.count; i++) { t.copy(blu).lerp(viola, (b.max.z - p.getZ(i)) / (b.max.z - b.min.z)); c.set([t.r, t.g, t.b], i * 3); }   // nel modello l'alto del logo è verso -z (si raddrizza dopo)
      m.geometry.setAttribute('color', new THREE.BufferAttribute(c, 3)); m.material = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
    } else m.material = bianco;
  });
  o.rotation.x = Math.PI / 2;   // Blender le scrive distese: in piedi, con la faccia verso la strada
  o.scale.setScalar(scala); o.position.set(0, y + .25, z); scene.add(o); o.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(o), w = bb.max.x - bb.min.x, h = bb.max.y - bb.min.y;
  // telaio: due correnti orizzontali dietro le lettere e montanti fino al tetto
  const acc = new THREE.MeshStandardMaterial({ color: 0x18191c, metalness: .8, roughness: .45 });
  const tubo = (sx, sy, sz, px, py, pz) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), acc); m.position.set(px, py, pz); m.castShadow = true; scene.add(m); };
  for (const yy of [y + .25 + h * .2, y + .25 + h * .75]) tubo(w + .4, .1, .1, (bb.min.x + bb.max.x) / 2, yy, z - .12);
  for (let x = bb.min.x; x <= bb.max.x + .01; x += w / 6) { tubo(.1, h * .85 + .3, .1, x, y + (h * .85 + .3) / 2 - .05, z - .12); tubo(.08, .08, 1.4, x, y + .04, z - .7); }
  // alone: luce morbida riflessa sul telaio e nel cielo dietro le lettere
  const c = document.createElement('canvas'); c.width = c.height = 256; const x2 = c.getContext('2d');   // alone rotondo che sfuma a zero prima dei bordi (poi si allarga sul piano)
  const gr = x2.createRadialGradient(128, 128, 0, 128, 128, 126); gr.addColorStop(0, 'rgba(255,240,230,.55)'); gr.addColorStop(1, 'rgba(255,240,230,0)'); x2.fillStyle = gr; x2.fillRect(0, 0, 256, 256);
  const alone = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.25, h * 2.2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .35, toneMapped: false }));
  alone.position.set((bb.min.x + bb.max.x) / 2, (bb.min.y + bb.max.y) / 2, z - .25); scene.add(alone);
  const luce = new THREE.PointLight(0xffeedd, 6, 14, 1.6); luce.position.set(0, (bb.min.y + bb.max.y) / 2, z + 1.5); scene.add(luce);
  return { insegna: o, alone, luce };
}

// Murale sulla facciata, a sinistra dell'ingresso: soccorso in corda al tramonto (immagine generata con Higgsfield,
// modelli/higgsfield/texture/murale-soccorso.jpg), trasformata in vernice sul muro: bordi spruzzati e irregolari, colature,
// colori un po' sbiaditi dal sole, sporco del muro sopra e nervature dei pannelli che si vedono attraverso.
export function murale(scene, { tl, mobile = false, x0 = -21.6, larg = 15.4, y0 = 1.5, z = PIANTA.D / 2 + .262 } = {}) {
  const TM = f => mobile ? f.replace(/^tex\//, 'tex-mobile/') : f;
  const alto = larg * 576 / 1344, extra = 1.25;   // in basso c'è spazio per le colature
  const W = mobile ? 1024 : 2048, Hc = Math.round(W * (alto + extra) / larg), Hi = Math.round(W * alto / larg);
  const c = document.createElement('canvas'); c.width = W; c.height = Hc; const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  let seme = 11; const rnd = () => (seme = (seme * 16807) % 2147483647) / 2147483647;
  const img = new Image(); img.onload = () => {
    g.clearRect(0, 0, W, Hc);
    g.filter = 'saturate(.86) contrast(.94) brightness(.97)'; g.drawImage(img, 0, 0, W, Hi); g.filter = 'none';   // un po' sbiadito
    // maschera: macchia dai bordi irregolari, sfumata, con puntinato da bomboletta tutto intorno
    const m = document.createElement('canvas'); m.width = W; m.height = Hc; const k = m.getContext('2d');
    k.filter = `blur(${Math.round(W / 160)}px)`; k.fillStyle = '#fff'; k.beginPath();
    const pts = 90; for (let i = 0; i <= pts; i++) { const a = i / pts * Math.PI * 2, cx = W / 2, cy = Hi / 2;
      const ex = Math.cos(a), ey = Math.sin(a), sq = Math.pow(Math.abs(ex) ** 6 + Math.abs(ey) ** 6, -1 / 6);   // rettangolo con angoli arrotondati
      const r = .965 - rnd() * .05; k.lineTo(cx + ex * sq * W / 2 * r, cy + ey * sq * Hi / 2 * r); }
    k.closePath(); k.fill(); k.filter = 'none';
    for (let i = 0; i < 9000; i++) { const a = rnd() * Math.PI * 2, ex = Math.cos(a), ey = Math.sin(a), sq = Math.pow(Math.abs(ex) ** 6 + Math.abs(ey) ** 6, -1 / 6), d = .93 + rnd() * .1;
      k.globalAlpha = .4 + rnd() * .6; k.beginPath(); k.arc(W / 2 + ex * sq * W / 2 * d, Hi / 2 + ey * sq * Hi / 2 * d, 1 + rnd() * W / 900, 0, 7); k.fill(); }
    k.globalAlpha = 1;
    // colature: partono dal bordo basso del dipinto e scendono, col colore del punto da cui partono
    const base = g.getImageData(0, 0, W, Hi).data;
    for (let i = 0; i < 70; i++) { const x = Math.round(W * (.04 + rnd() * .92)), y = Math.round(Hi * (.55 + rnd() * .42)), o = (y * W + x) * 4, l = Hc * (.03 + rnd() * (y > Hi * .85 ? .2 : .08)), lw = W / 700 + rnd() * W / 450;
      const col = `rgb(${base[o]},${base[o + 1]},${base[o + 2]})`; g.strokeStyle = col; g.fillStyle = col; g.lineWidth = lw; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - .5) * 2, y + l); g.stroke(); g.beginPath(); g.arc(x, y + l, lw * .8, 0, 7); g.fill();
      k.lineWidth = lw; k.strokeStyle = '#fff'; k.beginPath(); k.moveTo(x, y); k.lineTo(x, y + l + lw); k.stroke(); }
    g.globalCompositeOperation = 'destination-in'; g.drawImage(m, 0, 0); g.globalCompositeOperation = 'source-over';
    tex.needsUpdate = true; };
  img.src = TM('tex/murale-soccorso.jpg');
  const altoTot = alto + extra;
  const mat = new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: .02, roughness: .7, metalness: .25, polygonOffset: true, polygonOffsetFactor: -2 });
  if (!mobile) { const n = tl.load('tex/corrugated_iron_02_nor_gl.jpg'); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.rotation = Math.PI / 2; n.repeat.set(altoTot / 1.2, larg / 2.4); mat.normalMap = n; }
  const sp = tl.load(TM('tex/hf_sporco_pareti.jpg')); sp.wrapS = sp.wrapT = THREE.RepeatWrapping; mat.aoMap = sp; mat.aoMapIntensity = .7;   // lo sporco del muro passa sopra la vernice
  mat.onBeforeCompile = s2 => { s2.fragmentShader = s2.fragmentShader.replace('#include <aomap_fragment>', '#include <aomap_fragment>\n#ifdef USE_AOMAP\nreflectedLight.directDiffuse *= ambientOcclusion;\n#endif'); }; mat.customProgramCacheKey = () => 'murale';
  const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, altoTot), mat);
  m.position.set(x0 + larg / 2, y0 + alto - altoTot / 2, z); m.receiveShadow = true; scene.add(m); return m;
}

// Relato 3D: Endurance e Shackleton, 1915. Tomadas casadas com os eventos (E.*).
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda, v3, texCanvas } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';
import * as O from '/motor3d/objetos.js';

const vis = (o, v) => { o.visible = v; };
const poe = (obj, pai) => { if (obj.parent !== pai) pai.add(obj); };
const MB = (c, o = {}) => new T.MeshBasicMaterial({ color: c, ...o });
const dummy = new T.Group();
const FRIO = { oL: [-0.45, -0.9], oR: [0.45, -0.9], cL: -1.9, cR: -1.9, tr: 0.1 };

// ── personagens ──────────────────────────────────────────────────────────
const PEL = ['#e8b48e', '#d8a07a', '#f0c4a0', '#c98a64', '#e0a882'], CABS = ['#3a2a1a', '#15100c', '#8a5a2a', '#c8a050', '#8a8a86'];
const PARKA = ['#4a5a6a', '#6a4a3a', '#3a5a4a', '#5a5a62', '#7a3a3a', '#3a3a5a'];
const homem = (i, esc = 0.85) => pessoa(dummy, { pele: PEL[i % 5], camisa: PARKA[i % 6], calca: '#3a3a40', sapato: '#2a2018', barriga: 0.3 + 0.1 * (i % 3), escala: esc,
  cabelo: { estilo: 'curto', cor: CABS[i % 5] }, barba: i % 3 === 0 ? '#8a7a6a' : undefined, bigode: i % 3 === 1 ? '#3a2a1a' : undefined, bone: i % 2 ? '#2a2f3a' : '#6a4a2a' });
const homens = []; for (let i = 0; i < 12; i++) homens.push(homem(i));
const shack = pessoa(dummy, { pele: '#e8b48e', camisa: '#2f4a6a', calca: '#3a3a40', sapato: '#2a2018', barriga: 0.5, escala: 0.85, cabelo: { estilo: 'curto', cor: '#6a5a40' }, bigode: '#6a5a40', bone: '#1f2630' });
const ze = pessoa(dummy, { ze: true, camisa: '#4f6aa0', escala: 0.9 });
const todos = [...homens, shack, ze];

// ── peças ────────────────────────────────────────────────────────────────
function mkBote(par, L = 3.2, cor = '#8a5a34') { const g = grupo(par), m = M(cor);
  add(RB(L, 0.12, 1.1, 0.04), m, [0, 0.06, 0], [1, 1, 1], [0, 0, 0], g);
  for (const s of [-1, 1]) add(RB(L, 0.42, 0.09, 0.03), m, [0, 0.25, s * 0.52], [1, 1, 1], [0, 0, 0], g);
  for (const s of [-1, 1]) add(RB(0.09, 0.46, 1.1, 0.03), m, [s * L / 2, 0.27, 0], [1, 1, 1], [0, 0, s * 0.0], g);
  for (const x of [-0.9, 0, 0.9]) add(RB(0.16, 0.06, 1.0, 0.02), M('#a9774a'), [x * L / 3.2, 0.3, 0], [1, 1, 1], [0, 0, 0], g);
  return g; }
function mkNavio(par, esc = 1) { const g = grupo(par); g.scale.setScalar(esc); const m = M('#6a4426', { roughness: 0.8 });
  add(RB(5.2, 0.9, 1.5, 0.2), m, [0, 0.45, 0], [1, 1, 1], [0, 0, 0], g);
  add(new T.BoxGeometry(1.3, 0.9, 1.4), m, [2.9, 0.5, 0], [1, 1, 1], [0, 0, -0.45], g);
  add(RB(5.0, 0.12, 1.4, 0.03), M('#a9774a'), [0, 0.93, 0], [1, 1, 1], [0, 0, 0], g);
  for (const x of [-1.6, 0, 1.6]) { add(new T.CylinderGeometry(0.07, 0.09, 3.6, 10), M('#5a4028'), [x, 2.7, 0], [1, 1, 1], [0, 0, 0], g);
    add(RB(0.07, 0.07, 1.7, 0.02), M('#5a4028'), [x, 3.6, 0], [1, 1, 1], [0, 0, 0], g); add(RB(0.04, 1.2, 1.5, 0.02), M('#efe8d4'), [x + 0.05, 2.9, 0], [1, 1, 1], [0, 0, 0], g); }
  return g; }
function mkVapor(par, esc = 1) { const g = grupo(par); g.scale.setScalar(esc);
  add(RB(5.0, 0.9, 1.5, 0.2), M('#2f3f52'), [0, 0.45, 0], [1, 1, 1], [0, 0, 0], g);
  add(new T.BoxGeometry(1.2, 0.9, 1.4), M('#2f3f52'), [2.8, 0.5, 0], [1, 1, 1], [0, 0, -0.45], g);
  add(RB(5.0, 0.1, 1.5, 0.03), M('#e8e8e0'), [0, 0.92, 0], [1, 1, 1], [0, 0, 0], g);
  add(RB(1.8, 0.8, 1.1, 0.08), M('#f2f2ee'), [0.4, 1.35, 0], [1, 1, 1], [0, 0, 0], g);
  add(RB(0.5, 0.35, 1.12, 0.04), M('#2a3a4a'), [0.9, 1.5, 0], [1, 1, 1], [0, 0, 0], g);
  add(new T.CylinderGeometry(0.2, 0.25, 1.1, 14), M('#c0402a'), [-0.7, 1.85, 0], [1, 1, 1], [0, 0, 0], g);
  add(new T.CylinderGeometry(0.21, 0.21, 0.2, 14), M('#1a1a1a'), [-0.7, 2.45, 0], [1, 1, 1], [0, 0, 0], g);
  add(new T.CylinderGeometry(0.05, 0.05, 2.4, 8), M('#5a4028'), [1.6, 2.1, 0], [1, 1, 1], [0, 0, 0], g);
  return g; }
function mkRocha(par, [x, z, s, h = 1]) { return add(new T.DodecahedronGeometry(s), M('#6a655f', { roughness: 1 }), [x, 0.3 * s * h, z], [1, 0.8 * h, 1], [0, x, 0], par); }

// ── mundo 1: sala do Seu Zé ──────────────────────────────────────────────
const KS = mundo({ ceu: '#f2dca6', hemi: ['#fff6e4', '#8a7a60', 1.1], sol: ['#fff1d6', 1.8, [4, 9, 8]], sombra: 7 });
const S = KS.s;
const piso = texCanvas(512, 512, (c) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? '#e9dcc0' : '#c9ab80'; c.fillRect(i * 64, j * 64, 64, 64); } });
piso.wrapS = piso.wrapT = T.RepeatWrapping; piso.repeat.set(5, 3);
add(new T.PlaneGeometry(22, 12), M('#fff', { map: piso, roughness: 0.5 }), [0, 0, 2], [1, 1, 1], [-Math.PI / 2, 0, 0], S);
add(new T.BoxGeometry(22, 10, 0.2), M('#a9d9ea'), [0, 5, -1.6], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(22, 0.18, 0.24), M('#8a6440'), [0, 0.09, -1.45], [1, 1, 1], [0, 0, 0], S);
const globo = add(SPH(0.8, 40, 28), M('#d8ecf8'), [-0.9, 2.6, 0.2], [1, 1, 1], [0, 0, 0.4], S);
add(new T.SphereGeometry(0.82, 30, 10, 0, Math.PI * 2, 0, 0.7), M('#ffffff'), [-0.9, 2.6, 0.2], [1, 1, 1], [0, 0, 0.4], S);
for (const [x, y, z, s] of [[-1.3, 2.4, 0.85, 0.3], [-0.5, 2.2, 0.88, 0.26]]) add(SPH(s, 12, 9), M('#2a73c4'), [x, y, z], [1, 0.8, 0.5], [0, 0, 0], S);
add(new T.CylinderGeometry(0.06, 0.06, 1.0, 10), M('#8a6440'), [-0.9, 1.7, 0.2], [1, 1, 1], [0, 0, 0], S);

// ── mundo 2: gelo e neve ─────────────────────────────────────────────────
const KG = mundo({ ceu: '#cfe3f2', nevoa: ['#d6e8f4', 22, 70], hemi: ['#f4f8ff', '#8aa0b8', 1.15], sol: ['#fff4e0', 1.9, [5, 9, 6]], sombra: 10 });
const G = KG.s;
add(new T.PlaneGeometry(160, 120), M('#eef6fb', { roughness: 0.7 }), [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0], G);
for (let i = 0; i < 14; i++) { const x = -40 + i * 6 + hash(i) * 3, h = 5 + hash(i + 4) * 9; add(new T.ConeGeometry(4 + hash(i + 2) * 3, h, 6), M(i % 3 ? '#f4f8fc' : '#8a96a6', { roughness: 0.9 }), [x, h / 2, -26 - hash(i + 8) * 8], [1, 1, 1], [0, hash(i), 0], G); }
const navio = mkNavio(G, 0.95); navio.position.set(0, 0.35, -3);
const blocos = []; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; const b = add(RB(1.6 + hash(i) * 0.8, 0.8 + hash(i + 3) * 0.9, 1.3, 0.12), M('#d4ecf8', { roughness: 0.3 }), [0, 0.4, 0], [1, 1, 1], [0, 0, 0], G); blocos.push({ b, a, r: 3.6 + hash(i + 5) * 1.6 }); }
// acampamento
const fogo = grupo(G, [0, 0, 0]);
add(new T.ConeGeometry(0.4, 0.9, 10), MB('#ff8a1a'), [0, 0.45, 0], [1, 1, 1], [0, 0, 0], fogo); const fogoI = add(new T.ConeGeometry(0.22, 0.6, 10), MB('#ffe070'), [0, 0.32, 0], [1, 1, 1], [0, 0, 0], fogo);
for (let k = 0; k < 4; k++) add(new T.CylinderGeometry(0.06, 0.06, 0.8, 6), M('#4a3220'), [Math.cos(k * 1.57) * 0.3, 0.1, Math.sin(k * 1.57) * 0.3], [1, 1, 1], [Math.PI / 2, 0, k * 1.57], fogo);
const luzF = new T.PointLight('#ffb050', 5, 9, 1.5); luzF.position.set(0, 1, 0); fogo.add(luzF);
const tendas = [O.barraca(G, [-4.2, 0, -3.5], '#e0a83a', 1.5, 0.3), O.barraca(G, [4.4, 0, -3.2], '#c0503a', 1.5, -0.3), O.barraca(G, [0.5, 0, -6.2], '#3a7ad0', 1.4, 0)];
const banjo = grupo(dummy); add(new T.CylinderGeometry(0.2, 0.2, 0.07, 24), M('#f0e0b8'), [0, 0, 0], [1, 1, 1], [Math.PI / 2, 0, 0], banjo); add(RB(0.07, 0.7, 0.05, 0.02), M('#5a3a22'), [0.4, 0.2, 0], [1, 1, 1], [0, 0, 1.1], banjo);
// casas da vila e cabanas viradas
const vila = [O.casinha(G, [0, 0, -3.5], 1.2, '#e8d0a0'), O.casinha(G, [3.0, 0, -4.2], 1.0, '#d0e0e8'), O.casinha(G, [-3.0, 0, -4.5], 1.1, '#e0b0a0')];
const cupula = (x, z, s, r) => add(new T.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), M('#8a5a34', { roughness: 0.8, side: T.DoubleSide }), [x, 0, z], [1.9 * s, 0.85 * s, 1.0 * s], [0, r, 0], G);
const cup1 = cupula(-2.8, -2.4, 1.0, 0.2), cup2 = cupula(2.8, -2.4, 1.0, -0.2);
const neve = []; for (let i = 0; i < 160; i++) neve.push(add(SPH(0.04, 5, 4), MB('#ffffff'), [0, 0, 0], [1, 1, 1], [0, 0, 0], G));
const rochasN = []; for (let i = 0; i < 18; i++) { const o = mkRocha(G, [(hash(i) - 0.5) * 60, -2 - hash(i + 3) * 5, 0.4 + hash(i + 2) * 0.5]); o.material = M('#8a96a6', { roughness: 1 }); rochasN.push(o); }

// ── mundo 3: mar e ilha ──────────────────────────────────────────────────
const KM = mundo({ ceu: '#bcd4e4', nevoa: ['#c4d8e6', 22, 80], hemi: ['#f4f8ff', '#4a6a8a', 1.05], sol: ['#fff4e0', 1.8, [5, 9, 7]], sombra: 12 });
const MA = KM.s;
const seaG = new T.PlaneGeometry(120, 80, 80, 54);
const mar = add(seaG, M('#2a6f9c', { roughness: 0.25, metalness: 0.1 }), [0, 0, -22], [1, 1, 1], [-Math.PI / 2, 0, 0], MA); mar.castShadow = false;
const base0 = Float32Array.from(seaG.attributes.position.array);
function ondas(t, amp) { const p = seaG.attributes.position; for (let i = 0; i < p.count; i++) { const x = base0[i * 3], y = base0[i * 3 + 1];
  p.setZ(i, amp * (Math.sin(x * 0.7 + t * 2.0) * 0.5 + Math.sin(y * 0.6 - t * 1.6) * 0.5)); } p.needsUpdate = true; seaG.computeVertexNormals(); }
const ilha = grupo(MA, [7, 0, -4]);
add(new T.CylinderGeometry(5, 6.2, 1.0, 28), M('#77706a', { roughness: 1 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], ilha);
add(new T.CylinderGeometry(4.2, 4.6, 0.1, 28), M('#eef4f8'), [0, 0.53, 0], [1, 1, 1], [0, 0, 0], ilha);
for (const r of [[-3.6, -1.5, 1.3, 1.6], [3.4, -2.2, 1.6, 2.0], [0.5, -3.5, 1.4, 1.8], [-1.0, -2.2, 0.9, 1.2], [4.0, 1.2, 0.8, 1.0]]) { r[2] *= 0.6; const o = mkRocha(ilha, r); o.position.y = 0.5 + 0.35 * r[2] * r[3]; }
for (let i = 0; i < 9; i++) { const a = add(RB(1.4 + hash(i) * 1.2, 0.3, 1.0 + hash(i + 3), 0.1), M('#e8f4fa'), [0, 0.1, 0], [1, 1, 1], [0, hash(i + 9), 0], MA); a.userData.p = [-10 + i * 3 + hash(i + 2) * 3, -3 - hash(i + 7) * 12]; }
const floes = MA.children.filter((o) => o.userData.p);
const bAs = [mkBote(MA, 3.2), mkBote(MA, 3.2), mkBote(MA, 3.2)];
const caird = mkBote(MA, 4.4, '#6a4426');
const vapor = mkVapor(MA, 1.1);
const muro = []; for (let i = 0; i < 16; i++) muro.push(add(RB(1.8 + hash(i) * 1.4, 1.2 + hash(i + 3) * 2.2, 1.8, 0.15), M('#e2f1fa', { roughness: 0.3 }), [5.2 + hash(i + 7) * 1.2, 0.4, -4 + (i - 8) * 0.9], [1, 1, 1], [0, hash(i + 5) * 0.6, 0], MA));
const xA = add(new T.BoxGeometry(1.5, 0.28, 0.1), MB('#e83a3a'), [0, 4.8, 1], [1, 1, 1], [0, 0, Math.PI / 4], MA), xB = add(new T.BoxGeometry(1.5, 0.28, 0.1), MB('#e83a3a'), [0, 4.8, 1], [1, 1, 1], [0, 0, -Math.PI / 4], MA);
const xs = []; for (let k = 0; k < 3; k++) { const a = add(new T.BoxGeometry(0.9, 0.2, 0.08), MB('#e83a3a'), [-1.8 + k * 2.2, 3.9, 1], [1, 1, 1], [0, 0, Math.PI / 4], MA), b = add(new T.BoxGeometry(0.9, 0.2, 0.08), MB('#e83a3a'), [-1.8 + k * 2.2, 3.9, 1], [1, 1, 1], [0, 0, -Math.PI / 4], MA); xs.push([a, b]); }
const confete = O.confete(MA, { n: 300, area: 9, alt: 7 });
const espuma = []; for (let i = 0; i < 40; i++) espuma.push(add(SPH(0.08, 6, 5), MB('#ffffff', { transparent: true, opacity: 0.8 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], MA));
const sentar = (p, boteG, x, z, ry, pose, t, i, esc) => { poe(p.raiz, boteG); p.raiz.visible = true; p.raiz.position.set(x, 0.36 - 0.95 * esc, z); p.raiz.rotation.set(0, ry, 0); p.pose(pose); p.rosto(t, { semente: i, boca: 0 }); };
const topoIlha = 0.55;

const zeFala = (t, pose) => { poe(ze.raiz, S); vis(ze.raiz, true); ze.raiz.position.set(1.0, 0, 0.8); ze.raiz.rotation.set(0, -0.35, 0); ze.pose(pose); ze.rosto(t, { boca: fala(t) }); };
const em = (p, par, x, y, z, ry, pose, t, i, o = {}) => { poe(p.raiz, par); vis(p.raiz, true); p.raiz.position.set(x, y, z); p.raiz.rotation.set(0, ry, 0); p.pose(pose); p.rosto(t, { semente: i, boca: 0, ...o }); };
const sacode = (t, k) => k * Math.sin(t * 45);

function quadro(t) {
  const falando = { ...POSES.falando(t) };
  const aceno = mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9));
  todos.forEach((p) => vis(p.raiz, false));
  globo.rotation.y = t * 0.6;
  [navio, fogo, cup1, cup2, ...tendas, ...vila.map((v) => v.g), ...blocos.map((o) => o.b), ...neve, banjo].forEach((o) => vis(o, false));
  [ilha, vapor, caird, ...bAs, ...muro, xA, xB, ...floes, ...espuma, ...xs.flat()].forEach((o) => vis(o, false)); confete(0, [0, -99, 0], 0);
  // ───── gancho
  if (t < E.w_navio) {
    zeFala(t, mix(falando, POSES.aponta(t), seg(t, 0.5, 1.2)));
    const p = io(seg(t, 0, E.w_navio));
    return { mundo: S, cam: [lerp(0.3, 0.2, p), 2.0, lerp(10.8, 9.6, p)], olha: [0.1, 1.7, 0], fov: 36 };
  }
  // ───── navio preso e esmagado
  if (t < E.w_l1) {
    vis(navio, true); const f = seg(t, E.w_navio, E.x_afundou), g = oc(seg(t, E.x_afundou, E.w_l1 - 0.3));
    navio.position.set(0, 0.35 - 2.3 * g, -3); navio.rotation.set(0.05 * Math.sin(t * 1.3), 0, -0.12 * f - 0.5 * g);
    blocos.forEach((o, i) => { vis(o.b, true); const r = lerp(o.r + 2.5, o.r * 0.62, io(f)); o.b.position.set(Math.cos(o.a) * r * 1.35, 0.4 + 0.5 * g * Math.sin(i), -3 + Math.sin(o.a) * r * 0.6 - 0.6); o.b.rotation.set(0, o.a, 0.06 * Math.sin(t * 6 + i) * (1 - g)); });
    [[-3.0, 0.8], [-2.2, 1.6], [2.2, 1.6], [3.0, 0.8]].forEach(([x, z], i) => em(homens[i], G, x, 0, z, x < 0 ? 1.0 : -1.0, t > E.x_afundou ? mix(POSES.parado(t, i), POSES.socorro(t), 0.0) : POSES.parado(t, i), t, i, { medo: t > E.x_afundou ? 0.5 : 0.1 }));
    const p = io(seg(t, E.w_navio, E.w_l1));
    return { mundo: G, cam: [lerp(-0.5, 0.8, p), lerp(3.4, 3.0, p), lerp(17, 15, p)], olha: [0, 1.5, -2], fov: 46 };
  }
  // ───── lição 1: rotina no acampamento
  if (t < E.w_ilha) {
    vis(fogo, true); tendas.forEach((o) => vis(o, true)); luzF.intensity = 4.5 + 1.2 * Math.sin(t * 17) * Math.sin(t * 5);
    fogoI.scale.set(1, 1 + 0.25 * Math.sin(t * 14), 1); fogo.children[0].scale.set(1, 1 + 0.15 * Math.sin(t * 11 + 1), 1);
    neve.forEach((m, i) => { vis(m, true); const k = ((t * 0.5 + hash(i) * 4) % 1); m.position.set((hash(i + 1) - 0.5) * 14, 6 - k * 6, -5 + hash(i + 2) * 9); });
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + 0.3; const x = Math.cos(a) * 3.0, z = Math.sin(a) * 2.4; const p = homens[i]; const ry = Math.atan2(-x, -z);
      const musico = i === 0, ocupado = i === 2 || i === 4;
      let pose = mix(POSES.parado(t, i), POSES.falando(t, i), 0.35);
      if (musico) pose = { oL: [-0.5, -0.9], oR: [0.4, -0.6 + 0.12 * Math.sin(t * 9)], cL: -1.0, cR: -1.3, cab: [0.05, 0.1, 0.05 * Math.sin(t * 2)] };
      if (ocupado) pose = mix(POSES.parado(t, i), { oL: [-0.4, -0.7], oR: [0.4, -0.7], cL: -1.2, cR: -1.2 }, 0.8);
      em(p, G, x, 0, z + 0.4, ry, pose, t, i, { boca: musico ? 0.3 : 0 }); }
    poe(banjo, homens[0].raiz); vis(banjo, true); banjo.position.set(0.1, 1.0, 0.38); banjo.rotation.set(0, 0, 0.5 + 0.05 * Math.sin(t * 9)); banjo.scale.setScalar(1.2);
    const p = io(seg(t, E.w_l1, E.w_ilha)), an = lerp(-0.35, 0.35, p);
    return { mundo: G, cam: [Math.sin(an) * 13.5, 4.2, Math.cos(an) * 13.5], olha: [0, 1.0, 0], fov: 46 };
  }
  // ───── do mar: botes chegam na ilha; ilha; bote pequeno sai; mar bravo
  ondas(t, t < E.w_mar ? 0.1 : 0.45); vis(ilha, true); floes.forEach((o, i) => { vis(o, true); o.position.set(o.userData.p[0] + 1.5 * Math.sin(t * 0.3 + i), 0.1 + 0.05 * Math.sin(t * 2 + i), o.userData.p[1]); });
  if (t < E.w_ajuda) { // 3 botes remando para a ilha
    const p = io(seg(t, E.w_ilha, E.w_ajuda - 0.4));
    bAs.forEach((b, i) => { vis(b, true); b.position.set(lerp(-3.5, 2.5, p) - i * 3.7, 0.05 * Math.sin(t * 2 + i) + 0.02, 1.0 - i * 0.9); b.rotation.set(0, 0, 0.03 * Math.sin(t * 1.7 + i));
      [-0.95, 0, 0.95].forEach((sx, k) => { const q = homens[i * 3 + k]; sentar(q, b, sx, 0, Math.PI / 2, POSES.remando(t + k * 0.3 + i), t, i * 3 + k, 0.55); }); });
    return { mundo: MA, cam: [lerp(-1.5, 1.5, p), 3.6, 16], olha: [lerp(-0.5, 2.5, p), 1.0, -1.5], fov: 46 };
  }
  if (t < E.w_l2) { // ilha sem ninguém por perto
    [[5.2, -1.0], [6.4, 0.4], [4.2, 0.6]].forEach(([x, z], i) => em(homens[i], MA, x, topoIlha, z, -0.2 - i * 0.2, mix(POSES.aponta(t + i), POSES.parado(t, i), i === 1 ? 0.6 : 0.1), t, i, { medo: 0.3 }));
    homens.slice(3, 6).forEach((p, k) => em(p, MA, 8.8 + k * 1.1, topoIlha, -2.4 + k * 0.4, -0.5, POSES.socorro(t + k), t, k, { boca: 0.5 }));
    const p = io(seg(t, E.w_ajuda, E.w_l2));
    return { mundo: MA, cam: [lerp(2.5, 4.5, p), 3.4, 15], olha: [6.0, 1.3, -3], fov: 46 };
  }
  if (t < E.w_mar) { // lição 2: o bote James Caird parte com seis homens
    vis(caird, true); const p = io(seg(t, E.w_l2, E.w_mar));
    caird.position.set(lerp(2.0, -5.5, p), 0.05 * Math.sin(t * 2), lerp(2.0, -3.0, p)); caird.rotation.set(0, lerp(0, 0.35, p) + Math.PI, 0.05 * Math.sin(t * 1.5));
    [-1.7, -1.0, -0.3, 0.4, 1.1, 1.8].forEach((sx, k) => { const q = k === 5 ? shack : homens[k]; sentar(q, caird, sx * 0.0 + (k - 2.5) * 0.66, 0, Math.PI / 2 * 1, k === 5 ? mix(POSES.aponta(t), POSES.parado(t), 0.4) : POSES.remando(t + k * 0.4), t, k, 0.5); q.raiz.scale.setScalar(0.5); });
    const q2 = io(seg(t, E.w_l2, E.w_mar));
    return { mundo: MA, cam: [lerp(2.0, -1.5, q2), 3.2, 15], olha: [lerp(1.5, -3.5, q2), 0.8, lerp(0, -2, q2)], fov: 46 };
  }
  if (t < E.w_monte) { // mar bravo
    vis(caird, true); const x0 = 0, bob = 0.35 * Math.sin(t * 1.5);
    caird.position.set(0, 0.15 + bob * 0.6, 0); caird.rotation.set(0, Math.PI, 0.28 * Math.sin(t * 1.5 + 0.5)); caird.rotation.x = 0.06 * Math.sin(t * 1.1);
    [0, 1, 2, 3, 4, 5].forEach((k) => { const q = k === 5 ? shack : homens[k]; sentar(q, caird, (k - 2.5) * 0.66, 0, Math.PI / 2, k % 2 ? mix(POSES.remando(t + k), { oL: [-0.5, -0.9], oR: [0.5, -0.9], cL: -1.8, cR: -1.8, tr: 0.2 }, 0.4) : POSES.remando(t + k * 0.7), t, k, 0.5); q.raiz.scale.setScalar(0.5); q.rosto(t, { semente: k, medo: 0.4, boca: 0.2 }); });
    espuma.forEach((m, i) => { vis(m, true); const k = ((t * 0.9 + hash(i) * 3) % 1); m.position.set((hash(i + 1) - 0.5) * 4.5, 0.4 + k * 1.4 * hash(i + 3), (hash(i + 2) - 0.5) * 2.2); m.scale.setScalar(1.2 - k); m.material.opacity = 0.8 * (1 - k); });
    floes.forEach((o, i) => { o.position.set(-12 + ((o.userData.p[0] + 14 + t * 2.0 + i) % 28), 0.1 + 0.1 * Math.sin(t * 2 + i), -2 - (i % 4) * 2.5); });
    const p = io(seg(t, E.w_mar, E.w_monte));
    return { mundo: MA, cam: [lerp(-2.2, 2.2, p), lerp(3.0, 3.6, p), 14], olha: [0, 0.9, 0], fov: 46 };
  }
  // ───── montanhas a pé
  if (t < E.w_botes) {
    const p = seg(t, E.w_monte, E.w_botes), X = lerp(-1.0, 11.0, p);
    for (let k = 0; k < 3; k++) { const hx = X - 1.1 * k; em([shack, homens[1], homens[2]][k], G, hx, 0, 0.6, Math.PI / 2, POSES.andando(t, k * 0.8, 0.5), t, k, { medo: 0.1 }); }
    rochasN.forEach((o) => { o.position.x = ((o.position.x + 30) % 60) - 30 + 0; });
    const v = seg(t, E.w_monte + 2.4, E.w_botes - 0.8); vila.forEach((c, i) => { vis(c.g, v > 0); c.g.position.x = 13.5 + (i - 1) * 2.6; c.g.position.z = -3.5 - (i % 2) * 0.8; });
    return { mundo: G, cam: [X - 1.0, 2.4, 11], olha: [X - 0.6, 1.2, 0], fov: 46 };
  }
  // ───── esperando debaixo dos botes virados
  if (t < E.w_l3) {
    vis(cup1, true); vis(cup2, true); vis(fogo, true); fogo.position.set(0, 0, 1.6); fogo.scale.setScalar(0.7); luzF.intensity = 3 + 1.0 * Math.sin(t * 17) * Math.sin(t * 5);
    fogoI.scale.set(1, 1 + 0.25 * Math.sin(t * 14), 1);
    neve.forEach((m, i) => { vis(m, true); const k = ((t * 0.6 + hash(i) * 4) % 1); m.position.set((hash(i + 1) - 0.5) * 14, 6 - k * 6, -3 + hash(i + 2) * 8); });
    for (let i = 0; i < 6; i++) { const a = 3.14 + (i / 5) * 3.14 * 1.4 - 0.7; const x = Math.cos(a) * 2.0, z = 1.6 - Math.sin(a) * 1.3; em(homens[i + 3], G, x, 0, z + (i % 2) * 0.1, Math.atan2(-x, 1.6 - z), mix(POSES.parado(t, i), FRIO, 0.9), t, i, { medo: 0.3, respira: 3 }); homens[i + 3].raiz.position.x += sacode(t, 0.01); }
    const p = io(seg(t, E.w_botes, E.w_l3));
    return { mundo: G, cam: [lerp(-1.2, 1.0, p), 3.4, 13.5], olha: [0, 1.0, 0.5], fov: 46 };
  }
  // ───── lição 3: três navios tentam; o gelo barra
  ondas(t, 0.1); vis(ilha, false); floes.forEach((o) => vis(o, true));
  if (t < E.w_resgate) {
    muro.forEach((o) => vis(o, true)); vis(vapor, true); const u = (t - E.w_l3) / (E.w_resgate - E.w_l3) * 3, k = Math.min(2, Math.floor(u)), f = u - k;
    const avanca = f < 0.5 ? io(f * 2) : 1 - io((f - 0.5) * 2); const sh = f > 0.45 && f < 0.6 ? 0.1 * Math.sin(t * 60) : 0;
    vapor.position.set(lerp(-2.6, 1.0, avanca) + sh, 0.05 * Math.sin(t * 2), 0.5); vapor.rotation.set(0, 0, 0.03 * Math.sin(t * 1.8));
    xs.forEach(([a, b], i) => { const on = u > i + 0.62; vis(a, on); vis(b, on); });
    return { mundo: MA, cam: [1.2, 3.8, 15.5], olha: [1.2, 1.5, 0], fov: 46 };
  }
  // ───── resgate: o quarto navio chega
  if (t < E.w_fim) {
    vis(ilha, true); vis(vapor, true); const p = io(seg(t, E.w_resgate, E.w_resgate + 3.6)); vapor.position.set(lerp(-6, -0.3, p), 0.05 * Math.sin(t * 2), 2.4); vapor.rotation.set(0, 0, 0.03 * Math.sin(t * 1.8));
    homens.slice(0, 10).forEach((q, i) => { const x = 3.9 + (i % 5) * 1.0 + (i > 4 ? 0.5 : 0), z = -1.0 - Math.floor(i / 6) * 1.2 - 0.4 * hash(i); const y = topoIlha + Math.max(0, Math.sin(t * 7 + hash(i) * 6)) * 0.22;
      em(q, MA, x, y, z, 0.6 - (i % 3) * 0.2, mix(POSES.parado(t, i), POSES.bracos_cima(t + i), 1), t, i, { boca: 0.6 }); });
    confete(t, [7, 0.4, -1.5], t > E.d_vivos2 - 0.8 ? 1 : 0);
    return { mundo: MA, cam: [lerp(2.0, 3.2, io(seg(t, E.w_resgate, E.w_fim))), 3.6, 15], olha: [lerp(2.5, 4.2, io(seg(t, E.w_resgate, E.w_fim))), 1.4, -1.5], fov: 46 };
  }
  zeFala(t, t > E.w_fim + 0.6 ? aceno : falando);
  return { mundo: S, cam: [0.2, 2.0, 10.0], olha: [0.1, 1.8, 0], fov: 36 };
}

roda({
  quadro,
  destaque: /vivos|homens|gelo|antártida|navio|afundou|lição|rotina|música|esperança|ilha|ajuda|bote|quilômetros|mar|montanhas|mapa|baleeiros|botes|abandonar|navios|barrou|agosto|quarto|coragem|lealdade|segue|curte|mil/i,
  textos: {
    titulo: [0.25, E.w_navio - 0.1, 'ENDURANCE<br><i>TODOS VOLTARAM</i><small>história real · 1915</small>'],
    chips: [[E.w_navio + 0.05, E.x_afundou - 0.1, '<b>🚢</b>PRESOS NO GELO DA ANTÁRTIDA'], [E.x_afundou + 0.05, E.w_l1 - 0.1, '<b>💥</b>O GELO ESMAGOU O NAVIO'],
      [E.w_l1 + 0.05, E.w_ilha - 0.1, '<b>1</b>LIÇÃO 1 · MANTER A ROTINA'], [E.w_ilha + 0.05, E.w_ajuda - 0.1, '<b>🛶</b>ATÉ A ILHA ELEFANTE'],
      [E.w_ajuda + 0.05, E.w_l2 - 0.1, '<b>🆘</b>NINGUÉM PASSAVA POR ALI'], [E.w_l2 + 0.05, E.w_mar - 0.1, '<b>2</b>LIÇÃO 2 · IR BUSCAR AJUDA'],
      [E.w_mar + 0.05, E.w_monte - 0.1, '<b>🌊</b>O MAR MAIS BRAVO DO MUNDO'], [E.w_monte + 0.05, E.w_botes - 0.1, '<b>🏔️</b>MONTANHAS A PÉ, SEM MAPA'],
      [E.w_botes + 0.05, E.w_l3 - 0.1, '<b>⛺</b>22 HOMENS ESPERANDO'], [E.w_l3 + 0.05, E.w_resgate - 0.1, '<b>3</b>LIÇÃO 3 · NÃO ABANDONAR NINGUÉM'],
      [E.w_resgate + 0.05, E.w_fim - 0.1, '<b>🎉</b>AGOSTO DE 1916 · RESGATADOS']],
    grandes: [[1.4, E.w_navio - 0.3, () => `28 homens<small>presos no gelo</small>`], [E.d_vivos2 - 0.3, E.w_fim - 0.1, () => `22 vivos<small>todos salvos</small>`]],
    flash: [E.d_vivos, E.x_afundou, E.d_vivos2],
  },
});

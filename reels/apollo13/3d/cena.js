// Relato 3D: Apolo 13, 1970. Tomadas casadas com os eventos (E.*).
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda, v3, texCanvas } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';

const vis = (o, v) => { o.visible = v; };
const poe = (obj, pai) => { if (obj.parent !== pai) pai.add(obj); };
const MB = (c, o = {}) => new T.MeshBasicMaterial({ color: c, ...o });
const dummy = new T.Group();

// ── personagens ──────────────────────────────────────────────────────────
const AZ = '#3a5a9a';
const astro = (cab, pele = '#e8b48e') => pessoa(dummy, { pele, camisa: AZ, calca: AZ, sapato: '#cfd3da', cabelo: { estilo: 'curto', cor: cab }, barriga: 0.2, escala: 0.9 });
const a1 = astro('#8a8a86'), a2 = astro('#3a2a1a', '#e0a882'), a3 = astro('#15100c');
const engen = (cab) => pessoa(dummy, { pele: '#e8b48e', camisa: '#f2f2f2', calca: '#555a66', sapato: '#2a2a2a', cabelo: { estilo: 'curto', cor: cab }, barriga: 0.35, escala: 0.9 });
const e1 = engen('#9a9a98'), e2 = engen('#4a3020'), e3 = engen('#15100c');
const ze = pessoa(dummy, { ze: true, camisa: '#c05a3a', escala: 0.9 });
const todos = [a1, a2, a3, e1, e2, e3, ze];

// ── mundo 1: sala do Seu Zé ──────────────────────────────────────────────
const KS = mundo({ ceu: '#f2dca6', hemi: ['#fff6e4', '#8a7a60', 1.1], sol: ['#fff1d6', 1.8, [4, 9, 8]], sombra: 7 });
const S = KS.s;
const piso = texCanvas(512, 512, (c) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? '#e9dcc0' : '#c9ab80'; c.fillRect(i * 64, j * 64, 64, 64); } });
piso.wrapS = piso.wrapT = T.RepeatWrapping; piso.repeat.set(5, 3);
add(new T.PlaneGeometry(22, 12), M('#fff', { map: piso, roughness: 0.5 }), [0, 0, 2], [1, 1, 1], [-Math.PI / 2, 0, 0], S);
add(new T.BoxGeometry(22, 10, 0.2), M('#a9d9ea'), [0, 5, -1.6], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(22, 0.18, 0.24), M('#8a6440'), [0, 0.09, -1.45], [1, 1, 1], [0, 0, 0], S);
const lua = add(SPH(0.8, 40, 28), M('#cfcfca'), [-0.9, 2.6, 0.2], [1, 1, 1], [0, 0, 0], S);
for (const [x, y, s] of [[-1.2, 2.8, 0.2], [-0.6, 2.35, 0.16], [-0.8, 3.05, 0.12], [-1.3, 2.3, 0.1]]) add(SPH(s, 14, 10), M('#a9a9a4'), [x, y, 0.2 + Math.sqrt(0.64 - (x + 0.9) ** 2 - (y - 2.6) ** 2) - 0.02], [1, 1, 0.25], [0, 0, 0], S);
add(new T.CylinderGeometry(0.06, 0.06, 1.0, 10), M('#8a6440'), [-0.9, 1.7, 0.2], [1, 1, 1], [0, 0, 0], S);

// ── mundo 2: espaço ──────────────────────────────────────────────────────
const KP = mundo({ ceu: '#02040c', hemi: ['#8a9ac0', '#10141c', 0.6], sol: ['#fff4dc', 2.6, [6, 4, 8]], sombra: 5 });
const P = KP.s;
for (let i = 0; i < 220; i++) add(SPH(0.03 + hash(i + 9) * 0.05, 6, 5), MB('#fff'), [(hash(i) - 0.5) * 26, (hash(i + 7) - 0.5) * 34, -14 - hash(i + 4) * 6], [1, 1, 1], [0, 0, 0], P);
const tex = texCanvas(1024, 512, (c, w, h) => {
  c.fillStyle = '#2a73c4'; c.fillRect(0, 0, w, h); c.fillStyle = '#4ea23c';
  for (const [x, y, rx, ry] of [[200, 150, 110, 70], [260, 330, 60, 90], [520, 140, 70, 60], [560, 280, 70, 100], [720, 150, 140, 70], [830, 360, 50, 35]])
    for (let k = 0; k < 14; k++) { c.beginPath(); c.ellipse(x + (hash(k + x) - 0.5) * rx, y + (hash(k + y) - 0.5) * ry, rx * 0.5 * (0.5 + hash(k)), ry * 0.5 * (0.5 + hash(k + 3)), 0, 0, 6.3); c.fill(); }
  c.fillStyle = '#f4f8ff'; c.fillRect(0, 0, w, 22); c.fillRect(0, h - 22, w, 22);
});
const terra = add(SPH(3.0, 56, 40), M('#ffffff', { map: tex, roughness: 0.8 }), [-3.4, -4.4, -9], [1, 1, 1], [0, 0, 0.4], P);
const luaP = add(SPH(1.1, 40, 28), M('#bdbdb8'), [2.4, 4.9, -9], [1, 1, 1], [0, 0, 0], P);
for (const [x, y, s] of [[-0.4, 0.3, 0.2], [0.3, -0.3, 0.16], [0.1, 0.6, 0.12], [-0.5, -0.4, 0.1]])
  add(SPH(s, 14, 10), M('#8f8f8a'), [2.4 + x, 4.9 + y, -9 + Math.sqrt(1.21 - x * x - y * y) - 0.02], [1, 1, 0.25], [0, 0, 0], P);
const xA = add(new T.BoxGeometry(2.0, 0.22, 0.1), MB('#e83a3a'), [2.4, 4.9, -7.7], [1, 1, 1], [0, 0, Math.PI / 4], P);
const xB = add(new T.BoxGeometry(2.0, 0.22, 0.1), MB('#e83a3a'), [2.4, 4.9, -7.7], [1, 1, 1], [0, 0, -Math.PI / 4], P);
// nave
const nave = grupo(P); nave.scale.setScalar(0.7);
const BR = M('#dcdcd6', { metalness: 0.3, roughness: 0.4 });
add(new T.ConeGeometry(0.5, 0.95, 28), BR, [0, 1.35, 0], [1, 1, 1], [0, 0, 0], nave);
add(new T.CylinderGeometry(0.5, 0.5, 1.5, 28), M('#c9c9c4', { metalness: 0.3, roughness: 0.5 }), [0, 0.2, 0], [1, 1, 1], [0, 0, 0], nave);
add(new T.CylinderGeometry(0.52, 0.52, 0.12, 28), M('#d9a030', { metalness: 0.5, roughness: 0.4 }), [0, 0.95, 0], [1, 1, 1], [0, 0, 0], nave);
add(new T.CylinderGeometry(0.2, 0.34, 0.5, 20), M('#3a3a3c', { metalness: 0.6, roughness: 0.4 }), [0, -0.8, 0], [1, 1, 1], [0, 0, 0], nave);
const boom = add(SPH(1, 24, 18), MB('#ffb030', { transparent: true, opacity: 0.0, depthWrite: false }), [0.5, 0.2, 0.3], [1, 1, 1], [0, 0, 0], nave);
const boom2 = add(SPH(1, 20, 14), MB('#fff2b0', { transparent: true, opacity: 0.0, depthWrite: false }), [0.5, 0.2, 0.3], [1, 1, 1], [0, 0, 0], nave);
const destr = []; for (let i = 0; i < 26; i++) destr.push(add(new T.BoxGeometry(0.12, 0.08, 0.05), M(i % 2 ? '#d9a030' : '#c9c9c4'), [0, 0, 0], [1, 1, 1], [0, 0, 0], P));
const gas = []; for (let i = 0; i < 40; i++) gas.push(add(SPH(0.07, 6, 5), MB('#e8f0ff', { transparent: true, opacity: 0.7 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], P));

// ── mundo 3: cabine ──────────────────────────────────────────────────────
const CB = mundo({ ceu: '#050a10', hemi: ['#a8b8cc', '#2a3036', 0.75], sol: ['#c8d8f0', 0.5, [2, 6, 6]], sombra: 4 });
const C = CB.s, RW = 2.4, RH = 3.2;
add(new T.BoxGeometry(RW * 2, RH, 3.4), M('#7d8590', { roughness: 0.6, metalness: 0.3, side: T.BackSide }), [0, RH / 2, -0.2], [1, 1, 1], [0, 0, 0], C).castShadow = false;
add(new T.PlaneGeometry(RW * 2, 3.4), M('#4a525a', { roughness: 0.8 }), [0, 0.01, -0.2], [1, 1, 1], [-Math.PI / 2, 0, 0], C);
const luzes = []; const cores = ['#5aff7a', '#ff4a3a', '#ffc040', '#5aff7a', '#7ac0ff', '#ff4a3a', '#ffc040', '#5aff7a'];
for (let i = 0; i < 8; i++) { luzes.push(add(new T.BoxGeometry(0.2, 0.12, 0.05), MB(cores[i]), [-2.0 + (i % 4) * 0.28, 0.55 + Math.floor(i / 4) * 0.25, -1.88], [1, 1, 1], [0, 0, 0], C)); }
for (let i = 0; i < 6; i++) add(RB(0.5, 0.5, 0.05, 0.03), M('#3c434c'), [1.3 + (i % 3) * 0.6 - 0.6, 0.7 + Math.floor(i / 3) * 0.6, -1.88], [1, 1, 1], [0, 0, 0], C);
// janela com a Terra
add(new T.CylinderGeometry(0.55, 0.55, 0.06, 32), MB('#05081a'), [-0.9, 2.45, -1.86], [1, 1, 1], [Math.PI / 2, 0, 0], C);
add(new T.TorusGeometry(0.56, 0.05, 10, 36), M('#aab2bc', { metalness: 0.5 }), [-0.9, 2.45, -1.84], [1, 1, 1], [0, 0, 0], C);
const terraJ = add(SPH(0.3, 28, 20), new T.MeshBasicMaterial({ map: tex }), [-0.9, 2.45, -1.8], [1, 1, 1], [0, 0, 0.4], C);
const boia = grupo(C, [0.9, 2.45, -1.78]);
add(new T.TorusGeometry(0.42, 0.12, 12, 36), M('#f4f4f0'), [0, 0, 0], [1, 1, 1], [0, 0, 0], boia);
for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; add(new T.BoxGeometry(0.26, 0.26, 0.26), M('#e83a3a'), [Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0], [1, 1, 1], [0, 0, a], boia); }
const luzC = new T.PointLight('#ffe8c0', 6, 9, 1.3); luzC.position.set(0, 3.0, 1.5); C.add(luzC);
const fumo = []; for (let i = 0; i < 40; i++) fumo.push(add(SPH(0.16, 10, 8), MB('#8fa07a', { transparent: true, opacity: 0.3, depthWrite: false }), [0, 0, 0], [1, 1, 1], [0, 0, 0], C));
const limpo = []; for (let i = 0; i < 30; i++) limpo.push(add(SPH(0.04, 6, 5), MB('#9fffc0', { transparent: true, opacity: 0.7 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], C));
const geloP = []; for (let i = 0; i < 30; i++) geloP.push(add(SPH(0.03, 6, 5), MB('#dff2ff', { transparent: true, opacity: 0.8 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], C));
const adaptMao = grupo(C);
add(RB(0.5, 0.5, 0.3, 0.05), M('#b8905a'), [0, 0, 0], [1, 1, 1], [0, 0, 0], adaptMao);
add(new T.CylinderGeometry(0.2, 0.2, 0.4, 16), M('#2a2a2e'), [0, 0, 0.3], [1, 1, 1], [Math.PI / 2, 0, 0], adaptMao);
add(new T.TorusGeometry(0.2, 0.05, 8, 20), M('#a8acb4'), [0, 0, 0.1], [1, 1, 1], [0, 0, 0], adaptMao);

// ── mundo 4: filtros ─────────────────────────────────────────────────────
const KF = mundo({ ceu: '#16283c', hemi: ['#e8f0ff', '#3a4a5a', 1.0], sol: ['#fff4e0', 1.6, [3, 6, 8]], sombra: 5 });
const F = KF.s;
add(new T.PlaneGeometry(30, 20), M('#26384e', { roughness: 0.9 }), [0, 0, -1.2], [1, 1, 1], [0, 0, 0], F);
add(new T.PlaneGeometry(30, 20), M('#1c2c40', { roughness: 0.9 }), [0, -0.01, 0], [1, 1, 1], [-Math.PI / 2, 0, 0], F);
const sockQ = grupo(F, [0, 2.0, -0.8]);
add(RB(1.9, 1.9, 0.3, 0.06), M('#59636f', { metalness: 0.4 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], sockQ);
add(RB(1.25, 1.25, 0.1, 0.03), M('#0e1218'), [0, 0, 0.17], [1, 1, 1], [0, 0, 0], sockQ);
const canQ = add(RB(1.15, 1.15, 0.9, 0.05), M('#e8e2c8'), [0, 2.0, 3], [1, 1, 1], [0, 0, 0], F);
const canR = add(new T.CylinderGeometry(0.6, 0.6, 0.9, 32), M('#e8e2c8'), [0, 2.0, 3], [1, 1, 1], [Math.PI / 2, 0, 0], F);
const okA = add(new T.BoxGeometry(0.9, 0.2, 0.1), MB('#3ae86a'), [0.15, 3.55, 0.6], [1, 1, 1], [0, 0, -0.7], F), okB = add(new T.BoxGeometry(0.4, 0.2, 0.1), MB('#3ae86a'), [-0.25, 3.3, 0.6], [1, 1, 1], [0, 0, 0.8], F);
const noA = add(new T.BoxGeometry(1.3, 0.22, 0.1), MB('#e83a3a'), [0, 3.55, 0.6], [1, 1, 1], [0, 0, Math.PI / 4], F), noB = add(new T.BoxGeometry(1.3, 0.22, 0.1), MB('#e83a3a'), [0, 3.55, 0.6], [1, 1, 1], [0, 0, -Math.PI / 4], F);

// ── mundo 5: sala dos engenheiros ────────────────────────────────────────
const KE = mundo({ ceu: '#b8c4cc', hemi: ['#f4f8ff', '#6a707a', 1.0], sol: ['#fff4e0', 1.5, [3, 8, 8]], sombra: 7 });
const EN = KE.s;
add(new T.PlaneGeometry(26, 14), M('#8c939c', { roughness: 0.9 }), [0, 0, 1], [1, 1, 1], [-Math.PI / 2, 0, 0], EN);
add(new T.BoxGeometry(26, 10, 0.2), M('#c7d0d8'), [0, 5, -3.2], [1, 1, 1], [0, 0, 0], EN);
add(RB(4.4, 0.12, 1.4, 0.03), M('#a9774a'), [0, 0.95, 0], [1, 1, 1], [0, 0, 0], EN);
for (const [x, z] of [[-2.0, -0.55], [2.0, -0.55], [-2.0, 0.55], [2.0, 0.55]]) add(new T.CylinderGeometry(0.06, 0.06, 0.95, 8), M('#5a4028'), [x, 0.47, z], [1, 1, 1], [0, 0, 0], EN);
const quad = add(RB(2.2, 1.4, 0.06, 0.02), M('#f4f4f0'), [0, 2.6, -3.05], [1, 1, 1], [0, 0, 0], EN);
for (let i = 0; i < 4; i++) add(new T.BoxGeometry(1.5 - i * 0.2, 0.05, 0.02), M('#3a5a9a'), [-0.2, 2.95 - i * 0.28, -3.0], [1, 1, 1], [0, 0, 0], EN);
const iBag = add(RB(0.7, 0.04, 0.5, 0.01), M('#ffffff', { transparent: true, opacity: 0.6 }), [-1.3, 1.03, 0.05], [1, 1, 1], [0, 0, 0], EN);
const iCar = add(RB(0.8, 0.07, 0.6, 0.01), M('#b8905a'), [-0.45, 1.05, 0.05], [1, 1, 1], [0, 0, 0], EN);
const iMan = add(new T.TorusGeometry(0.22, 0.06, 10, 24), M('#2a2a2e'), [0.45, 1.1, 0.05], [1, 1, 1], [Math.PI / 2, 0, 0], EN);
const iFita = add(new T.TorusGeometry(0.14, 0.07, 10, 24), M('#9a9ea6'), [1.3, 1.1, 0.05], [1, 1, 1], [Math.PI / 2, 0, 0], EN);
const lamp = add(SPH(0.22, 16, 12), MB('#ffe060'), [0, 3.5, -1.5], [1, 1, 1], [0, 0, 0], EN);
const lampB = add(new T.CylinderGeometry(0.1, 0.1, 0.15, 10), M('#777'), [0, 3.27, -1.5], [1, 1, 1], [0, 0, 0], EN);
const lampH = add(SPH(0.42, 16, 12), MB('#fff2a0', { transparent: true, opacity: 0.35, depthWrite: false }), [0, 3.5, -1.5], [1, 1, 1], [0, 0, 0], EN);

// ── mundo 6: oceano ──────────────────────────────────────────────────────
const KM = mundo({ ceu: '#8fcdf4', nevoa: ['#a8d0e8', 25, 90], hemi: ['#fff4e0', '#4a6a8a', 1.1], sol: ['#fff1d6', 2.2, [6, 10, 8]], sombra: 9 });
const MA = KM.s;
const seaG = new T.PlaneGeometry(90, 60, 70, 50);
const mar = add(seaG, M('#2f86c8', { roughness: 0.25, metalness: 0.1 }), [0, 0, -18], [1, 1, 1], [-Math.PI / 2, 0, 0], MA); mar.castShadow = false;
const base0 = Float32Array.from(seaG.attributes.position.array);
function ondas(t, amp) { const p = seaG.attributes.position; for (let i = 0; i < p.count; i++) { const x = base0[i * 3], y = base0[i * 3 + 1];
  p.setZ(i, amp * (Math.sin(x * 0.9 + t * 2.2) * 0.5 + Math.sin(y * 0.7 - t * 1.7) * 0.5)); } p.needsUpdate = true; seaG.computeVertexNormals(); }
const capsula = grupo(MA);
add(new T.ConeGeometry(0.75, 1.1, 28), BR, [0, 0.6, 0], [1, 1, 1], [0, 0, 0], capsula);
add(new T.CylinderGeometry(0.75, 0.85, 0.22, 28), M('#3a2a26'), [0, -0.05, 0], [1, 1, 1], [0, 0, 0], capsula);
const para = grupo(MA);
const chute = (x, y, r, cor, lin) => { const g = grupo(para, [x, y, 0]);
  add(new T.SphereGeometry(r, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), M(cor, { side: T.DoubleSide, roughness: 0.8 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], g);
  for (let k = 0; k < 3; k++) { const a = k * 2.094 + 0.5; const px = Math.cos(a) * r, pz = Math.sin(a) * r; const L = Math.hypot(px, y - 0.0 * 0) ; void L; } return g; };
const cc = chute(0, 3.6, 1.15, '#e8672c', 0), cl = chute(-1.5, 2.7, 0.9, '#f4f4f0', 0), cr = chute(1.5, 2.7, 0.9, '#e8672c', 0);
const linhas = []; for (const [px, py] of [[0, 3.6], [-1.5, 2.7], [1.5, 2.7]]) for (const sx of [-1, 1]) linhas.push([px, py, sx]);
const fios = linhas.map(() => add(new T.CylinderGeometry(0.012, 0.012, 1, 4), MB('#d8d8d0'), [0, 0, 0], [1, 1, 1], [0, 0, 0], MA));
const balsa = grupo(MA, [0, 0, 2.2]);
add(RB(5.0, 0.28, 1.6, 0.1), M('#e8672c', { roughness: 0.6 }), [0, 0.1, 0], [1, 1, 1], [0, 0, 0], balsa);
const navio = grupo(MA, [-5, 0, -9]);
add(RB(4.5, 0.8, 1.3, 0.2), M('#4a5a6a'), [0, 0.3, 0], [1, 1, 1], [0, 0, 0], navio); add(RB(1.4, 0.8, 1.0, 0.1), M('#e8e8e0'), [-0.6, 1.0, 0], [1, 1, 1], [0, 0, 0], navio);

const zeFala = (t, pose) => { poe(ze.raiz, S); vis(ze.raiz, true); ze.raiz.position.set(1.0, 0, 0.8); ze.raiz.rotation.set(0, -0.35, 0); ze.pose(pose); ze.rosto(t, { boca: fala(t) }); };
const tremor = (t, k) => k * Math.sin(t * 45);
const FRIO = { oL: [-0.45, -0.9], oR: [0.45, -0.9], cL: -1.9, cR: -1.9, tr: 0.1 };

function quadro(t) {
  const falando = { ...POSES.falando(t) };
  const aceno = mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9));
  todos.forEach((p) => vis(p.raiz, false));
  // ───── gancho
  if (t < E.w_nave) {
    zeFala(t, mix(falando, POSES.aponta(t), seg(t, 0.5, 1.2)));
    const p = io(seg(t, 0, E.w_nave));
    return { mundo: S, cam: [lerp(0.3, 0.2, p), 2.0, lerp(10.8, 9.6, p)], olha: [0.1, 1.7, 0], fov: 36 };
  }
  // ───── espaço: viagem, explosão, nave danificada
  if (t < E.w_l1) {
    xA.visible = xB.visible = t > E.w_perde + 1.5;
    const f = seg(t, E.w_nave, E.x_explodiu), g = seg(t, E.x_explodiu, E.w_l1);
    nave.position.set(lerp(-0.7, 0.0, f) + g * 0.1, lerp(-1.0, -0.2, f) + g * 0.1, 0); nave.rotation.set(0.15 * Math.sin(t * 0.8), 0, lerp(-0.35, -0.55, f) - 0.25 * Math.sin(g * 3.1));
    const ex = t - E.x_explodiu; const a = ex > 0 ? oc(seg(ex, 0, 0.9)) : 0;
    boom.scale.setScalar(0.1 + 1.6 * a); boom.material.opacity = ex > 0 ? 0.9 * (1 - seg(ex, 0.2, 1.1)) : 0; boom2.scale.setScalar(0.1 + 0.9 * a); boom2.material.opacity = ex > 0 ? (1 - seg(ex, 0.0, 0.5)) : 0;
    destr.forEach((d, i) => { vis(d, ex > 0); const v = 1.2 + hash(i) * 2.5, an = hash(i + 3) * 6.283; d.position.set(nave.position.x + Math.cos(an) * v * Math.max(0, ex) * 0.8, nave.position.y + 0.2 + Math.sin(an) * v * Math.max(0, ex) * 0.8, 0.5 * Math.sin(i)); d.rotation.set(ex * (1 + i % 3), ex * 2, ex); });
    gas.forEach((m, i) => { vis(m, ex > 0.2); const k = ((t * 0.5 + hash(i) * 2) % 2); m.position.set(nave.position.x + 0.5 + k * 1.0 + hash(i + 2) * 0.3, nave.position.y + 0.2 + (hash(i + 4) - 0.5) * 0.7 + k * 0.3, 0.2); m.scale.setScalar(Math.max(0.2, 1.3 - k * 0.5)); m.material.opacity = 0.7 * (1 - k / 2); });
    const sh = ex > 0 && ex < 0.8 ? 0.12 * Math.sin(t * 60) * (1 - ex / 0.8) : 0;
    return { mundo: P, cam: [sh, sh, 10], olha: [0, 0.4, 0], fov: 36 };
  }
  // ───── cabine
  const C0 = (cam, olha, extra = {}) => ({ mundo: C, cam, olha, fov: 36, ...extra });
  const pos = (p, x, z, ry = 0, y = 0) => { vis(p.raiz, true); poe(p.raiz, C); p.raiz.position.set(x, y, z); p.raiz.rotation.set(0, ry, 0); };
  fumo.forEach((m) => vis(m, false)); limpo.forEach((m) => vis(m, false)); geloP.forEach((m) => vis(m, false)); vis(adaptMao, false);
  luzC.intensity = 6; CB.hemi.intensity = 0.75; luzes.forEach((l, i) => vis(l, true)); vis(boia, t >= E.d_barco);
  terraJ.scale.setScalar(1);
  if (t < E.w_frio) { // lição 1: a nave de pouso vira barco salva-vidas
    const f = (k) => oc(seg(t, E.w_l1 + 0.3 + (2 - k) * 0.9, E.w_l1 + 2.6 + (2 - k) * 0.9));
    const xs = [-1.25, 0, 1.25], zs = [-0.2, 0.3, -0.2], P3 = [a1, a2, a3];
    P3.forEach((p, i) => { const q = f(i); pos(p, lerp(-4.2, xs[i], q), zs[i], lerp(1.2, 0, q) + (i - 1) * 0.12); p.pose(q < 0.98 ? POSES.andando(t, i, 0.6) : mix(POSES.parado(t, i), POSES.falando(t, i), 0.25)); p.rosto(t, { semente: i, boca: 0 }); });
    CB.hemi.intensity = 0.75; const p = io(seg(t, E.w_l1, E.w_frio));
    return C0([lerp(-0.2, 0.0, p), 1.7, lerp(11.2, 10.4, p)], [0, 1.5, 0]);
  }
  if (t < E.w_filtro) { // frio e ar ruim
    const xs = [-1.25, 0, 1.25], zs = [-0.2, 0.3, -0.2];
    [a1, a2, a3].forEach((p, i) => { pos(p, xs[i] + tremor(t, 0.01), zs[i], (i - 1) * 0.12); p.pose(mix(POSES.parado(t, i), FRIO, 0.9)); p.rosto(t, { semente: i, medo: 0.3, respira: 3 }); });
    CB.hemi.intensity = 0.5; luzC.color.set('#a8c8ff'); luzC.intensity = 4;
    geloP.forEach((m, i) => { vis(m, true); const k = ((t * 0.4 + hash(i) * 3) % 1); m.position.set((hash(i + 1) - 0.5) * 4.2, 3.2 - k * 3.0, -1.5 + hash(i + 2) * 2.4); });
    const tg = seg(t, E.w_frio + 1.2, E.w_filtro - 0.3);
    fumo.forEach((m, i) => { vis(m, tg > 0.02); const k = ((t * 0.35 + hash(i) * 3) % 1); m.position.set((hash(i + 1) - 0.5) * 4.4, 0.6 + k * 2.3, -1.6 + hash(i + 2) * 2.0); m.material.opacity = 0.32 * tg * Math.sin(k * 3.14); m.scale.setScalar(1 + k); });
    const p = io(seg(t, E.w_frio, E.w_filtro));
    return C0([lerp(0.0, 0.1, p), 1.7, lerp(10.4, 10.2, p)], [0, 1.5, 0], { filtro: 1 });
  }
  if (t < E.w_l2) { // os filtros não encaixam
    const t0 = E.w_filtro, tr = t - t0;
    const fit = tr < 3.0; vis(canQ, fit); vis(canR, !fit);
    const q = fit ? io(seg(tr, 0.4, 2.0)) : io(seg(tr, 3.2, 4.4));
    if (fit) canQ.position.set(0, 2.0, lerp(3, -0.5, q)); else { const bat = q > 0.97 ? 0.05 * Math.sin(t * 30) : 0; canR.position.set(bat, 2.0, lerp(3, 0.05, q)); }
    vis(okA, fit && tr > 2.0); vis(okB, fit && tr > 2.0); vis(noA, !fit && tr > 4.4); vis(noB, !fit && tr > 4.4);
    return { mundo: F, cam: [0, 2.2, 9.5], olha: [0, 2.0, 0], fov: 36 };
  }
  // ───── sala dos engenheiros
  const EG = (cam, olha) => ({ mundo: EN, cam, olha, fov: 36 });
  const pe = (p, x, ry, pose) => { vis(p.raiz, true); poe(p.raiz, EN); p.raiz.position.set(x, 0, -1.6); p.raiz.rotation.set(0, ry, 0); p.pose(pose); p.rosto(t, { semente: x, boca: 0.1 }); };
  if (t < E.w_ar) {
    vis(lamp, false); vis(lampB, false); vis(lampH, false);
    const m = seg(t, E.w_adapt, E.w_adapt + 3.4);
    // lição 2: itens na mesa; depois viram o adaptador
    const e = io(m);
    iBag.position.set(lerp(-1.3, 0, e), lerp(1.03, 1.55, e), lerp(0.05, 0.1, e)); iBag.scale.set(lerp(1, 0.75, e), 1, lerp(1, 0.75, e));
    iCar.position.set(lerp(-0.45, 0, e), lerp(1.05, 1.07, e), lerp(0.05, 0.1, e));
    iMan.position.set(lerp(0.45, 0, e), lerp(1.1, 1.3, e), lerp(0.05, 0.1, e)); iMan.rotation.set(Math.PI / 2, 0, 0);
    iFita.position.set(lerp(1.3, 0, e), lerp(1.1, 1.78, e), lerp(0.05, 0.1, e));
    if (t >= E.w_adapt) { iBag.rotation.y = 0; }
    pe(e1, -1.4, 0.35, mix(POSES.falando(t, 0), POSES.aponta(t), 0.4));
    pe(e2, 0, 0, POSES.falando(t, 1));
    pe(e3, 1.4, -0.35, mix(POSES.falando(t, 2), POSES.aponta(t), t >= E.w_adapt ? 0.0 : 0.0));
    if (t >= E.d_ideia) { vis(lamp, true); vis(lampB, true); vis(lampH, true); lampH.scale.setScalar(1 + 0.15 * Math.sin(t * 10)); }
    const p = io(seg(t, E.w_l2, E.w_ar));
    return EG([lerp(0.0, 0.1, p), 2.1, lerp(10.8, 9.2, p)], [0, 1.5, 0]);
  }
  // ───── de volta à cabine: ar limpo, calma, rota
  const xs = [-1.25, 0, 1.25], zs = [-0.2, 0.3, -0.2];
  if (t < E.w_l3) { // montam a peça; o ar fica limpo
    const k = seg(t, E.w_ar, E.w_l3 - 0.3);
    [a1, a3].forEach((p, i) => { const x = i ? xs[2] : xs[0]; pos(p, x, zs[i * 2], (i ? -1 : 1) * 0.15); p.pose(mix(POSES.parado(t, i), POSES.falando(t, i), 0.3)); p.rosto(t, { semente: i, boca: 0 }); });
    pos(a2, xs[1], 0.3, 0); a2.pose({ ...POSES.parado(t), oL: [-0.3, -1.25], oR: [0.3, -1.25], cL: -0.7, cR: -0.7 }); a2.rosto(t, { boca: 0 });
    vis(adaptMao, true); adaptMao.position.set(0, 1.12, 1.0); adaptMao.rotation.set(0, 0, 0);
    fumo.forEach((m, i) => { vis(m, k < 0.98); const kk = ((t * 0.35 + hash(i) * 3) % 1); m.position.set((hash(i + 1) - 0.5) * 4.4, 0.6 + kk * 2.3, -1.6 + hash(i + 2) * 2.0); m.material.opacity = 0.32 * (1 - k) * Math.sin(kk * 3.14); m.scale.setScalar(1 + kk); });
    limpo.forEach((m, i) => { vis(m, k > 0.2); const kk = ((t * 0.5 + hash(i) * 3) % 1); m.position.set((hash(i + 1) - 0.5) * 4.2, 0.4 + kk * 2.6, -1.5 + hash(i + 2) * 2.4); });
    CB.hemi.intensity = lerp(0.5, 0.8, k);
    const p = io(seg(t, E.w_ar, E.w_l3));
    return C0([0, 1.7, lerp(10.4, 9.0, p)], [0, 1.4, 0]);
  }
  // lição 3: calma; a Terra na janela fica maior
  terraJ.scale.setScalar(lerp(1, 1.5, io(seg(t, E.w_l3, E.w_mar))));
  [a1, a2, a3].forEach((p, i) => { pos(p, xs[i], zs[i], (i - 1) * 0.12); p.pose(mix(POSES.parado(t, i), { oL: [-0.15, 0.05], oR: [0.15, 0.05], cL: -0.35, cR: -0.35 }, 0.7)); p.rosto(t, { semente: i, boca: 0, respira: 2 }); });
  if (t < E.w_mar) { const p = io(seg(t, E.w_l3, E.w_mar)); return C0([0, 1.9, lerp(10.8, 10.2, p)], [0, 1.7, 0]); }
  // ───── pouso no oceano
  const sea = (cam, olha) => ({ mundo: MA, cam, olha, fov: 36 });
  ondas(t, 0.12);
  const tq = E.w_mar + 2.9;
  const desce = io(seg(t, E.w_mar, tq));
  const cy = lerp(4.2, 0.35, desce);
  vis(para, t < tq + 0.6); vis(capsula, true);
  capsula.position.set(0, cy, 0); capsula.rotation.set(0.08 * Math.sin(t * 2), 0, 0.08 * Math.sin(t * 1.7));
  para.position.set(0, cy, 0); para.scale.setScalar(lerp(1, 0.001, seg(t, tq, tq + 0.6)));
  const alvos = linhas.map(([px, py, sx]) => [px + sx * 0.8, py - 0.05]);
  fios.forEach((f, i) => { vis(f, t < tq + 0.3); const [px, py] = alvos[i]; const ax = 0, ay = 1.0; const dx = px - ax, dy = py - ay; const L = Math.hypot(dx, dy);
    f.scale.set(1, L, 1); f.position.set(cy * 0 + ax + dx / 2, cy + ay + dy / 2, 0); f.rotation.set(0, 0, -Math.atan2(dx, dy)); });
  if (t < E.w_fim) {
    capsula.position.y = t > tq ? 0.2 : cy; capsula.position.z = 0; capsula.position.x = t > tq ? 100 : 0;
    navio.position.set(-5, 0, -9); navio.rotation.set(0, 0.2, 0);
    if (t < tq + 0.4) return sea([0, lerp(cy + 2.2, 1.6, desce), 14.5], [0, lerp(cy + 2.0, 1.0, desce), 0]);
    // astronautas na balsa
    vis(balsa, true); balsa.position.y = 0.05 * Math.sin(t * 2);
    [a1, a2, a3].forEach((p, i) => { vis(p.raiz, true); poe(p.raiz, MA); p.raiz.position.set(-1.75 + i * 1.45, 0.24 + balsa.position.y, 2.2); p.raiz.rotation.set(0, (1 - i) * 0.1, 0);
      p.pose(mix(POSES.falando(t, i), POSES.aceno(t + i), 0.7)); p.rosto(t, { semente: i, boca: 0.2 }); });
    const q = io(seg(t, tq + 0.4, E.w_fim));
    return sea([0, 2.2, 14.5], [0, 1.6, 0]);
  }
  // ───── fecho
  vis(balsa, false); vis(para, false); capsula.position.set(100, 0, 0);
  zeFala(t, t > E.w_fim + 0.6 ? aceno : falando);
  return { mundo: S, cam: [0.2, 2.0, 10.0], olha: [0.1, 1.8, 0], fov: 36 };
}

roda({
  quadro,
  destaque: /vivos|astronautas|quilômetros|nave|oxigênio|explodiu|lua|ar|gás|filtros|quadrados|redondos|encaixavam|barco|frio|lição|calma|inventaram|adaptador|rádio|limpo|rota|oceano|equipe|segue|curte|mil|improviso/i,
  textos: {
    titulo: [0.25, E.w_nave - 0.1, 'APOLO 13<br><i>VOLTARAM VIVOS</i><small>história real · 1970</small>'],
    chips: [[E.w_nave + 0.05, E.x_explodiu - 0.1, '<b>🚀</b>APOLO 13 · A CAMINHO DA LUA'], [E.x_explodiu + 0.05, E.w_perde - 0.1, '<b>💥</b>O TANQUE EXPLODIU'],
      [E.w_perde + 0.05, E.w_l1 - 0.1, '<b>🌑</b>POUSO NA LUA CANCELADO'], [E.w_l1 + 0.05, E.w_frio - 0.1, '<b>1</b>LIÇÃO 1 · USAR O QUE SOBROU'],
      [E.w_frio + 0.05, E.w_filtro - 0.1, '<b>🥶</b>FRIO E AR RUIM'], [E.w_filtro + 0.05, E.w_l2 - 0.1, '<b>⬜</b>QUADRADO × REDONDO'],
      [E.w_l2 + 0.05, E.w_adapt - 0.1, '<b>2</b>LIÇÃO 2 · PENSAR JUNTO'], [E.w_adapt + 0.05, E.w_ar - 0.1, '<b>💡</b>UM ADAPTADOR IMPROVISADO'],
      [E.w_ar + 0.05, E.w_l3 - 0.1, '<b>✅</b>AR LIMPO'], [E.w_l3 + 0.05, E.w_mar - 0.1, '<b>3</b>LIÇÃO 3 · MANTER A CALMA'],
      [E.w_mar + 0.05, E.w_fim - 0.1, '<b>🌊</b>OCEANO PACÍFICO · SALVOS']],
    grandes: [[1.4, E.w_nave - 0.3, () => `300 mil km<small>longe da Terra</small>`]],
    flash: [E.d_vivos, E.x_explodiu, E.d_barco, E.d_ideia, E.d_calma],
    filtro: (t) => (t > E.w_frio && t < E.w_filtro ? 'saturate(0.75) hue-rotate(-8deg) brightness(1.05)' : ''),
  },
});

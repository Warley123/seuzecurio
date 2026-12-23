// E se: um avião voasse até o Sol (~150 milhões de km; avião ~900 km/h; ~19 anos; sem ar no espaço; calor derrete; foguete).
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda, v3 } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';
import { nuvens, aviao } from '/motor3d/objetos.js';

const MB = (c, o = {}) => new T.MeshBasicMaterial({ color: c, ...o });

// ── sala do Seu Zé ───────────────────────────────────────────────────────
const KS = mundo({ ceu: '#cfe9f2', hemi: ['#fff6e4', '#8a7a60', 1.1], sol: ['#fff1d6', 1.8, [4, 9, 8]], sombra: 7 });
const S = KS.s;
add(new T.PlaneGeometry(26, 14), M('#e4cf9f'), [0, 0, 2], [1, 1, 1], [-Math.PI / 2, 0, 0], S);
add(new T.BoxGeometry(26, 12, 0.2), M('#f0d9a8'), [0, 6, -1.6], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(26, 0.2, 0.26), M('#8a6440'), [0, 0.1, -1.45], [1, 1, 1], [0, 0, 0], S);
// janela com sol
add(new T.BoxGeometry(3.2, 3.4, 0.1), M('#5a3a22'), [-2.4, 3.2, -1.42], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(2.8, 3.0, 0.08), MB('#8fd0ff'), [-2.4, 3.2, -1.36], [1, 1, 1], [0, 0, 0], S);
add(SPH(0.6, 24, 16), MB('#ffd23a'), [-2.0, 3.8, -1.3], [1, 1, 0.3], [0, 0, 0], S);
for (let i = 0; i < 8; i++) add(new T.BoxGeometry(0.1, 0.5, 0.02), MB('#ffd23a'), [-2.0 + Math.cos(i * Math.PI / 4) * 0.95, 3.8 + Math.sin(i * Math.PI / 4) * 0.95, -1.3], [1, 1, 1], [0, 0, i * Math.PI / 4 + Math.PI / 2], S);
add(new T.BoxGeometry(0.05, 3.0, 0.1), M('#5a3a22'), [-2.4, 3.2, -1.3], [1, 1, 1], [0, 0, 0], S);
const ze = pessoa(S, { ze: true, camisa: '#d0883a', escala: 0.9 });
function zeFala(t, pose) { ze.raiz.visible = true; ze.raiz.position.set(0.6, 0, 0.8); ze.raiz.rotation.set(0, -0.3, 0); ze.pose(pose); ze.rosto(t, { boca: fala(t) }); }

// ── espaço: Terra embaixo, Sol em cima ───────────────────────────────────
function estrelas(par, n = 400, raio = 60) {
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { pos[i * 3] = (hash(i * 3 + 1) - 0.5) * raio; pos[i * 3 + 1] = (hash(i * 3 + 2) - 0.5) * raio * 1.2; pos[i * 3 + 2] = -10 - hash(i * 3 + 3) * 30; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3));
  const p = new T.Points(g, new T.PointsMaterial({ color: '#ffffff', size: 0.16, sizeAttenuation: true })); par.add(p); return p; }
function terra(par, rr) { const g = grupo(par);
  add(SPH(rr, 40, 30), M('#2f78d0', { roughness: 0.6 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], g);
  const cont = grupo(g);
  for (const [a, b, s] of [[0.5, 0.3, 0.32], [-0.6, 0.1, 0.36], [0.1, -0.6, 0.26], [-0.2, 0.7, 0.22], [1.2, -0.1, 0.3], [2.2, 0.3, 0.3], [3.0, -0.3, 0.3]]) {
    const x = Math.cos(a) * Math.cos(b), y = Math.sin(b), z = Math.sin(a) * Math.cos(b);
    const m = add(SPH(rr * s, 14, 10), M('#4a9a3c', { roughness: 0.9 }), [x * rr * 0.97, y * rr * 0.97, z * rr * 0.97], [1, 1, 0.3], [0, 0, 0], cont); m.lookAt(x * 3 * rr, y * 3 * rr, z * 3 * rr); }
  add(SPH(rr * 1.07, 30, 22), MB('#9fd8ff', { transparent: true, opacity: 0.22, side: T.BackSide }), [0, 0, 0], [1, 1, 1], [0, 0, 0], g);
  g.cont = cont; return g; }
function solzao(par, rr) { const g = grupo(par);
  add(SPH(rr, 40, 30), MB('#ffcf2a'), [0, 0, 0], [1, 1, 1], [0, 0, 0], g);
  add(SPH(rr * 1.18, 30, 22), MB('#ff9a1a', { transparent: true, opacity: 0.35 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], g);
  add(SPH(rr * 1.45, 30, 22), MB('#ff7a10', { transparent: true, opacity: 0.16 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], g);
  const raios = grupo(g); for (let i = 0; i < 14; i++) add(new T.ConeGeometry(rr * 0.12, rr * 0.5, 8), MB('#ffb21a'), [Math.cos(i * Math.PI / 7) * rr * 1.2, Math.sin(i * Math.PI / 7) * rr * 1.2, 0], [1, 1, 1], [0, 0, i * Math.PI / 7 - Math.PI / 2], raios);
  g.raios = raios; return g; }

const KE = mundo({ ceu: '#050816', hemi: ['#cfd8ff', '#5a70b0', 1.6], sol: ['#fff3d0', 2.2, [0, 12, 8]], sombra: 6 });
const E_ = KE.s; estrelas(E_);
const terraE = terra(E_, 0.5); terraE.position.set(0, 0.4, 0);
const solE = solzao(E_, 0.85); solE.position.set(0, 3.25, -1);
// pontinhos do caminho
const caminho = []; for (let i = 0; i < 18; i++) caminho.push(add(SPH(0.04, 8, 6), MB('#ffffff'), [0, 1.2 + i * 0.1, 0.1], [1, 1, 1], [0, 0, 0], E_));
const aviE = aviao(E_); aviE.g.scale.setScalar(0.075); aviE.g.rotation.z = Math.PI / 2;
// régua de medida entre Terra e Sol
const reguaE = grupo(E_, [0.9, 0, 0]); add(new T.BoxGeometry(0.03, 2.4, 0.03), MB('#ffd23a'), [0, 2.0, 0], [1, 1, 1], [0, 0, 0], reguaE);
add(new T.BoxGeometry(0.3, 0.03, 0.03), MB('#ffd23a'), [0, 0.8, 0], [1, 1, 1], [0, 0, 0], reguaE); add(new T.BoxGeometry(0.3, 0.03, 0.03), MB('#ffd23a'), [0, 3.2, 0], [1, 1, 1], [0, 0, 0], reguaE);

// ── céu: avião a 900 km/h ────────────────────────────────────────────────
const KC = mundo({ ceu: '#6fb4ee', hemi: ['#fff6e4', '#7aa0c8', 1.2], sol: ['#fff1d6', 1.8, [4, 9, 8]], sombra: 9 });
const C = KC.s;
const nuvG = grupo(C);
nuvens(nuvG, [[-10, -2, -4, 2], [-4, -4, -3, 2.4], [4, -3, -5, 2.2], [10, -2.5, -3, 2.6], [16, -3.5, -4, 2.2], [-16, -3, -4, 2.4]], { emis: 0.3 });
const aviC = aviao(C); aviC.g.scale.setScalar(0.5);
const riscos = []; for (let i = 0; i < 10; i++) riscos.push(add(new T.BoxGeometry(3.4, 0.06, 0.06), MB('#ffffff', { transparent: true, opacity: 0.55 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], C));

// ── perto do Sol: o avião derrete ────────────────────────────────────────
const KQ = mundo({ ceu: '#2a0a02', hemi: ['#ffd9a0', '#401000', 1.3], sol: ['#ffe0a0', 2.5, [0, 3, 8]], sombra: 6 });
const Q = KQ.s; estrelas(Q, 120);
const solQ = solzao(Q, 6.0); solQ.position.set(0, 7, -9);
const aviQ = aviao(Q); aviQ.g.scale.setScalar(0.21); aviQ.g.rotation.set(0, 0.2, 0.18);
const matsQ = []; aviQ.g.traverse((o) => { if (o.material && o.material.emissive) matsQ.push([o.material, o.material.color.clone()]); });
const fagulhas = []; for (let i = 0; i < 22; i++) fagulhas.push(add(SPH(0.07, 8, 6), MB('#ffb030'), [0, 0, 0], [1, 1, 1], [0, 0, 0], Q));
const gotas = []; for (let i = 0; i < 8; i++) gotas.push(add(SPH(0.1, 10, 8), MB('#f06a20'), [0, 0, 0], [1, 1, 1], [0, 0, 0], Q));

// ── foguete ──────────────────────────────────────────────────────────────
const KF = mundo({ ceu: '#050816', hemi: ['#aab8ff', '#101830', 1.1], sol: ['#fff3d0', 2.0, [4, 8, 8]], sombra: 6 });
const F = KF.s; estrelas(F, 300);
const terraF = terra(F, 3.2); terraF.position.set(0, -6.2, -2);
const fog = grupo(F);
add(CAP(0.38, 1.6), M('#f4f4f0', { roughness: 0.3, metalness: 0.2 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], fog);
add(new T.ConeGeometry(0.38, 0.8, 24), M('#e03a2a'), [0, 1.6, 0], [1, 1, 1], [0, 0, 0], fog);
add(SPH(0.15, 14, 10), MB('#7fd0ff'), [0, 0.7, 0.34], [1, 1, 0.5], [0, 0, 0], fog);
for (const a of [0, 1, 2]) add(RB(0.08, 0.9, 0.6, 0.03), M('#e03a2a'), [Math.cos(a * 2.094) * 0.42, -0.85, Math.sin(a * 2.094) * 0.42], [1, 1, 1], [0, -a * 2.094, 0], fog);
const chama = add(new T.ConeGeometry(0.28, 1.5, 16), MB('#ffb21a'), [0, -1.95, 0], [1, 1, 1], [Math.PI, 0, 0], fog);
const chama2 = add(new T.ConeGeometry(0.15, 1.0, 16), MB('#fff3b0'), [0, -1.7, 0], [1, 1, 1], [Math.PI, 0, 0], fog);

function quadro(t) {
  const falando = { ...POSES.falando(t) };
  const aceno = mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9));
  ze.raiz.visible = false;
  // ───── gancho
  if (t < E.w_longe) {
    zeFala(t, mix(falando, POSES.aponta(t), seg(t, 0.5, 1.2)));
    const p = io(seg(t, 0, E.w_longe));
    return { mundo: S, cam: [lerp(0.3, 0.2, p), 2.0, lerp(10.8, 9.6, p)], olha: [0.1, 1.7, 0], fov: 36 };
  }
  // ───── o Sol é muito longe
  if (t < E.w_aviao) {
    const p = io(seg(t, E.w_longe, E.w_aviao)), f = seg(t, E.w_longe + 0.2, E.d_cento + 1.2);
    terraE.rotation.y = t * 0.25; solE.raios.rotation.z = t * 0.3; solE.scale.setScalar(1 + 0.03 * Math.sin(t * 3));
    aviE.g.visible = false; caminho.forEach((c, i) => { c.visible = i / caminho.length < f; c.position.set(0, 1.0 + i * 0.12, 0.1); });
    reguaE.visible = true;
    return { mundo: E_, cam: [0, 0.4 + lerp(0.2, 0, p), lerp(17, 15.5, p)], olha: [0, 0.35, 0], fov: 40 };
  }
  reguaE.visible = false;
  // ───── avião a 900 km/h
  if (t < E.w_anos) {
    const p = seg(t, E.w_aviao, E.w_anos);
    aviC.g.visible = true; aviC.gira(t); aviC.g.position.set(lerp(-0.2, 0.2, io(p)), 4.2 + 0.1 * Math.sin(t * 3), 0); aviC.g.rotation.set(0.1 * Math.sin(t * 2), -0.5 + 0.1 * Math.sin(t * 1.3), 0.05 * Math.sin(t * 1.7));
    nuvG.position.x = -((t - E.w_aviao) * 9) % 8; nuvG.position.y = 3.3;
    riscos.forEach((r, i) => { r.visible = true; const u = ((t * 6 + i * 0.37) % 1); r.position.set(lerp(7, -7, u), 2.2 + hash(i * 5 + 2) * 4.0, hash(i + 9) * 2 - 1); r.scale.x = 0.6 + hash(i) * 0.9; });
    return { mundo: C, cam: [0, 4.6, 15], olha: [0, 4.1, 0], fov: 38 };
  }
  riscos.forEach((r) => { r.visible = false; });
  // ───── 19 anos voando em direção ao Sol
  if (t < E.w_nem) {
    const p = io(seg(t, E.w_anos, E.w_nem - 0.3));
    terraE.rotation.y = t * 0.25; solE.raios.rotation.z = t * 0.3; solE.scale.setScalar(1 + 0.03 * Math.sin(t * 3));
    caminho.forEach((c, i) => { c.visible = true; c.position.set(0, 1.0 + i * 0.12, 0.1); });
    aviE.g.visible = true; aviE.gira(t); aviE.g.position.set(0.0, lerp(0.9, 2.75, p), 0.2);
    return { mundo: E_, cam: [0, 0.4 + lerp(0, 0.5, p), lerp(15.5, 13, p)], olha: [0, lerp(0.35, 1.5, p), 0], fov: 40 };
  }
  // ───── perto do Sol: sem ar, derrete
  if (t < E.w_foguete) {
    const q = seg(t, E.x_derreteria - 1.2, E.x_derreteria + 1.6), s0 = seg(t, E.w_nem, E.w_foguete);
    solQ.raios.rotation.z = t * 0.2; solQ.scale.setScalar(1 + 0.02 * Math.sin(t * 4));
    aviQ.g.position.set(0.1 * Math.sin(t * 9) * q, 3.0 + 0.04 * Math.sin(t * 3) - 0.36 * oc(q), 0);
    aviQ.g.scale.set(0.21, 0.21 * (1 - 0.65 * oc(q)), 0.21 * (1 + 0.2 * q));
    aviQ.gira(0);
    matsQ.forEach(([m, c0]) => { m.color.copy(c0).lerp(new T.Color('#ff4a10'), q); m.emissive.set('#ff5010'); m.emissiveIntensity = 0.9 * q; });
    fagulhas.forEach((s, i) => { s.visible = q > 0.05; const u = (t * 1.5 + i * 0.173) % 1; s.position.set(aviQ.g.position.x + (hash(i * 2) - 0.5) * 3 * (0.3 + u), aviQ.g.position.y + (hash(i * 3) - 0.3) * 1.4 + u * 1.5, 0.4 + hash(i) * 0.5); s.scale.setScalar(Math.max(0.01, 1 - u)); });
    gotas.forEach((s, i) => { s.visible = q > 0.25; const u = ((t * 1.1 + i * 0.31) % 1); s.position.set(aviQ.g.position.x + (hash(i * 7) - 0.5) * 2.4, aviQ.g.position.y - 0.3 - u * 1.8 * q, 0.5); s.scale.setScalar(Math.max(0.01, (1 - u) * q)); });
    return { mundo: Q, cam: [lerp(0, 0.3, s0), 2.9, lerp(10, 8, s0)], olha: [0, 3.0, 0], fov: 40 };
  }
  // ───── foguete
  if (t < E.w_fim) {
    const p = seg(t, E.w_foguete, E.w_fim);
    terraF.rotation.y = t * 0.2;
    fog.position.set(0.1 * Math.sin(t * 2), lerp(0.2, 2.8, io(p)), 0); fog.rotation.z = 0.04 * Math.sin(t * 3);
    chama.scale.set(1, 0.85 + 0.25 * Math.sin(t * 30), 1); chama2.scale.set(1, 0.8 + 0.3 * Math.sin(t * 37), 1);
    return { mundo: F, cam: [0, 1.2, 12], olha: [0, 0.6, 0], fov: 40 };
  }
  zeFala(t, t > E.w_fim + 0.6 ? aceno : falando);
  return { mundo: S, cam: [0.2, 2.0, 10.0], olha: [0.1, 1.8, 0], fov: 36 };
}

roda({
  quadro,
  destaque: /sol|avião|cento|novecentos|dezenove|anos|derreteria|foguete|segue|curte|quil|milhões/i,
  textos: {
    titulo: [0.25, E.w_longe - 0.1, 'E SE UM AVIÃO<br><i>VOASSE ATÉ O SOL?</i><small>e se...?</small>'],
    chips: [[E.w_longe + 0.05, E.w_aviao - 0.1, '<b>☀️</b>SOL: ~150 MILHÕES DE km'], [E.w_aviao + 0.05, E.w_anos - 0.1, '<b>✈️</b>AVIÃO: ~900 km/h'],
      [E.w_anos + 0.05, E.w_nem - 0.1, '<b>⏳</b>VOANDO SEM PARAR: ~19 ANOS'], [E.w_nem + 0.05, E.x_derreteria - 0.1, '<b>🚫</b>NO ESPAÇO NÃO TEM AR'],
      [E.x_derreteria - 0.05, E.w_foguete - 0.1, '<b>🔥</b>O CALOR DERRETE TUDO'], [E.w_foguete + 0.05, E.w_fim - 0.1, '<b>🚀</b>FOGUETE VAI AO ESPAÇO']],
    grandes: [],
    flash: [E.d_cento, E.d_novecentos, E.d_dezenove, E.x_derreteria],
  },
});

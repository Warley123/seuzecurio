// Relato 3D: o pouso no rio Hudson (15/01/2009). Tomadas casadas com os eventos (E.*).
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';
import * as O from '/motor3d/objetos.js';

const MB = (c, o = {}) => new T.MeshBasicMaterial({ color: c, ...o });
const vis = (o, v) => { o.visible = v; };
const poe = (obj, pai) => { if (obj.parent !== pai) pai.add(obj); };

// ── água do rio ──────────────────────────────────────────────────────────
function mar(par, cor, { tam = 160, n = 70 } = {}) {
  const geo = new T.PlaneGeometry(tam, tam, n, n), m = add(geo, M(cor, { roughness: 0.3, metalness: 0.1 }), [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0], par); m.castShadow = false;
  const b = Float32Array.from(geo.attributes.position.array), esp = tam / n;
  return (t, amp = 0.08) => { const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = b[i * 3], z = -b[i * 3 + 1];
      p.setZ(i, amp * (Math.sin(x * 0.33 + t * 1.3) * 0.6 + Math.sin(z * 0.27 - t * 1.1 + x * 0.1) * 0.5 + Math.sin((x + z) * 0.7 + t * 2.1) * 0.15)); }
    p.needsUpdate = true; geo.computeVertexNormals(); };
}
// ── avião a jato (nariz para +x, raio 0,55). escala de gente: use g.scale ~3,4 ──
function jato(par) {
  const g = grupo(par), BR = M('#f4f4f0', { roughness: 0.35, metalness: 0.2 }), FX = M('#2f5fa8', { roughness: 0.4 }), ESC = M('#1e2a3a', { roughness: 0.15, metalness: 0.4 }), CZ = M('#9aa0aa', { metalness: 0.5, roughness: 0.4 });
  add(new T.CylinderGeometry(0.55, 0.55, 5.4, 32), BR, [0, 0, 0], [1, 1, 1], [0, 0, Math.PI / 2], g);
  add(SPH(0.55, 32, 24), BR, [2.7, 0, 0], [1.7, 1, 1], [0, 0, 0], g);
  add(new T.CylinderGeometry(0.55, 0.14, 2.6, 32), BR, [-3.9, 0.12, 0], [1, 1, 1], [0, 0, Math.PI / 2 - 0.05], g);
  add(new T.CylinderGeometry(0.556, 0.556, 5.0, 32, 1, true), FX, [-0.1, -0.22, 0], [1, 0.1, 1], [0, 0, Math.PI / 2], g);
  add(SPH(0.28, 16, 12), ESC, [3.45, 0.16, 0], [0.6, 0.45, 1.3], [0, 0, -0.3], g);
  for (let x = -2.2; x < 2.4; x += 0.4) for (const sz of [-1, 1]) add(SPH(0.07, 10, 8), ESC, [x, 0.14, 0.53 * sz], [0.9, 1.2, 0.35], [0, 0, 0], g);
  const asas = [], motores = [];
  for (const sz of [-1, 1]) {
    const L = 3.6, dx = -0.42, dz = sz, n = Math.hypot(dx, dz), ang = Math.atan2(dx, dz), r0 = [0.5, -0.25, 0.5 * sz];
    const cx = r0[0] + dx / n * L / 2, cz = r0[2] + dz / n * L / 2;
    asas.push(add(RB(1.5, 0.1, L, 0.04), BR, [cx, r0[1], cz], [1, 1, 1], [0, ang, 0], g));
    const mx = r0[0] + dx / n * 1.2 - 0.3, mz = r0[2] + dz / n * 1.2; const mt = grupo(g, [mx + 0.5, -0.62, mz]); motores.push(mt);
    add(new T.CylinderGeometry(0.22, 0.22, 0.95, 20), CZ, [0, 0, 0], [1, 1, 1], [0, 0, Math.PI / 2], mt);
    add(new T.CylinderGeometry(0.16, 0.16, 0.05, 20), M('#222'), [0.48, 0, 0], [1, 1, 1], [0, 0, Math.PI / 2], mt);
    add(RB(0.6, 0.1, 0.5, 0.04), CZ, [0, 0.4, 0], [1, 1, 1], [0, 0, 0], g).position.set(mx + 0.5, -0.32, mz);
    add(RB(0.9, 0.08, 2.0, 0.03), BR, [-4.8, 0.45, 0], [1, 1, 1], [0, 0, 0], g);
  }
  add(RB(1.1, 1.3, 0.1, 0.04), FX, [-4.6, 1.1, 0], [1, 1, 1], [0, 0, -0.3], g);
  g.userData = { asas, motores }; return g;
}
// ── cidade (prédios dos dois lados do rio) ─────────────────────────────────
function predios(par, x0, x1, z0, z1, n, alt, sem) { const g = grupo(par), cores = ['#8a98a8', '#a9b4c0', '#6f7f90', '#b8aa98', '#7c8aa0'];
  for (let i = 0; i < n; i++) { const w = 1.4 + hash(i + sem) * 2.2, d = 1.4 + hash(i + sem + 9) * 2, h = alt * (0.4 + hash(i + sem + 4) * 1.0);
    const x = lerp(x0, x1, hash(i + sem + 2)), z = lerp(z0, z1, hash(i + sem + 6));
    add(RB(w, h, d, 0.05), M(cores[i % cores.length], { roughness: 0.6, metalness: 0.2 }), [x, h / 2, z], [1, 1, 1], [0, 0, 0], g);
    if (hash(i + sem + 11) > 0.6) add(new T.CylinderGeometry(0.03, 0.06, 1.2, 6), M('#8a8f98'), [x, h + 0.6, z], [1, 1, 1], [0, 0, 0], g); }
  return g; }
const ganso = (par) => { const g = grupo(par); g.scale.setScalar(2.2); add(SPH(0.22, 12, 8), M('#5a4a3a'), [0, 0, 0], [1.5, 0.8, 0.8], [0, 0, 0], g);
  add(CAP(0.05, 0.28), M('#1a1a1a'), [0.3, 0.16, 0], [1, 1, 1], [0, 0, -0.7], g); add(SPH(0.07, 8, 6), M('#1a1a1a'), [0.42, 0.3, 0], [1.3, 1, 1], [0, 0, 0], g);
  add(SPH(0.04, 6, 5), M('#f2f2f2'), [0.42, 0.25, 0.04], [1, 1, 1], [0, 0, 0], g);
  const asas = []; for (const s of [-1, 1]) { const a = grupo(g, [0, 0.06, 0.12 * s]); add(RB(0.3, 0.02, 0.6, 0.01), M('#6a5a48'), [0, 0, 0.3 * s], [1, 1, 1], [0, 0, 0], a); asas.push([a, s]); }
  g.userData.asas = asas; return g; };
const nuvem = (par) => { const g = grupo(par); for (const [x, y, z, s] of [[0, 0, 0, 1], [0.8, 0.1, 0.1, 0.8], [-0.8, -0.05, 0, 0.8], [0.3, 0.3, 0, 0.7]]) add(SPH(s, 12, 9), MB('#ffffff', { transparent: true, opacity: 0.85 }), [x, y, z], [1.3, 0.7, 1], [0, 0, 0], g).castShadow = false; return g; };
function balsaBarca(par) { // balsa de passageiros (ferry), proa em +x
  const g = grupo(par), s = new T.Shape(); s.moveTo(-3, -1.3); s.lineTo(2.4, -1.3); s.quadraticCurveTo(3.8, 0, 2.4, 1.3); s.lineTo(-3, 1.3); s.lineTo(-3, -1.3);
  const geo = new T.ExtrudeGeometry(s, { depth: 1.0, bevelEnabled: false }); geo.rotateX(-Math.PI / 2);
  add(geo, M('#f2f2ee', { roughness: 0.5 }), [0, -0.5, 0], [1, 1, 1], [0, 0, 0], g);
  add(new T.BoxGeometry(6.1, 0.18, 2.62), M('#2f5fa8'), [-0.3, 0.2, 0], [1, 1, 1], [0, 0, 0], g);
  add(RB(6.0, 0.08, 2.5, 0.02), M('#b8a888'), [-0.3, 0.55, 0], [1, 1, 1], [0, 0, 0], g);
  add(RB(2.6, 1.0, 1.9, 0.08), M('#f6f6f2'), [-1.6, 1.1, 0], [1, 1, 1], [0, 0, 0], g);
  add(RB(2.7, 0.1, 2.0, 0.04), M('#c83a2a'), [-1.6, 1.65, 0], [1, 1, 1], [0, 0, 0], g);
  for (const x of [-2.5, -1.7, -0.9]) for (const sz of [-1, 1]) add(RB(0.4, 0.3, 0.04, 0.02), M('#2a3a5a'), [x, 1.2, 0.96 * sz], [1, 1, 1], [0, 0, 0], g);
  add(new T.CylinderGeometry(0.22, 0.26, 0.8, 14), M('#c83a2a'), [-2.2, 2.1, 0], [1, 1, 1], [0, 0, 0], g);
  for (const sz of [-1, 1]) { add(RB(5.0, 0.05, 0.05, 0.02), M('#cfcfcf'), [0.3, 1.0, 1.22 * sz], [1, 1, 1], [0, 0, 0], g); }
  return g; }

// ── personagens ──────────────────────────────────────────────────────────
const dummy = new T.Group();
const ze = pessoa(dummy, { ze: true, camisa: '#4a6a8a' });
const sully = pessoa(dummy, { pele: '#e8b48e', camisa: '#f6f6f2', calca: '#1d2a44', bone: '#1d2a44', bigode: '#b8b8b8', cabelo: { estilo: 'curto', cor: '#b8b8b8' }, escala: 0.85, barriga: 0.3 });
const skiles = pessoa(dummy, { pele: '#e0a880', camisa: '#f6f6f2', calca: '#1d2a44', bone: '#1d2a44', cabelo: { estilo: 'curto', cor: '#4a3a2a' }, escala: 0.85, barriga: 0.2 });
const atend = pessoa(dummy, { pele: '#e8b48e', vestido: '#1d3a6a', cabelo: { estilo: 'coque', cor: '#3a2418' }, escala: 0.85, barriga: 0.1 });
const mk = (i, ves) => pessoa(dummy, { pele: ['#e8b48e', '#c08a64', '#f0c4a0', '#a8744a'][i % 4], ...(i % 3 === 1 ? { vestido: ves || ['#a85a3a', '#3a6a5a', '#6a5aa8'][i % 3] } : { camisa: ves || ['#a85a3a', '#3a6a5a', '#6a5aa8', '#c0a040', '#7a7a7a', '#5a7aa8'][i % 6] }),
  cabelo: { estilo: ['curto', 'coque', 'longo', 'curto', 'rabo', 'curto'][i % 6], cor: ['#3a2a1a', '#6a4a2a', '#1a1410', '#a8602a', '#cfcfcf', '#2a1a10'][i % 6] }, escala: 0.8, barriga: 0.1 + 0.1 * (i % 3), calca: '#2a3040' });
const cabP = [0, 1, 2, 3, 4, 5].map((i) => mk(i));
const vestP = [0, 1, 2, 3, 4, 5].map((i) => mk(i + 2, '#ff8a2a'));
vestP.forEach((p, i) => { if (i % 3 === 1) { /* vestido laranja já pela cor */ } });
const marujo = pessoa(dummy, { pele: '#c8946a', camisa: '#2f5fa8', calca: '#2a2f3a', bone: '#2a2f3a', escala: 0.8, barriga: 0.3, barba: '#5a4a3a' });
const marujo2 = pessoa(dummy, { pele: '#e8b48e', camisa: '#2f5fa8', calca: '#2a2f3a', bone: '#2a2f3a', escala: 0.8, barriga: 0.2 });
const todos = [ze, sully, skiles, atend, ...cabP, ...vestP, marujo, marujo2];

// ── sala do Seu Zé ───────────────────────────────────────────────────────
const KS = mundo({ ceu: '#cfe9f2', hemi: ['#fff6e4', '#8a7a60', 1.1], sol: ['#fff1d6', 1.8, [4, 9, 8]], sombra: 7 });
const S = KS.s;
add(new T.PlaneGeometry(26, 14), M('#e4cf9f'), [0, 0, 2], [1, 1, 1], [-Math.PI / 2, 0, 0], S);
add(new T.BoxGeometry(26, 12, 0.2), M('#bcd0e0'), [0, 6, -1.6], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(26, 0.2, 0.26), M('#8a6440'), [0, 0.1, -1.45], [1, 1, 1], [0, 0, 0], S);
S.add(ze.raiz);
const zeFala = (t, pose) => { vis(ze.raiz, true); ze.raiz.position.set(0.9, 0, 0.8); ze.raiz.rotation.set(0, -0.3, 0); ze.pose(pose); ze.rosto(t, { boca: fala(t) }); };
const mesa = grupo(S, [-0.95, 0, 1.0]);
add(new T.CylinderGeometry(0.62, 0.62, 0.08, 28), M('#8a6440'), [0, 0.95, 0], [1, 1, 1], [0, 0, 0], mesa);
add(new T.CylinderGeometry(0.07, 0.07, 0.95, 10), M('#6a4a30'), [0, 0.47, 0], [1, 1, 1], [0, 0, 0], mesa);
add(new T.CylinderGeometry(0.38, 0.38, 0.06, 20), M('#6a4a30'), [0, 0.03, 0], [1, 1, 1], [0, 0, 0], mesa);
const miniJ = jato(mesa); miniJ.scale.setScalar(0.12); miniJ.position.set(0, 1.12, 0);

// ── mundo do rio (dia frio) ──────────────────────────────────────────────
const KD = mundo({ ceu: '#b9d3e4', nevoa: ['#c8dbe8', 40, 170], hemi: ['#eaf2ff', '#5a7488', 1.15], sol: ['#fff4e8', 1.7, [-14, 22, 18]], sombra: 16 });
const D = KD.s; KD.sol.shadow.camera.far = 90; const agitaD = mar(D, '#2f6a86');
predios(D, -55, 55, -75, -50, 70, 13, 1); predios(D, -80, 80, -110, -85, 60, 8, 40);
const gelos = []; for (let i = 0; i < 24; i++) gelos.push(add(RB(0.9 + hash(i) * 1.4, 0.08, 0.7 + hash(i + 3) * 1.2, 0.03), M('#eef6fa', { roughness: 0.4 }), [(hash(i + 7) - 0.5) * 30, 0.03, (hash(i + 9) - 0.5) * 24], [1, 1, 1], [0, hash(i + 2) * 3, 0], D));
const JS = 2.6, JY = 0.12 + 0.2 * JS; // escala do avião grande
const jt = jato(D); jt.scale.setScalar(JS);
const ferry = balsaBarca(D); ferry.scale.setScalar(1.3);
const mostra = (p, par = D) => { poe(p.raiz, par); vis(p.raiz, true); };
const geeseG = []; for (let i = 0; i < 9; i++) geeseG.push(ganso(D));
const nuvens = []; for (let i = 0; i < 7; i++) nuvens.push(nuvem(D));
const puffs = []; for (let i = 0; i < 18; i++) puffs.push(add(SPH(0.25, 8, 6), MB(i % 3 ? '#e8e8e4' : '#3a3a3e', { transparent: true, opacity: 0.8 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], D));
const splash = []; for (let i = 0; i < 26; i++) splash.push(add(SPH(0.22, 8, 6), MB('#ffffff', { transparent: true, opacity: 0.85 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], D));
const confete = O.confete(D, { n: 260, area: 9, alt: 7 });
const xis = grupo(D); for (const s of [-1, 1]) add(RB(0.25, 3.0, 0.25, 0.04), MB('#e83a3a'), [0, 0, 0], [1, 1, 1], [0, 0, s * 0.78], xis).castShadow = false;
const rotaVolta = []; for (let i = 0; i < 10; i++) rotaVolta.push(add(SPH(0.14, 6, 5), MB('#ffffff'), [0, 0, 0], [1, 1, 1], [0, 0, 0], D));
const termo = (() => { const g = grupo(D); add(CAP(0.16, 2.0), M('#f2f2ee'), [0, 0, 0], [1, 1, 1], [0, 0, 0], g); add(CAP(0.08, 0.5), M('#3a8aff'), [0, -0.5, 0.14], [1, 1, 1], [0, 0, 0], g); add(SPH(0.28, 16, 12), M('#3a8aff'), [0, -1.1, 0], [1, 1, 1], [0, 0, 0], g); return g; })();

// ── cabine do avião ──────────────────────────────────────────────────────
const CA = mundo({ ceu: '#151a22', hemi: ['#fff6e6', '#5a5040', 0.95], sol: ['#dfefff', 1.2, [6, 3, 2]], sombra: 5 });
const luzCab = new T.PointLight('#ffe7c4', 7, 11, 1.4); luzCab.position.set(0, 2.4, 1.6); CA.s.add(luzCab);
add(new T.CylinderGeometry(3.3, 3.3, 16, 40, 1, true), M('#e8e2d4', { side: T.BackSide, roughness: 0.9 }), [0, 1.2, -4], [1, 1, 1], [Math.PI / 2, 0, 0], CA.s).castShadow = false;
add(new T.PlaneGeometry(6.6, 16), M('#5a4a3e'), [0, 0.01, -4], [1, 1, 1], [-Math.PI / 2, 0, 0], CA.s);
add(new T.PlaneGeometry(1.2, 16), M('#2a4a8a', { roughness: 1 }), [0, 0.015, -4], [1, 1, 1], [-Math.PI / 2, 0, 0], CA.s);
for (let z = -10; z <= 4; z += 1.05) for (const sx of [-1, 1]) add(RB(0.06, 0.42, 0.3, 0.1), MB('#9cd0ff'), [3.2 * sx, 1.7, z], [1, 1, 1], [0, 0, 0.12 * sx], CA.s).castShadow = false;
const FZ0 = 0; const FZ = [0, -1.5, -3.0, -4.5, -6.0], filasR = [], filasL = [];
for (const z of FZ) { const f = O.poltronas(CA.s, 2, { cor: '#3f6aa8', cinto: false }); f.g.position.set(1.8, 0, z); filasR.push(f); const f2 = O.poltronas(CA.s, 2, { cor: '#3f6aa8', cinto: false }); f2.g.position.set(-1.8, 0, z); filasL.push(f2); }
const lugarCab = [[filasR[0], 0], [filasR[0], 1], [filasL[0], 0], [filasR[1], 1], [filasL[1], 1], [filasR[2], 0]]; // [fila, índice]
const endCab = add(new T.PlaneGeometry(7, 5), M('#d8d2c4'), [0, 1.5, -12], [1, 1, 1], [0, 0, 0], CA.s), aguaCab = add(new T.PlaneGeometry(6.4, 16), MB('#3a7a96', { transparent: true, opacity: 0.55 }), [0, 0.12, -4], [1, 1, 1], [-Math.PI / 2, 0, 0], CA.s); aguaCab.castShadow = false;

// ── cabine de comando ────────────────────────────────────────────────────
const CP = mundo({ ceu: '#26334a', hemi: ['#e6efff', '#3a3f50', 1.0], sol: ['#dfefff', 1.0, [3, 6, 5]], sombra: 4 });
const luzCp = new T.PointLight('#ffe7c4', 6, 9, 1.5); luzCp.position.set(0, 2.5, 2.0); CP.s.add(luzCp);
add(new T.PlaneGeometry(6, 5), M('#3a3f48'), [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0], CP.s);
add(new T.BoxGeometry(6, 3.6, 0.2), M('#cfd4da'), [0, 1.8, -1.7], [1, 1, 1], [0, 0, 0], CP.s);
for (const sx of [-1, 1]) { add(new T.BoxGeometry(0.2, 3.6, 5), M('#cfd4da'), [2.2 * sx, 1.8, 0], [1, 1, 1], [0, 0, 0], CP.s);
  add(RB(0.1, 1.2, 1.6, 0.05), MB('#8fd0ff'), [2.08 * sx, 1.8, 0.0], [1, 1, 1], [0, 0, 0], CP.s).castShadow = false; }
const cpSeats = O.poltronas(CP.s, 2, { cor: '#2a3550', cinto: false }); cpSeats.g.position.set(0, 0, 0);
add(RB(3.2, 0.7, 0.6, 0.06), M('#2a2f38'), [0, 0.9, 1.15], [1, 1, 1], [0.35, 0, 0], CP.s);
const luzes = []; for (let i = 0; i < 8; i++) luzes.push(add(RB(0.14, 0.04, 0.14, 0.02), MB(['#3aff6a', '#ffb02a', '#ff3b3b', '#3aff6a'][i % 4]), [-1.3 + i * 0.37, 1.28, 1.05], [1, 1, 1], [0.35, 0, 0], CP.s));
for (const sx of [-0.475, 0.475]) { add(CAP(0.03, 0.5), M('#111'), [sx, 1.12, 0.78], [1, 1, 1], [0.9, 0, 0], CP.s); add(new T.TorusGeometry(0.15, 0.025, 6, 20), M('#111'), [sx, 1.34, 0.6], [1, 1, 1], [0.5, 0, 0], CP.s); }

const falando0 = (t) => ({ ...POSES.falando(t) });
const PROTEGE = (t, s = 0) => ({ ...POSES.sentado(), tr: 0.95 + 0.03 * Math.sin(t * 7 + s), cab: [0.55, 0, 0], oL: [-0.4, -2.1], oR: [0.4, -2.1], cL: -2.3, cR: -2.3 });
const FICA = (p, x, y, z, ry = 0) => { poe(p.raiz, D); vis(p.raiz, true); p.raiz.position.set(x, y, z); p.raiz.rotation.set(0, ry, 0); };
const clima = (ceu, hemi, sol) => { D.background.set(ceu); D.fog.color.set(ceu); KD.hemi.intensity = hemi; KD.sol.intensity = sol; };

function quadro(t) {
  const falando = falando0(t), aceno = mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9));
  todos.forEach((p) => vis(p.raiz, false));
  [jt, ferry, ...geeseG, ...nuvens, ...puffs, ...splash, xis, ...rotaVolta, termo, ...gelos, miniJ].forEach((o) => vis(o, false)); confete(t, [0, 0, 0], 0);
  clima('#b9d3e4', 1.15, 1.7); D.fog.near = 40; D.fog.far = 170; agitaD(t, 0.08); gelos.forEach((g) => vis(g, true));
  const bob = 0.05 * Math.sin(t * 1.3);
  // ───── gancho: Seu Zé com o avião de brinquedo
  if (t < E.w_nova) {
    vis(miniJ, true); vis(gelos[0], false); zeFala(t, mix(falando, POSES.aponta(t), seg(t, 0.6, 1.2) * (0.5 + 0.5 * Math.sin(t * 0.9))));
    miniJ.rotation.set(0.05 * Math.sin(t * 1.5), -0.5 + 0.2 * Math.sin(t * 0.8), 0.05 * Math.sin(t * 1.3)); miniJ.position.y = 1.12 + 0.015 * Math.sin(t * 1.6);
    const p = io(seg(t, 0, E.w_nova)); return { mundo: S, cam: [lerp(0.2, 0.0, p), 2.0, lerp(10.4, 9.4, p)], olha: [-0.1, 1.6, 0], fov: 36 };
  }
  // ───── Nova York, o rio e o avião passando
  if (t < E.w_sully) {
    const u = seg(t, E.w_nova, E.w_sully); vis(jt, true); jt.scale.setScalar(1.0);
    jt.position.set(lerp(-26, 14, io(u)), lerp(11, 9, u), -6); jt.rotation.set(0.04, 0.0, 0.03 * Math.sin(t)); jt.userData.motores.forEach((m) => vis(m, true));
    nuvens.forEach((n, i) => { vis(n, true); n.position.set(-40 + ((hash(i) * 80 + t * 1.2) % 80), 14 + hash(i + 2) * 5, -25 - hash(i + 5) * 20); n.scale.setScalar(2 + hash(i + 3)); });
    return { mundo: D, cam: [lerp(-4, 3, u), 6.5, 28], olha: [0, 6, -4], fov: 46 };
  }
  // ───── Sully e o copiloto na cabine de comando
  if (t < E.x_gansos) {
    const u = t - E.w_sully; vis(luzCp, true);
    poe(sully.raiz, CP.s); poe(skiles.raiz, CP.s); vis(sully.raiz, true); vis(skiles.raiz, true);
    sully.raiz.position.set(cpSeats.lugares[0], -0.24, 0.02); skiles.raiz.position.set(cpSeats.lugares[1], -0.24, 0.02); sully.raiz.rotation.set(0, 0, 0); skiles.raiz.rotation.set(0, 0, 0);
    const mao = { ...POSES.sentado(), oL: [-0.25, -1.15], oR: [0.25, -1.15], cL: -0.45, cR: -0.45 };
    sully.pose({ ...mao, cab: [0.02, 0.1 * Math.sin(u * 0.9), 0] }); sully.rosto(t, { semente: 1, boca: 0 });
    skiles.pose({ ...mao, cab: [0.02, -0.15 * Math.sin(u * 0.7 + 1), 0] }); skiles.rosto(t, { semente: 2, boca: 0 });
    luzes.forEach((l, i) => (l.material.color.set((Math.sin(t * 3 + i * 1.7) > 0.2) ? ['#3aff6a', '#ffb02a', '#ff3b3b', '#3aff6a'][i % 4] : '#1a3a22')));
    const p = io(seg(t, E.w_sully, E.x_gansos)); return { mundo: CP.s, cam: [lerp(-0.2, 0.2, p), 2.0, lerp(8.0, 6.8, p)], olha: [0, 1.2, 0], fov: 38 };
  }
  // ───── os gansos batem nos motores
  if (t < E.w_sem) {
    const u = t - E.x_gansos, tb = 0.5, pb = seg(u, tb, tb + 0.5);
    vis(jt, true); jt.scale.setScalar(1.0); jt.position.set(0, 9, 0); jt.rotation.set(0.05 + 0.02 * Math.sin(t * 2), -0.35, 0.05 * Math.sin(t * 1.4)); jt.userData.motores.forEach((m) => vis(m, true));
    clima('#a8cde8', 1.2, 1.7); gelos.forEach((g) => vis(g, false)); D.fog.near = 60; D.fog.far = 220;
    nuvens.forEach((n, i) => { vis(n, true); n.position.set(25 - ((hash(i) * 70 + t * 5) % 70), 3 + hash(i + 2) * 12, -8 - hash(i + 5) * 10 + (i % 2 ? 16 : 0)); n.scale.setScalar(1.6 + hash(i + 3)); });
    geeseG.forEach((g, i) => { vis(g, true); const k = Math.floor(i / 2) + 1, side = i % 2 ? 1 : -1, sx = 7 + k * 1.2 - (u < tb ? (u - tb) * 12 * 0 : 0);
      const pos = lerp(11 + k * 1.1, i < 2 ? 2.2 : 3.3 + k * 0.6, io(seg(u, 0, tb + 0.2))); const batida = u > tb ? seg(u, tb, tb + 1.8) : 0;
      g.position.set(pos + batida * (i % 3 - 1) * 2, 9.2 + side * (0.6 + k * 0.15) * (1 - 0.7 * seg(u, 0, tb)) * 0.6 + batida * (-2.2 - i * 0.2) * (i > 1 ? 1 : 0.2) + (i < 2 ? 0 : 0), (side * (0.4 + k * 0.5)) * (1 - 0.3 * seg(u, 0, tb)) + batida * side * 1.5);
      g.rotation.set(0, Math.PI + (batida ? batida * 2 * side : 0), batida * 2.2); g.userData.asas.forEach(([a, s]) => (a.rotation.x = s * 0.7 * Math.sin(t * 16 + i))); });
    puffs.forEach((p, i) => { const k = seg(u, tb + 0.05 + (i % 6) * 0.04, tb + 2.2); vis(p, k > 0 && k < 1); const mm = jt.userData.motores[i % 2];
      p.position.set(-0.2 - k * 5 - (i % 3) * 0.4, 8.6 + k * (i % 2 ? 0.6 : -0.5) + (i % 3) * 0.12, (i % 2 ? 1 : -1) * (1.25 + 0.1 * (i % 3)) + (hash(i) - 0.5) * 0.6); p.scale.setScalar(0.5 + k * 2.2); p.material.opacity = 0.9 * (1 - k); });
    const sh = u > tb && u < tb + 0.6 ? 0.18 * (1 - (u - tb) / 0.6) : 0;
    return { mundo: D, cam: [-1.2 + sh * Math.sin(t * 61), 9.8 + sh * Math.sin(t * 53), 27], olha: [0.8, 9.0, 0], fov: 38 };
  }
  // ───── sem motor, só prédios embaixo
  if (t < E.w_rio) {
    const u = seg(t, E.w_sem, E.w_rio);
    vis(jt, true); jt.scale.setScalar(1.0); jt.position.set(lerp(-1, 3, u), lerp(6.6, 5.4, u), 0); jt.rotation.set(0.0, -0.1, 0.04); jt.userData.motores.forEach((m) => vis(m, true));
    gelos.forEach((g) => vis(g, false)); D.fog.far = 200;
    puffs.forEach((p, i) => { const k = (u * 1.5 + i / 18) % 1; vis(p, i < 8); p.position.set(-1.5 - k * 6, 6.5 - k * 0.3, (i % 2 ? 1 : -1) * 1.3); p.scale.setScalar(0.4 + k * 1.2); p.material.opacity = 0.55 * (1 - k); });
    vis(xis, u > 0.4); xis.position.set(lerp(-5, -3.8, u), 5.5, 4); xis.scale.setScalar(Math.min(1, ob(seg(u, 0.4, 0.55))));
    rotaVolta.forEach((r, i) => { vis(r, u > 0.3 && i / 10 < (u - 0.3) * 1.8); r.position.set(lerp(-1.5, -7, i / 10), 6.2 - i * 0.05, 3); });
    return { mundo: D, cam: [lerp(2, -2, u), 9.5, 24], olha: [0, 4.9, 0], fov: 48 };
  }
  // ───── desce e pousa no rio
  if (t < E.w_gelo) {
    const u = seg(t, E.w_rio, E.w_gelo), p = io(u), hit = seg(u, 0.78, 1.0);
    vis(jt, true); jt.scale.setScalar(1.0); jt.position.set(lerp(-14, 2, p), lerp(6.0, 0.7, Math.pow(p, 1.5)), 0); jt.rotation.set(0.0, -0.1, 0.0); jt.rotation.z = lerp(0.12, 0.0, p) * 0 + 0.1 * (1 - p) - 0.02; jt.userData.motores.forEach((m) => vis(m, true));
    gelos.forEach((g, i) => vis(g, i > 4));
    splash.forEach((s, i) => { const k = seg(u, 0.78 + (i % 5) * 0.01, 1.0); vis(s, k > 0 && k < 1); s.position.set(jt.position.x - 2 - k * 3 + (hash(i) - 0.5) * 2, 0.1 + Math.sin(k * 3.14) * (0.9 + hash(i + 1)), (hash(i + 3) - 0.5) * 2.6); s.scale.setScalar(0.5 + k * 1.2); s.material.opacity = 0.85 * (1 - k); });
    return { mundo: D, cam: [0, 2.0, 15], olha: [lerp(-8, 1, p), 2.0, 0], fov: 46 };
  }
  // ───── a água gelada, o avião enchendo
  if (t < E.w_l1) {
    const u = seg(t, E.w_gelo, E.w_l1);
    vis(jt, true); jt.scale.setScalar(JS); jt.position.set(0, JY - 0.35 * u + bob, 0); jt.rotation.set(0.0, 0.0, 0.0); jt.rotation.z = 0.02 * Math.sin(t * 1.1);
    vis(termo, true); termo.position.set(-7.0, 3.0, 10); termo.scale.setScalar(1.5);
    return { mundo: D, cam: [lerp(-2, 2, u), 5.0, 52], olha: [0, 2.4, 0], fov: 42 };
  }
  // ───── lição 1: ouvir a tripulação (dentro do avião)
  if (t < E.w_l2) {
    const u = t - E.w_l1, tb = seg(u, 1.6, 2.4); vis(luzCab, true); vis(CA.s, true);
    lugarCab.forEach(([f, i], k) => { const p = cabP[k]; poe(p.raiz, f.g); vis(p.raiz, true); p.raiz.position.set(f.lugares[i], -0.24, 0.02); p.raiz.rotation.set(0, 0, 0);
      p.pose(mix({ ...POSES.sentado(), cab: [0.05, 0.3 * Math.sin(t + k), 0] }, PROTEGE(t, k), io(seg(u, 0.8 + 0.15 * k, 1.8 + 0.15 * k)))); p.rosto(t, { semente: k + 3, medo: 0.4, boca: 0 }); });
    poe(atend.raiz, CA.s); vis(atend.raiz, true); atend.raiz.position.set(-0.2, 0, 0.9); atend.raiz.rotation.set(0, Math.PI - 0.25, 0);
    atend.pose(mix(POSES.falando(t), { oL: [-1.2, -1.6], oR: [1.2, -1.6], cL: -0.4, cR: -0.4, cab: [0.1, 0, 0] }, 0.5 + 0.5 * Math.sin(t * 6))); atend.rosto(t, { boca: 0.4 + 0.5 * Math.max(0, Math.sin(t * 11)), semente: 9 });
    aguaCab.visible = false;
    const p = io(seg(u, 0, 5)); return { mundo: CA.s, cam: [lerp(4.6, 3.8, p), 2.9, lerp(8.8, 7.6, p)], olha: [0.2, 1.1, -0.6], fov: 46 };
  }
  // ───── lição 2: o povo sai para as asas, com calma
  if (t < E.w_l3) {
    const u = t - E.w_l2; vis(jt, true); jt.scale.setScalar(JS); jt.position.set(0, JY + bob, 0); jt.rotation.set(0.0, 0.0, 0.0);
    const topoAsa = 0.12 + bob, dir = new T.Vector3(-0.42, 0, 1).normalize();
    vestP.forEach((p, i) => { const k = (u * 0.9 - i * 0.5); const s = Math.max(0, Math.min(1, k / 1.2)); const uu = 0.12 + 0.55 - 0.1 * i * 0.9 + 0.02 * i; const alvo = 0.12 + 0.11 * (5 - i);
      const pos = new T.Vector3(0.5 * JS + dir.x * alvo * 3.6 * JS, 0, 0.5 * JS + dir.z * alvo * 3.6 * JS); const saiu = i < Math.floor(u * 1.3 + 1);
      mostra(p); vis(p.raiz, saiu); p.raiz.position.set(pos.x + 0.3, topoAsa, pos.z - 0.3); p.raiz.rotation.set(0, 0.9, 0);
      p.pose(mix(POSES.parado(t, i), POSES.andando(t, i, 0.7), saiu && u < i * 0.8 + 1.6 ? 1 : 0)); p.rosto(t, { semente: i + 7, medo: 0.25, boca: 0 }); });
    return { mundo: D, cam: [lerp(9, 11, seg(u, 0, 4.5)), 4.0, 20], olha: [0.0, 1.8, 4.5], fov: 46 };
  }
  // ───── lição 3: as barcas chegam
  if (t < E.w_ultimo) {
    const u = seg(t, E.w_l3, E.w_ultimo), p = oc(seg(u, 0, 0.8)); vis(jt, true); jt.scale.setScalar(JS); jt.position.set(0, JY + bob, 0); jt.rotation.set(0, 0, 0);
    const topoAsa = 0.12 + bob, dir = new T.Vector3(-0.42, 0, 1).normalize();
    vestP.forEach((q, i) => { const alvo = 0.12 + 0.11 * (5 - i); mostra(q); q.raiz.position.set(0.5 * JS + dir.x * alvo * 3.6 * JS + 0.3, topoAsa, 0.5 * JS + dir.z * alvo * 3.6 * JS - 0.3); q.raiz.rotation.set(0, 0.9, 0);
      q.pose(mix(POSES.parado(t, i), POSES.aceno(t + i * 0.4), i % 2 ? 1 : 0)); q.rosto(t, { semente: i + 7, medo: 0.1, boca: 0.3 }); });
    vis(ferry, true); ferry.position.set(lerp(-16, -1.0, p), 0.28 + 0.04 * Math.sin(t * 1.5), 12.5); ferry.rotation.set(0.01 * Math.sin(t), 0, 0.02 * Math.sin(t * 1.2));
    return { mundo: D, cam: [lerp(6, 3, u), 5.5, 33], olha: [-1.0, 1.8, 7], fov: 46 };
  }
  // ───── Sully anda pelo avião duas vezes
  if (t < E.w_todos) {
    const u = seg(t, E.w_ultimo, E.w_todos); vis(luzCab, true); vis(CA.s, true); aguaCab.visible = true;
    const zA = 0.2, zB = -5.2, ida = u < 0.5 ? seg(u, 0.0, 0.46) : 1 - seg(u, 0.5, 0.96); // vai ao fundo e volta
    const z = lerp(zA, zB, ida), indo = u < 0.5; poe(sully.raiz, CA.s); vis(sully.raiz, true); sully.raiz.position.set(0.0, 0, z); sully.raiz.rotation.set(0, indo ? Math.PI : 0, 0);
    sully.pose({ ...POSES.andando(t, 0, 0.75), cab: [0.05, 0.4 * Math.sin(t * 1.6), 0] }); sully.rosto(t, { semente: 1, boca: 0 });
    return { mundo: CA.s, cam: [0.1, 2.4, 6.5], olha: [0, 0.9, -3.0], fov: 50 };
  }
  // ───── todos salvos: a festa no deck da barca
  if (t < E.w_fim) {
    const u = seg(t, E.w_todos, E.w_fim); vis(ferry, true); ferry.position.set(0, 0.28 + 0.03 * Math.sin(t * 1.5), 0); ferry.rotation.set(0.01 * Math.sin(t), 0, 0.02 * Math.sin(t * 1.2)); ferry.scale.setScalar(1.3);
    vis(jt, true); jt.scale.setScalar(JS * 0.6); jt.position.set(-9, 0.6 + bob, -14); jt.rotation.set(0, 0.5, 0);
    const deckY = 0.28 + 0.55 * 1.3 + 0.04;
    vestP.forEach((q, i) => { mostra(q); q.raiz.position.set(0.2 + (i % 3) * 0.95, deckY, -0.5 + Math.floor(i / 3) * 0.9); q.raiz.rotation.set(0, 0.0, 0);
      q.pose(POSES.bracos_cima(t + i * 0.7)); q.rosto(t, { semente: i + 7, boca: 0.7 * Math.max(0, Math.sin(t * 8 + i)), medo: 0 }); });
    mostra(marujo); marujo.raiz.position.set(2.7, deckY, 0.3); marujo.raiz.rotation.set(0, -0.3, 0); marujo.pose(POSES.aceno(t)); marujo.rosto(t, { semente: 21, boca: 0.5 });
    mostra(sully); sully.raiz.position.set(1.1, deckY, 1.25); sully.raiz.rotation.set(0, 0, 0); sully.pose(POSES.bracos_cima(t + 2)); sully.rosto(t, { semente: 1, boca: 0.6 });
    confete(t, [0, 0.5, 0], 1);
    return { mundo: D, cam: [lerp(-0.5, 0.5, u) + 0.8, 3.4, 12.5], olha: [0.8, 2.1, 0], fov: 46 };
  }
  // ───── fecho
  zeFala(t, t > E.w_fim + 0.6 ? aceno : falando);
  return { mundo: S, cam: [0.2, 2.0, 10.0], olha: [0.1, 1.8, 0], fov: 36 };
}

roda({
  quadro,
  destaque: /avião|motores|gansos|rio|hudson|água|lição|ouvir|tripulação|calma|ajuda|barcas|sully|último|sobreviveram|segue|curte|cento|cinquenta|zero/i,
  textos: {
    titulo: [0.25, E.w_nova - 0.1, 'POUSO NO RIO<br><i>155 VIVOS</i><small>história real</small>'],
    chips: [[E.w_nova + 0.1, E.w_sully - 0.1, '<b>🗽</b>NOVA YORK, 15 DE JANEIRO DE 2009'], [E.w_sully + 0.1, E.x_gansos - 0.1, '<b>✈️</b>O PILOTO SULLY ACABOU DE DECOLAR'],
      [E.x_gansos + 0.1, E.w_sem - 0.1, '<b>🪿</b>GANSOS BATEM NOS DOIS MOTORES'], [E.w_sem + 0.1, E.w_rio - 0.1, '<b>🚫</b>SEM MOTOR: NÃO DÁ PRA VOLTAR'],
      [E.w_rio + 0.1, E.w_gelo - 0.1, '<b>🌊</b>SULLY POUSA NO RIO HUDSON'], [E.w_gelo + 0.1, E.w_l1 - 0.1, '<b>🥶</b>ÁGUA PERTO DE ZERO GRAU'],
      [E.w_l1 + 0.1, E.w_l2 - 0.1, '<b>1️⃣</b>OUVIR A TRIPULAÇÃO'], [E.w_l2 + 0.1, E.w_l3 - 0.1, '<b>2️⃣</b>SAIR COM CALMA'],
      [E.w_l3 + 0.1, E.w_ultimo - 0.1, '<b>3️⃣</b>AJUDA POR PERTO: AS BARCAS'], [E.w_ultimo + 0.1, E.w_todos - 0.1, '<b>👨‍✈️</b>SULLY FOI O ÚLTIMO A SAIR'],
      [E.w_todos + 0.1, E.w_fim - 0.1, '<b>🎉</b>TODOS VIVOS: 155 DE 155']],
    grandes: [[E.d_vivos + 0.2, E.w_fim - 0.1, () => '155 VIVOS']],
    flash: [E.d_155, E.x_gansos + 0.5, E.d_vivos],
  },
});

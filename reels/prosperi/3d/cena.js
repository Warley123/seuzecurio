// Relato 3D: Mauro Prosperi, Marathon des Sables (Marrocos, 1994), perdido no Saara. Tomadas casadas com os eventos (E.*).
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';
import * as O from '/motor3d/objetos.js';

const MB = (c, o = {}) => new T.MeshBasicMaterial({ color: c, ...o });
const vis = (o, v) => { o.visible = v; };
const poe = (obj, pai) => { if (obj.parent !== pai) pai.add(obj); };
const sacode = (t, k) => k * Math.sin(t * 47);

// ── personagens ──────────────────────────────────────────────────────────
const dummy = new T.Group();
const ze = pessoa(dummy, { ze: true, camisa: '#b8742a' });
const MAU = { pele: '#e2b88e', camisa: '#f08a2a', calca: '#2a3a5a', bone: '#f4f4f0', cabelo: { estilo: 'curto', cor: '#2a1a10' }, escala: 0.95, barriga: 0.1 };
const mau = pessoa(dummy, MAU);
{ const tr = mau.J.tronco; add(RB(0.7, 0.85, 0.3, 0.1), M('#2f5fa8'), [0, 0.7, -0.5], [1, 1, 1], [0, 0, 0], tr); add(new T.CylinderGeometry(0.06, 0.06, 0.5, 8), M('#cfd4da'), [0.2, 0.7, -0.7], [1, 1, 1], [0, 0, 0], tr); }
const corredores = [
  pessoa(dummy, { pele: '#c8946a', camisa: '#2f9a5a', calca: '#1a1a22', bone: '#e04a3a', escala: 0.85, barriga: 0.1 }),
  pessoa(dummy, { pele: '#e8c4a0', camisa: '#3a6ad8', calca: '#2a2a2a', gorro: true, cabelo: { estilo: 'rabo', cor: '#6a3a1a' }, escala: 0.8, barriga: 0.1 }),
  pessoa(dummy, { pele: '#a8744a', camisa: '#d8d83a', calca: '#3a3a5a', bone: '#2a2a2a', escala: 0.85, barriga: 0.2 })];
const familia = [
  pessoa(dummy, { pele: '#e8b48e', vestido: '#d8508a', cabelo: { estilo: 'longo', cor: '#3a2210' }, escala: 0.22, barriga: 0.1 }),
  pessoa(dummy, { pele: '#e8b48e', camisa: '#4a8ad8', cabelo: { estilo: 'curto', cor: '#3a2210' }, escala: 0.16, barriga: 0.1 }),
  pessoa(dummy, { pele: '#e8b48e', vestido: '#e8b83a', cabelo: { estilo: 'rabo', cor: '#3a2210' }, escala: 0.15, barriga: 0.1 })];
const nomMae = pessoa(dummy, { pele: '#9a6a44', vestido: '#c8302a', cabelo: { estilo: 'coque', cor: '#1a1008' }, escala: 0.9, barriga: 0.3 });
const nomPai = pessoa(dummy, { pele: '#9a6a44', camisa: '#2a5a9a', calca: '#e8e0d0', chapeu: '#e8e0d0', bigode: '#1a1008', escala: 0.95, barriga: 0.3 });
const nomMenina = pessoa(dummy, { pele: '#9a6a44', vestido: '#e8a83a', cabelo: { estilo: 'rabo', cor: '#1a1008' }, escala: 0.55, barriga: 0.1 });
{ const c = grupo(nomMae.J.punhoR, [0, -0.1, 0.05]); add(new T.CylinderGeometry(0.07, 0.05, 0.13, 12), M('#d8d0c0'), [0, 0, 0], [1, 1, 1], [0, 0, 0], c); }
const ESC = new Map([[mau, mau.raiz.scale.x]]);
const emP = (p, par, x, y, z, ry, pose, t, o = {}) => { poe(p.raiz, par); vis(p.raiz, true); p.raiz.scale.setScalar((o.escala ?? p.raiz.scale.x)); p.raiz.position.set(x, y, z); p.raiz.rotation.set(0, ry, o.rz || 0); p.pose(pose); p.rosto(t, { boca: 0, semente: o.semente || 0, ...o.rosto }); };
const todos = [ze, mau, ...corredores, ...familia, nomMae, nomPai, nomMenina];

// ── sala do Seu Zé (com mini duna) ───────────────────────────────────────
const KS = mundo({ ceu: '#cfe9f2', hemi: ['#fff6e4', '#8a7a60', 1.1], sol: ['#fff1d6', 1.8, [4, 9, 8]], sombra: 7 });
const S = KS.s;
add(new T.PlaneGeometry(26, 14), M('#e4cf9f'), [0, 0, 2], [1, 1, 1], [-Math.PI / 2, 0, 0], S);
add(new T.BoxGeometry(26, 12, 0.2), M('#e8d2a8'), [0, 6, -1.6], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(26, 0.2, 0.26), M('#8a6440'), [0, 0.1, -1.45], [1, 1, 1], [0, 0, 0], S);
const zeFala = (t, pose) => { poe(ze.raiz, S); vis(ze.raiz, true); ze.raiz.scale.setScalar(1); ze.raiz.position.set(0.9, 0, 0.8); ze.raiz.rotation.set(0, -0.3, 0); ze.pose(pose); ze.rosto(t, { boca: fala(t) }); };
const mesa = grupo(S, [-0.95, 0, 1.0]);
add(new T.CylinderGeometry(0.62, 0.62, 0.08, 28), M('#8a6440'), [0, 0.95, 0], [1, 1, 1], [0, 0, 0], mesa);
add(new T.CylinderGeometry(0.07, 0.07, 0.95, 10), M('#6a4a30'), [0, 0.47, 0], [1, 1, 1], [0, 0, 0], mesa);
add(new T.CylinderGeometry(0.38, 0.38, 0.06, 20), M('#6a4a30'), [0, 0.03, 0], [1, 1, 1], [0, 0, 0], mesa);
add(SPH(0.5, 24, 12), M('#e3b87c'), [0, 0.96, 0], [1, 0.35, 0.8], [0, 0, 0], mesa);
add(SPH(0.3, 24, 12), M('#d9a86a'), [0.25, 0.97, 0.1], [1, 0.4, 0.8], [0, 0, 0], mesa);
const cacto = grupo(mesa, [-0.15, 1.0, 0.05]); add(CAP(0.05, 0.22), M('#3f8f4a'), [0, 0.15, 0], [1, 1, 1], [0, 0, 0], cacto); add(CAP(0.03, 0.1), M('#3f8f4a'), [0.07, 0.2, 0], [1, 1, 1], [0, 0, 0.9], cacto);

// ── deserto ──────────────────────────────────────────────────────────────
const KD = mundo({ ceu: '#8fcdf0', nevoa: ['#e8d4a8', 40, 190], hemi: ['#fff4dc', '#b88a50', 1.2], sol: ['#fff2d0', 2.2, [14, 26, 12]], sombra: 22 });
const D = KD.s; KD.sol.shadow.camera.far = 120; KD.sol.shadow.mapSize.set(4096, 4096);
O.areia(D, { tam: 260 });
const dunas = [];
for (let i = 0; i < 34; i++) { const x = -90 + i * 5.6 + (hash(i) - 0.5) * 8, z = -12 - hash(i + 5) * 55, s = 5 + hash(i + 9) * 7;
  const d = add(SPH(1, 24, 12), M(['#d9a86a', '#e3b87c', '#cf9c5c'][i % 3], { roughness: 1 }), [x, -0.1, z], [s * 1.8, s * 0.2 + hash(i) * 1.2, s * 0.9], [0, hash(i + 2) * 0.6 - 0.3, 0], D); d.castShadow = false; dunas.push(d); }
const sol = add(SPH(3, 24, 16), MB('#fff6c0'), [20, 24, -80], [1, 1, 1], [0, 0, 0], D); sol.castShadow = false;
const solHalo = add(SPH(5.5, 24, 16), MB('#ffd860', { transparent: true, opacity: 0.35 }), [20, 24, -80], [1, 1, 1], [0, 0, 0], D); solHalo.castShadow = false;
const rochas = []; for (let i = 0; i < 12; i++) rochas.push(add(SPH(0.4 + hash(i) * 0.4, 8, 6), M('#8a6a4a', { roughness: 1 }), [-30 + i * 6 + hash(i + 3) * 3, 0.1, -3 - hash(i + 8) * 6], [1.3, 0.6, 1], [0, hash(i), 0], D));
const areiaVoa = []; for (let i = 0; i < 160; i++) areiaVoa.push(add(new T.BoxGeometry(1.2, 0.03, 0.03), MB('#e8c88a', { transparent: true, opacity: 0.7 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], D));
const poeira = []; for (let i = 0; i < 6; i++) poeira.push(add(SPH(0.5, 8, 6), MB('#e8d0a0', { transparent: true, opacity: 0.5 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], D));
const setaErrada = grupo(D); add(new T.CylinderGeometry(0.1, 0.1, 3.4, 10), MB('#e83a3a'), [0, 0, 0], [1, 1, 1], [0, 0, Math.PI / 2], setaErrada); add(new T.ConeGeometry(0.34, 0.7, 14), MB('#e83a3a'), [1.9, 0, 0], [1, 1, 1], [0, 0, -Math.PI / 2], setaErrada);
const xis = grupo(D); for (const a of [Math.PI / 4, -Math.PI / 4]) add(RB(2.2, 0.35, 0.2, 0.05), MB('#e83a3a'), [0, 0, 0], [1, 1, 1], [0, 0, a], xis);
const garrafa = grupo(D); add(CAP(0.12, 0.34), M('#9fd0ff', { transparent: true, opacity: 0.6, roughness: 0.1 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], garrafa); add(new T.CylinderGeometry(0.06, 0.06, 0.1, 10), M('#2f6aa8'), [0, 0.3, 0], [1, 1, 1], [0, 0, 0], garrafa);
const gotas = []; for (let i = 0; i < 12; i++) gotas.push(add(SPH(0.04, 6, 5), MB('#bfe8ff'), [0, 0, 0], [1, 1, 1], [0, 0, 0], D));
// santuário de pedra (marabout)
const santuario = grupo(D);
add(RB(3.0, 2.2, 2.8, 0.08), M('#eee2c4', { roughness: 0.95 }), [0, 1.1, -0.2], [1, 1, 1], [0, 0, 0], santuario);
add(new T.SphereGeometry(1.5, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), M('#f4ead0', { roughness: 0.9 }), [0, 2.2, -0.2], [1, 0.8, 0.95], [0, 0, 0], santuario);
add(new T.CircleGeometry(0.62, 24, 0, Math.PI), MB('#140e0a'), [0, 0.9, 1.215], [1, 1.5, 1], [0, 0, 0], santuario); add(new T.PlaneGeometry(1.24, 0.9), MB('#140e0a'), [0, 0.45, 1.215], [1, 1, 1], [0, 0, 0], santuario);
add(RB(3.6, 0.14, 2.0, 0.03), M('#b8946a'), [0, 2.35, 1.6], [1, 1, 1], [0, 0, 0], santuario);
for (const sx of [-1.6, 1.6]) add(new T.CylinderGeometry(0.1, 0.1, 2.35, 10), M('#8a6a44'), [sx, 1.17, 2.5], [1, 1, 1], [0, 0, 0], santuario);
const morcegos = []; for (let i = 0; i < 7; i++) { const g = grupo(D); add(SPH(0.12, 10, 8), M('#1a1418'), [0, 0, 0], [1.2, 0.8, 0.8], [0, 0, 0], g);
  for (const s of [-1, 1]) add(RB(0.5, 0.02, 0.22, 0.01), M('#1a1418'), [0, 0, 0.25 * s], [1, 1, 1], [0, 0, 0], g); morcegos.push(g); }
const fogueira = grupo(D); for (let i = 0; i < 4; i++) add(CAP(0.05, 0.5), M('#5a3a22'), [0, 0.1, 0], [1, 1, 1], [0, 0.8 * i, 0.9], fogueira);
const chamas = []; for (let i = 0; i < 3; i++) chamas.push(add(new T.ConeGeometry(0.16, 0.5, 8), MB(i % 2 ? '#ff7a1a' : '#ffc02a'), [0, 0.35, 0], [1, 1, 1], [0, 0, 0], fogueira));
const lua = add(SPH(2.2, 24, 16), MB('#fff6dc'), [-18, 16, -70], [1, 1, 1], [0, 0, 0], D); lua.castShadow = false;
const estrelas = []; for (let i = 0; i < 50; i++) estrelas.push(add(SPH(0.12, 4, 3), MB('#ffffff'), [(hash(i) - 0.5) * 120, 6 + hash(i + 3) * 40, -85], [1, 1, 1], [0, 0, 0], D));
const balao = add(SPH(1.0, 32, 24), M('#fff0c0', { transparent: true, opacity: 0.28, emissive: '#ffe8a0', emissiveIntensity: 0.4, depthWrite: false }), [0, 0, 0], [1, 1, 1], [0, 0, 0], D); balao.castShadow = false;
const coracaoF = grupo(D); { const s = new T.Shape(); s.moveTo(0, -0.5); s.bezierCurveTo(-0.9, 0.1, -0.5, 0.8, 0, 0.35); s.bezierCurveTo(0.5, 0.8, 0.9, 0.1, 0, -0.5); add(new T.ShapeGeometry(s, 12), MB('#ff4a6a', { side: T.DoubleSide }), [0, 0, 0], [1, 1, 1], [0, 0, 0], coracaoF); }
// acampamento nômade
const tenda = O.barraca(D, [0, 0, 0], '#6a4a3a', 1.7, 0.3); const tenda2 = O.barraca(D, [0, 0, 0], '#8a5a3a', 1.3, 0.9);
const cabra = (par) => { const g = grupo(par); add(RB(0.7, 0.4, 0.3, 0.1), M('#e8e0d0'), [0, 0.5, 0], [1, 1, 1], [0, 0, 0], g); add(SPH(0.17, 12, 8), M('#e8e0d0'), [0.42, 0.7, 0], [1.2, 1, 0.9], [0, 0, 0], g);
  for (const s of [-1, 1]) { add(new T.ConeGeometry(0.03, 0.18, 6), M('#4a3a2a'), [0.4, 0.92, 0.07 * s], [1, 1, 1], [0, 0, 0.3], g); for (const x of [-0.25, 0.25]) add(CAP(0.04, 0.3), M('#c8c0b0'), [x, 0.2, 0.11 * s], [1, 1, 1], [0, 0, 0], g); } return g; };
const cabras = [cabra(D), cabra(D), cabra(D)];
const manta = add(RB(1.4, 0.12, 0.8, 0.04), M('#c8302a'), [0, 0, 0], [1, 1, 1], [0, 0, 0], D);
const ceuC = new T.Color(), cDia = new T.Color('#8fcdf0'), cTemp = new T.Color('#c9a56a'), cNoite = new T.Color('#0c1430'), cTarde = new T.Color('#f0b070');
const ambiente = (ceu, hemi, solI, nf = 190, nn = 40) => { D.background.copy(ceu); D.fog.color.copy(ceu).lerp(new T.Color('#e8d4a8'), 0.4); D.fog.near = nn; D.fog.far = nf; KD.hemi.intensity = hemi; KD.sol.intensity = solI; };

const falando0 = (t) => ({ ...POSES.falando(t) });
const CORRE = (t, v = 1.4) => { const p = POSES.andando(t, 0, v); return { ...p, cxL: p.cxL * 1.6, cxR: p.cxR * 1.6, jL: p.jL * 1.6, jR: p.jR * 1.6, tr: 0.2, oL: [-0.12, p.oL[1] * 1.4], oR: [0.12, p.oR[1] * 1.4], cL: -1.4, cR: -1.4 }; };

function quadro(t) {
  const falando = falando0(t), aceno = mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9));
  todos.forEach((p) => (p.raiz.visible = false));
  [sol, solHalo, ...areiaVoa, ...poeira, setaErrada, xis, garrafa, ...gotas, santuario, ...morcegos, fogueira, lua, ...estrelas, balao, coracaoF, tenda, tenda2, ...cabras, manta].forEach((o) => vis(o, false));
  rochas.forEach((r) => vis(r, true)); dunas.forEach((d) => vis(d, true));
  ambiente(cDia, 1.2, 2.2); vis(sol, true); vis(solHalo, true); sol.position.set(20, 24, -80); solHalo.position.set(20, 24, -80);
  // ───── gancho
  if (t < E.w_marrocos) {
    zeFala(t, mix(falando, POSES.aponta(t), seg(t, 0.8, 1.4) * (0.5 + 0.5 * Math.sin(t * 0.9))));
    const p = io(seg(t, 0, E.w_marrocos)); return { mundo: S, cam: [lerp(0.2, 0.0, p), 2.0, lerp(10.4, 9.4, p)], olha: [-0.1, 1.6, 0], fov: 36 };
  }
  // ───── Marrocos 1994: a corrida (frases 2 e 3)
  if (t < E.w_tempestade) {
    const u = t - E.w_marrocos, x = -8 + u * 1.9;
    emP(mau, D, x, 0, 0, Math.PI / 2, CORRE(t), t, { rosto: { boca: 0.1 } });
    corredores.forEach((c, i) => emP(c, D, x - 4.5 - i * 2.2 + 0.3 * Math.sin(t + i), 0, -1.6 - i * 0.9, Math.PI / 2, CORRE(t + i * 0.7, 1.3), t, { semente: i + 1 }));
    poeira.forEach((p, i) => { vis(p, true); const c = (t * 0.6 + i / 6) % 1; p.position.set(x - 1.2 - c * 2.2, 0.25 + c * 0.5, (hash(i) - 0.5) * 0.8); p.scale.setScalar(0.4 + c); p.material.opacity = 0.4 * (1 - c); });
    return { mundo: D, cam: [x + 1.6, 1.8, 9.5], olha: [x - 0.5, 1.3, 0], fov: 42 };
  }
  // ───── tempestade de areia (frase 4)
  if (t < E.w_perdido) {
    const u = seg(t, E.w_tempestade, E.w_perdido), forca = io(seg(u, 0, 0.35)) * (1 - 0.0 * u); ceuC.copy(cDia).lerp(cTemp, forca); ambiente(ceuC, lerp(1.2, 0.9, forca), lerp(2.2, 0.7, forca), lerp(190, 16, forca), lerp(40, 1, forca)); vis(sol, false); vis(solHalo, false);
    areiaVoa.forEach((a, i) => { vis(a, true); const c = (t * (3 + 3 * hash(i)) + hash(i + 2) * 5) % 1; a.position.set(9 - c * 22, 0.2 + hash(i + 4) * 4.5, (hash(i + 6) - 0.4) * 7); a.scale.set(1 + forca * 2.5, 1, 1); a.material.opacity = 0.75 * forca; });
    const mx = 0 + 0.2 * Math.sin(t * 3);
    emP(mau, D, mx, 0, 0, Math.PI / 2 + 0.5, { oL: [-0.3, -1.45], oR: [0.3, -1.45], cL: -2.0, cR: -2.0, tr: 0.3 + 0.04 * Math.sin(t * 9), cab: [0.35, 0.3, 0], cxL: -0.3, cxR: 0.2, jL: 0.3, jR: 0.1 }, t, { rosto: { fecha: 0.9, boca: 0.2 } });
    return { mundo: D, cam: [mx + sacode(t, 0.05 * forca) + 1.2, 1.7 + sacode(t + 3, 0.05 * forca), 6.5], olha: [mx, 1.2, 0], fov: 42 };
  }
  // ───── perdido, sozinho (frase 5)
  if (t < E.w_arg) {
    const u = seg(t, E.w_perdido, E.w_arg); ambiente(cDia, 1.2, 2.2);
    emP(mau, D, 0, 0, 0, lerp(0.2, 2.4, io(seg(u, 0.1, 0.8))) , { ...POSES.parado(t), cab: [0.02, lerp(-0.9, 0.9, io(seg(u, 0.1, 0.8))), 0], oL: [-0.12, 0], oR: [0.12, 0], cL: -0.4, cR: -0.4 }, t, { rosto: { medo: 0.5 } });
    return { mundo: D, cam: [lerp(3.5, -1.0, io(u)), lerp(9, 4.5, io(u)), lerp(26, 13, io(u))], olha: [0, 1.0, 0], fov: 44 };
  }
  // ───── anda para o lado errado: Argélia (frase 6)
  if (t < E.w_agua) {
    const u = t - E.w_arg, L = E.w_agua - E.w_arg, x = lerp(-10, 8, io(seg(u, 0, L)));
    emP(mau, D, x, 0, 0, Math.PI / 2, POSES.andando(t, 0, 1.1), t, { rosto: { boca: 0.0 } });
    vis(setaErrada, true); setaErrada.position.set(x + 1.9, 3.2 + 0.1 * Math.sin(t * 4), 0); setaErrada.scale.setScalar(0.55 * Math.min(1, ob(seg(u, 0.3, 0.9))));
    vis(xis, t > E.x_errado); xis.position.set(x + 1.3, 2.2, 0.2); xis.scale.setScalar(Math.max(0.01, ob(seg(t, E.x_errado, E.x_errado + 0.3))) * 0.5);
    return { mundo: D, cam: [x + 2.2, 2.4, 11.5], olha: [x + 1.0, 1.9, 0], fov: 42 };
  }
  // ───── a água acabou, sol forte (frase 7)
  if (t < E.w_l1) {
    const u = seg(t, E.w_agua, E.w_l1); ambiente(cDia, 1.3, 2.6); sol.position.set(4, 13, -14); solHalo.position.set(4, 13, -14); sol.scale.setScalar(1.6 + 0.04 * Math.sin(t * 3)); solHalo.scale.setScalar(1.7 + 0.08 * Math.sin(t * 2));
    const bate = oc(seg(u, 0.1, 0.5));
    emP(mau, D, 0, 0, 0, 0.0, mix(POSES.parado(t), { oR: [0.4, -1.0], cR: -1.0, oL: [-0.15, -0.1], cab: [0.28, 0.05 * Math.sin(t * 2), 0], tr: 0.1 }, bate), t, { rosto: { medo: 0.3, boca: 0.2 } });
    vis(garrafa, true); garrafa.position.set(0.52, 1.15 - 0.15 * seg(u, 0.5, 1.0), 0.55); garrafa.rotation.set(0, 0, 2.6 - 0.3 * Math.sin(t * 2)); garrafa.scale.setScalar(1.4);
    gotas.forEach((g, i) => { vis(g, i < 7); const c = (t * 0.6 + i * 0.17) % 1; g.position.set(-0.25 + (hash(i) - 0.5) * 0.5, 2.15 - c * 0.9, 0.55); g.scale.setScalar(1 - c * 0.5); });
    return { mundo: D, cam: [0.5, 1.7, 5.2], olha: [0.2, 1.4, 0], fov: 42 };
  }
  // ───── lição 1: fugir do calor, sombra do santuário (frase 8)
  if (t < E.w_l2) {
    const u = seg(t, E.w_l1, E.w_l2); ambiente(cDia, 1.15, 2.2); sol.position.set(14, 22, -30); solHalo.position.set(14, 22, -30);
    vis(santuario, true); santuario.position.set(0, 0, -1.2);
    const entra = io(seg(u, 0.1, 0.55)), x = lerp(-6, -0.2, entra);
    emP(mau, D, x, 0, lerp(2.4, 1.9, entra), Math.PI / 2 - 0.9 * entra * 0.4 + 0.5 * entra, entra < 0.97 ? POSES.andando(t, 0, 1.0 * (1 - entra * 0.6)) : POSES.sentado(), t, { rosto: { boca: 0.0 } });
    if (entra >= 0.97) { mau.raiz.position.y = -0.6; mau.raiz.rotation.y = 0.2; mau.pose(mix(POSES.sentado(), { oL: [-0.25, -0.5], oR: [0.25, -0.5], cL: -1.0, cR: -1.0, cab: [0.15, 0.1 * Math.sin(t), 0] }, 0.8)); mau.rosto(t, { fecha: 0.2 }); }
    return { mundo: D, cam: [lerp(-2.4, 0.6, entra), 2.4, 10.8], olha: [0, 1.3, 0], fov: 42 };
  }
  // ───── lição 2: usar o que tem por perto (frase 9)
  if (t < E.w_l3) {
    const u = seg(t, E.w_l2, E.w_l3); ambiente(cTarde, 1.0, 1.4); sol.position.set(14, 8, -40); solHalo.position.set(14, 8, -40);
    vis(santuario, true); santuario.position.set(0, 0, -1.2);
    morcegos.forEach((m, i) => { vis(m, true); const c = (t * 0.5 + i / 7) % 1; m.position.set((hash(i) - 0.5) * 1.2 + c * (i % 2 ? 4 : -4), 0.8 + c * 3 + Math.sin(t * 5 + i) * 0.3, 0.3 + c * 3); m.rotation.set(0, i % 2 ? 0.3 : Math.PI - 0.3, 0.2 * Math.sin(t * 6)); m.children.slice(1).forEach((w, j) => (w.rotation.x = (j ? 1 : -1) * 0.7 * Math.sin(t * 22 + i))); });
    emP(mau, D, 0.3, -0.6, 2.0, 0.3, mix(POSES.sentado(), { oR: [0.5, -1.2], cR: -0.8, cab: [0.1, 0.0, 0] }, 0.5 + 0.5 * Math.sin(u * 8)), t, { rosto: { boca: 0 } });
    vis(fogueira, true); fogueira.position.set(1.8, 0, 2.6); chamas.forEach((c, i) => { c.scale.set(1, 0.8 + 0.5 * Math.sin(t * 13 + i * 2) ** 2, 1); });
    return { mundo: D, cam: [0.8, 2.2, 9.6], olha: [0.3, 1.3, 0], fov: 42 };
  }
  // ───── lição 3: não desistir, pensa na família (frase 10)
  if (t < E.w_nomades) {
    const u = seg(t, E.w_l3, E.w_nomades), noite = io(seg(u, 0, 0.3)); ceuC.copy(cTarde).lerp(cNoite, noite); ambiente(ceuC, lerp(1.0, 0.55, noite), lerp(1.4, 0.25, noite), 260);
    vis(sol, false); vis(solHalo, false); vis(lua, true); lua.position.set(-16, 14, -70); estrelas.forEach((s) => vis(s, noite > 0.3));
    const x = lerp(-3, 4.2, io(seg(u, 0.25, 1)));
    emP(mau, D, x, 0, 0, Math.PI / 2, mix(POSES.andando(t, 0, 0.8), { tr: 0.12, cab: [0.18, 0, 0] }, 0.6), t, { rosto: { boca: 0.0 } });
    vis(balao, true); balao.position.set(x + 0.2, 3.4, 0.4); balao.scale.setScalar(1.15 * ob(seg(u, 0.35, 0.5)) + 0.04 * Math.sin(t * 2));
    familia.forEach((f, i) => { emP(f, D, x + 0.2 + (i - 1) * 0.45, 3.0 + (i === 1 ? 0.0 : 0.05), 0.4, 0.0, mix(POSES.parado(t), POSES.aceno(t + i), 0.7), t, { semente: i * 2, rosto: { boca: 0.3 }, escala: [0.5, 0.36, 0.34][i] }); f.raiz.visible = u > 0.4; });
    vis(coracaoF, u > 0.5); coracaoF.position.set(x + 0.2, 4.2 + 0.1 * Math.sin(t * 4), 0.5); coracaoF.scale.setScalar(0.35 * (1 + 0.15 * Math.sin(t * 8) ** 2));
    return { mundo: D, cam: [x + 0.8, 2.6, 8.6], olha: [x + 0.2, 2.3, 0], fov: 42 };
  }
  // ───── nômades acham o corredor (frase 11)
  if (t < E.w_vivo) {
    const u = seg(t, E.w_nomades, E.w_vivo); ambiente(cDia, 1.15, 2.0);
    vis(tenda, true); tenda.position.set(4.2, 0, -1.6); vis(tenda2, true); tenda2.position.set(6.3, 0, -2.2);
    cabras.forEach((c, i) => { vis(c, true); c.position.set(2.0 + i * 1.3 + 0.3 * Math.sin(t * 0.8 + i), 0, -0.2 + 0.7 * i % 2); c.rotation.set(0, Math.PI * (i % 2 ? 0.2 : -0.2), 0); c.position.y = 0.04 * Math.abs(Math.sin(t * 3 + i)); });
    const cai = io(seg(u, 0.1, 0.5)), mx = lerp(-3.6, -2.4, io(seg(u, 0, 0.5)));
    emP(mau, D, mx, -0.5 * cai, 0.4, Math.PI / 2, cai < 0.5 ? mix(POSES.andando(t, 0, 0.5), { tr: 0.35 }, 0.7) : mix(POSES.sentado(), { tr: 0.25, cab: [0.35, 0, 0], oL: [-0.2, -0.3], oR: [0.2, -0.3] }, 1), t, { rosto: { fecha: 0.5 } });
    const mx2 = lerp(1.2, -0.4, io(seg(u, 0.05, 0.6)));
    emP(nomMenina, D, mx2 + 0.6, 0, 0.6, -Math.PI / 2, POSES.andando(t, 1, 1.2), t, { semente: 3 });
    emP(nomMae, D, mx2 + 1.4, 0, 0.1, -Math.PI / 2, mix(POSES.andando(t, 0.5, 1.0), { oR: [0.5, -1.1], cR: -0.9 }, seg(u, 0.5, 0.8)), t, { semente: 1, rosto: { boca: 0.2 } });
    emP(nomPai, D, mx2 + 2.4, 0, -0.5, -Math.PI / 2, POSES.andando(t, 2, 1.0), t, { semente: 2 });
    return { mundo: D, cam: [-0.5, 2.2, 13.5], olha: [-0.5, 1.3, 0], fov: 42 };
  }
  // ───── magro e fraco, mas vivo (frase 12)
  if (t < E.w_fim) {
    const u = seg(t, E.w_vivo, E.w_fim); ambiente(cDia, 1.15, 2.0);
    vis(tenda, true); tenda.position.set(3.4, 0, -2.0); vis(tenda2, true); tenda2.position.set(-3.6, 0, -2.6); vis(manta, true); manta.position.set(0, 0.06, 0.4); manta.scale.setScalar(1.2);
    const vivo = t > E.d_vivo;
    emP(mau, D, 0, -0.62, 0.5, 0.4, vivo ? { ...POSES.bracos_cima(t), cxL: -1.55, cxR: -1.55, jL: 1.45, jR: 1.45 } : mix(POSES.sentado(), { cab: [0.2, 0, 0], tr: 0.15 }, 0.8), t, { rosto: { boca: vivo ? 0.7 : 0.0 } });
    emP(nomMae, D, 1.1, 0, 1.2, -0.9, mix(POSES.parado(t), { oR: [0.3, -1.0], cR: -1.0 }, 1), t, { semente: 1 });
    emP(nomMenina, D, -1.2, 0, 1.4, 0.8, mix(POSES.parado(t), POSES.aceno(t), 0.8), t, { semente: 3, rosto: { boca: 0.3 } });
    return { mundo: D, cam: [lerp(0.2, -0.1, u), 1.9, lerp(10.5, 9.0, u)], olha: [0, 1.1, 0.4], fov: 42 };
  }
  // ───── fecho
  zeFala(t, t > E.w_fim + 0.6 ? aceno : falando);
  return { mundo: S, cam: [0.2, 2.0, 10.0], olha: [0.1, 1.8, 0], fov: 36 };
}

roda({
  quadro,
  destaque: /prosperi|saara|deserto|tempestade|areia|sozinho|argélia|água|lição|sombra|santuário|morcegos|comer|desistir|família|nômades|vivo|segue|curte|esperança|nove/i,
  textos: {
    titulo: [0.25, E.w_marrocos - 0.1, 'MAURO PROSPERI<br><i>9 DIAS NO SAARA</i><small>história real</small>'],
    chips: [[E.w_marrocos + 0.1, E.w_prova - 0.1, '<b>🇲🇦</b>MARROCOS, 1994'], [E.w_prova + 0.1, E.w_tempestade - 0.1, '<b>🏃</b>PROVA DE MAIS DE 200 KM'],
      [E.w_tempestade + 0.1, E.w_perdido - 0.1, '<b>🌪️</b>TEMPESTADE DE AREIA'], [E.w_perdido + 0.1, E.w_arg - 0.1, '<b>😰</b>TRILHA SUMIU, SOZINHO'],
      [E.w_arg + 0.1, E.w_agua - 0.1, '<b>🧭</b>PAROU NA ARGÉLIA'], [E.w_agua + 0.1, E.w_l1 - 0.1, '<b>🥵</b>A ÁGUA ACABOU'],
      [E.w_l1 + 0.1, E.w_l2 - 0.1, '<b>1️⃣</b>FUGIR DO CALOR: SOMBRA'], [E.w_l2 + 0.1, E.w_l3 - 0.1, '<b>2️⃣</b>USAR O QUE TEM POR PERTO'],
      [E.w_l3 + 0.1, E.w_nomades - 0.1, '<b>3️⃣</b>NÃO DESISTIR: A FAMÍLIA'], [E.w_nomades + 0.1, E.w_vivo - 0.1, '<b>⛺</b>NO NONO DIA: NÔMADES']],
    grandes: [[E.w_marrocos + 0.2, E.w_prova - 0.1, () => '1994'], [E.w_arg + 1.4, E.w_agua - 0.2, () => '~300 KM'], [E.w_vivo + 0.3, E.d_vivo - 0.1, () => '-18 KG'], [E.d_vivo - 0.1, E.w_fim - 0.1, () => 'VIVO!']],
    flash: [E.d_nove, E.x_errado, E.d_vivo],
  },
});

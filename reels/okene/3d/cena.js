// Relato 3D: Harrison Okene, Nigéria, 2013. Tomadas casadas com os eventos (E.*).
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda, v3 } from '/motor3d/base.js';
import { pessoa, POSES, mix, BASE } from '/motor3d/pessoa.js';
import * as O from '/motor3d/objetos.js';

const vis = (o, v) => { o.visible = v; };
const poe = (obj, pai) => { if (obj.parent !== pai) pai.add(obj); };
const tremor = (t, k) => k * Math.sin(t * 45);

// ── personagens ──────────────────────────────────────────────────────────
const PELE = '#6e4a36';
const dummy = new T.Group();
const ze = pessoa(dummy, { ze: true, camisa: '#4f7fb8' });
const harr = pessoa(dummy, { pele: PELE, camisa: PELE, manga: 'curta', calca: '#e6e9ee', sapato: PELE, cabelo: { estilo: 'curto', cor: '#15100c' }, barriga: 0.3, escala: 0.9, olho: '#2a1a10' });
const harr2 = pessoa(dummy, { pele: PELE, camisa: '#e0a030', calca: '#2d3a55', cabelo: { estilo: 'curto', cor: '#15100c' }, barriga: 0.3, escala: 0.9, olho: '#2a1a10' });
const mk = (cor) => pessoa(dummy, { pele: '#e8b48e', camisa: '#1d2430', calca: '#1d2430', sapato: '#111', capacete: cor, cabelo: { estilo: 'curto', cor: '#3a2a1a' }, barriga: 0.2, escala: 0.9 });
const mer1 = mk('#e8b020'), mer2 = mk('#e86a20');

// ── mundo 1: mar e doca (dia ou tempestade) ──────────────────────────────
const MA = mundo({ ceu: '#9fd0ff', nevoa: ['#a8c8e0', 25, 90], hemi: ['#fff4e0', '#4a6a8a', 1.1], sol: ['#fff1d6', 2.2, [6, 10, 8]], sombra: 9 });
const diaC = new T.Color('#9fd0ff'), tempC = new T.Color('#2a3140'), nevD = new T.Color('#a8c8e0'), nevT = new T.Color('#2e3644');
const seaG = new T.PlaneGeometry(90, 60, 70, 50);
const mar = add(seaG, M('#2f86c8', { roughness: 0.25, metalness: 0.1 }), [0, 0, -18], [1, 1, 1], [-Math.PI / 2, 0, 0], MA.s); mar.castShadow = false;
const seaCor = new T.Color('#2f86c8'), seaTemp = new T.Color('#1d3550');
const base0 = Float32Array.from(seaG.attributes.position.array);
function ondas(t, amp) { const p = seaG.attributes.position; for (let i = 0; i < p.count; i++) { const x = base0[i * 3], y = base0[i * 3 + 1];
  p.setZ(i, amp * (Math.sin(x * 0.9 + t * 2.2) * 0.5 + Math.sin(y * 0.7 - t * 1.7) * 0.5)); } p.needsUpdate = true; seaG.computeVertexNormals(); }
const doca = grupo(MA.s, [0, 0, 3]);
add(RB(8, 0.7, 4, 0.05), M('#8a6440', { roughness: 1 }), [0, 0.25, 0], [1, 1, 1], [0, 0, 0], doca);
for (const x of [-3.5, -1.2, 1.2, 3.5]) add(new T.CylinderGeometry(0.15, 0.15, 1.4, 10), M('#5a4028'), [x, 0.0, 1.9], [1, 1, 1], [0, 0, 0], doca);
function rebocador(par) { const g = grupo(par); const k = grupo(g);
  add(RB(3.4, 0.8, 1.3, 0.28), M('#27405f', { roughness: 0.5 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], k);
  add(RB(3.45, 0.14, 1.35, 0.06), M('#c0392b'), [0, 0.2, 0], [1, 1, 1], [0, 0, 0], k);
  add(RB(1.2, 0.8, 0.95, 0.1), M('#e8e8e0'), [-0.5, 0.75, 0], [1, 1, 1], [0, 0, 0], k);
  add(RB(1.25, 0.18, 1.0, 0.05), M('#27405f'), [-0.5, 1.2, 0], [1, 1, 1], [0, 0, 0], k);
  for (const dz of [-1, 1]) add(RB(0.5, 0.28, 0.04, 0.02), new T.MeshBasicMaterial({ color: '#bfe6ff' }), [-0.5, 0.82, dz * 0.49], [1, 1, 1], [0, 0, 0], k);
  add(new T.CylinderGeometry(0.17, 0.2, 0.55, 14), M('#c0392b'), [-0.75, 1.45, 0], [1, 1, 1], [0, 0, 0], k);
  add(RB(0.5, 0.25, 0.6, 0.06), M('#e8e8e0'), [1.05, 0.5, 0], [1, 1, 1], [0, 0, 0], k);
  return { g, k }; }
const tug = rebocador(MA.s);
const chove = O.chuva(MA.s, { n: 420, area: 18, alt: 16 });
const bolhasMar = []; for (let i = 0; i < 16; i++) bolhasMar.push(add(SPH(0.09, 8, 6), M('#e8f6ff', { transparent: true, opacity: 0.75 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], MA.s));

// ── mundo 2: cabine alagada ──────────────────────────────────────────────
const CB = mundo({ ceu: '#050a10', hemi: ['#a8c0d8', '#2a3036', 0.7], sol: ['#c8d8f0', 0.6, [2, 6, 6]], sombra: 4 });
const RW = 1.75, RHH = 2.9;
const aco = M('#6d7782', { roughness: 0.6, metalness: 0.3, side: T.BackSide });
add(new T.BoxGeometry(RW * 2, RHH, 3.6), aco, [0, RHH / 2, -0.2], [1, 1, 1], [0, 0, 0], CB.s).castShadow = false;
add(new T.PlaneGeometry(RW * 2, 3.6), M('#4a525a', { roughness: 0.8 }), [0, 0.01, -0.2], [1, 1, 1], [-Math.PI / 2, 0, 0], CB.s);
for (let i = 0; i < 4; i++) add(RB(RW * 2, 0.08, 0.1, 0.02), M('#8a929c'), [0, 1.0 + i * 0.5, -1.98], [1, 1, 1], [0, 0, 0], CB.s);
for (const [z, y, c] of [[-1.5, 2.65, '#7a4a3a'], [-0.7, 2.7, '#3a5a7a']]) add(new T.CylinderGeometry(0.07, 0.07, RW * 2, 10), M(c), [0, y, z], [1, 1, 1], [0, 0, Math.PI / 2], CB.s);
const lampadaC = add(SPH(0.14, 12, 10), new T.MeshBasicMaterial({ color: '#ffcf6a' }), [0, 2.75, 0.2], [1, 1, 1], [0, 0, 0], CB.s);
const luzC = new T.PointLight('#ffcf8a', 7, 9, 1.3); luzC.position.set(0, 2.6, 0.4); CB.s.add(luzC);
const luzBolha = new T.PointLight('#9fd0ff', 0, 7, 1.5); luzBolha.position.set(0.6, 2.4, 0.6); CB.s.add(luzBolha);
const luzMer = new T.PointLight('#fff4d0', 0, 9, 1.4); luzMer.position.set(-0.9, 2.0, 1.2); CB.s.add(luzMer);
// banheiro (esquerda): vaso e pia
add(RB(0.5, 0.45, 0.6, 0.12), M('#e8eef4'), [-1.2, 0.25, -1.55], [1, 1, 1], [0, 0, 0], CB.s);
add(RB(0.5, 0.35, 0.18, 0.05), M('#e8eef4'), [-1.2, 0.8, -1.85], [1, 1, 1], [0, 0, 0], CB.s);
add(RB(0.55, 0.16, 0.4, 0.05), M('#e8eef4'), [0.55, 1.45, -1.7], [1, 1, 1], [0, 0, 0], CB.s);
// beliche (onde ele sobe)
const BEL = 1.1;
add(RB(1.5, 0.12, 1.2, 0.04), M('#8a6440'), [0.55, BEL - 0.06, -1.15], [1, 1, 1], [0, 0, 0], CB.s);
add(RB(1.5, 0.1, 1.2, 0.04), M('#c07a3a'), [0.55, BEL + 0.05, -1.15], [1, 1, 1], [0, 0, 0], CB.s);
const agC = add(new T.BoxGeometry(RW * 2 - 0.06, 1, 3.5), M('#2a86a8', { transparent: true, opacity: 0.55, roughness: 0.1, depthWrite: false }), [0, 0.5, -0.2], [1, 1, 1], [0, 0, 0], CB.s); agC.castShadow = false;
const topoAg = add(new T.PlaneGeometry(RW * 2 - 0.06, 3.5), M('#bfe6ff', { transparent: true, opacity: 0.7, roughness: 0.1, depthWrite: false }), [0, 1, -0.2], [1, 1, 1], [-Math.PI / 2, 0, 0], CB.s); topoAg.castShadow = false;
const brilho = add(SPH(0.9, 20, 14), new T.MeshBasicMaterial({ color: '#cfeaff', transparent: true, opacity: 0.0, depthWrite: false }), [0.6, 2.6, -0.6], [1.6, 0.5, 1], [0, 0, 0], CB.s);
const bolhasC = []; for (let i = 0; i < 18; i++) bolhasC.push(add(SPH(0.04, 8, 6), M('#e8f6ff', { transparent: true, opacity: 0.8 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], CB.s));

// ── mundo 3: fundo do mar ────────────────────────────────────────────────
const FU = mundo({ ceu: '#0a3550', nevoa: ['#0a3550', 6, 26], hemi: ['#7ab0d0', '#10303a', 0.9], sol: ['#8fc8e8', 1.0, [2, 12, 4]], sombra: 8 });
add(new T.PlaneGeometry(60, 40), M('#33423e', { roughness: 1 }), [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0], FU.s);
const fundoTug = rebocador(FU.s); fundoTug.g.position.set(0.4, 0.95, -2.5); fundoTug.g.rotation.set(0, 0.2, Math.PI);
for (let i = 0; i < 14; i++) add(new T.DodecahedronGeometry(0.2 + hash(i) * 0.4, 0), M('#3c4a44'), [(hash(i + 1) - 0.5) * 10, 0.1, -1 + hash(i + 2) * 5], [1, 0.6, 1], [hash(i), hash(i + 3), 0], FU.s);
const luzM1 = new T.PointLight('#fff4d0', 10, 10, 1.3); FU.s.add(luzM1);
const luzM2 = new T.PointLight('#fff4d0', 10, 10, 1.3); FU.s.add(luzM2);
const bolhasF = []; for (let i = 0; i < 30; i++) bolhasF.push(add(SPH(0.05, 8, 6), M('#e8f6ff', { transparent: true, opacity: 0.6 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], FU.s));

const zeFala = (t, pose, x = -0.3, z = 2.6) => { poe(ze.raiz, MA.s); vis(ze.raiz, true); ze.raiz.position.set(x, 0.6, z); ze.raiz.rotation.set(0, 0.35, 0); ze.pose(pose); ze.rosto(t, { boca: fala(t) }); };

function quadro(t) {
  const falando = { ...POSES.falando(t) };
  const aceno = mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9));
  [ze, harr, harr2, mer1, mer2].forEach((p) => vis(p.raiz, false));
  // ───── gancho: Seu Zé na doca, mar calmo
  if (t < E.w_nigeria) {
    MA.s.background.copy(diaC); MA.s.fog.color.copy(nevD); MA.sol.intensity = 2.2; MA.hemi.intensity = 1.1; mar.material.color.copy(seaCor);
    ondas(t, 0.12); chove(t, [0, -50, 0]); tug.g.position.set(2.6, 0.15, -3.5); tug.g.rotation.set(0, -0.5, 0); tug.k.rotation.set(0, 0, 0); tug.k.position.set(0, 0, 0);
    bolhasMar.forEach((b) => vis(b, false));
    zeFala(t, mix(falando, POSES.aponta(t), seg(t, 0.5, 1.2)));
    const p = io(seg(t, 0, E.w_nigeria));
    return { mundo: MA.s, cam: [lerp(0.4, 0.2, p), 2.2, lerp(11.8, 10.6, p)], olha: [0.3, 2.3, 0], fov: 36 };
  }
  // ───── tempestade: o rebocador vira e afunda
  if (t < E.w_banheiro) {
    const sk = oc(seg(t, E.w_nigeria, E.w_nigeria + 1.8));
    MA.s.background.copy(diaC).lerp(tempC, sk); MA.s.fog.color.copy(nevD).lerp(nevT, sk); MA.sol.intensity = lerp(2.2, 0.5, sk); MA.hemi.intensity = lerp(1.1, 0.5, sk);
    mar.material.color.copy(seaCor).lerp(seaTemp, sk);
    ondas(t, lerp(0.12, 0.45, sk)); chove(t, [0, 7, 3]);
    const virada = io(seg(t, E.x_virou - 0.3, E.x_virou + 1.6)), afunda = io(seg(t, E.x_virou + 1.2, E.w_banheiro - 0.5));
    const bal = 0.12 * Math.sin(t * 2.2) * (1 - virada);
    tug.g.position.set(0.2, 0.15 + 0.14 * Math.sin(t * 2.2) - afunda * 2.6, -3.4); tug.g.rotation.set(0.1 * Math.sin(t * 1.7), -0.3, 0);
    tug.k.rotation.z = bal + virada * Math.PI; tug.k.position.y = virada * 0.15;
    bolhasMar.forEach((b, i) => { vis(b, afunda > 0.05 && afunda < 1); const f = ((t * 0.9 + hash(i) * 4) % 1); b.position.set(0.2 + (hash(i + 3) - 0.5) * 2.6, 0.2 + f * 1.0, -3.4 + (hash(i + 5) - 0.5)); b.scale.setScalar(0.5 + hash(i) * 0.9); });
    const sh = t > E.x_virou - 0.2 && t < E.x_virou + 1.0 ? 0.08 * Math.sin(t * 50) : 0;
    return { mundo: MA.s, cam: [sh, 2.0 + sh, 12.5], olha: [0.2, 0.6, -3], fov: 36 };
  }
  // ───── dentro da cabine
  const cab = (cam, olha, extra = {}) => ({ mundo: CB.s, cam, olha, fov: 36, ...extra });
  const marOnde = (p) => { vis(p.raiz, true); poe(p.raiz, CB.s); };
  bolhasC.forEach((b) => vis(b, false));
  if (t < E.w_escuro) { // banheiro; o barco vira
    luzC.intensity = 7; luzBolha.intensity = 0; luzMer.intensity = 0; CB.hemi.intensity = 0.7; vis(brilho, false);
    agC.scale.y = 0.001; agC.position.y = 0; vis(topoAg, false);
    marOnde(harr); harr.raiz.position.set(-0.85, 0, -0.5); harr.raiz.rotation.set(0, 0.5, 0);
    const virou = seg(t, E.w_banheiro + 2.6, E.w_banheiro + 3.0);
    const bamba = t > E.w_banheiro + 2.5 && t < E.w_escuro ? 0.06 * Math.sin(t * 12) * (1 - seg(t, E.w_escuro - 0.8, E.w_escuro)) : 0;
    harr.pose(mix(POSES.parado(t), POSES.socorro(t), virou)); harr.rosto(t, { medo: virou });
    const r = bamba + (t > E.w_banheiro + 2.5 ? 0.18 * Math.sin(t * 5) * (1 - seg(t, E.w_escuro - 0.6, E.w_escuro)) : 0);
    return cab([0 + (hash(Math.floor(t * 30)) - 0.5) * (virou > 0 ? 0.08 : 0), 1.5, 7.6], [0, 1.4, 0], { rolar: r });
  }
  if (t < E.w_l1) { // escuro e a água sobe
    const u = io(seg(t, E.w_escuro, E.w_l1 - 0.2)), apaga = seg(t, E.w_escuro, E.w_escuro + 0.6);
    luzC.intensity = lerp(7, 0.0, apaga) * (apaga < 0.6 ? (hash(Math.floor(t * 20)) > 0.4 ? 1 : 0.2) : 1); lampadaC.visible = apaga < 0.6;
    CB.hemi.intensity = lerp(0.7, 0.35, apaga); luzMer.intensity = 0; luzBolha.intensity = 0;
    const L = lerp(0.001, 1.65, u); agC.scale.y = L; agC.position.y = L / 2; vis(topoAg, true); topoAg.position.y = L - 0.002;
    marOnde(harr); const subiu = io(seg(t, E.w_escuro + 0.8, E.w_l1 - 0.3));
    harr.raiz.position.set(lerp(-0.85, 0.35, subiu), lerp(0, BEL - 0.0, subiu), lerp(-0.5, -1.0, subiu)); harr.raiz.rotation.set(0, lerp(0.5, 0.2, subiu), 0);
    harr.pose(mix(POSES.socorro(t), POSES.bracos_cima(t), 0.6)); harr.rosto(t, { medo: 1 });
    return cab([0, 1.5, 7.6], [0, 1.4, 0]);
  }
  if (t < E.w_frio) { // bolha de ar: cabeça fora da água (lição 1)
    luzC.intensity = 0; lampadaC.visible = false; CB.hemi.intensity = 0.45;
    const pul = 0.5 + 0.5 * Math.sin(t * 1.6); luzBolha.intensity = 5 + 2 * pul; vis(brilho, false); brilho.material.opacity = 0.18 + 0.1 * pul;
    agC.scale.y = 1.65; agC.position.y = 0.825; vis(topoAg, true); topoAg.position.y = 1.65 - 0.002 + 0.01 * Math.sin(t * 2);
    marOnde(harr); harr.raiz.position.set(0.35, BEL - 0.75 * 0.9 + 0.03, -1.0); harr.raiz.rotation.set(0, 0.2, 0);
    harr.pose(mix(POSES.sentado_medo(t), { oL: [-0.9, -0.4], oR: [0.9, -0.4], cL: -0.5, cR: -0.5, tr: 0.05 }, 0.5)); harr.rosto(t, { respira: 3, medo: 0.2 });
    const p = io(seg(t, E.w_l1, E.w_frio));
    return cab([lerp(0.0, 0.2, p), 1.75, lerp(7.6, 6.6, p)], [0.35, 2.2, -1.0]);
  }
  if (t < E.w_l2) { // frio
    luzC.intensity = 0; lampadaC.visible = false; luzBolha.intensity = 5; vis(brilho, false); brilho.material.opacity = 0.2; CB.hemi.intensity = 0.45;
    agC.scale.y = 1.65; agC.position.y = 0.825; vis(topoAg, true); topoAg.position.y = 1.65 + 0.01 * Math.sin(t * 2);
    marOnde(harr); harr.raiz.position.set(0.35 + tremor(t, 0.012), BEL, -1.0); harr.raiz.rotation.set(0, 0.2, 0);
    harr.pose(mix(POSES.sentado_medo(t), { oL: [-0.3, -1.0], oR: [0.3, -1.0], cL: -2.1, cR: -2.1, tr: 0.2 }, 0.6)); harr.raiz.position.y = BEL - 0.75 * 0.9 + 0.03;
    harr.rosto(t, { medo: 0.3, respira: 4 });
    return cab([0.2, 1.75, 6.4], [0.35, 2.1, -1.0], { filtro: 1 });
  }
  if (t < E.w_cima) { // calma (lição 2): sentado, respirando devagar
    luzC.intensity = 0; lampadaC.visible = false; luzBolha.intensity = 5; vis(brilho, false); brilho.material.opacity = 0.2; CB.hemi.intensity = 0.45;
    agC.scale.y = 1.65; agC.position.y = 0.825; vis(topoAg, true); topoAg.position.y = 1.65 + 0.01 * Math.sin(t * 1.4);
    marOnde(harr); harr.raiz.position.set(0.35, BEL - 0.75 * 0.9 + 0.03, -1.0); harr.raiz.rotation.set(0, 0.2, 0);
    harr.pose(mix(POSES.sentado(), { oL: [-0.2, -0.5], oR: [0.2, -0.5], cL: -1.2, cR: -1.2, cab: [0.1, 0, 0] }, 0.7)); harr.rosto(t, { fecha: seg(t, E.w_l2 + 2.5, E.w_l2 + 3.0) * 0.8, respira: 2 });
    const p = io(seg(t, E.w_l2, E.w_cima));
    return cab([lerp(0.2, 0.1, p), 1.75, lerp(6.4, 5.6, p)], [0.35, 2.1, -1.0]);
  }
  if (t < E.w_l3) { // fundo do mar: os mergulhadores descem
    const f = seg(t, E.w_cima, E.w_l3);
    bolhasF.forEach((b, i) => { const k = ((t * 0.5 + hash(i) * 3) % 1); b.position.set((hash(i + 1) - 0.5) * 7, 0.2 + k * 5, -1.5 + hash(i + 2) * 3); });
    vis(mer1.raiz, true); vis(mer2.raiz, true); poe(mer1.raiz, FU.s); poe(mer2.raiz, FU.s);
    mer1.raiz.position.set(lerp(-3.4, -0.9, oc(f)), 0, 1.4); mer1.raiz.rotation.set(0, 1.2, 0); mer1.pose(f < 0.85 ? POSES.andando(t, 0, 0.6) : POSES.parado(t));
    mer2.raiz.position.set(lerp(-4.6, -1.9, oc(f)), 0, 0.6); mer2.raiz.rotation.set(0, 1.1, 0); mer2.pose(f < 0.85 ? POSES.andando(t, 1.5, 0.6) : POSES.parado(t));
    luzM1.position.set(mer1.raiz.position.x + 0.5, 1.9, 2.0); luzM2.position.set(mer2.raiz.position.x + 0.5, 1.9, 1.2);
    return { mundo: FU.s, cam: [lerp(0.0, 0.8, f), 2.3, lerp(11.5, 10.5, f)], olha: [lerp(-0.4, 0.2, f), 1.4, -0.5], fov: 36 };
  }
  if (t < E.w_sobe) { // a luz chega e a mão toca
    luzC.intensity = 0; lampadaC.visible = false; CB.hemi.intensity = 0.5; vis(brilho, false);
    agC.scale.y = 1.65; agC.position.y = 0.825; vis(topoAg, true); topoAg.position.y = 1.65 + 0.01 * Math.sin(t * 1.4);
    const ent = oc(seg(t, E.w_l3 + 0.6, E.w_l3 + 2.4)), toque = io(seg(t, E.d_mao - 0.6, E.d_mao + 0.5)), susto = seg(t, E.w_susto, E.w_susto + 0.4);
    luzBolha.intensity = lerp(4, 0.5, ent); luzMer.intensity = ent * 9;
    marOnde(harr); harr.raiz.position.set(0.45, BEL - 0.75 * 0.9 + 0.03, -1.0); harr.raiz.rotation.set(0, -0.35, 0);
    const mao = { oL: [-0.2, -0.4], oR: [0.55, -1.5], cL: -1.1, cR: -0.1, pR: -1.2, cab: [0.05, -0.3, 0] };
    harr.pose(mix(mix(POSES.sentado(), { oL: [-0.2, -0.5], oR: [0.2, -0.5], cL: -1.2, cR: -1.2 }, 0.7), { ...POSES.sentado(), ...mao }, toque)); harr.rosto(t, { medo: 0.2 });
    marOnde(mer1); poe(mer1.raiz, CB.s); mer1.raiz.position.set(lerp(-2.6, -0.85, ent), 0, -0.3); mer1.raiz.rotation.set(0, 1.25, 0);
    mer1.pose(susto > 0 ? mix(POSES.parado(t), POSES.bracos_cima(t), susto * 0.7) : POSES.andando(t, 0, 0.5 * (1 - ent)));
    mer1.raiz.position.y = 0;
    const p = io(seg(t, E.w_l3, E.w_sobe));
    return cab([lerp(0.2, -0.1, p), 1.75, lerp(7.4, 6.8, p)], [lerp(0.2, -0.2, p), 2.0, -0.6]);
  }
  // ───── superfície: salvo; e o fecho com o Seu Zé
  const sk = 1; MA.s.background.copy(diaC); MA.s.fog.color.copy(nevD); MA.sol.intensity = 2.2; MA.hemi.intensity = 1.1; mar.material.color.copy(seaCor);
  ondas(t, 0.12); chove(t, [0, -50, 0]); tug.g.position.set(3.0, 0.15, -4.2); tug.g.rotation.set(0, -0.6, 0); tug.k.rotation.set(0, 0, 0); tug.k.position.set(0, 0, 0);
  bolhasMar.forEach((b) => vis(b, false));
  if (t < E.w_fim) {
    vis(harr2.raiz, true); poe(harr2.raiz, MA.s); harr2.raiz.position.set(0.3, 0.6, 2.6); harr2.raiz.rotation.set(0, -0.1, 0);
    harr2.pose(mix(POSES.falando(t, 1), POSES.aceno(t), 0.75)); harr2.rosto(t, { boca: 0.1 });
    const p = io(seg(t, E.w_sobe, E.w_fim));
    return { mundo: MA.s, cam: [lerp(-0.2, 0.3, p), 2.0, lerp(10.4, 9.4, p)], olha: [0.3, 1.7, 0], fov: 36 };
  }
  zeFala(t, t > E.w_fim + 0.6 ? aceno : falando, 0.6, 2.6); ze.raiz.rotation.set(0, -0.35, 0);
  vis(harr2.raiz, true); poe(harr2.raiz, MA.s); harr2.raiz.position.set(-1.1, 0.6, 2.6); harr2.raiz.rotation.set(0, 0.4, 0); harr2.pose(POSES.aceno(t)); harr2.rosto(t, { boca: 0.1, semente: 2 });
  return { mundo: MA.s, cam: [0, 2.0, 10.0], olha: [0, 1.8, 0], fov: 36 };
}

roda({
  quadro,
  destaque: /vivo|três|dias|bolha|ar|mar|trinta|metros|escuro|água|frio|calmo|mão|lição|desistir|segue|curte|nunca|esperança|calma/i,
  textos: {
    titulo: [0.25, E.w_nigeria - 0.1, 'QUASE 3 DIAS<br><i>NO FUNDO DO MAR</i><small>a história de Harrison</small>'],
    chips: [[E.w_nigeria + 0.05, E.w_banheiro - 0.1, '<b>🌊</b>NIGÉRIA, 2013 · O BARCO VIROU'], [E.w_banheiro + 0.05, E.w_escuro - 0.1, '<b>🚽</b>HARRISON ESTAVA NO BANHEIRO'],
      [E.w_escuro + 0.05, E.w_l1 - 0.1, '<b>🌑</b>ESCURO E A ÁGUA SUBINDO'], [E.w_l1 + 0.05, E.w_frio - 0.1, '<b>1</b>LIÇÃO 1 · ACHAR O AR'],
      [E.w_frio + 0.05, E.w_l2 - 0.1, '<b>🥶</b>ÁGUA GELADA'], [E.w_l2 + 0.05, E.w_cima - 0.1, '<b>2</b>LIÇÃO 2 · FICAR CALMO'],
      [E.w_cima + 0.05, E.w_l3 - 0.1, '<b>🤿</b>NINGUÉM ESPERAVA ACHAR VIVO'], [E.w_l3 + 0.05, E.w_susto - 0.1, '<b>3</b>LIÇÃO 3 · NÃO DESISTIR'],
      [E.w_susto + 0.05, E.w_sobe - 0.1, '<b>😮</b>UM SOBREVIVENTE!'], [E.w_sobe + 0.05, E.w_fim - 0.1, '<b>🙏</b>SALVO, E VIVO']],
    grandes: [[E.x_virou + 0.4, E.w_banheiro - 0.3, () => `30 m<small>de profundidade</small>`]],
    flash: [E.d_vivo, E.x_virou, E.t_escuro, E.d_mao],
    filtro: (t) => (t > E.w_frio && t < E.w_l2 ? 'saturate(0.7) hue-rotate(-8deg) brightness(1.05)' : ''),
  },
});

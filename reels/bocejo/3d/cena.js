// Você sabia? Por que o bocejo pega (cachorro e chimpanzé, bebê na barriga, ar não é o motivo, cérebro esfria)
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';
const MB = (c, o = {}) => new T.MeshBasicMaterial({ color: c, ...o });
const ya = (t, a, d) => { const u = (t - a) / d; return u < 0 || u > 1 ? 0 : Math.sin(Math.PI * u) ** 0.6; }; // 0..1..0 do bocejo

// ── sala do Seu Zé ───────────────────────────────────────────────────────
const KS = mundo({ ceu: '#cfe9f2', hemi: ['#fff6e4', '#8a7a60', 1.1], sol: ['#fff1d6', 1.8, [4, 9, 8]], sombra: 7 });
const S = KS.s;
add(new T.PlaneGeometry(26, 14), M('#e4cf9f'), [0, 0, 2], [1, 1, 1], [-Math.PI / 2, 0, 0], S);
add(new T.BoxGeometry(26, 12, 0.2), M('#cfd9ec'), [0, 6, -1.6], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(26, 0.2, 0.26), M('#8a6440'), [0, 0.1, -1.45], [1, 1, 1], [0, 0, 0], S);
// cama/rede ao fundo: travesseiro e lua na janela
add(new T.BoxGeometry(2.4, 2.8, 0.1), M('#5a3a22'), [-2.6, 3.4, -1.42], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(2.0, 2.4, 0.08), MB('#1a2450'), [-2.6, 3.4, -1.36], [1, 1, 1], [0, 0, 0], S);
add(SPH(0.4, 24, 16), MB('#fff4c0'), [-2.4, 3.9, -1.3], [1, 1, 0.3], [0, 0, 0], S);
for (let i = 0; i < 6; i++) add(SPH(0.04, 6, 5), MB('#ffffff'), [-3.2 + hash(i) * 1.3, 2.7 + hash(i + 4) * 1.5, -1.3], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(0.05, 2.4, 0.1), M('#5a3a22'), [-2.6, 3.4, -1.3], [1, 1, 1], [0, 0, 0], S);
const ze = pessoa(S, { ze: true, camisa: '#6a8a3a', escala: 0.9 });
const zeCena = (t, pose, o = {}) => { ze.raiz.visible = true; ze.raiz.position.set(o.x ?? 0.9, 0, 0.8); ze.raiz.rotation.set(0, o.ry ?? -0.3, 0); ze.pose(pose); ze.rosto(t, { boca: o.boca ?? fala(t), fecha: o.fecha || 0 }); };
const amigo = pessoa(S, { pele: '#d8a47e', camisa: '#c8503a', calca: '#3a4a63', cabelo: { estilo: 'curto', cor: '#2a1a10' }, escala: 0.9, barriga: 0.2 });

// ── parque (cachorro e chimpanzé) ────────────────────────────────────────
const KP = mundo({ ceu: '#9fd0ff', hemi: ['#fff6e4', '#6a7a60', 1.15], sol: ['#fff1d6', 1.9, [4, 9, 8]], sombra: 8 });
const P = KP.s;
add(new T.PlaneGeometry(40, 24), M('#8ac96a'), [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0], P);
for (let i = 0; i < 9; i++) { const x = -9 + i * 2.4, z = -3.4 - hash(i) * 1.5; add(CAP(0.07, 1.8 + hash(i + 3)), M('#6a4a2a'), [x, 1.2, z], [1, 1, 1], [0, 0, 0], P); add(SPH(0.9 + 0.3 * hash(i + 2), 14, 10), M('#3f8a3a'), [x, 2.7 + hash(i), z], [1, 1, 1], [0, 0, 0], P); }
const moça = pessoa(P, { pele: '#e2b48e', camisa: '#e0a02a', calca: '#3a4a63', cabelo: { estilo: 'longo', cor: '#3a2412' }, escala: 0.9, barriga: 0.1 });
function cachorro(par) {
  const g = grupo(par); const PEL = M('#c8903a', { roughness: 0.9 }), ESC = M('#7a4a1a', { roughness: 0.9 });
  add(CAP(0.3, 0.7), PEL, [0, 0.72, 0], [1, 1, 1], [0, 0, Math.PI / 2], g);
  for (const [x, z] of [[0.45, 0.2], [0.45, -0.2], [-0.45, 0.2], [-0.45, -0.2]]) add(CAP(0.09, 0.35), PEL, [x, 0.3, z], [1, 1, 1], [0, 0, 0], g);
  const rabo = grupo(g, [-0.9, 0.9, 0]); add(CAP(0.06, 0.4), PEL, [-0.12, 0.12, 0], [1, 1, 1], [0, 0, 0.7], rabo); g.rabo = rabo;
  const cab = grupo(g, [0.85, 1.0, 0]); add(SPH(0.3, 20, 14), PEL, [0, 0.1, 0], [1, 1, 1], [0, 0, 0], cab);
  add(RB(0.34, 0.2, 0.3, 0.08), PEL, [0.28, 0.0, 0], [1, 1, 1], [0, 0, 0], cab); // focinho (parte de cima)
  add(SPH(0.07, 10, 8), M('#1a1410'), [0.46, 0.06, 0], [1, 1, 1], [0, 0, 0], cab);
  for (const z of [-0.12, 0.12]) { add(SPH(0.045, 10, 8), M('#1a1410'), [0.2, 0.22, z * 1.55], [1, 1, 1], [0, 0, 0], cab); add(RB(0.1, 0.3, 0.14, 0.04), ESC, [-0.02, 0.22, z * 2.2], [1, 1, 1], [0, 0, z * 1.5], cab); }
  const boca = grupo(cab, [0.1, -0.06, 0]); // mandíbula
  add(RB(0.34, 0.1, 0.26, 0.04), PEL, [0.18, -0.05, 0], [1, 1, 1], [0, 0, 0], boca);
  const interior = add(SPH(1, 12, 8), M('#5a1f1f'), [0.2, 0.0, 0], [0.16, 0.0, 0.12], [0, 0, 0], boca); const lin = add(SPH(1, 12, 8), M('#e06a6a'), [0.2, -0.02, 0], [0.1, 0.0, 0.08], [0, 0, 0], boca);
  g.abre = (a) => { boca.rotation.z = -0.65 * a; interior.scale.y = 0.001 + 0.1 * a; lin.scale.y = 0.001 + 0.05 * a; g.cab = cab; };
  return g;
}
function chimpa(par) {
  const g = grupo(par); const PEL = M('#4a2f1c', { roughness: 0.95 }), PELE = M('#d8b090', { roughness: 0.8 });
  add(SPH(0.5, 24, 18), PEL, [0, 0.75, 0], [1, 1.1, 0.9], [0, 0, 0], g);
  add(SPH(0.32, 20, 14), PELE, [0, 0.72, 0.28], [1, 1.1, 0.5], [0, 0, 0], g);
  for (const s of [-1, 1]) { add(CAP(0.11, 0.55), PEL, [0.55 * s, 0.7, 0.1], [1, 1, 1], [0, 0, s * 0.3], g); add(SPH(0.12, 12, 8), PELE, [0.62 * s, 0.38, 0.12], [1, 1, 1], [0, 0, 0], g);
    add(CAP(0.14, 0.3), PEL, [0.28 * s, 0.14, 0.15], [1, 1, 1], [Math.PI / 2, 0, 0], g); add(RB(0.3, 0.12, 0.5, 0.05), PELE, [0.28 * s, 0.06, 0.4], [1, 1, 1], [0, 0, 0], g); }
  const cab = grupo(g, [0, 1.5, 0.05]); add(SPH(0.42, 24, 18), PEL, [0, 0, 0], [1, 1, 0.95], [0, 0, 0], cab);
  add(SPH(0.3, 20, 14), PELE, [0, -0.06, 0.28], [1, 1.1, 0.6], [0, 0, 0], cab);
  for (const s of [-1, 1]) { add(SPH(0.14, 12, 10), PELE, [0.45 * s, 0.02, 0], [0.5, 1, 1], [0, 0, 0], cab); add(SPH(0.065, 12, 8), M('#ffffff'), [0.12 * s, 0.1, 0.5], [1, 1, 0.5], [0, 0, 0], cab); add(SPH(0.035, 10, 8), M('#1a1410'), [0.12 * s, 0.1, 0.54], [1, 1, 0.5], [0, 0, 0], cab);
    add(RB(0.17, 0.035, 0.05, 0.015), PEL, [0.12 * s, 0.2, 0.52], [1, 1, 1], [0, 0, s * -0.15], cab); add(SPH(0.03, 8, 6), M('#2a1a10'), [0.05 * s, -0.04, 0.55], [1, 1, 0.5], [0, 0, 0], cab); }
  const boca = add(SPH(1, 16, 12), M('#5a1f1f'), [0, -0.2, 0.52], [0.16, 0.001, 0.05], [0, 0, 0], cab);
  g.abre = (a) => { boca.scale.y = 0.01 + 0.13 * a; boca.position.y = -0.2 - 0.04 * a; cab.rotation.x = -0.25 * a; };
  return g;
}
const cao = cachorro(P), chimp = chimpa(P);
const bolinha = (c) => add(SPH(0.07, 8, 6), MB(c, { transparent: true, opacity: 0.8 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], P);

// ── ultrassom (bebê bocejando) ───────────────────────────────────────────
const KU = mundo({ ceu: '#0b1418', hemi: ['#cfe0e0', '#101a1a', 0.9], sol: ['#ffffff', 1.0, [2, 4, 8]], sombra: 5 });
const U = KU.s;
add(RB(3.5, 4.6, 0.3, 0.2), M('#2a3038', { roughness: 0.4 }), [0, 2.4, -0.2], [1, 1, 1], [0, 0, 0], U);
const tela = add(new T.CircleGeometry(1.7, 40, Math.PI / 2 - 0.7, 1.4), MB('#16302f'), [0, 3.7, -0.04], [1.0, 1.0, 1], [0, 0, 0], U); tela.rotation.z = Math.PI; tela.position.set(0, 4.2, -0.03);
const FETO = (c) => M(c, { roughness: 0.55, emissive: '#2a3a38', emissiveIntensity: 0.6 });
const bebe = grupo(U, [0, 2.1, 0.1]);
add(SPH(0.55, 28, 20), FETO('#d6dfd8'), [0, 0.2, 0], [1, 1.05, 0.9], [0, 0, 0], bebe);   // cabeça
add(CAP(0.4, 0.5), FETO('#c4cec6'), [0.1, -1.0, -0.1], [1, 1, 1], [0, 0, 0.15], bebe);     // corpo
for (const s of [-1, 1]) { add(CAP(0.11, 0.35), FETO('#d0dad2'), [0.55 * s + 0.1, -0.7, 0.25], [1, 1, 1], [0.2, 0, s * -0.5], bebe); add(SPH(0.13, 10, 8), FETO('#d6dfd8'), [0.68 * s + 0.1, -0.95, 0.34], [1, 1, 1], [0, 0, 0], bebe);
  add(RB(0.2, 0.025, 0.04, 0.01), M('#2a3a38'), [0.2 * s, 0.34, 0.5], [1, 1, 1], [0, 0, s * 0.1], bebe); add(SPH(0.1, 10, 8), FETO('#d6dfd8'), [0.56 * s, 0.2, 0.0], [0.5, 1, 0.8], [0, 0, 0], bebe); }
add(SPH(0.06, 10, 8), FETO('#cfd8d0'), [0, 0.14, 0.5], [1, 0.8, 0.8], [0, 0, 0], bebe);
const bocaBebe = add(SPH(1, 18, 12), M('#0a1414'), [0, -0.12, 0.5], [0.16, 0.02, 0.06], [0, 0, 0], bebe);
for (let i = 0; i < 40; i++) add(SPH(0.012 + 0.01 * hash(i), 5, 4), MB('#9fe0d8', { transparent: true, opacity: 0.5 }), [(hash(i * 2) - 0.5) * 2.8, 2.2 + (hash(i * 2 + 1) - 0.5) * 3.4, -0.01], [1, 1, 1], [0, 0, 0], U);

// ── ar (a ideia que os testes derrubaram) ────────────────────────────────
const KA = mundo({ ceu: '#cfe9f2', hemi: ['#fff6e4', '#8a7a60', 1.1], sol: ['#fff1d6', 1.8, [4, 9, 8]], sombra: 7 });
const A = KA.s;
add(new T.PlaneGeometry(26, 14), M('#e4cf9f'), [0, 0, 2], [1, 1, 1], [-Math.PI / 2, 0, 0], A);
add(new T.BoxGeometry(26, 12, 0.2), M('#d9e4f0'), [0, 6, -1.6], [1, 1, 1], [0, 0, 0], A);
const homem = pessoa(A, { pele: '#e2b48e', camisa: '#4f7fb8', calca: '#3d4a63', cabelo: { estilo: 'curto', cor: '#2a1a10' }, escala: 0.95, barriga: 0.25 });
const ares = []; for (let i = 0; i < 16; i++) ares.push(add(SPH(0.09, 10, 8), MB('#6ac0ff', { transparent: true, opacity: 0.85 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], A));
const xis = grupo(A, [0, 1.7, 2.4]); for (const s of [-1, 1]) add(RB(1.9, 0.26, 0.1, 0.05), MB('#e0302a'), [0, 0, 0], [1, 1, 1], [0, 0, s * Math.PI / 4], xis);
const wv = new T.Vector3();

// ── cérebro esfriando ────────────────────────────────────────────────────
const KB = mundo({ ceu: '#dff0f6', hemi: ['#fff6e4', '#8a7a60', 1.1], sol: ['#fff1d6', 1.8, [4, 9, 8]], sombra: 7 });
const B = KB.s;
add(new T.PlaneGeometry(26, 14), M('#e4cf9f'), [0, 0, 2], [1, 1, 1], [-Math.PI / 2, 0, 0], B);
add(new T.BoxGeometry(26, 12, 0.2), M('#d9e4f0'), [0, 6, -1.6], [1, 1, 1], [0, 0, 0], B);
const cer = grupo(B, [-0.35, 2.4, 0.4]); const matCer = M('#ff8a7a', { roughness: 0.6 });
for (let i = 0; i < 11; i++) { const a = i * 2.4; add(SPH(0.4 + 0.06 * hash(i), 14, 10), matCer, [Math.cos(a) * 0.55 * (i % 2 ? 0.8 : 1), 0.1 + Math.sin(a * 1.3) * 0.35, Math.sin(a) * 0.4], [1, 0.9, 0.9], [0, 0, 0], cer); }
add(SPH(0.4, 14, 10), matCer, [0, 0, 0], [1.4, 1, 1], [0, 0, 0], cer);
const term = grupo(B, [1.25, 1.6, 0.6]); add(RB(0.28, 2.4, 0.12, 0.1), M('#f4f4f6'), [0, 1.2, 0], [1, 1, 1], [0, 0, 0], term); add(SPH(0.28, 16, 12), M('#f4f4f6'), [0, 0.0, 0], [1, 1, 1], [0, 0, 0], term);
const mercM = M('#ff3a2a', { emissive: '#661008', emissiveIntensity: 0.5 }); add(SPH(0.2, 16, 12), mercM, [0, 0.0, 0.03], [1, 1, 1], [0, 0, 0], term);
const merc = add(RB(0.11, 1, 0.07, 0.04), mercM, [0, 0.1, 0.03], [1, 1, 1], [0, 0, 0], term);
const flocos = []; for (let i = 0; i < 14; i++) flocos.push(add(SPH(0.06, 8, 6), MB('#bfe8ff', { transparent: true, opacity: 0.9 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], B));
const zeB = pessoa(B, { ze: true, camisa: '#6a8a3a', escala: 0.6 });
const cQ = new T.Color('#ff8a7a'), cF = new T.Color('#8fd0ff'), cc = new T.Color();

function quadro(t) {
  const falando = { ...POSES.falando(t) };
  [ze, amigo, moça, homem, zeB].forEach((p) => (p.raiz.visible = false)); [cao, chimp].forEach((o) => (o.visible = true)); ares.forEach((a) => (a.visible = false));
  // ───── gancho: o amigo boceja, o Seu Zé aponta
  if (t < E.w_pega) {
    const y = ya(t, 1.5, 1.9);
    amigo.raiz.visible = true; amigo.raiz.position.set(-0.75, 0, 0.9); amigo.raiz.rotation.set(0, 0.4, 0);
    amigo.pose(mix(POSES.parado(t), POSES.bocejo(t), y)); amigo.rosto(t, { boca: y, fecha: 0.85 * y });
    zeCena(t, mix(falando, POSES.aponta(t), seg(t, 1.2, 1.8) * (1 - 0.7 * seg(t, 3.3, 3.9))), { x: 1.0, ry: -0.55 });
    const p = io(seg(t, 0, E.w_pega)); return { mundo: S, cam: [lerp(0.0, 0.1, p), 2.0, lerp(11.6, 10.8, p)], olha: [0.0, 1.7, 0], fov: 36 };
  }
  // ───── pega até com cachorro e chimpanzé
  if (t < E.w_bebe) {
    const u = t - E.w_pega, yM = ya(t, E.w_pega + 0.15, 1.2), yC = ya(t, 5.85, 0.95), yH = ya(t, 6.75, 1.0);
    moça.raiz.visible = true; moça.raiz.position.set(-2.5, 0, 0.3); moça.raiz.rotation.set(0, 0.6, 0);
    moça.pose(mix(POSES.parado(t), POSES.bocejo(t), yM)); moça.rosto(t, { boca: yM, fecha: 0.85 * yM });
    cao.position.set(0.1, 0, 0.3); cao.rotation.set(0, -0.7, 0); cao.abre(yC); cao.cab.rotation.z = 0.3 * yC; cao.rabo.rotation.z = 0.5 * Math.sin(t * 9);
    chimp.position.set(2.7, 0, 0.3); chimp.rotation.set(0, -0.5, 0); chimp.abre(yH); chimp.scale.setScalar(1.15);
    const cx = lerp(-2.4, 0.0, io(seg(t, 5.3, 5.8))); const cx2 = lerp(cx, 2.6, io(seg(t, 6.4, 6.8)));
    return { mundo: P, cam: [cx2, 1.8, 9.6], olha: [cx2, 1.4, 0], fov: 36 };
  }
  // ───── bebê bocejando na barriga (ultrassom)
  if (t < E.w_ar) {
    const y = ya(t, E.w_bebe + 1.4, 1.6) + ya(t, E.w_bebe + 3.0, 1.0) * 0.6; bocaBebe.scale.set(0.16 + 0.04 * y, 0.02 + 0.2 * y, 0.06); bocaBebe.position.y = -0.12 - 0.03 * y;
    bebe.rotation.set(0.05 * Math.sin(t * 1.3), 0.25 * Math.sin(t * 0.8), 0.04 * Math.sin(t * 0.9)); bebe.position.y = 2.1 + 0.05 * Math.sin(t * 1.5);
    const p = io(seg(t, E.w_bebe, E.w_ar)); return { mundo: U, cam: [0, lerp(2.7, 2.5, p), lerp(9.6, 8.6, p)], olha: [0, 2.6, 0], fov: 38 };
  }
  // ───── "pegar mais ar" não era isso
  if (t < E.w_cerebro) {
    const u = t - E.w_ar; const y = ya(t, E.w_ar + 0.5, 2.0) + ya(t, E.w_ar + 3.2, 1.6) * 0.9;
    homem.raiz.visible = true; homem.raiz.position.set(0, 0, 0.8); homem.raiz.rotation.set(0, 0, 0);
    homem.pose(mix(POSES.parado(t), POSES.bocejo(t), Math.min(1, y))); homem.rosto(t, { boca: Math.min(1, y), fecha: 0.85 * Math.min(1, y) }); homem.raiz.updateMatrixWorld(true); homem.boca.getWorldPosition(wv);
    const fade = 1 - seg(t, 14.4, 15.0);
    ares.forEach((a, i) => { const c = (t * 0.55 + i / ares.length) % 1; a.visible = fade > 0.02 && u > 0.4; const ang = i * 2.4; const R = 1.4 * (1 - c);
      a.position.set(wv.x + Math.cos(ang) * R, wv.y + 0.1 + Math.sin(ang) * R * 0.7, wv.z + 0.45 * (1 - c)); a.scale.setScalar(fade * (0.4 + 0.8 * (1 - c))); });
    xis.visible = t > 15.35; xis.scale.setScalar(Math.max(0.01, ob(seg(t, 15.35, 15.65)))); xis.position.set(0, 1.7 + 0.04 * Math.sin(t * 6), 2.4);
    const p = io(seg(t, E.w_ar, E.w_cerebro)); return { mundo: A, cam: [lerp(0.15, -0.1, p), 2.0, lerp(10.2, 9.4, p)], olha: [0, 1.7, 0], fov: 36 };
  }
  xis.visible = false;
  // ───── o cérebro esfria
  if (t < E.w_fim) {
    const u = t - E.w_cerebro, q = io(seg(t, E.w_cerebro + 0.6, E.w_cerebro + 3.4));
    cc.copy(cQ).lerp(cF, q); matCer.color.copy(cc); cer.rotation.y = 0.5 * Math.sin(t * 0.8); cer.scale.setScalar(1.0 + 0.03 * Math.sin(t * 5));
    const h = lerp(1.9, 0.35, q); merc.scale.y = h; merc.position.y = 0.1 + h / 2; mercM.color.copy(cQ).lerp(cF, q);
    flocos.forEach((f, i) => { const c = (t * 0.5 + i / 14) % 1; f.visible = q > 0.05; f.position.set(-0.35 + Math.cos(i * 1.7) * (0.9 + 0.5 * c), 2.4 + 0.2 - 1.4 * c + Math.sin(i * 2.9) * 0.4, 0.4 + Math.sin(i * 1.7) * 0.6); f.scale.setScalar(Math.sin(c * Math.PI) * 1.2 * q); });
    const p = io(seg(t, E.w_cerebro, E.w_fim)); return { mundo: B, cam: [lerp(0.3, 0.1, p), 2.4, lerp(10.0, 9.0, p)], olha: [0.2, 2.1, 0], fov: 36 };
  }
  // ───── fecho
  const yz = ya(t, E.w_fim + 0.05, 0.9);
  zeCena(t, mix(t > E.w_fim + 1.3 ? mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9)) : falando, POSES.bocejo(t), yz), { x: 0.5, ry: -0.2, boca: Math.max(fala(t), yz), fecha: 0.7 * yz });
  return { mundo: S, cam: [0.2, 2.0, 9.8], olha: [0.2, 1.7, 0], fov: 36 };
}

roda({
  quadro,
  destaque: /boceja|bocejo|bocejou|pega|cachorro|chimpanzé|bebê|barriga|ar|cérebro|esfriar|cientistas|segue|curte|sono/i,
  textos: {
    titulo: [0.25, E.w_pega - 0.1, 'POR QUE O<br><i>BOCEJO PEGA?</i><small>você sabia?</small>'],
    chips: [[E.w_pega + 0.05, E.w_bebe - 0.1, '<b>🐶</b>PEGA ATÉ EM CACHORRO E CHIMPANZÉ'], [E.w_bebe + 0.05, E.w_ar - 0.1, '<b>👶</b>BEBÊ BOCEJA ANTES DE NASCER'],
      [E.w_ar + 0.05, E.w_cerebro - 0.1, '<b>💨</b>NÃO É PARA PEGAR MAIS AR'], [E.w_cerebro + 0.05, E.w_fim - 0.1, '<b>🧠</b>TALVEZ ESFRIE O CÉREBRO']],
    grandes: [], flash: [E.d_pega, 15.35],
  },
});

// Bonecos articulados. const p = pessoa(par, opcoes); p.raiz (posição/rotação), p.pose(objeto), p.rosto(t, { fecha, boca }).
// opcoes: { ze: true } faz o Seu Zé. Outros: { pele, camisa, calca, sapato, vestido, barriga 0..1, escala, capacete: cor, manga: 'curta',
//   cabelo: { estilo: 'longo'|'coque'|'curto'|'careca'|'rabo', cor }, barba, bigode, chapeu: cor, bone: cor, gorro }
// Juntas da pose (radianos): oL/oR: [abre, frente] dos ombros, cL/cR cotovelos, pL/pR giro do punho, cxL/cxR coxas,
//   jL/jR joelhos, tr inclina o tronco, cab: [x, y, z] da cabeça. POSES tem as prontas (algumas recebem t).
import { T, M, add, grupo, SPH, CAP, lerp } from '/motor3d/base.js';

export const BASE = { oL: [-0.12, 0], oR: [0.12, 0], cL: -0.25, cR: -0.25, pL: 0, pR: 0, cxL: 0, cxR: 0, jL: 0, jR: 0, tr: 0, cab: [0, 0, 0] };
export const mix = (a, b, p) => { const o = {}; for (const k in BASE) { const x = a[k] ?? BASE[k], y = b[k] ?? BASE[k];
  o[k] = Array.isArray(x) ? x.map((v, i) => lerp(v, y[i], p)) : lerp(x, y, p); } return o; };
export const POSES = {
  parado: (t, s = 0) => ({ cab: [0.03 * Math.sin(t * 1.1 + s), 0.08 * Math.sin(t * 0.7 + s), 0] }),
  falando: (t, s = 0) => ({ oL: [-0.35, -0.5 + 0.15 * Math.sin(t * 3 + s)], oR: [0.35, -0.5 + 0.15 * Math.sin(t * 3 + 1.5 + s)], cL: -1.2, cR: -1.2,
    cab: [0.04 * Math.sin(t * 2.3), 0.1 * Math.sin(t * 1.3), 0.04 * Math.sin(t * 1.9)] }),
  aceno: (t) => ({ oL: [-0.15, 0], oR: [2.5, -0.2], cL: -0.3, cR: -0.5 + 0.35 * Math.sin(t * 9), pR: -1.4, cab: [0.05, -0.1, 0.06 * Math.sin(t * 2)] }),
  aponta: (t) => ({ oL: [-0.15, 0], oR: [0.5, -1.45], cR: -0.05, pR: -1.2, cab: [0, -0.35, 0] }),
  bracos_cima: (t) => ({ oL: [-2.7, -0.2 + 0.2 * Math.sin(t * 10)], oR: [2.7, -0.2 + 0.2 * Math.sin(t * 10 + 1)], cL: -0.3, cR: -0.3, cab: [-0.2, 0, 0] }),
  socorro: (t) => ({ oL: [-0.2, 0], oR: [2.6, -0.3], cR: -0.4 + 0.4 * Math.sin(t * 12), pR: -1.4, cab: [-0.15, -0.2, 0] }),
  andando: (t, s = 0, v = 1) => { const f = Math.sin(t * 6.5 * v + s);
    return { oL: [-0.12, 0.45 * f], oR: [0.12, -0.45 * f], cL: -0.5, cR: -0.5, cxL: -0.5 * f, cxR: 0.5 * f, jL: Math.max(0, 0.7 * f), jR: Math.max(0, -0.7 * f), tr: 0.06, cab: [0.05, 0, 0] }; },
  sentado: () => ({ cxL: -1.55, cxR: -1.55, jL: 1.45, jR: 1.45, oL: [-0.2, -0.4], oR: [0.2, -0.4], cL: -1.1, cR: -1.1 }),
  sentado_medo: (t) => ({ cxL: -1.55, cxR: -1.55, jL: 1.45, jR: 1.45, oL: [-0.45, -0.9], oR: [0.45, -0.9], cL: -1.9, cR: -1.9, tr: 0.15, cab: [0.1, 0.25 * Math.sin(t * 2), 0] }),
  deitado: () => ({ oL: [-0.25, 0], oR: [0.25, 0], cL: -0.4, cR: -0.4, cab: [-0.15, 0, 0] }),
  queda: (t) => ({ oL: [-1.4 + 0.3 * Math.sin(t * 9), -0.3], oR: [1.4 + 0.3 * Math.sin(t * 9 + 2), -0.3], cL: -0.5, cR: -0.5, cxL: -1.55, cxR: -1.55, jL: 1.2 + 0.2 * Math.sin(t * 8), jR: 1.2, cab: [-0.3, 0, 0] }),
  agachado: () => ({ cxL: -1.9, cxR: -1.9, jL: 2.3, jR: 2.3, tr: 0.4, oL: [-0.2, -0.8], oR: [0.2, -0.8], cL: -1.0, cR: -1.0 }),
  bocejo: () => ({ oL: [-2.6, 0], oR: [2.6, 0], cL: -0.6, cR: -0.6, tr: -0.12, cab: [-0.35, 0, 0] }),
  remando: (t) => { const f = Math.sin(t * 4); return { cxL: -1.55, cxR: -1.55, jL: 1.45, jR: 1.45, oL: [-0.3, -1.0 + 0.5 * f], oR: [0.3, -1.0 + 0.5 * f], cL: -0.8, cR: -0.8, tr: 0.2 + 0.15 * f }; },
};

export function pessoa(par, o = {}) {
  const ze = !!o.ze;
  const PELE = M(o.pele || (ze ? '#f0b48c' : '#e8b48e'), { roughness: 0.7 });
  const CAMISA = M(o.camisa || (ze ? '#d9a83a' : '#4f7fb8'), { roughness: 0.85 });
  const CAMISA2 = M(new T.Color(o.camisa || (ze ? '#d9a83a' : '#4f7fb8')).multiplyScalar(0.8));
  const CALCA = M(o.calca || '#3d4a63'), SAPATO = M(o.sapato || '#3b2a1e', { roughness: 0.5 });
  const CAB = M(o.cabelo?.cor || '#3a2a1a', { roughness: 0.9 }), BARBA = M(o.barba || '#ececec', { roughness: 0.95 });
  const PRETO = M('#1a1410', { roughness: 0.2 });
  const bar = o.barriga ?? (ze ? 1 : 0.15);
  const BA = lerp(0.34, 0.6, bar), BB = lerp(0.5, 0.66, bar), BC = lerp(0.26, 0.56, bar), BY = 0.62;
  const RH = ze ? 0.4 : 0.34, gros = ze ? 1 : 0.78;
  const raiz = grupo(par); raiz.scale.setScalar(o.escala || 1);
  const quadril = grupo(raiz, [0, 0.95, 0]);
  const J = {};
  const sx0 = lerp(0.15, 0.21, bar);
  for (const [lado, sx] of [['L', -sx0], ['R', sx0]]) {
    const perna = o.vestido ? PELE : CALCA;
    const coxa = grupo(quadril, [sx, 0, 0]); add(CAP(0.17 * gros, 0.32), perna, [0, -0.23, 0], [1, 1, 1], [0, 0, 0], coxa);
    const joelho = grupo(coxa, [0, -0.47, 0]); add(CAP(0.15 * gros, 0.3), perna, [0, -0.22, 0], [1, 1, 1], [0, 0, 0], joelho);
    add(CAP(0.12 * gros + 0.01, 0.2), SAPATO, [0, -0.44, 0.07], [1.05, 1, 1], [Math.PI / 2, 0, 0], joelho);
    J['coxa' + lado] = coxa; J['joelho' + lado] = joelho;
  }
  const tronco = grupo(quadril); J.tronco = tronco;
  if (o.vestido) { // saia rodada
    add(new T.CylinderGeometry(BA * 0.85, BA * 1.3, 0.4, 32, 1, true), M(o.vestido, { side: T.DoubleSide }), [0, -0.01, 0], [1, 1, BC / BA + 0.25], [0, 0, 0], tronco);
  } else {
    add(new T.CylinderGeometry(BA * 0.78, BA * 0.7, 0.3, 32), CALCA, [0, 0.05, 0], [1, 1, BC / BA * 1.4], [0, 0, 0], tronco);
    add(new T.CylinderGeometry(BA * 0.8, BA * 0.8, 0.07, 32), M('#5a3a22'), [0, 0.2, 0], [1, 1, BC / BA * 1.4], [0, 0, 0], tronco);
  }
  add(SPH(1, 48, 36), o.vestido ? M(o.vestido) : CAMISA, [0, BY, 0], [BA, BB, BC], [0, 0, 0], tronco);
  if (ze || o.suspensorio) {
    for (const sx of [-0.2 * BA / 0.6, 0.2 * BA / 0.6]) {
      const pts = []; for (let k = 0; k <= 16; k++) { const th = lerp(-0.75, 1.45, k / 16), x = sx * (1 + 0.15 * k / 16);
        const kk = Math.sqrt(1 - (x / BA) ** 2); pts.push(new T.Vector3(x, BY + BB * kk * Math.sin(th), BC * kk * Math.cos(th) + 0.012)); }
      add(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, 0.032, 10), M('#4a3020', { roughness: 0.6 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], tronco);
    }
    for (const yy of [0.35, 0.6, 0.85]) { const k = Math.sqrt(Math.max(0.05, 1 - ((yy - BY) / BB) ** 2));
      add(new T.TorusGeometry(1, 0.012, 6, 48, Math.PI * 0.9), CAMISA2, [0, yy, 0], [BA * k + 0.004, BC * k + 0.004, 1], [Math.PI / 2, 0, Math.PI * 0.05], tronco); }
  }
  if (!o.vestido) for (const yy of [0.78, 0.98]) add(SPH(0.024, 12, 8), M('#f4efe6'), [0, yy, BC * Math.sqrt(Math.max(0, 1 - ((yy - BY) / BB) ** 2)) + 0.01], [1, 1, 0.6], [0, 0, 0], tronco);
  // braços
  const OX = BA * 0.83, OY = BY + BB * 0.6;
  for (const [lado, sx] of [['L', -1], ['R', 1]]) {
    const manga = o.vestido ? M(o.vestido) : CAMISA;
    const ombro = grupo(tronco, [OX * sx, OY, 0]);
    add(SPH(0.16 * gros + 0.01), manga, [0, 0, 0], [1, 1, 1], [0, 0, 0], ombro);
    add(CAP(0.135 * gros, 0.3), o.manga === 'curta' ? PELE : manga, [0, -0.24, 0], [1, 1, 1], [0, 0, 0], ombro);
    const cot = grupo(ombro, [0, -0.47, 0]);
    if (o.manga !== 'curta') { add(CAP(0.125 * gros, 0.1), manga, [0, -0.05, 0], [1, 1, 1], [0, 0, 0], cot);
      add(new T.TorusGeometry(0.12 * gros, 0.03, 10, 24), CAMISA2, [0, -0.14, 0], [1, 1, 1], [Math.PI / 2, 0, 0], cot); }
    add(CAP(0.1 * gros, 0.2), PELE, [0, -0.25, 0], [1, 1, 1], [0, 0, 0], cot);
    const punho = grupo(cot, [0, -0.42, 0]);
    add(SPH(1, 24, 18), PELE, [0, -0.08, 0], [0.085 * gros, 0.11 * gros, 0.1 * gros], [0, 0, 0], punho);
    for (let f = 0; f < 4; f++) add(CAP(0.025 * gros, 0.07), PELE, [0, -0.19 * gros, (f - 1.5) * 0.046 * gros], [1, 1, 1], [0, 0, 0], punho);
    add(CAP(0.028 * gros, 0.06), PELE, [-0.02 * sx, -0.08, 0.09 * gros], [1, 1, 1], [0.9, 0, 0], punho);
    J['ombro' + lado] = ombro; J['cot' + lado] = cot; J['punho' + lado] = punho;
  }
  // cabeça
  const pescoco = grupo(tronco, [0, BY + BB - 0.06, 0.02]); J.cabeca = pescoco;
  if (!ze) add(CAP(0.09, 0.1), PELE, [0, 0.06, 0], [1, 1, 1], [0, 0, 0], pescoco);
  const cab = grupo(pescoco, [0, RH * 0.9, 0]);
  add(SPH(RH, 48, 36), PELE, [0, 0, 0], [1, 1.04, 1], [0, 0, 0], cab);
  for (const sx of [-1, 1]) add(SPH(RH * 0.22), PELE, [RH * 0.97 * sx, 0, -0.02], [0.5, 1, 0.8], [0, 0, 0], cab);
  const est = o.cabelo?.estilo || (ze ? 'ze' : 'curto');
  if (est === 'ze') for (const sx of [-1, 1]) add(SPH(0.11, 16, 12), BARBA, [0.36 * sx, 0.1, -0.1], [0.6, 1, 1], [0, 0, 0], cab);
  if (est !== 'careca' && est !== 'ze') {
    add(SPH(RH * 1.06, 40, 30, ), CAB, [0, RH * 0.12, -RH * 0.1], [1, 0.98, 1], [0, 0, 0], cab);           // calota
    add(SPH(RH * 0.9, 32, 24), CAB, [0, RH * 0.45, RH * 0.35], [1.05, 0.45, 0.6], [0.4, 0, 0], cab);        // franja
    if (est === 'longo') { add(SPH(1, 32, 24), CAB, [0, -RH * 0.45, -RH * 0.35], [RH * 1.05, RH * 1.35, RH * 0.6], [0, 0, 0], cab);
      for (const sx of [-1, 1]) add(CAP(RH * 0.28, RH * 1.2), CAB, [RH * 0.86 * sx, -RH * 0.5, -RH * 0.05], [1, 1, 0.8], [0, 0, 0.12 * sx], cab); }
    if (est === 'coque') add(SPH(RH * 0.42), CAB, [0, RH * 0.75, -RH * 0.7], [1, 1, 1], [0, 0, 0], cab);
    if (est === 'rabo') add(CAP(RH * 0.2, RH * 0.9), CAB, [0, -RH * 0.2, -RH * 1.05], [1, 1, 1], [0.35, 0, 0], cab);
  }
  // rosto
  const olhos = [];
  for (const sx of [-1, 1]) { const ol = grupo(cab, [RH * 0.35 * sx, RH * 0.32, RH * 0.85]); olhos.push(ol);
    add(SPH(RH * 0.19, 24, 18), M('#ffffff', { roughness: 0.25 }), [0, 0, 0], [1, 1.15, 0.6], [0, 0, 0], ol);
    add(SPH(RH * 0.1, 16, 12), M(o.olho || '#1a1410', { roughness: 0.2 }), [0, -0.004, RH * 0.1], [1, 1.1, 0.6], [0, 0, 0], ol);
    add(SPH(RH * 0.03, 8, 6), new T.MeshBasicMaterial({ color: '#fff' }), [RH * 0.03, RH * 0.04, RH * 0.16], [1, 1, 1], [0, 0, 0], ol);
    add(CAP(RH * 0.065, RH * 0.28), ze ? BARBA : CAB, [RH * 0.38 * sx, RH * 0.66, RH * 0.86], [1, 1, 0.8], [0, 0, Math.PI / 2 + 0.15 * sx], cab);
  }
  if (!ze) { add(SPH(RH * 0.13, 16, 12), M(o.pele || '#e8b48e'), [0, RH * 0.05, RH * 1.0], [0.9, 0.8, 0.9], [0, 0, 0], cab);
    for (const sx of [-1, 1]) add(SPH(RH * 0.15, 12, 8), M('#f08a80', { transparent: true, opacity: 0.6 }), [RH * 0.55 * sx, -RH * 0.08, RH * 0.78], [1, 0.6, 0.4], [0, 0, 0], cab); }
  let bocaM, lingua;
  const boca = grupo(cab, ze ? [0, -0.15, 0.415] : [0, -RH * 0.38, RH * 0.92]);
  if (ze) {
    add(SPH(0.4, 40, 30), BARBA, [0, -0.2, 0.12], [1.0, 1.08, 0.78], [0, 0, 0], cab);
    for (const sx of [-1, 1]) add(CAP(0.06, 0.16), BARBA, [0.1 * sx, -0.06, 0.4], [1, 1, 0.9], [0, 0.25 * sx, 1.35 * sx], cab);
    add(SPH(0.1, 24, 18), M('#e08a72', { roughness: 0.5 }), [0, 0.01, 0.42], [1, 0.9, 0.95], [0, 0, 0], cab);
    for (const sx of [-1, 1]) add(SPH(0.07, 16, 12), M('#e8806a'), [0.24 * sx, -0.03, 0.31], [1, 0.65, 0.5], [0, 0, 0], cab);
  } else if (o.barba) { add(SPH(RH, 32, 24), BARBA, [0, -RH * 0.35, RH * 0.2], [0.95, 0.75, 0.8], [0, 0, 0], cab); }
  if (o.bigode && !ze) add(CAP(RH * 0.1, RH * 0.4), M(o.bigode), [0, -RH * 0.18, RH * 0.95], [1, 1, 1], [0, 0, Math.PI / 2], cab);
  bocaM = add(SPH(1, 24, 16), M('#5a1f1f', { roughness: 0.5 }), [0, 0, 0], [RH * 0.25, RH * 0.05, RH * 0.1], [0, 0, 0], boca);
  lingua = add(SPH(1, 16, 12), M('#e06a6a'), [0, -RH * 0.05, RH * 0.02], [RH * 0.15, RH * 0.05, RH * 0.07], [0, 0, 0], boca);
  // chapéus
  let chapeu = null;
  if (ze || o.chapeu) { const c = o.chapeu || '#8a5a2e'; chapeu = grupo(cab, [0, RH * 0.75, -0.02]); chapeu.rotation.x = -0.1;
    const k = RH / 0.4; chapeu.scale.setScalar(k);
    add(new T.CylinderGeometry(0.7, 0.72, 0.05, 48), M(c), [0, 0.04, 0], [1, 1, 1], [0, 0, 0], chapeu);
    add(new T.CylinderGeometry(0.34, 0.41, 0.36, 40), M(c), [0, 0.23, 0], [1, 1, 1], [0, 0, 0], chapeu);
    add(new T.CylinderGeometry(0.415, 0.415, 0.09, 40), M('#3a5a2a'), [0, 0.1, 0], [1, 1, 1], [0, 0, 0], chapeu);
    if (ze) add(new T.BoxGeometry(0.16, 0.13, 0.02), M('#b08a50'), [0.2, 0.25, 0.33], [1, 1, 1], [0.15, 0.5, 0.2], chapeu); }
  if (o.capacete) { const c = grupo(cab, [0, RH * 0.62, -RH * 0.08]); c.rotation.x = -0.2;
    add(new T.SphereGeometry(RH * 1.1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), M(o.capacete, { roughness: 0.35 }), [0, 0, 0], [1, 0.95, 1.05], [0, 0, 0], c);
    add(new T.CylinderGeometry(RH * 1.22, RH * 1.24, RH * 0.06, 40), M(o.capacete, { roughness: 0.35 }), [0, 0, RH * 0.05], [1, 1, 1.08], [0, 0, 0], c);
    add(new T.CylinderGeometry(RH * 0.16, RH * 0.16, RH * 0.14, 20), M('#3a3a3a'), [0, RH * 0.55, RH * 0.98], [1, 1, 1], [Math.PI / 2 - 0.5, 0, 0], c);
    add(new T.CircleGeometry(RH * 0.12, 20), new T.MeshBasicMaterial({ color: '#fff6c0' }), [0, RH * 0.6, RH * 1.07], [1, 1, 1], [-0.5, 0, 0], c); }
  if (o.bone) { const b = grupo(cab, [0, RH * 0.55, 0]); add(SPH(RH * 1.04, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), M(o.bone), [0, 0, 0], [1, 0.8, 1], [0, 0, 0], b);
    add(new T.CylinderGeometry(RH * 0.7, RH * 0.7, 0.03, 32, 1, false, -Math.PI / 2, Math.PI), M(o.bone), [0, 0, RH * 0.45], [1, 1, 1], [0, 0, 0], b); }

  const P = {
    raiz, J, cab, boca, chapeu,
    pose(p) { p = mix(p, p, 0);
      J.ombroL.rotation.set(p.oL[1], 0, p.oL[0]); J.ombroR.rotation.set(p.oR[1], 0, p.oR[0]);
      J.cotL.rotation.x = p.cL; J.cotR.rotation.x = p.cR; J.punhoL.rotation.y = p.pL; J.punhoR.rotation.y = p.pR;
      J.coxaL.rotation.x = p.cxL; J.coxaR.rotation.x = p.cxR; J.joelhoL.rotation.x = p.jL; J.joelhoR.rotation.x = p.jR;
      tronco.rotation.x = p.tr; pescoco.rotation.set(...p.cab); },
    // fecha: 0..1 (olhos fechados), boca: 0..1 (aberta), medo: olhos arregalados
    rosto(t, { fecha = 0, boca: ab = 0, medo = 0, semente = 0, respira = 1 } = {}) {
      const pisca = ((t + semente * 0.77 + 0.7) % 3.3) < 0.12 ? 1 : 0, f = Math.max(fecha, pisca);
      for (const ol of olhos) { ol.scale.y = (1 - 0.92 * f) * (1 + 0.25 * medo); ol.scale.x = 1 + 0.2 * medo; }
      bocaM.scale.set(RH * (0.25 + 0.05 * ab), RH * (0.045 + 0.22 * ab), RH * 0.1); lingua.visible = ab > 0.25;
      const rs = Math.sin(t * 2.4 + semente) * 0.012 * respira; tronco.scale.set(1 + rs, 1 + rs * 0.5, 1 + rs);
    },
  };
  P.pose(BASE);
  return P;
}

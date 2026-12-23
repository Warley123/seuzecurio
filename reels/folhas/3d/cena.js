// Você sabia: folhas já têm amarelo/laranja; a clorofila verde esconde; no outono a árvore para de fazer clorofila; vermelho é fabricado.
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda, v3 } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';
import { nuvens } from '/motor3d/objetos.js';

const MB = (c, o = {}) => new T.MeshBasicMaterial({ color: c, ...o });
const COR = (h) => new T.Color(h);

// ── sala do Seu Zé ───────────────────────────────────────────────────────
const KS = mundo({ ceu: '#cfe9f2', hemi: ['#fff6e4', '#8a7a60', 1.1], sol: ['#fff1d6', 1.8, [4, 9, 8]], sombra: 7 });
const S = KS.s;
add(new T.PlaneGeometry(26, 14), M('#e4cf9f'), [0, 0, 2], [1, 1, 1], [-Math.PI / 2, 0, 0], S);
add(new T.BoxGeometry(26, 12, 0.2), M('#c8dcc0'), [0, 6, -1.6], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(26, 0.2, 0.26), M('#8a6440'), [0, 0.1, -1.45], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(3.0, 3.4, 0.1), M('#5a3a22'), [-2.4, 3.2, -1.42], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(2.6, 3.0, 0.08), MB('#9fd8ff'), [-2.4, 3.2, -1.36], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(0.05, 3.0, 0.1), M('#5a3a22'), [-2.4, 3.2, -1.3], [1, 1, 1], [0, 0, 0], S);
// folha amarela na parede
function folha(par, cor, esc = 1) { const g = grupo(par);
  const sh = new T.Shape(); sh.moveTo(0, -1); sh.bezierCurveTo(0.9, -0.4, 0.8, 0.5, 0, 1.2); sh.bezierCurveTo(-0.8, 0.5, -0.9, -0.4, 0, -1);
  const m = add(new T.ShapeGeometry(sh, 16), new T.MeshBasicMaterial({ color: cor, side: T.DoubleSide }), [0, 0, 0], [1, 1, 1], [0, 0, 0], g);
  add(new T.BoxGeometry(0.05, 2.0, 0.02), MB('#7a5a20'), [0, 0.05, 0.01], [1, 1, 1], [0, 0, 0], g); g.scale.setScalar(esc); g.mat = m.material; return g; }
const folhaS = folha(S, '#f2c230', 0.7); folhaS.position.set(2.0, 4.2, -1.3); folhaS.rotation.z = 0.3;
const ze = pessoa(S, { ze: true, camisa: '#5a8a4a', escala: 0.9 });
function zeFala(t, pose) { ze.raiz.visible = true; ze.raiz.position.set(0.3, 0, 0.8); ze.raiz.rotation.set(0, -0.3, 0); ze.pose(pose); ze.rosto(t, { boca: fala(t) }); }

// ── árvore ───────────────────────────────────────────────────────────────
const KA = mundo({ ceu: '#8fcdf5', nevoa: ['#8fcdf5', 25, 70], hemi: ['#fff6e4', '#5a7a3a', 1.3], sol: ['#fff1d6', 2.0, [5, 10, 8]], sombra: 10 });
const A = KA.s;
add(new T.PlaneGeometry(90, 70), M('#5a9a3a'), [0, 0, -10], [1, 1, 1], [-Math.PI / 2, 0, 0], A);
add(new T.CylinderGeometry(0.5, 0.85, 4.4, 14), M('#6a4426'), [0, 2.2, 0], [1, 1, 1], [0, 0, 0], A);
add(new T.CylinderGeometry(0.2, 0.3, 2, 10), M('#6a4426'), [0.8, 4.4, 0], [1, 1, 1], [0, 0, -0.8], A);
add(new T.CylinderGeometry(0.2, 0.3, 2, 10), M('#6a4426'), [-0.8, 4.4, 0], [1, 1, 1], [0, 0, 0.8], A);
const bolas = [];
for (let i = 0; i < 26; i++) { const a = hash(i * 3 + 1) * Math.PI * 2, r = 0.4 + hash(i * 3 + 2) * 2.5, y = 5.6 + (hash(i * 3 + 3) - 0.3) * 3.2;
  const x = Math.cos(a) * r, z = Math.sin(a) * r * 0.8, s = 0.95 + hash(i + 40) * 0.6;
  const mt = M('#3f9a2c', { roughness: 0.85 }); const m = add(SPH(s, 18, 14), mt, [x, y, z], [1, 0.9, 1], [0, 0, 0], A);
  const k = hash(i * 7 + 5); const alvo = k < 0.45 ? '#f5c518' : k < 0.75 ? '#f08a1e' : '#d9301e';
  bolas.push({ m, mt, alvo: COR(alvo), vermelha: k >= 0.75, verde: COR('#3f9a2c'), ant: i }); }
const solA = add(SPH(0.9, 20, 14), MB('#fff0a0'), [-7, 9, -6], [1, 1, 1], [0, 0, 0], A);
// clorofila: bolinhas verdes que saem
const clor = []; for (let i = 0; i < 26; i++) clor.push(add(SPH(0.12, 8, 6), MB('#37e04a'), [0, 0, 0], [1, 1, 1], [0, 0, 0], A));
const cai = []; for (let i = 0; i < 30; i++) cai.push(folha(A, ['#f5c518', '#f08a1e', '#d9301e'][i % 3], 0.22));
const frio = []; for (let i = 0; i < 14; i++) frio.push(add(SPH(0.07, 8, 6), MB('#e8f6ff'), [0, 0, 0], [1, 1, 1], [0, 0, 0], A));
const ceuV = COR('#8fcdf5'), ceuF = COR('#c9b79a');

function arvore(t, vp, vm) { // vp: quanto do verde sumiu (0..1); vm: vermelho aparece
  bolas.forEach((b, i) => { const p = Math.max(0, Math.min(1, vp * 1.4 - hash(i * 5 + 1) * 0.4));
    const alvo = b.vermelha && vm < 0.01 ? COR('#f08a1e') : b.alvo;
    b.mt.color.copy(b.verde).lerp(alvo, p);
    if (b.vermelha && vm > 0) b.mt.color.copy(COR('#f08a1e')).lerp(COR('#d9301e'), Math.max(0, Math.min(1, vm * 1.4 - hash(i) * 0.4)));
    b.m.position.y += 0.03 * Math.sin(t * 1.5 + i) * 0.1; }); }

function quadro(t) {
  const falando = { ...POSES.falando(t) };
  const aceno = mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9));
  ze.raiz.visible = false; folhaS.visible = true;
  [...clor, ...cai, ...frio].forEach((o) => { o.visible = false; });
  // ───── gancho
  if (t < E.w_verde) {
    zeFala(t, mix(falando, POSES.aponta(t), seg(t, 0.5, 1.2)));
    folhaS.rotation.z = 0.3 + 0.12 * Math.sin(t * 2);
    const p = io(seg(t, 0, E.w_verde));
    return { mundo: S, cam: [lerp(0.3, 0.2, p), 2.0, lerp(10.8, 9.6, p)], olha: [0.1, 1.7, 0], fov: 36 };
  }
  folhaS.visible = false;
  KA.s.background.copy(ceuV); A.fog.color.copy(ceuV); solA.position.set(-7, 9, -6); solA.visible = true;
  // ───── folhas verdes (clorofila)
  if (t < E.w_frio) {
    arvore(t, 0, 0);
    const p = io(seg(t, E.w_verde, E.w_frio));
    return { mundo: A, cam: [lerp(-2, 2, p), 5.0, lerp(25, 22, p)], olha: [0, 4.6, 0], fov: 40 };
  }
  // ───── dia curto, esfria: a árvore para de fazer clorofila
  if (t < E.w_cores) {
    const p = seg(t, E.w_frio, E.w_cores), d = seg(t, E.w_frio, E.d_para);
    KA.s.background.copy(ceuV).lerp(ceuF, d); A.fog.color.copy(ceuV).lerp(ceuF, d);
    solA.position.set(lerp(-7, -9, d), lerp(9, 2.5, d), -6);
    arvore(t, seg(t, E.d_para + 0.3, E.w_cores) * 0.3, 0);
    clor.forEach((c, i) => { const u = seg(t, E.d_para + 0.1, E.w_cores); c.visible = u > 0; const b = bolas[i].m.position;
      c.position.set(b.x + (hash(i) - 0.3) * 2.2 * u + Math.sin(t * 3 + i) * 0.1, b.y - 0.3 - u * 3.0, b.z + 0.8); c.scale.setScalar(Math.max(0.01, 1 - u * 0.85)); });
    frio.forEach((f, i) => { f.visible = t > E.w_frio + 0.4; const u = ((t * 0.5 + hash(i) * 3) % 1); f.position.set(-6 + hash(i * 3) * 12 + Math.sin(t * 2 + i) * 0.3, 9 - u * 9, -1 + hash(i * 2) * 4); });
    return { mundo: A, cam: [lerp(2, 0, p), 5.0, 22], olha: [0, 4.6, 0], fov: 40 };
  }
  // ───── amarelo e laranja aparecem
  KA.s.background.copy(ceuF); A.fog.color.copy(ceuF); solA.position.set(-9, 2.5, -6);
  if (t < E.w_verm) {
    const p = seg(t, E.w_cores, E.w_verm);
    arvore(t, 0.3 + 0.7 * io(seg(t, E.w_cores + 0.5, E.w_verm - 0.8)), 0);
    return { mundo: A, cam: [lerp(0, -1.5, p), 5.0, lerp(22, 20, p)], olha: [0, 4.6, 0], fov: 40 };
  }
  // ───── vermelho: cor nova
  if (t < E.w_fim) {
    const p = seg(t, E.w_verm, E.w_fim);
    arvore(t, 1, oc(seg(t, E.w_verm + 0.8, E.w_fim - 0.4)));
    cai.forEach((f, i) => { f.visible = true; const u = ((t * 0.28 + hash(i) * 3) % 1); f.position.set(-4 + hash(i * 3) * 8 + Math.sin(t * 2 + i) * 0.5, 8 - u * 8, -1 + hash(i * 2) * 4); f.rotation.set(t * 1.2 + i, t * 0.9, t * 1.5 + i); });
    return { mundo: A, cam: [lerp(-1.5, 1, p), 5.0, 20], olha: [0, 4.6, 0], fov: 40 };
  }
  zeFala(t, t > E.w_fim + 0.6 ? aceno : falando); folhaS.visible = true; folhaS.mat.color.set('#d9301e');
  return { mundo: S, cam: [0.2, 2.0, 10.0], olha: [0.1, 1.8, 0], fov: 36 };
}

roda({
  quadro,
  destaque: /clorofila|verde|amarel|laranja|vermelho|nova|para|folhas|segue|curte/i,
  textos: {
    titulo: [0.25, E.w_verde - 0.1, 'POR QUE AS FOLHAS<br><i>MUDAM DE COR?</i><small>você sabia?</small>'],
    chips: [[E.w_verde + 0.05, E.w_frio - 0.1, '<b>🌿</b>CLOROFILA = VERDE'], [E.w_frio + 0.05, E.w_cores - 0.1, '<b>❄️</b>FRIO: PARA A CLOROFILA'],
      [E.w_cores + 0.05, E.w_verm - 0.1, '<b>🍂</b>AMARELO E LARANJA APARECEM'], [E.w_verm + 0.05, E.w_fim - 0.1, '<b>🍁</b>VERMELHO É COR NOVA']],
    grandes: [],
    flash: [E.d_clorofila, E.d_para, E.d_amarelo, E.d_nova],
  },
});

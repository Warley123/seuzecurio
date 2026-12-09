// Teste 3D do Seu Zé: "quanto tempo a gente passa dormindo". window.render(t) desenha o quadro do tempo t.
import * as T from 'three';
import { RoundedBoxGeometry } from './RoundedBoxGeometry.js';

const DADOS = await (await fetch('dados.json')).json();
const E = DADOS.ev, DUR = DADOS.dur;
const W = 1080, H = 1920;
const seg = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const lerp = (a, b, p) => a + (b - a) * p;
const io = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const oc = (p) => 1 - Math.pow(1 - p, 3);
const ob = (p) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); };
const hash = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

// ── renderizador ─────────────────────────────────────────────────────────
const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
r.setSize(W, H); r.setPixelRatio(1); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.outputColorSpace = T.SRGBColorSpace;
document.getElementById('palco').prepend(r.domElement);
const s = new T.Scene();
const cam = new T.PerspectiveCamera(36, W / H, 0.05, 100);

const M = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.8, ...o });
const add = (geo, mat, p = [0, 0, 0], sc = [1, 1, 1], rot = [0, 0, 0], par = s) => {
  const k = new T.Mesh(geo, mat); k.position.set(...p); k.scale.set(...sc); k.rotation.set(...rot);
  k.castShadow = true; k.receiveShadow = true; par.add(k); return k;
};
const grupo = (par, p = [0, 0, 0]) => { const g = new T.Group(); g.position.set(...p); par.add(g); return g; };
const SPH = (r = 1, a = 32, b = 24) => new T.SphereGeometry(r, a, b);
const CAP = (r, l) => new T.CapsuleGeometry(r, l, 10, 20);
const RB = (w, h, d, rr = 0.06) => new RoundedBoxGeometry(w, h, d, 4, rr);
const texCanvas = (w, h, desenha) => { const c = document.createElement('canvas'); c.width = w; c.height = h; desenha(c.getContext('2d'), w, h);
  const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; return tx; };

// ── luzes ────────────────────────────────────────────────────────────────
const hemi = new T.HemisphereLight('#fff4e0', '#6b4a2a', 1.0); s.add(hemi);
const sol = new T.DirectionalLight('#fff1d6', 2.2); sol.position.set(5, 7, 6); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
Object.assign(sol.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 25 }); sol.shadow.radius = 5; sol.shadow.bias = -0.0005; s.add(sol);
const abajur = new T.PointLight('#ffb35a', 0, 6, 1.6); abajur.position.set(0.75, 1.35, -2.2); abajur.castShadow = true; s.add(abajur);
const lua = new T.DirectionalLight('#7fa8ff', 0); lua.position.set(3, 4, -6); s.add(lua);

// ── quarto ───────────────────────────────────────────────────────────────
const tabuas = texCanvas(1024, 1024, (c, w, h) => {
  for (let i = 0; i < 16; i++) { c.fillStyle = ['#b9824a', '#ad7742', '#c08a52', '#a46e3c'][i % 4]; c.fillRect(0, i * 64, w, 64);
    c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(0, i * 64, w, 3); c.fillRect((i * 337) % w, i * 64, 3, 64); c.fillRect((i * 577 + 400) % w, i * 64, 3, 64);
    c.fillStyle = 'rgba(255,255,255,.05)'; for (let k = 0; k < 6; k++) c.fillRect(hash(i * 9 + k) * w, i * 64 + 10 + k * 8, 120 + hash(k + i) * 200, 2); }
});
tabuas.wrapS = tabuas.wrapT = T.RepeatWrapping; tabuas.repeat.set(2.5, 2.5);
add(new T.PlaneGeometry(14, 14), M('#fff', { map: tabuas, roughness: 0.55 }), [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0]);
const paredeTx = texCanvas(512, 512, (c, w, h) => { c.fillStyle = '#c9d8c0'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,.18)';
  for (let x = 0; x < w; x += 64) c.fillRect(x, 0, 26, h); });
paredeTx.wrapS = paredeTx.wrapT = T.RepeatWrapping; paredeTx.repeat.set(5, 2);
add(new T.BoxGeometry(14, 6, 0.2), M('#fff', { map: paredeTx }), [0, 3, -3]);
add(new T.BoxGeometry(0.2, 6, 14), M('#b9c9b0'), [-4.2, 3, 0]);
add(new T.BoxGeometry(14, 0.25, 0.22), M('#f4efe6'), [0, 0.12, -2.88]);
add(new T.BoxGeometry(0.22, 0.25, 14), M('#f4efe6'), [-4.08, 0.12, 0]);
// janela com céu (noite / dia) e lua
const ceuMat = new T.MeshBasicMaterial({ color: '#9fd0ff' });
add(new T.PlaneGeometry(1.9, 1.7), ceuMat, [2.6, 3.0, -2.89]);
const luaM = add(SPH(0.16), new T.MeshBasicMaterial({ color: '#fff6d0' }), [3.05, 3.45, -2.88]);
const estrelas = []; for (let i = 0; i < 9; i++) estrelas.push(add(SPH(0.018, 8, 6), new T.MeshBasicMaterial({ color: '#fff' }), [1.8 + hash(i) * 1.6, 2.3 + hash(i + 3) * 1.3, -2.885]));
for (const [x, y, w, h] of [[2.6, 3.88, 2.1, 0.12], [2.6, 2.12, 2.2, 0.14], [1.6, 3.0, 0.12, 1.85], [3.6, 3.0, 0.12, 1.85], [2.6, 3.0, 0.06, 1.7], [2.6, 3.0, 1.9, 0.06]])
  add(new T.BoxGeometry(w, h, 0.14), M('#fbf7ef'), [x, y, -2.82]);
const cortinas = [];
for (const x of [1.25, 3.95]) { const g = grupo(s, [x, 4.1, -2.7]); cortinas.push(g);
  for (let k = 0; k < 5; k++) add(CAP(0.08, 2.2), M('#d9784a'), [(k - 2) * 0.1, -1.2, Math.sin(k * 1.7) * 0.03], [1, 1, 0.7], [0, 0, 0], g); }
add(new T.CylinderGeometry(0.03, 0.03, 3.4, 12), M('#6b4a2a'), [2.6, 4.12, -2.7], [1, 1, 1], [0, 0, Math.PI / 2]);
// quadros
for (const [x, y, w, h, cor] of [[-2.6, 3.3, 1.0, 0.75, '#e9b53a'], [-1.4, 3.65, 0.6, 0.8, '#5a8ab0'], [-3.0, 2.3, 0.55, 0.45, '#c0463c']]) {
  add(new T.BoxGeometry(w + 0.1, h + 0.1, 0.06), M('#5a3a22'), [x, y, -2.87]); add(new T.BoxGeometry(w, h, 0.07), M(cor), [x, y, -2.86]); }
// cama
const madeira = M('#8a5a32', { roughness: 0.6 });
add(RB(1.85, 1.35, 0.16, 0.06), madeira, [-0.8, 0.68, -2.62]);
add(RB(1.85, 0.3, 3.05, 0.06), madeira, [-0.8, 0.2, -1.05]);
for (const [x, z] of [[-1.65, 0.38], [0.05, 0.38]]) add(new T.CylinderGeometry(0.06, 0.06, 0.3, 12), madeira, [x, 0.15, z]);
add(RB(1.75, 0.22, 2.95, 0.09), M('#f4efe6'), [-0.8, 0.44, -1.05]);
const travesseiro = add(RB(1.0, 0.2, 0.5, 0.1), M('#ffffff'), [-0.8, 0.62, -2.2]);
const lencolTx = texCanvas(256, 256, (c, w, h) => { c.fillStyle = '#4f7fb8'; c.fillRect(0, 0, w, h); c.fillStyle = '#5f8fc8';
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) c.fillRect(i * 32, j * 32, 32, 32); });
const coberta = add(RB(1.9, 0.42, 2.0, 0.16), M('#fff', { map: lencolTx }), [-0.8, 0.66, -0.55]);
// criado-mudo, abajur e despertador
add(RB(0.75, 0.75, 0.6, 0.04), M('#a8703a'), [0.65, 0.38, -2.35]);
add(RB(0.6, 0.04, 0.03, 0.01), M('#6b4423'), [0.65, 0.5, -2.04]);
add(new T.CylinderGeometry(0.12, 0.16, 0.06, 20), M('#3a2a1a'), [0.82, 0.79, -2.4]);
add(new T.CylinderGeometry(0.025, 0.025, 0.42, 10), M('#3a2a1a'), [0.82, 1.0, -2.4]);
const cupula = add(new T.CylinderGeometry(0.16, 0.26, 0.3, 24, 1, true), M('#f2d6a0', { side: T.DoubleSide, emissive: '#ffb35a', emissiveIntensity: 0 }), [0.82, 1.3, -2.4]);
const desp = grupo(s, [0.42, 0.76, -2.2]); desp.rotation.y = 0.5;
add(new T.CylinderGeometry(0.15, 0.15, 0.1, 32), M('#c0392b', { roughness: 0.4 }), [0, 0.15, 0], [1, 1, 1], [Math.PI / 2, 0, 0], desp);
add(new T.CylinderGeometry(0.125, 0.125, 0.02, 32), M('#fffbe8'), [0, 0.15, 0.052], [1, 1, 1], [Math.PI / 2, 0, 0], desp);
for (const x of [-0.08, 0.08]) { add(SPH(0.05), M('#d9b44a', { metalness: 0.7, roughness: 0.3 }), [x, 0.29, -0.01], [1, 0.7, 1], [0, 0, 0], desp);
  add(CAP(0.015, 0.06), M('#333'), [x * 0.9, 0.04, 0], [1, 1, 1], [0, 0, x * 3], desp); }
for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; add(new T.BoxGeometry(0.012, 0.025, 0.01), M('#333'), [Math.sin(a) * 0.105, 0.15 + Math.cos(a) * 0.105, 0.065], [1, 1, 1], [0, 0, -a], desp); }
const ponteiroH = grupo(desp, [0, 0.15, 0.07]); add(new T.BoxGeometry(0.014, 0.06, 0.01), M('#222'), [0, 0.03, 0], [1, 1, 1], [0, 0, 0], ponteiroH);
const ponteiroM = grupo(desp, [0, 0.15, 0.075]); add(new T.BoxGeometry(0.01, 0.09, 0.01), M('#c0392b'), [0, 0.045, 0], [1, 1, 1], [0, 0, 0], ponteiroM);
// tapete, chinelos, planta
[['#c0463c', 1.6], ['#f2e6d0', 1.35], ['#2f6f8f', 1.1], ['#f2e6d0', 0.85], ['#c0463c', 0.6]].forEach(([c, rr], i) => add(new T.CylinderGeometry(rr, rr, 0.015, 64), M(c), [1.1, 0.01 + i * 0.002, 0.7]));
for (const x of [0.35, 0.6]) add(RB(0.18, 0.07, 0.4, 0.035), M('#6a3f8a'), [x, 0.04, 0.2], [1, 1, 1], [0, 0.2, 0]);
add(new T.CylinderGeometry(0.3, 0.24, 0.55, 24), M('#b5643a'), [-3.3, 0.28, -2.2]);
for (let i = 0; i < 9; i++) add(SPH(0.3, 16, 12), M('#3f8a4a'), [-3.3 + Math.cos(i * 2.1) * 0.28, 0.85 + i * 0.09, -2.2 + Math.sin(i * 2.1) * 0.25], [0.55, 1.5, 0.55], [Math.cos(i) * 0.4, 0, Math.sin(i) * 0.4]);

// ── Seu Zé (boneco articulado) ───────────────────────────────────────────
const PELE = M('#f0b48c', { roughness: 0.7 }), CAMISA = M('#d9a83a', { roughness: 0.85 }), CAMISA2 = M('#c4932c'), SUSP = M('#4a3020', { roughness: 0.6 });
const CALCA = M('#3d4a63'), BOTA = M('#3b2a1e', { roughness: 0.5 }), BARBA = M('#ececec', { roughness: 0.95 }), CHAP = M('#8a5a2e'), PRETO = M('#1a1410', { roughness: 0.2 });
const ze = grupo(s); const quadril = grupo(ze, [0, 0.95, 0]);
const J = {};
// pernas
for (const [lado, sx] of [['L', -0.21], ['R', 0.21]]) {
  const coxa = grupo(quadril, [sx, 0, 0]); add(CAP(0.17, 0.32), CALCA, [0, -0.23, 0], [1, 1, 1], [0, 0, 0], coxa);
  const joelho = grupo(coxa, [0, -0.47, 0]); add(CAP(0.15, 0.3), CALCA, [0, -0.22, 0], [1, 1, 1], [0, 0, 0], joelho);
  add(CAP(0.13, 0.2), BOTA, [0, -0.44, 0.07], [1.05, 1, 1], [Math.PI / 2, 0, 0], joelho);
  add(new T.CylinderGeometry(0.16, 0.16, 0.05, 20), BOTA, [0, -0.34, 0], [1, 1, 1], [0, 0, 0], joelho);
  J['coxa' + lado] = coxa; J['joelho' + lado] = joelho;
}
// tronco
const tronco = grupo(quadril, [0, 0, 0]); J.tronco = tronco;
add(new T.CylinderGeometry(0.47, 0.42, 0.3, 32), CALCA, [0, 0.05, 0], [1, 1, 0.9], [0, 0, 0], tronco);
add(new T.CylinderGeometry(0.49, 0.49, 0.07, 32), M('#5a3a22'), [0, 0.2, 0], [1, 1, 0.9], [0, 0, 0], tronco);
add(new T.BoxGeometry(0.12, 0.09, 0.05), M('#d9b44a', { metalness: 0.7, roughness: 0.3 }), [0, 0.2, 0.44], [1, 1, 1], [0, 0, 0], tronco);
const BA = 0.6, BB = 0.66, BC = 0.56, BY = 0.62; // barrigão (elipsoide)
add(SPH(1, 48, 36), CAMISA, [0, BY, 0], [BA, BB, BC], [0, 0, 0], tronco);
// xadrez leve na camisa: faixas finas na frente
for (const yy of [0.35, 0.6, 0.85]) { const k = Math.sqrt(Math.max(0.05, 1 - ((yy - BY) / BB) ** 2));
  add(new T.TorusGeometry(1, 0.012, 6, 48, Math.PI * 0.9), CAMISA2, [0, yy, 0], [BA * k + 0.004, BC * k + 0.004, 1], [Math.PI / 2, 0, Math.PI * 0.05], tronco); }
for (const sx of [-0.2, 0.2]) { // suspensórios colados na barriga
  const pts = []; for (let k = 0; k <= 16; k++) { const th = lerp(-0.75, 1.45, k / 16), x = sx * (1 + 0.15 * k / 16);
    const kk = Math.sqrt(1 - (x / BA) ** 2); pts.push(new T.Vector3(x, BY + BB * kk * Math.sin(th), BC * kk * Math.cos(th) + 0.012)); }
  add(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, 0.032, 10), SUSP, [0, 0, 0], [1, 1, 1], [0, 0, 0], tronco);
  const kk = Math.sqrt(1 - (sx / BA) ** 2); add(SPH(0.045, 16, 12), M('#d9b44a', { metalness: 0.7, roughness: 0.3 }), [sx, BY + BB * kk * Math.sin(-0.62), BC * kk * Math.cos(-0.62) + 0.03], [1, 1, 1], [0, 0, 0], tronco);
}
for (const yy of [0.78, 0.98]) add(SPH(0.026, 12, 8), M('#f4efe6'), [0, yy, BC * Math.sqrt(1 - ((yy - BY) / BB) ** 2) + 0.01], [1, 1, 0.6], [0, 0, 0], tronco);
// braços: ombro > cotovelo > punho > mão (mão de luva com polegar)
for (const [lado, sx] of [['L', -1], ['R', 1]]) {
  const ombro = grupo(tronco, [0.5 * sx, 1.02, 0]);
  add(SPH(0.17), CAMISA, [0, 0, 0], [1, 1, 1], [0, 0, 0], ombro);
  add(CAP(0.145, 0.3), CAMISA, [0, -0.24, 0], [1, 1, 1], [0, 0, 0], ombro);
  const cot = grupo(ombro, [0, -0.47, 0]);
  add(CAP(0.13, 0.12), CAMISA, [0, -0.06, 0], [1, 1, 1], [0, 0, 0], cot);
  add(new T.TorusGeometry(0.125, 0.035, 10, 24), CAMISA2, [0, -0.15, 0], [1, 1, 1], [Math.PI / 2, 0, 0], cot); // manga dobrada
  add(CAP(0.105, 0.2), PELE, [0, -0.27, 0], [1, 1, 1], [0, 0, 0], cot);
  const punho = grupo(cot, [0, -0.43, 0]);
  add(SPH(1, 24, 18), PELE, [0, -0.1, 0], [0.085 * 1.05, 0.12, 0.11], [0, 0, 0], punho);                 // palma
  for (let f = 0; f < 4; f++) add(CAP(0.028, 0.08), PELE, [0, -0.22, (f - 1.5) * 0.052], [1, 1, 1], [0, 0, 0], punho); // dedos
  add(CAP(0.03, 0.07), PELE, [0.05 * sx * -1 + 0.0, -0.1, 0.1], [1, 1, 1], [0.9, 0, 0], punho);             // polegar
  J['ombro' + lado] = ombro; J['cot' + lado] = cot; J['punho' + lado] = punho;
}
// cabeça
const pescoco = grupo(tronco, [0, 1.2, 0.02]); J.cabeca = pescoco;
const cab = grupo(pescoco, [0, 0.36, 0]);
add(SPH(0.4, 48, 36), PELE, [0, 0, 0], [1, 1.04, 1], [0, 0, 0], cab);
for (const sx of [-1, 1]) add(SPH(0.09), PELE, [0.39 * sx, 0.0, -0.02], [0.5, 1, 0.8], [0, 0, 0], cab); // orelhas
for (const sx of [-1, 1]) add(SPH(0.11, 16, 12), BARBA, [0.36 * sx, 0.1, -0.1], [0.6, 1, 1], [0, 0, 0], cab); // tufos brancos
add(SPH(0.4, 40, 30), BARBA, [0, -0.2, 0.12], [1.0, 1.08, 0.78], [0, 0, 0], cab);
const boca = grupo(cab, [0, -0.15, 0.415]);
const bocaM = add(SPH(1, 24, 16), M('#5a1f1f', { roughness: 0.5 }), [0, 0, 0], [0.1, 0.02, 0.04], [0, 0, 0], boca);
const lingua = add(SPH(1, 16, 12), M('#e06a6a'), [0, -0.02, 0.01], [0.06, 0.02, 0.03], [0, 0, 0], boca);
for (const sx of [-1, 1]) add(CAP(0.06, 0.16), BARBA, [0.1 * sx, -0.06, 0.4], [1, 1, 0.9], [0, 0.25 * sx, 1.35 * sx], cab); // bigode
add(SPH(0.1, 24, 18), M('#e08a72', { roughness: 0.5 }), [0, 0.01, 0.42], [1, 0.9, 0.95], [0, 0, 0], cab); // nariz
for (const sx of [-1, 1]) add(SPH(0.07, 16, 12), M('#e8806a'), [0.24 * sx, -0.03, 0.31], [1, 0.65, 0.5], [0, 0, 0], cab); // bochechas
const olhos = [];
for (const sx of [-1, 1]) { const o = grupo(cab, [0.14 * sx, 0.13, 0.34]); olhos.push(o);
  add(SPH(0.075, 24, 18), M('#ffffff', { roughness: 0.25 }), [0, 0, 0], [1, 1.15, 0.6], [0, 0, 0], o);
  add(SPH(0.038, 16, 12), PRETO, [0, -0.005, 0.04], [1, 1.1, 0.6], [0, 0, 0], o);
  add(SPH(0.012, 8, 6), new T.MeshBasicMaterial({ color: '#fff' }), [0.012, 0.015, 0.064], [1, 1, 1], [0, 0, 0], o);
  add(CAP(0.028, 0.12), BARBA, [0.15 * sx, 0.27, 0.35], [1, 1, 0.8], [0, 0, Math.PI / 2 + 0.15 * sx], cab); // sobrancelhas
}
// chapéu (sai na hora de dormir)
const chapeu = grupo(cab, [0, 0.3, -0.02]); chapeu.rotation.x = -0.1;
add(new T.CylinderGeometry(0.7, 0.72, 0.05, 48), CHAP, [0, 0.04, 0], [1, 1, 1], [0, 0, 0], chapeu);
add(new T.CylinderGeometry(0.34, 0.41, 0.36, 40), CHAP, [0, 0.23, 0], [1, 1, 1], [0, 0, 0], chapeu);
add(new T.CylinderGeometry(0.415, 0.415, 0.09, 40), M('#3a5a2a'), [0, 0.1, 0], [1, 1, 1], [0, 0, 0], chapeu);
add(new T.BoxGeometry(0.16, 0.13, 0.02), M('#b08a50'), [0.2, 0.25, 0.33], [1, 1, 1], [0.15, 0.5, 0.2], chapeu);
// gorro de dormir (aparece quando deita)
const gorro = grupo(cab, [0, 0.26, -0.02]);
add(new T.ConeGeometry(0.4, 0.75, 32), M('#3f6fb0'), [0, 0.3, -0.05], [1, 1, 1], [-0.5, 0, 0], gorro);
add(new T.TorusGeometry(0.39, 0.07, 12, 32), M('#ffffff'), [0, 0.0, 0], [1, 1, 1], [Math.PI / 2 - 0.1, 0, 0], gorro);
add(SPH(0.09), M('#ffffff'), [0, 0.58, -0.38], [1, 1, 1], [0, 0, 0], gorro);

// Zzz (sprites)
const zTx = texCanvas(128, 128, (c) => { c.font = '900 110px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineWidth = 14; c.strokeStyle = '#1d1512'; c.strokeText('Z', 64, 68); c.fillStyle = '#ffffff'; c.fillText('Z', 64, 68); });
const zs = []; for (let i = 0; i < 3; i++) { const sp = new T.Sprite(new T.SpriteMaterial({ map: zTx, transparent: true, depthTest: false })); sp.renderOrder = 9; s.add(sp); zs.push(sp); }

// ── poses ────────────────────────────────────────────────────────────────
// p: { oL:[z,x], oR:[z,x], cL, cR (cotovelo x), pL/pR (punho y), cxL/cxR (coxa x), jL/jR (joelho x), tr (tronco x), cab:[x,y,z] }
const BASE = { oL: [-0.12, 0], oR: [0.12, 0], cL: -0.25, cR: -0.25, pL: 0, pR: 0, cxL: 0, cxR: 0, jL: 0, jR: 0, tr: 0, cab: [0, 0, 0] };
const mix = (a, b, p) => { const o = {}; for (const k in BASE) { const x = a[k] ?? BASE[k], y = b[k] ?? BASE[k];
  o[k] = Array.isArray(x) ? x.map((v, i) => lerp(v, y[i], p)) : lerp(x, y, p); } return o; };
function aplica(p) {
  p = mix(p, p, 0); // completa as articulações que a pose não diz
  J.ombroL.rotation.set(p.oL[1], 0, p.oL[0]); J.ombroR.rotation.set(p.oR[1], 0, p.oR[0]);
  J.cotL.rotation.x = p.cL; J.cotR.rotation.x = p.cR; J.punhoL.rotation.y = p.pL; J.punhoR.rotation.y = p.pR;
  J.coxaL.rotation.x = p.cxL; J.coxaR.rotation.x = p.cxR; J.joelhoL.rotation.x = p.jL; J.joelhoR.rotation.x = p.jR;
  tronco.rotation.x = p.tr; pescoco.rotation.set(...p.cab);
}
const ACENO = (t) => ({ oL: [-0.15, 0], oR: [2.5, -0.2], cL: -0.3, cR: -0.5 + 0.35 * Math.sin(t * 9), pR: -1.4, cab: [0.05, -0.1, 0.06 * Math.sin(t * 2)] });
const FALANDO = (t) => ({ oL: [-0.35, -0.5 + 0.15 * Math.sin(t * 3)], oR: [0.35, -0.5 + 0.15 * Math.sin(t * 3 + 1.5)], cL: -1.2, cR: -1.2,
  cab: [0.04 * Math.sin(t * 2.3), 0.1 * Math.sin(t * 1.3), 0.04 * Math.sin(t * 1.9)] });
const BOCEJO = { oL: [-2.6, 0], oR: [2.6, 0], cL: -0.6, cR: -0.6, tr: -0.12, cab: [-0.35, 0, 0] };
const SENTADO = { cxL: -1.55, cxR: -1.55, jL: 1.45, jR: 1.45, oL: [-0.2, -0.4], oR: [0.2, -0.4], cL: -1.1, cR: -1.1 };
const DEITADO = { oL: [-0.25, 0], oR: [0.25, 0], cL: -0.4, cR: -0.4, cab: [-0.15, 0, 0] };

// ── tomadas ──────────────────────────────────────────────────────────────
const fala = (t) => { const i = Math.floor(t * DADOS.fps); return Math.max(0, Math.min(1, (DADOS.open[i] || 0))); };
function tomada(t) {
  if (t < E.w_horas) return 1; if (t < E.d_horas - 0.2) return 2; if (t < E.w_terco) return 3;
  if (t < E.w_vida) return 4; if (t < E.w_corpo) return 5; if (t < E.w_fim) return 6; return 7;
}
const v3 = (x, y, z) => new T.Vector3(x, y, z);
function cena(t) {
  const k = tomada(t);
  let pose = BASE, dorme = 0, chapeuOn = 1, olhosF = 0, falaOn = 1, camP, camA, fov = 36;
  ze.rotation.set(0, 0, 0); ze.position.set(1.2, 0, 0.6); ze.rotation.y = -0.35;
  if (k === 1) { // apresenta, acenando
    pose = mix(FALANDO(t), ACENO(t), seg(t, 0.2, 0.6) * (1 - seg(t, 1.9, 2.4)));
    const p = io(seg(t, 0, E.w_horas));
    camP = v3(lerp(3.4, 2.6, p), lerp(2.3, 2.25, p), lerp(8.4, 6.6, p)); camA = v3(0.9, 1.75, 0);
  } else if (k === 2) { // close no despertador, ponteiros girando
    const sp = (t - E.w_horas) * 12; ponteiroM.rotation.z = -sp; ponteiroH.rotation.z = -sp / 12;
    pose = FALANDO(t); const p = seg(t, E.w_horas, E.d_horas);
    camP = v3(lerp(0.95, 0.8, p), 1.08, lerp(-1.25, -1.45, p)); camA = v3(0.42, 0.92, -2.2); fov = 30;
  } else if (k === 3) { // bocejo
    const p = seg(t, E.d_horas - 0.1, E.d_horas + 0.6), q = seg(t, E.w_terco - 0.9, E.w_terco - 0.2);
    pose = mix(mix(FALANDO(t), BOCEJO, io(p)), FALANDO(t), io(q)); olhosF = io(p) * (1 - q);
    camP = v3(2.9, 2.2, 6.0); camA = v3(1.1, 1.8, 0);
  } else if (k === 4) { // senta na beira da cama
    ze.position.set(-0.05, -0.17, -0.9); ze.rotation.y = Math.PI / 2;
    pose = mix(SENTADO, { ...SENTADO, ...FALANDO(t), cxL: -1.55, cxR: -1.55, jL: 1.45, jR: 1.45 }, 0.6);
    camP = v3(6.4, 2.5, 3.6); camA = v3(0.0, 1.2, -0.9);
  } else if (k === 5 || k === 6) { // deitado dormindo
    ze.position.set(-0.8, 1.02, 0.3); ze.rotation.set(-Math.PI / 2, 0, 0);
    pose = DEITADO; dorme = 1; chapeuOn = 0; olhosF = 1; falaOn = 0;
    if (k === 5) { const p = io(seg(t, E.w_vida, E.w_corpo)); camP = v3(lerp(3.4, 2.6, p), lerp(3.6, 3.4, p), lerp(2.2, 1.2, p)); camA = v3(-0.8, 1.0, -1.6); }
    else { const p = io(seg(t, E.w_corpo, E.w_fim)), a = lerp(-0.4, 0.5, p);
      camP = v3(-0.8 + Math.sin(a) * 1.4, 5.6, -0.4 + Math.cos(a) * 0.6); camA = v3(-0.8, 1.0, -1.75); fov = 40; }
  } else { // acorda, levanta e acena
    const lev = io(seg(t, E.w_fim, E.w_fim + 1.2));
    ze.position.set(lerp(-0.05, 1.0, lev), lerp(-0.17, 0, lev), lerp(-0.9, 0.5, lev)); ze.rotation.y = lerp(Math.PI / 2, -0.25, lev);
    pose = mix(mix(SENTADO, BOCEJO, seg(t, E.w_fim - 0.1, E.w_fim + 0.4)), ACENO(t), lev); olhosF = 0;
    const p = io(seg(t, E.w_fim, DUR)); camP = v3(lerp(3.6, 2.2, p), lerp(2.0, 2.2, p), lerp(6.8, 5.6, p)); camA = v3(0.9, 1.7, 0.2);
  }
  aplica(pose);
  chapeu.visible = !!chapeuOn && k !== 5 && k !== 6; gorro.visible = !chapeu.visible;
  coberta.visible = true; coberta.position.y = dorme ? 0.95 : 0.6; coberta.scale.set(1, dorme ? 1.6 : 1, dorme ? 1.1 : 1); coberta.position.z = dorme ? -0.55 : -0.55;
  // olhos: piscar sozinho ou fechados
  const pisca = ((t + 0.7) % 3.3) < 0.12 ? 1 : 0, fecha = Math.max(olhosF, pisca);
  for (const o of olhos) o.scale.y = 1 - 0.92 * fecha;
  // boca
  const ab = falaOn ? fala(t) : 0;
  bocaM.scale.set(0.1 + 0.02 * ab, 0.018 + 0.09 * ab, 0.04); lingua.visible = ab > 0.25; lingua.scale.y = 0.02 + 0.03 * ab;
  // respiração
  const resp = Math.sin(t * (dorme ? 1.6 : 2.4)) * (dorme ? 0.025 : 0.012);
  tronco.scale.set(1 + resp, 1 + resp * 0.5, 1 + resp);
  // Zzz
  zs.forEach((z, i) => { const f = ((t * 0.45 + i / 3) % 1); z.visible = !!dorme;
    z.position.set(-0.8 + 0.35 + f * 0.5, 1.9 + f * 1.1, -2.0 + f * 0.2); z.scale.setScalar(0.18 + f * 0.25); z.material.opacity = Math.sin(f * Math.PI); });
  // dia / noite
  const noite = seg(t, E.w_vida - 0.2, E.w_vida + 0.6) * (1 - seg(t, E.w_fim, E.w_fim + 1.5));
  hemi.intensity = lerp(1.0, 0.25, noite); hemi.color.set(noite > 0.5 ? '#8fa0d0' : '#fff4e0');
  sol.intensity = lerp(2.2, 0.0, noite); lua.intensity = lerp(0, 0.9, noite);
  abajur.intensity = lerp(0, 4.5, noite); cupula.material.emissiveIntensity = lerp(0, 1.2, noite);
  ceuMat.color.set(new T.Color('#9fd0ff').lerp(new T.Color('#0d1638'), noite)); luaM.visible = noite > 0.3; estrelas.forEach((e) => (e.visible = noite > 0.3));
  r.toneMappingExposure = lerp(1.05, 1.25, noite);
  cortinas.forEach((c, i) => (c.rotation.z = 0.03 * Math.sin(t * 1.3 + i)));
  cam.fov = fov; cam.updateProjectionMatrix(); cam.position.copy(camP); cam.lookAt(camA);
  return { k, ze, cab };
}

// ── textos na tela ───────────────────────────────────────────────────────
const $ = (id) => document.getElementById(id);
const surge = (el, t, a, b, tipo = 'pop') => {
  if (t < a || t > b) { el.style.opacity = 0; return 0; }
  const p = seg(t, a, a + 0.3), q = 1 - seg(t, b - 0.2, b);
  el.style.opacity = Math.min(p * 2, 1) * q;
  el.style.transform = tipo === 'pop' ? `scale(${0.6 + 0.4 * ob(p)})` : `translateY(${(1 - oc(p)) * 40}px)`;
  return p;
};
const palavras = DADOS.words.map((w) => ({ ...w, txt: w.w.replace(/[.,:!?…]+$/g, '') }));
function textos(t, info) {
  // título de abertura
  $('titulo').innerHTML = 'QUANTO DA SUA VIDA<br>VOCÊ PASSA <span style="color:#b6ff1f">DORMINDO?</span>';
  surge($('titulo'), t, 0.25, E.w_horas, 'pop');
  // etiqueta do topo
  const chips = [[E.d_horas - 0.1, E.w_terco, '<b>1</b>7 A 9 HORAS POR NOITE'], [E.w_terco + 0.1, E.w_vida, '<b>2</b>UM TERÇO DO DIA'],
    [E.w_vida + 0.1, E.w_corpo, 'NUMA VIDA DE 80 ANOS'], [E.w_corpo + 0.1, E.d_cerebro, 'NÃO É TEMPO PERDIDO'],
    [E.d_cerebro - 0.05, E.w_fim, 'O CÉREBRO GUARDA O QUE APRENDEU']];
  let ch = null; for (const c of chips) if (t >= c[0] && t < c[1]) ch = c;
  $('chip').firstElementChild.innerHTML = ch ? ch[2] : ''; if (ch) surge($('chip'), t, ch[0], ch[1], 'sobe'); else $('chip').style.opacity = 0;
  // medidores
  let med = null;
  if (t >= E.d_terco - 0.2 && t < E.w_vida) med = ['DO SEU DIA, DORMINDO', seg(t, E.d_terco, E.d_terco + 0.8) / 3, E.d_terco - 0.2, E.w_vida];
  if (t >= E.d_corpo - 0.2 && t < E.w_fim) med = ['ENERGIA DO CORPO', seg(t, E.d_corpo, E.w_fim - 0.3), E.d_corpo - 0.2, E.w_fim];
  if (med) { $('medidor').querySelector('.nm').textContent = med[0]; $('medidor').querySelector('.en').style.width = (med[1] * 100).toFixed(1) + '%'; surge($('medidor'), t, med[2], med[3], 'sobe'); }
  else $('medidor').style.opacity = 0;
  // número grande
  if (t >= E.d_25 - 0.1 && t < E.w_corpo) { const n = Math.round(25 * oc(seg(t, E.d_25, E.d_25 + 1.2)));
    $('grande').innerHTML = `${n}<small>ANOS DE SONO</small>`; surge($('grande'), t, E.d_25 - 0.1, E.w_corpo, 'pop'); }
  else $('grande').style.opacity = 0;
  // balões presos na cabeça do Seu Zé
  const bal = $('balao'); let txt = null, a = 0, b = 0;
  if (t > E.d_horas + 0.1 && t < E.w_terco - 0.5) { txt = 'Aaaahhh... 🥱'; a = E.d_horas + 0.1; b = E.w_terco - 0.5; }
  if (t > E.d_cerebro + 0.2 && t < E.w_fim - 0.2) { txt = '🧠 ✨ guardando...'; a = E.d_cerebro + 0.2; b = E.w_fim - 0.2; }
  if (t > E.w_fim + 1.3) { txt = 'Bom dia! 😄'; a = E.w_fim + 1.3; b = DUR + 1; }
  if (txt) { const pt = new T.Vector3(); info.cab.getWorldPosition(pt); pt.y += 0.55; pt.project(cam);
    const x = (pt.x * 0.5 + 0.5) * W, y = (-pt.y * 0.5 + 0.5) * H;
    bal.textContent = txt; bal.style.left = Math.min(W - 420, Math.max(30, x - 40)) + 'px'; bal.style.top = Math.max(330, y - 140) + 'px'; surge(bal, t, a, b, 'pop'); }
  else bal.style.opacity = 0;
  // botão segue / curte / compartilha
  const sp = surge($('segue'), t, E.w_fim + 0.6, DUR + 1, 'pop');
  if (sp > 0) { const b2 = 1 + 0.05 * Math.sin((t - E.w_fim) * 7); $('segue').querySelector('.bt').style.transform = `scale(${b2})`;
    $('cor').style.transform = `scale(${1 + 0.15 * Math.max(0, Math.sin(t * 8))})`; }
  // legenda: uma palavra por vez
  let w = null; for (const x of palavras) if (t >= x.t0 - 0.03) w = x;
  const el = $('palavra');
  if (w && t < w.t1 + 0.5) { el.textContent = w.txt.charAt(0).toUpperCase() + w.txt.slice(1);
    const p = seg(t, w.t0 - 0.03, w.t0 + 0.1); el.style.opacity = 1; el.style.transform = `scale(${0.8 + 0.2 * ob(p)})`;
    el.className = 'ov' + (/\d|sete|nove|terço|oitenta|vinte|cinco|cérebro|corpo|sono|dormindo|segue|curte/i.test(w.txt) ? ' on' : ''); }
  else el.style.opacity = 0;
}

window.render = (t) => { const info = cena(t); textos(t, info); r.render(s, cam); };
window.DUR = DUR;
window.dbg = () => { const v = new T.Vector3(); cab.getWorldPosition(v); const q = new T.Vector3(); quadril.getWorldPosition(q); return { cab: v.toArray().map(x=>+x.toFixed(2)), quadril: q.toArray().map(x=>+x.toFixed(2)), vis: ze.visible, rot: ze.rotation.toArray() }; };
await document.fonts.ready;
window.render(0.5); window.PRONTO = true;

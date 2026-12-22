// Relato 3D: Violet Jessop, 1911 a 1916 (Olympic, Titanic, Britannic). Tomadas casadas com os eventos (E.*).
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda, texCanvas } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';

const MB = (c, o = {}) => new T.MeshBasicMaterial({ color: c, ...o });
const vis = (o, v) => { o.visible = v; };
const poe = (obj, pai) => { if (obj.parent !== pai) pai.add(obj); };
const C = (h) => new T.Color(h);

// ── ajudantes de construção ──────────────────────────────────────────────
const janelasTx = (cor, fundo) => { const tx = texCanvas(1024, 32, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = cor; for (let x = 6; x < w; x += 16) c.fillRect(x, 8, 9, 14); });
  tx.wrapS = T.RepeatWrapping; return tx; };
function liner(par, { casco = '#1d2a44', fundo = '#b02a22', casa = '#f2f2ee', funil = '#e8b030', luz = false, hosp = false } = {}) {
  const g = grupo(par), L = 7;
  const forma = (m) => { const s = new T.Shape(); s.moveTo(-L, -1.1 * m); s.lineTo(L * 0.72, -1.1 * m); s.quadraticCurveTo(L * 1.08, 0, L * 0.72, 1.1 * m); s.lineTo(-L, 1.1 * m); s.lineTo(-L, -1.1 * m); return s; };
  const ex = (m, d) => { const geo = new T.ExtrudeGeometry(forma(m), { depth: d, bevelEnabled: false }); geo.rotateX(-Math.PI / 2); return geo; };
  add(ex(1.0, 0.55), M(fundo, { roughness: 0.6 }), [0, -0.55, 0], [1, 1, 1], [0, 0, 0], g);
  add(ex(1.0, 1.7), M(casco, { roughness: 0.55 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], g);
  if (hosp) add(ex(1.003, 0.16), M('#3aa05a'), [0, 0.7, 0], [1, 1, 1], [0, 0, 0], g);
  add(ex(0.9, 0.08), M('#caa070'), [0, 1.7, 0], [1, 1, 1], [0, 0, 0], g);
  add(RB(11.4, 0.95, 1.9, 0.08), M(casa, { roughness: 0.7 }), [-0.8, 2.2, 0], [1, 1, 1], [0, 0, 0], g);
  add(RB(8.0, 0.85, 1.55, 0.08), M(casa, { roughness: 0.7 }), [-0.5, 3.1, 0], [1, 1, 1], [0, 0, 0], g);
  add(RB(1.6, 0.8, 1.35, 0.08), M(casa, { roughness: 0.7 }), [3.6, 3.95, 0], [1, 1, 1], [0, 0, 0], g);
  for (const sz of [-1, 1]) {
    const tx = janelasTx(luz ? '#ffd27a' : '#27384f'); tx.repeat.set(11, 1);
    add(new T.PlaneGeometry(11, 0.34), MB('#ffffff', { map: tx, transparent: true }), [-0.8, 2.25, 0.96 * sz], [1, 1, 1], [0, sz > 0 ? 0 : Math.PI, 0], g).castShadow = false;
    const tx2 = janelasTx(luz ? '#ffd27a' : '#27384f'); tx2.repeat.set(7, 1);
    add(new T.PlaneGeometry(7.5, 0.3), MB('#ffffff', { map: tx2, transparent: true }), [-0.5, 3.12, 0.79 * sz], [1, 1, 1], [0, sz > 0 ? 0 : Math.PI, 0], g).castShadow = false;
    const tx3 = janelasTx(luz ? '#ffd27a' : '#27384f'); tx3.repeat.set(13, 1);
    add(new T.PlaneGeometry(13, 0.26), MB('#ffffff', { map: tx3, transparent: true }), [-0.3, 1.2, 1.11 * sz], [1, 1, 1], [0, sz > 0 ? 0 : Math.PI, 0], g).castShadow = false;
    if (hosp) { add(new T.BoxGeometry(1.1, 0.34, 0.03), MB('#d8202a'), [1.6, 1.15, 1.115 * sz], [1, 1, 1], [0, 0, 0], g); add(new T.BoxGeometry(0.34, 1.1, 0.03), MB('#d8202a'), [1.6, 1.15, 1.115 * sz], [1, 1, 1], [0, 0, 0], g); }
  }
  const fumo = [];
  for (let i = 0; i < 4; i++) { const x = -3.3 + i * 1.55;
    add(new T.CylinderGeometry(0.34, 0.4, 1.9, 20), M(funil, { roughness: 0.6 }), [x, 4.1, 0], [1, 1, 1], [0, 0, 0], g);
    add(new T.CylinderGeometry(0.35, 0.35, 0.3, 20), M('#15151a'), [x, 5.15, 0], [1, 1, 1], [0, 0, 0], g); }
  for (const x of [5.2, -5.8]) add(new T.CylinderGeometry(0.04, 0.05, 3.2, 8), M('#4a3a2a'), [x, 3.6, 0], [1, 1, 1], [0, 0, 0], g);
  const prop = grupo(g, [-L + 0.35, -0.3, 0]); const helices = [];
  for (const z of [-0.7, 0, 0.7]) { const h = grupo(prop, [0, 0, z]); for (let k = 0; k < 3; k++) { const b = grupo(h); b.rotation.x = k * 2.094; add(RB(0.08, 0.7, 0.2, 0.03), M('#b8934a', { metalness: 0.6, roughness: 0.4 }), [0, 0.4, 0], [1, 1, 1], [0, 0, 0], b); } helices.push(h); }
  prop.visible = false;
  return { g, helices, prop };
}
function bote(par) {
  const g = grupo(par);
  add(new T.SphereGeometry(1, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M('#f4f1ea', { side: T.DoubleSide, roughness: 0.6 }), [0, 0.7, 0], [2.1, 0.7, 0.85], [0, 0, 0], g);
  add(new T.TorusGeometry(1, 0.05, 8, 40), M('#e8702a'), [0, 0.7, 0], [2.1, 0.85, 1], [Math.PI / 2, 0, 0], g);
  add(new T.TorusGeometry(1, 0.045, 8, 40), M('#d8d2c4'), [0, 0.5, 0], [2.0, 0.8, 1], [Math.PI / 2, 0, 0], g);
  add(RB(3.6, 0.06, 1.2, 0.02), M('#9a7a4a'), [0, 0.1, 0], [1, 1, 1], [0, 0, 0], g);
  for (const x of [-1.2, 0, 1.2]) add(RB(0.14, 0.06, 1.5, 0.02), M('#b08a50'), [x, 0.45, 0], [1, 1, 1], [0, 0, 0], g);
  return g;
}
function mar(par, cor, { tam = 220, n = 90, rough = 0.25 } = {}) {
  const geo = new T.PlaneGeometry(tam, tam, n, n), m = add(geo, M(cor, { roughness: rough, metalness: 0.1 }), [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0], par); m.castShadow = false;
  const b = Float32Array.from(geo.attributes.position.array), esp = tam / n;
  return (t, cx, cz, amp = 0.1) => { const ox = Math.round(cx / esp) * esp, oz = Math.round(cz / esp) * esp; m.position.set(ox, 0, oz); const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = b[i * 3] + ox, z = -b[i * 3 + 1] + oz;
      p.setZ(i, amp * (Math.sin(x * 0.33 + t * 1.3) * 0.6 + Math.sin(z * 0.27 - t * 1.1 + x * 0.1) * 0.5 + Math.sin((x + z) * 0.7 + t * 2.1) * 0.15)); }
    p.needsUpdate = true; geo.computeVertexNormals(); };
}
function conves(par, x, y, noite) {
  const g = grupo(par, [x, y, 0]);
  add(RB(10, 0.3, 7, 0.04), M(noite ? '#7a5a38' : '#b5894f', { roughness: 0.9 }), [0, -0.15, 0], [1, 1, 1], [0, 0, 0], g);
  for (let i = -3; i <= 3; i++) add(new T.BoxGeometry(10, 0.02, 0.03), M('#4a3220'), [0, 0.005, i * 0.9], [1, 1, 1], [0, 0, 0], g);
  for (let i = -5; i <= 5; i++) add(new T.CylinderGeometry(0.045, 0.045, 1.15, 8), M('#f0f0ea'), [i * 0.9, 0.57, -3.0], [1, 1, 1], [0, 0, 0], g);
  add(RB(10, 0.1, 0.12, 0.03), M('#8a5a30'), [0, 1.17, -3.0], [1, 1, 1], [0, 0, 0], g); add(RB(10, 0.05, 0.06, 0.02), M('#f0f0ea'), [0, 0.6, -3.0], [1, 1, 1], [0, 0, 0], g);
  add(RB(10, 1.1, 0.2, 0.03), M(noite ? '#1d2a44' : '#f2f2ee'), [0, 0.45, 3.4], [1, 1, 1], [0, 0, 0], g).visible = false;
  return g;
}
function iceberg(par) { const g = grupo(par); const cs = ['#e8f4ff', '#cfe6f8', '#f4fbff', '#bcd8ee'];
  [[0, 0.8, 0, 1.6], [1.3, 0.4, 0.3, 1.0], [-1.2, 0.5, -0.2, 1.1], [0.2, 1.8, -0.2, 0.9], [-0.3, 2.5, 0, 0.6], [0.7, 1.2, 0.5, 0.7]]
    .forEach(([x, y, z, rr], i) => add(new T.IcosahedronGeometry(rr, 1), M(cs[i % 4], { roughness: 0.4, flatShading: true }), [x, y, z], [1, 1.1, 1], [i, i * 2, 0], g)); return g; }
function mina(par) { const g = grupo(par); add(SPH(0.26, 16, 12), M('#222428', { roughness: 0.5, metalness: 0.4 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], g);
  for (let i = 0; i < 9; i++) { const a = i * 2.4, b = Math.acos(1 - (i + 0.5) / 4.5); const d = [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)];
    const c = add(new T.ConeGeometry(0.05, 0.14, 6), M('#8a2a22'), [d[0] * 0.3, d[1] * 0.3, d[2] * 0.3], [1, 1, 1], [0, 0, 0], g); c.lookAt(d[0] * 3, d[1] * 3, d[2] * 3); c.rotateX(Math.PI / 2); } return g; }
function navioGuerra(par) { const g = grupo(par);
  add(RB(3.6, 0.7, 0.9, 0.2), M('#7c8590', { roughness: 0.5 }), [0, 0.2, 0], [1, 1, 1], [0, 0, 0], g);
  add(RB(1.4, 0.6, 0.7, 0.08), M('#9aa3ad'), [-0.3, 0.75, 0], [1, 1, 1], [0, 0, 0], g);
  add(new T.CylinderGeometry(0.17, 0.2, 0.9, 14), M('#3a3f48'), [-0.5, 1.4, 0], [1, 1, 1], [0, 0, 0], g);
  add(new T.CylinderGeometry(0.04, 0.04, 1.2, 8), M('#5a4a3a'), [0.6, 1.2, 0], [1, 1, 1], [0, 0, 0], g);
  add(new T.CylinderGeometry(0.05, 0.05, 0.9, 8), M('#3a3f48'), [1.4, 0.7, 0], [1, 1, 1], [0, 0, Math.PI / 2 - 0.2], g);
  return g; }
const bebe = (par) => { const g = grupo(par); add(CAP(0.11, 0.3), M('#fffaf0'), [0, 0, 0], [1, 1, 1], [0, 0, Math.PI / 2], g);
  add(SPH(0.11, 14, 10), M('#f2c9a8'), [0.22, 0.02, 0], [1, 1, 1], [0, 0, 0], g); add(SPH(0.115, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), M('#fffaf0'), [0.22, 0.04, 0], [1, 1, 1], [0, 0, 0.5], g); return g; };

// ── personagens ──────────────────────────────────────────────────────────
const dummy = new T.Group();
const PELE = '#f0c8a8';
const ze = pessoa(dummy, { ze: true, camisa: '#2f6f9a' });
const vio = pessoa(dummy, { pele: PELE, vestido: '#27344f', cabelo: { estilo: 'coque', cor: '#3a2418' }, escala: 0.8, barriga: 0.1 });
const enf = pessoa(dummy, { pele: PELE, vestido: '#f6f6f2', cabelo: { estilo: 'coque', cor: '#3a2418' }, bone: '#ffffff', escala: 0.8, barriga: 0.1 });
const velha = pessoa(dummy, { pele: PELE, vestido: '#7a4a6a', cabelo: { estilo: 'coque', cor: '#cfcfcf' }, escala: 0.8, barriga: 0.2 });
const nadad = pessoa(dummy, { pele: PELE, vestido: '#f6f6f2', cabelo: { estilo: 'coque', cor: '#3a2418' }, escala: 0.8, barriga: 0.1 });
const fx = grupo(vio.cab, [0, 0.2, 0]); add(new T.TorusGeometry(0.34, 0.05, 8, 24), M('#ffffff'), [0, 0.1, 0.02], [1, 1, 1], [Math.PI / 2 - 0.15, 0, 0], fx);
const fx2 = grupo(nadad.cab, [0, 0.2, 0]); add(new T.TorusGeometry(0.34, 0.05, 8, 24), M('#ffffff'), [0, 0.1, 0.02], [1, 1, 1], [Math.PI / 2 - 0.15, 0, 0], fx2);
const bb = bebe(vio.raiz); bb.position.set(0, 1.3, 0.42); bb.rotation.set(0, 0, 0.1);
const bb2 = bebe(vio.raiz); bb2.visible = false;
const off = pessoa(dummy, { pele: '#e8b48e', camisa: '#1d2a44', calca: '#1d2a44', bone: '#1d2a44', bigode: '#5a3a1a', escala: 0.85, barriga: 0.3 });
const pass = [
  pessoa(dummy, { pele: '#e8b48e', vestido: '#8a3a4a', cabelo: { estilo: 'coque', cor: '#6a4a2a' }, escala: 0.8, barriga: 0.2 }),
  pessoa(dummy, { pele: '#d8a47e', camisa: '#6a6a72', calca: '#2a2a30', chapeu: '#3a3a3a', bigode: '#2a1a10', escala: 0.82, barriga: 0.3 }),
  pessoa(dummy, { pele: '#f0c8a8', vestido: '#3a6a5a', cabelo: { estilo: 'longo', cor: '#a8602a' }, escala: 0.78, barriga: 0.1 }),
  pessoa(dummy, { pele: '#e0a880', camisa: '#8a6a3a', calca: '#3a2a20', bone: '#4a4a52', escala: 0.82, barriga: 0.3 }),
  pessoa(dummy, { pele: '#e8b48e', vestido: '#5a5a8a', cabelo: { estilo: 'curto', cor: '#2a1a10' }, escala: 0.8, barriga: 0.2 }),
  pessoa(dummy, { pele: '#e8b48e', camisa: '#a8483a', calca: '#2a3040', cabelo: { estilo: 'curto', cor: '#4a3a2a' }, escala: 0.82, barriga: 0.2 }),
];
const todos = [ze, vio, enf, velha, nadad, off, ...pass];
const em = (p, par, x, y, z, ry, pose, t, i = 0, o = {}) => { if (!p.base) p.base = p.raiz.scale.x; p.raiz.scale.setScalar(p.base * (o.sc || 1)); poe(p.raiz, par); vis(p.raiz, true); p.raiz.position.set(x, y, z); p.raiz.rotation.set(0, ry, o.rz || 0); p.pose(pose); p.rosto(t, { semente: i, boca: 0, ...o }); };
const sacode = (t, k) => k * Math.sin(t * 47);

// ── mundo da sala do Seu Zé ──────────────────────────────────────────────
const KS = mundo({ ceu: '#cfe9f2', hemi: ['#fff6e4', '#8a7a60', 1.1], sol: ['#fff1d6', 1.8, [4, 9, 8]], sombra: 7 });
const S = KS.s;
add(new T.PlaneGeometry(26, 14), M('#e4cf9f'), [0, 0, 2], [1, 1, 1], [-Math.PI / 2, 0, 0], S);
add(new T.BoxGeometry(26, 12, 0.2), M('#a9cfe0'), [0, 6, -1.6], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(26, 0.2, 0.26), M('#8a6440'), [0, 0.1, -1.45], [1, 1, 1], [0, 0, 0], S);
const zeFala = (t, pose) => { poe(ze.raiz, S); vis(ze.raiz, true); ze.raiz.position.set(0.9, 0, 0.8); ze.raiz.rotation.set(0, -0.3, 0); ze.pose(pose); ze.rosto(t, { boca: fala(t) }); };
// mesinha com bacia: mini navio afundando + botinho puxado (lição 2)
const mesa = grupo(S, [-0.95, 0, 1.0]);
add(new T.CylinderGeometry(0.62, 0.62, 0.08, 28), M('#8a6440'), [0, 0.95, 0], [1, 1, 1], [0, 0, 0], mesa);
add(new T.CylinderGeometry(0.07, 0.07, 0.95, 10), M('#6a4a30'), [0, 0.47, 0], [1, 1, 1], [0, 0, 0], mesa);
add(new T.CylinderGeometry(0.38, 0.38, 0.06, 20), M('#6a4a30'), [0, 0.03, 0], [1, 1, 1], [0, 0, 0], mesa);
add(new T.CylinderGeometry(0.58, 0.5, 0.18, 32, 1, true), M('#d8e4ec', { side: T.DoubleSide }), [0, 1.08, 0], [1, 1, 1], [0, 0, 0], mesa);
add(new T.CylinderGeometry(0.56, 0.56, 0.02, 32), M('#2f8fc8', { roughness: 0.2 }), [0, 1.13, 0], [1, 1, 1], [0, 0, 0], mesa);
const miniN = liner(mesa, { luz: false }); miniN.g.scale.setScalar(0.06); miniN.g.position.set(0, 1.14, -0.05);
const miniB = bote(mesa); miniB.scale.setScalar(0.1);
const miniSeta = add(new T.TorusGeometry(0.4, 0.012, 6, 40, Math.PI * 1.2), MB('#ff9a1a'), [0, 1.16, 0], [1, 1, 1], [Math.PI / 2, 0, 0], mesa);
const bolhaM = []; for (let i = 0; i < 6; i++) bolhaM.push(add(SPH(0.02, 6, 5), MB('#e8f6ff'), [0, 0, 0], [1, 1, 1], [0, 0, 0], mesa));
mesa.visible = false;

// ── mundo de dia ─────────────────────────────────────────────────────────
const KD = mundo({ ceu: '#a9d6ef', nevoa: ['#bfe0f2', 30, 150], hemi: ['#f4f8ff', '#3a6a8a', 1.15], sol: ['#fff4e0', 2.0, [20, 30, 30]], sombra: 14 });
const D = KD.s; const marD = mar(D, '#2f86c8');
KD.sol.shadow.camera.far = 120;
const deckA = conves(D, 40, 5, false), deckB = conves(D, -40, 5, false);
const flag = grupo(deckB, [2.8, 0, -2.2]); add(new T.CylinderGeometry(0.04, 0.04, 2.6, 8), M('#8a6440'), [0, 1.3, 0], [1, 1, 1], [0, 0, 0], flag); add(new T.PlaneGeometry(1.0, 0.7), MB('#ffffff', { side: T.DoubleSide }), [0.5, 2.2, 0], [1, 1, 1], [0, 0, 0], flag);
add(new T.BoxGeometry(0.4, 0.14, 0.02), MB('#d8202a'), [0.5, 2.2, 0.01], [1, 1, 1], [0, 0, 0], flag); add(new T.BoxGeometry(0.14, 0.4, 0.02), MB('#d8202a'), [0.5, 2.2, 0.01], [1, 1, 1], [0, 0, 0], flag);
const olym = liner(D, { casco: '#1d2a44', funil: '#e8b030' }); olym.g.scale.setScalar(0.55);
const guerra = navioGuerra(D); guerra.scale.setScalar(0.8);
const espumaD = []; for (let i = 0; i < 16; i++) espumaD.push(add(SPH(0.22, 8, 6), MB('#ffffff', { transparent: true, opacity: 0.85 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], D));
const brit = liner(D, { casco: '#f6f6f2', fundo: '#e8e8e2', funil: '#e8b030', hosp: true }); brit.g.scale.setScalar(0.55);
const minaD = mina(D);
const colunaD = add(new T.CylinderGeometry(0.5, 0.9, 1, 20), MB('#e8f4ff', { transparent: true, opacity: 0.85 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], D);
const bolaFogo = add(SPH(1, 20, 16), MB('#ffb030', { transparent: true, opacity: 0.9 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], D);
const fumacaD = []; for (let i = 0; i < 12; i++) fumacaD.push(add(SPH(0.4, 10, 8), MB('#4a4a50', { transparent: true, opacity: 0.6 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], D));
const brit2 = liner(D, { casco: '#f6f6f2', fundo: '#e8e8e2', funil: '#e8b030', hosp: true }); brit2.g.scale.setScalar(0.42);
const boteD = bote(D); boteD.scale.setScalar(0.85);
const sals = []; for (let i = 0; i < 12; i++) sals.push(add(SPH(0.12, 8, 6), MB('#ffffff', { transparent: true, opacity: 0.85 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], D));
const anelD = add(new T.RingGeometry(0.4, 0.5, 30), MB('#ffffff', { transparent: true, opacity: 0.7, side: T.DoubleSide }), [0, 0.03, 0], [1, 1, 1], [-Math.PI / 2, 0, 0], D);
const botesTorc = bote(D); botesTorc.scale.setScalar(0.85);

// ── mundo de noite ───────────────────────────────────────────────────────
const KN = mundo({ ceu: '#0a1228', nevoa: ['#0a1228', 40, 200], hemi: ['#6a80b8', '#141a30', 1.0], sol: ['#b8c8ff', 1.1, [-12, 22, 14]], sombra: 14 });
const N = KN.s; const marN = mar(N, '#0f2a4a', { rough: 0.15 });
KN.sol.shadow.camera.far = 120;
const estr = new T.BufferGeometry(); { const a = []; for (let i = 0; i < 500; i++) { const th = hash(i) * 6.283, ph = 0.1 + hash(i + 9) * 1.3; a.push(Math.cos(th) * Math.cos(ph) * 160, Math.sin(ph) * 160, Math.sin(th) * Math.cos(ph) * 160); } estr.setAttribute('position', new T.Float32BufferAttribute(a, 3)); }
const estrelas = new T.Points(estr, new T.PointsMaterial({ color: '#ffffff', size: 2.2, sizeAttenuation: false, fog: false })); N.add(estrelas);
const lua = add(SPH(5, 20, 14), MB('#f4f0d8', { fog: false }), [-60, 70, -120], [1, 1, 1], [0, 0, 0], N);
const tit = liner(N, { casco: '#1a1f2e', funil: '#c89a40', luz: true }); tit.g.scale.setScalar(0.55);
const berg = iceberg(N); berg.scale.setScalar(1.1);
const lampN = new T.PointLight('#ffcf80', 14, 16, 1.4); N.add(lampN);
const deckN = conves(N, 40, 5, true);
const boteDk = bote(N); boteDk.scale.setScalar(0.95); boteDk.position.set(41.6, 5.0, -1.0);
const lampDk = []; for (const x of [37.5, 42, 45]) { add(new T.CylinderGeometry(0.03, 0.03, 2.2, 6), M('#3a3a3a'), [x, 6.1, -2.9], [1, 1, 1], [0, 0, 0], N); lampDk.push(add(SPH(0.16, 10, 8), MB('#ffd890'), [x, 7.3, -2.9], [1, 1, 1], [0, 0, 0], N)); }
const luzDk = new T.PointLight('#ffcf80', 18, 14, 1.4); luzDk.position.set(40, 8, 1); N.add(luzDk);
const boteN = bote(N);
const carp = liner(N, { casco: '#1a1f2e', funil: '#c89a40', luz: true }); carp.g.scale.setScalar(0.4);
const brilhoG = add(new T.RingGeometry(0.5, 0.58, 30), MB('#ffffff', { transparent: true, opacity: 0.5, side: T.DoubleSide }), [0, 0.04, 0], [1, 1, 1], [-Math.PI / 2, 0, 0], N);
const faiscaN = []; for (let i = 0; i < 12; i++) faiscaN.push(add(SPH(0.1, 8, 6), MB('#ffffff', { transparent: true, opacity: 0.85 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], N));
const corNoite = C('#0a1228'), corAurora = C('#f0b080'), corCeu = new T.Color();

// ── quadro ───────────────────────────────────────────────────────────────
const BX = -200, MX = -120;
function quadro(t) {
  const falando = { ...POSES.falando(t) };
  const aceno = mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9));
  todos.forEach((p) => vis(p.raiz, false));
  mesa.visible = false; bb.visible = false;
  [olym.g, guerra, ...espumaD, brit.g, minaD, colunaD, bolaFogo, ...fumacaD, brit2.g, boteD, ...sals, anelD, botesTorc, deckA, deckB].forEach((o) => vis(o, false));
  [tit.g, berg, boteDk, boteN, carp.g, brilhoG, ...faiscaN, deckN, ...lampDk, lampN, luzDk].forEach((o) => { if (o.isLight) o.intensity = 0; else vis(o, false); });
  // ───── gancho
  if (t < E.w_violet) {
    zeFala(t, mix(falando, POSES.aponta(t), seg(t, 0.5, 1.2)));
    const p = io(seg(t, 0, E.w_violet));
    return { mundo: S, cam: [lerp(0.3, 0.2, p), 2.0, lerp(10.8, 9.6, p)], olha: [0.1, 1.7, 0], fov: 36 };
  }
  // ───── quem é Violet (convés de dia)
  if (t < E.w_olympic) {
    vis(deckA, true); marD(t, 40, 0, 0.12);
    const u = seg(t, E.w_violet, E.w_olympic);
    em(vio, D, 40 + lerp(-1.6, 0.0, oc(seg(u, 0, 0.6))), 5, 0.6, lerp(0.5, 0.0, oc(seg(u, 0, 0.6))), mix(POSES.parado(t), POSES.aceno(t), seg(t, E.w_violet + 1.5, E.w_violet + 2.2)), t, 1);
    pass.slice(0, 2).forEach((p, i) => em(p, D, 40 + (i ? 2.2 : -2.4), 5, -1.4, i ? -0.5 : 0.5, POSES.parado(t, i * 2), t, i + 3));
    return { mundo: D, cam: [40 + lerp(-1, 1, io(u)), 6.8, 9.2], olha: [40, 6.0, 0], fov: 40 };
  }
  // ───── 1911: Olympic bate num navio de guerra
  if (t < E.w_titanic) {
    const u = seg(t, E.w_olympic, E.w_titanic), choque = E.w_olympic + 2.9, k = seg(t, choque, choque + 1.2);
    const sx = lerp(-1.6, 1.4, io(u)) - 0.5 * oc(k);
    olym.g.visible = true; olym.g.position.set(sx, 0.35 + 0.05 * Math.sin(t * 1.6) + 0.06 * Math.sin((t - choque) * 9) * (1 - k) * (t > choque ? 1 : 0), 0);
    olym.g.rotation.set(0.03 * Math.sin((t - choque) * 7) * (t > choque ? 1 - k : 0), 0, 0.01 * Math.sin(t));
    const zx = sx + 0.9, zp = lerp(11, 0.9, io(seg(t, E.w_olympic + 0.3, choque)));
    guerra.visible = true; guerra.position.set(zx, 0.15, zp - 0.4 * oc(k) * 0); guerra.rotation.set(0, Math.PI / 2, 0);
    marD(t, 0, 0, 0.1);
    espumaD.forEach((e, i) => { const a = seg(t, choque - 0.2, choque + 1.6); e.visible = a > 0 && a < 1; const rr = (0.3 + hash(i) * 1.0) * a; e.position.set(zx - 0.5 + (hash(i + 2) - 0.5) * 2.2 * a, 0.15 + 1.4 * Math.sin(a * 3.14) * hash(i + 5), 0.9 + (hash(i + 7) - 0.3) * 1.2 * a); e.scale.setScalar(Math.max(0.01, rr * (1 - a) * 1.6)); });
    return { mundo: D, cam: [lerp(-0.5, 0.5, io(u)) + sacode(t, t > choque && t < choque + 0.6 ? 0.05 : 0), 6.5, 24], olha: [0, 1.0, 1.5], fov: 50 };
  }
  // ───── 1912: Titanic de noite e o iceberg
  if (t < E.w_l1 - 0.05 + 0.05 && t < E.w_l1) {
    const u = seg(t, E.w_titanic, E.x_gelo), hit = E.x_gelo;
    tit.g.visible = true; berg.visible = true; lampN.intensity = 0;
    const sx = lerp(-2.6, 0.6, io(Math.min(1, u))); tit.g.position.set(sx, 0.35 + 0.03 * Math.sin(t * 1.3), 0); tit.g.rotation.set(0, 0, 0);
    berg.position.set(4.4, -0.2, 1.7);
    marN(t, 0, 0, 0.1);
    const tremor = t > hit ? Math.max(0, 1 - (t - hit) * 1.4) : 0;
    faiscaN.forEach((e, i) => { const a = seg(t, hit, hit + 1.2); e.visible = a > 0 && a < 1; e.position.set(4.0 + hash(i) * 1.0 + a * (hash(i + 3) - 0.3), 0.6 + a * 2.2 * hash(i + 4), 1.0 + hash(i + 8)); e.scale.setScalar(Math.max(0.01, 1 - a)); });
    return { mundo: N, cam: [sx + 1.8 + sacode(t, tremor * 0.08), 5.5 + sacode(t + 1, tremor * 0.05), 24], olha: [sx + 1.8, 1.2, 0], fov: 50 };
  }
  // ───── lição 1 (Seu Zé) e convés/bote
  if (t < E.w_bebe) {
    const split = E.w_l1 + 3.3;
    if (t < split) { mesa.visible = true; miniN.g.visible = false; miniSeta.visible = false; miniB.position.set(0, 1.18, 0); miniB.rotation.set(0, 0.4 + 0.5 * Math.sin(t), 0); miniB.scale.setScalar(0.14); zeFala(t, mix(falando, POSES.aponta(t), 0.5 + 0.5 * Math.sin(t))); return { mundo: S, cam: [0.2, 2.0, 10.0], olha: [0.1, 1.7, 0], fov: 36 }; }
    const u = seg(t, split, E.w_bebe);
    vis(deckN, true); vis(boteDk, true); lampDk.forEach((l) => vis(l, true)); luzDk.intensity = 45; marN(t, 40, 0, 0.1);
    boteDk.rotation.set(0, 0.0, 0);
    em(vio, N, 40 + lerp(-2.4, 0.9, oc(u)), 5, 0.6 + lerp(0, -0.3, u), lerp(1.2, 1.5, u), POSES.andando(t, 0, 1.2), t, 1, { medo: 0.2 }); bb.visible = false;
    em(off, N, 43.3, 5, -0.5, -1.9, mix(POSES.parado(t), POSES.aponta(t), 0.8), t, 2);
    pass.slice(0, 3).forEach((p, i) => em(p, N, 38.6 + i * 0.8, 5, -1.7 + (i % 2) * 0.5, 1.0, POSES.andando(t, i * 1.5, 0.9), t, i + 3));
    return { mundo: N, cam: [40.6 + lerp(-0.6, 0.6, u), 6.5, 8.6], olha: [41.0, 5.9, -0.6], fov: 44 };
  }
  // ───── o bote com o bebê, amanhece
  if (t < E.w_britannic) {
    const u = seg(t, E.w_bebe, E.w_britannic), alva = io(seg(t, E.w_bebe + 2.4, E.w_britannic - 0.5));
    corCeu.copy(corNoite).lerp(corAurora, alva); N.background.copy(corCeu); N.fog.color.copy(corCeu);
    estrelas.material.opacity = 1; estrelas.visible = alva < 0.5; KN.sol.color.set('#b8c8ff').lerp(C('#ffd0a0'), alva); KN.hemi.intensity = 1.0 + 0.4 * alva;
    boteN.visible = true; const bx = -40; boteN.position.set(bx, 0.1 + 0.05 * Math.sin(t * 1.4), 0); boteN.rotation.set(0, 0, 0.04 * Math.sin(t * 1.1)); marN(t, bx, 0, 0.1);
    em(vio, N, bx + 0.15, 0.06 + 0.08 * Math.sin(t * 1.4), 0.1, 0.5, { ...POSES.sentado(), oL: [-0.3, -1.1], oR: [0.3, -1.1], cL: -1.3, cR: -1.3 }, t, 1, { sc: 0.6 });
    bb.visible = true;
    [[-1.3, 0.2, 0.6], [-0.7, -0.35, 0.4], [0.9, 0.3, -0.5], [1.4, -0.3, -0.8]].forEach(([x, z, ry], i) => em(pass[i], N, bx + x, 0.06 + 0.08 * Math.sin(t * 1.4), z, ry + 0.5, POSES.sentado_medo(t), t, i + 3, { sc: 0.6 }));
    carp.g.visible = true; const ap = seg(t, E.w_bebe + 3.0, E.w_britannic); carp.g.position.set(bx + lerp(-30, -8, io(ap)) , 0.3, -18); carp.g.rotation.set(0, 0.2, 0);
    return { mundo: N, cam: [bx + lerp(-2.5, 2.5, io(u)), 3.4, 9.5], olha: [bx - 0.2, 1.0, 0], fov: 42 };
  }
  // ───── 1916: Britannic, enfermeira
  if (t < E.w_mina - 0.0 && t < E.w_mina) {
    const u = seg(t, E.w_britannic, E.w_mina);
    if (u < 0.45) {
      vis(deckB, true); marD(t, -40, 0, 0.1);
      const v = u / 0.45;
      em(enf, D, -40 + lerp(-1.4, 0, oc(seg(v, 0, 0.5))), 5, 0.6, lerp(0.4, 0, oc(seg(v, 0, 0.5))), mix(POSES.parado(t), POSES.aceno(t), seg(t, E.w_britannic + 1.8, E.w_britannic + 2.5)), t, 1);
      return { mundo: D, cam: [-40 + lerp(-0.8, 0.8, v), 6.6, 8.8], olha: [-40, 6.0, 0], fov: 40 };
    }
    const v = seg(u, 0.45, 1);
    brit.g.visible = true; const sx = lerp(MX - 1.6, MX - 0.8, v); brit.g.position.set(sx, 0.35 + 0.04 * Math.sin(t * 1.3), 0); brit.g.rotation.set(0, 0, 0); marD(t, MX, 0, 0.1);
    minaD.visible = true; minaD.position.set(MX + 2.1, -0.05 + 0.06 * Math.sin(t * 2.0), 1.0); minaD.rotation.set(t, t * 0.7, 0);
    return { mundo: D, cam: [MX + lerp(-0.6, 0.4, v), 6.0, 24], olha: [MX, 1.0, 0.5], fov: 50 };
  }
  // ───── a mina explode, o navio começa a afundar
  if (t < E.w_l2) {
    const hit = E.x_mina, a = seg(t, hit, hit + 1.6), s = Math.max(0, t - hit);
    brit.g.visible = true; marD(t, MX, 0, 0.12);
    const sx = lerp(MX - 0.8, MX - 0.4, seg(t, E.w_mina, hit + 2));
    const sink = io(seg(t, hit, E.w_l2));
    brit.g.position.set(sx, 0.35 - 1.0 * sink, 0); brit.g.rotation.set(0.02 * Math.sin(s * 6) * (1 - a), 0, -0.28 * sink);
    if (t < hit) { minaD.visible = true; minaD.position.set(MX + 2.1, -0.05 + 0.06 * Math.sin(t * 2.0), 1.0); minaD.rotation.set(t, t * 0.7, 0); }
    colunaD.visible = a > 0 && a < 1; colunaD.position.set(MX + 2.1, 1.5 * a, 1.0); colunaD.scale.set(1.2 * (0.5 + a), Math.max(0.01, 3.2 * Math.sin(a * 2.2)), 1.2 * (0.5 + a));
    bolaFogo.visible = a > 0 && a < 0.5; bolaFogo.position.set(MX + 2.1, 1.0, 1.1); bolaFogo.scale.setScalar(Math.max(0.01, 2.6 * Math.sin(a * 6.28)));
    fumacaD.forEach((f, i) => { const b = seg(t, hit + 0.1, hit + 4); f.visible = b > 0 && b < 1; f.position.set(MX + 1.9 + (hash(i) - 0.5) * 1.6 + b * 0.8, 1.0 + b * 3.5 * (0.5 + hash(i + 2)), 0.8 + hash(i + 4) * 0.6); f.scale.setScalar(0.5 + b * 1.8 * (0.5 + hash(i + 6))); f.material.opacity = 0.6 * (1 - b); });
    const sh = t > hit && t < hit + 0.8 ? (1 - (t - hit) / 0.8) * 0.12 : 0;
    return { mundo: D, cam: [MX + sacode(t, sh), 6.0 + sacode(t + 2, sh), 24], olha: [MX, 0.8, 0.5], fov: 50 };
  }
  // ───── lição 2 (Seu Zé com a bacia)
  if (t < E.w_helice) {
    zeFala(t, mix(falando, POSES.aponta(t), 0.5 + 0.5 * Math.sin(t * 0.9)));
    mesa.visible = true; miniN.g.visible = true; miniSeta.visible = true; miniB.scale.setScalar(0.1); const k = seg(t, E.w_l2, E.w_helice);
    miniN.g.rotation.set(0, 0.5, -0.9 * io(Math.min(1, k * 1.2))); miniN.g.position.set(0, 1.14 - 0.14 * io(k), -0.05);
    const ang = -1.2 + 1.5 * io(k), rad = lerp(0.44, 0.18, io(k)); miniB.position.set(Math.cos(ang) * rad, 1.15, Math.sin(ang) * rad); miniB.rotation.set(0, -ang + 1.6, 0);
    miniSeta.rotation.z = -ang + 1.2; miniSeta.scale.setScalar(lerp(1, 0.55, io(k)));
    bolhaM.forEach((b, i) => { b.position.set((hash(i) - 0.5) * 0.3, 1.14 + ((t * 0.3 + hash(i)) % 1) * 0.1, (hash(i + 2) - 0.5) * 0.3); });
    return { mundo: S, cam: [0.0, 1.9, 9.4], olha: [0.0, 1.6, 0], fov: 36 };
  }
  // ───── o bote sugado, Violet pula
  if (t < E.w_l3) {
    const u = seg(t, E.w_helice, E.w_l3), pul = E.d_pulou;
    marD(t, BX, 0, 0.1);
    brit2.g.visible = true; brit2.prop.visible = true; brit2.g.position.set(BX - 3.2, 0.2 - 0.3 * io(u), -6.0); brit2.g.rotation.set(0, 0.25, -0.68 - 0.02 * Math.sin(t));
    brit2.helices.forEach((h, i) => { h.rotation.x = t * (7 + i); });
    const bx = lerp(BX + 3.2, BX - 1.8, io(seg(t, E.w_helice, pul + 0.2))) + (t > pul ? lerp(0, -0.6, seg(t, pul, pul + 3)) : 0);
    boteD.visible = true; boteD.position.set(bx, 0.15 + 0.04 * Math.sin(t * 1.5), 1.2); boteD.rotation.set(0, 0.35, 0.05 * Math.sin(t * 1.2) + (t > pul ? 0.05 : 0));
    const sh = sacode(t, 0.008);
    if (t < pul) {
      em(vio, D, bx + 0.1, -0.02 + 0.04 * Math.sin(t * 1.5), 1.2, 1.0, POSES.sentado_medo(t), t, 1, { medo: 0.8, sc: 0.55 }); bb.visible = false;
      pass.slice(0, 4).forEach((p, i) => em(p, D, bx + [-1.2, -0.6, 0.8, 1.3][i] * 0.9, -0.02, 1.2 + [0.35, -0.3, 0.3, -0.35][i], 1.0, POSES.sentado_medo(t + i), t, i + 3, { sc: 0.55 }));
    } else {
      const j = seg(t, pul, pul + 0.9), x0 = bx + 0.1, y0 = 0.5;
      pass.slice(0, 4).forEach((p, i) => em(p, D, bx + [-1.2, -0.6, 0.8, 1.3][i] * 0.9, -0.02, 1.2 + [0.35, -0.3, 0.3, -0.35][i], 1.0, POSES.sentado_medo(t + i), t, i + 3, { sc: 0.55 }));
      if (j < 1) { em(vio, D, x0 + 2.6 * j, y0 + 1.6 * Math.sin(j * 3.14) - 0.5 * j, 1.2 + 1.4 * j, 1.0 - 1.0 * j, POSES.bracos_cima(t), t, 1, { medo: 0.6, sc: 0.7 }); }
      else { const w = t - (pul + 0.9); em(nadad, D, x0 + 2.6 + 0.9 * w, -0.45 + 0.05 * Math.sin(w * 4), 2.6 + 0.15 * w, 1.0 - 0.9, { ...POSES.deitado(), oL: [-0.4, -2.5 + 0.7 * Math.sin(w * 3)], oR: [0.4, -2.5 + 0.7 * Math.sin(w * 3 + 3)], tr: 1.35, cab: [-1.1, 0, 0] }, t, 4, { sc: 0.7 }); nadad.raiz.rotation.set(0, 1.0 - 0.9, 0); }
    }
    sals.forEach((s, i) => { const a = seg(t, pul + 0.7, pul + 1.8); s.visible = a > 0 && a < 1; s.position.set(bx + 0.1 + 2.6 + (hash(i) - 0.5) * 0.9, -0.1 + 1.0 * Math.sin(a * 3.14) * hash(i + 3), 2.6 + (hash(i + 5) - 0.5) * 0.7); s.scale.setScalar(Math.max(0.01, 1 - a)); });
    anelD.visible = t > pul + 0.7 && t < pul + 2.2; anelD.position.set(bx + 2.7, 0.05, 2.6); anelD.scale.setScalar(Math.max(0.01, 1 + (t - pul - 0.7) * 2));
    return { mundo: D, cam: [BX + 0.6 + sh, 3.4 + sh, 13.5], olha: [BX + 0.2, 1.1, 0.5], fov: 48 };
  }
  // ───── lição 3 e Violet velhinha
  if (t < E.w_fim) {
    const split = E.w_l3 + 3.4;
    if (t < split) { mesa.visible = true; miniN.g.visible = false; miniSeta.visible = false; miniB.position.set(0, 1.18, 0); miniB.rotation.set(0, 0.4 + 0.5 * Math.sin(t), 0); miniB.scale.setScalar(0.14); zeFala(t, mix(falando, POSES.aponta(t), 0.5 + 0.5 * Math.sin(t))); return { mundo: S, cam: [0.2, 2.0, 10.0], olha: [0.1, 1.7, 0], fov: 36 }; }
    vis(deckB, true); marD(t, -40, 0, 0.08); const u = seg(t, split, E.w_fim);
    em(velha, D, -40, 5, 0.6, 0.0, mix(POSES.parado(t), POSES.aceno(t), seg(t, split + 0.8, split + 1.5)), t, 1);
    return { mundo: D, cam: [-40 + lerp(-0.6, 0.6, io(u)), 6.5, 8.6], olha: [-40, 5.9, 0], fov: 40 };
  }
  zeFala(t, t > E.w_fim + 0.6 ? aceno : falando);
  return { mundo: S, cam: [0.2, 2.0, 10.0], olha: [0.1, 1.8, 0], fov: 36 };
}

roda({
  quadro,
  destaque: /violet|navio|navios|titanic|olympic|britannic|iceberg|mina|bote|bebê|lição|cedo|perto|calma|hélices|pulou|três|segue|curte/i,
  textos: {
    titulo: [0.25, E.w_violet - 0.1, 'VIOLET JESSOP<br><i>3 NAUFRÁGIOS</i><small>e ela sobreviveu aos três</small>'],
    chips: [[E.w_violet + 0.1, E.w_olympic - 0.1, '<b>👩</b>VIOLET CUIDAVA DOS PASSAGEIROS'], [E.w_olympic + 0.1, E.w_titanic - 0.1, '<b>🚢</b>OLYMPIC BATE NUM NAVIO'],
      [E.w_titanic + 0.1, E.w_l1 - 0.1, '<b>🧊</b>TITANIC BATE NO ICEBERG'], [E.w_l1 + 0.1, E.w_bebe - 0.1, '<b>1️⃣</b>OBEDECER E SAIR CEDO'],
      [E.w_bebe + 0.1, E.w_britannic - 0.1, '<b>👶</b>UM BEBÊ NO BOTE SALVA-VIDAS'], [E.w_britannic + 0.1, E.w_mina - 0.1, '<b>⚕️</b>NAVIO HOSPITAL DE GUERRA'],
      [E.w_mina + 0.1, E.w_l2 - 0.1, '<b>💥</b>UMA MINA ESCONDIDA NO MAR'], [E.w_l2 + 0.1, E.w_helice - 0.1, '<b>2️⃣</b>SAIR DE PERTO DO NAVIO'],
      [E.w_helice + 0.1, E.w_l3 - 0.1, '<b>🌊</b>O BOTE É PUXADO. ELA PULA!'], [E.w_l3 + 0.1, E.w_fim - 0.1, '<b>3️⃣</b>MANTER A CALMA']],
    grandes: [[E.w_olympic + 0.2, E.w_olympic + 2.4, () => '1911'], [E.w_titanic + 0.2, E.w_titanic + 2.4, () => '1912'], [E.w_britannic + 0.2, E.w_britannic + 2.4, () => '1916'],
      [E.w_l3 + 3.5, E.w_fim - 0.1, () => '83 ANOS']],
    flash: [E.d_tres, E.x_gelo, E.x_mina, E.d_pulou, E.d_calma],
  },
});

// Por dentro: por que o mar tem ondas (vento empurra a água; a água só gira em círculos; a energia viaja; na praia o fundo raso faz a onda quebrar).
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda, v3, texCanvas } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';

const MB = (c, o = {}) => new T.MeshBasicMaterial({ color: c, ...o });

// ── sala do Seu Zé ───────────────────────────────────────────────────────
const KS = mundo({ ceu: '#cfe9f2', hemi: ['#fff6e4', '#8a7a60', 1.1], sol: ['#fff1d6', 1.8, [4, 9, 8]], sombra: 7 });
const S = KS.s;
add(new T.PlaneGeometry(26, 14), M('#e4cf9f'), [0, 0, 2], [1, 1, 1], [-Math.PI / 2, 0, 0], S);
add(new T.BoxGeometry(26, 12, 0.2), M('#8fd0e6'), [0, 6, -1.6], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(26, 0.2, 0.26), M('#8a6440'), [0, 0.1, -1.45], [1, 1, 1], [0, 0, 0], S);
// prancha de surfe encostada e baldinho
const prancha = add(SPH(1, 28, 16), M('#f4c430'), [-2.3, 2.3, -1.0], [0.42, 2.3, 0.12], [0, 0, 0.18], S);
add(new T.BoxGeometry(0.1, 3.9, 0.02), M('#e0402a'), [-2.3, 2.3, -0.87], [1, 1, 1], [0, 0, 0.18], S);
const baldeS = grupo(S, [2.6, 0, -0.2]); add(new T.CylinderGeometry(0.5, 0.38, 0.8, 20), M('#e0402a'), [0, 0.4, 0], [1, 1, 1], [0, 0, 0], baldeS);
const ze = pessoa(S, { ze: true, camisa: '#2f8fb0', escala: 0.9 });
function zeFala(t, pose) { ze.raiz.visible = true; ze.raiz.position.set(0.9, 0, 0.8); ze.raiz.rotation.set(0, -0.3, 0); ze.pose(pose); ze.rosto(t, { boca: fala(t) }); }

// ── mar visto de longe, com vento ────────────────────────────────────────
const KM = mundo({ ceu: '#a9d6ef', nevoa: ['#bfe0f2', 26, 90], hemi: ['#f4f8ff', '#3a6a8a', 1.1], sol: ['#fff4e0', 1.8, [5, 9, 7]], sombra: 12 });
const MA = KM.s;
const seaG = new T.PlaneGeometry(90, 70, 70, 56);
const mar = add(seaG, M('#2a86b8', { roughness: 0.2, metalness: 0.1 }), [0, 0, -18], [1, 1, 1], [-Math.PI / 2, 0, 0], MA); mar.castShadow = false;
const base0 = Float32Array.from(seaG.attributes.position.array);
function ondas(t, amp) { const p = seaG.attributes.position; for (let i = 0; i < p.count; i++) { const x = base0[i * 3], y = base0[i * 3 + 1];
  p.setZ(i, amp * (Math.sin(y * 0.55 + t * 2.1 + x * 0.1) * 0.6 + Math.sin(y * 0.9 + t * 3.1 - x * 0.2) * 0.3 + Math.sin(x * 0.4 + t * 1.3) * 0.2)); } p.needsUpdate = true; seaG.computeVertexNormals(); }
// barquinho (de lado)
function veleiro(par) { const g = grupo(par);
  add(RB(1.9, 0.3, 0.7, 0.1), M('#c0402a'), [0, 0.15, 0], [1, 1, 1], [0, 0, 0], g);
  add(RB(2.0, 0.08, 0.76, 0.03), M('#f2f2ee'), [0, 0.32, 0], [1, 1, 1], [0, 0, 0], g);
  add(new T.CylinderGeometry(0.04, 0.04, 2.0, 8), M('#5a4028'), [0, 1.3, 0], [1, 1, 1], [0, 0, 0], g);
  const sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(0.9, 0); sh.lineTo(0, 1.7); sh.lineTo(0, 0);
  add(new T.ShapeGeometry(sh), M('#fff', { side: T.DoubleSide }), [0.05, 0.4, 0], [1, 1, 1], [0, 0, 0], g);
  return g; }
const barcoL = veleiro(MA);
// riscos de vento
const vento = []; for (let i = 0; i < 26; i++) vento.push(add(RB(1.6, 0.05, 0.05, 0.02), MB('#ffffff', { transparent: true, opacity: 0.9 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], MA));
const ventoS = []; for (let i = 0; i < 26; i++) ventoS.push(add(RB(1.6, 0.05, 0.05, 0.02), MB('#ffffff', { transparent: true, opacity: 0.9 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], S));
vento.forEach((v) => (v.visible = false)); ventoS.forEach((v) => (v.visible = false));

// ── corte lateral da água (perfil) ───────────────────────────────────────
const KP = mundo({ ceu: '#d9f0fa', hemi: ['#ffffff', '#4a7a9a', 1.15], sol: ['#fff4e0', 1.2, [2, 6, 10]], sombra: 6 });
const P = KP.s;
const NX = 90, XA = -4.6, XB = 4.6;
function fita(cor, op) { const g = new T.PlaneGeometry(1, 1, NX, 1), m = add(g, MB(cor, { transparent: op < 1, opacity: op, side: T.DoubleSide }), [0, 0, 0], [1, 1, 1], [0, 0, 0], P); return { g, m }; }
const agua = fita('#2f9ad0', 0.95), espuma = fita('#ffffff', 1), fundoAg = fita('#1c6aa0', 0.9);
function setFita(f, fn) { const p = f.g.attributes.position; for (let i = 0; i <= NX; i++) { const x0 = XA + (XB - XA) * i / NX; const [tx, ty, bx, by] = fn(x0); p.setXYZ(i, tx, ty, 0); p.setXYZ(NX + 1 + i, bx, by, 0); } p.needsUpdate = true; }
const K0 = 1.5, W0 = 2.2; // número de onda e velocidade
// areia da praia (cunha)
const areiaSh = new T.Shape(); areiaSh.moveTo(XA - 1, -3.3); areiaSh.lineTo(XB + 1, -3.3); areiaSh.lineTo(XB + 1, 0.6); areiaSh.lineTo(XA + 1, -2.7); areiaSh.lineTo(XA - 1, -3.3);
const areiaMesh = add(new T.ShapeGeometry(areiaSh), M('#e8c98a'), [0, 0, 0.05], [1, 1, 1], [0, 0, 0], P);
const areiaTopo = grupo(P);
// bolinhas de água que giram
const parts = []; for (let c = 0; c < 9; c++) for (let r = 0; r < 3; r++) { const m = add(SPH(0.09, 10, 8), MB(r === 0 ? '#ffe45a' : r === 1 ? '#ffd0a0' : '#ffffff'), [0, 0, 0.1], [1, 1, 1], [0, 0, 0], P); parts.push({ m, x0: XA + 0.3 + c * 1.1, d: 0.55 + r * 0.8 }); }
const destaque = add(SPH(0.2, 16, 12), MB('#e8302a'), [0, 0, 0.3], [1, 1, 1], [0, 0, 0], P);
const anel = add(new T.RingGeometry(0.0, 0.0, 40), MB('#e8302a', { transparent: true, opacity: 0.5, side: T.DoubleSide }), [0, 0, 0.2], [1, 1, 1], [0, 0, 0], P);
const rastro = []; for (let i = 0; i < 26; i++) rastro.push(add(SPH(0.05, 6, 5), MB('#e8302a', { transparent: true, opacity: 0.6 }), [0, 0, 0.25], [1, 1, 1], [0, 0, 0], P));
const barcoP = veleiro(P); barcoP.scale.setScalar(0.8);
const seta = grupo(P, [0, 2.7, 0.3]); add(RB(1.9, 0.18, 0.1, 0.05), MB('#ff9a1a'), [0, 0, 0], [1, 1, 1], [0, 0, 0], seta); add(new T.ConeGeometry(0.4, 0.7, 3), MB('#ff9a1a'), [1.15, 0, 0], [1, 1, 1], [0, 0, -Math.PI / 2], seta);
const guarda = grupo(P, [-2.5, 0, 0.2]);
const A_TOP = 0.55;
function gers(x0, t, a, k = K0) { const th = k * x0 - W0 * t; return [x0 - a * Math.sin(th), a * Math.cos(th), th]; }
function perfilAberto(t, a) { setFita(agua, (x0) => { const [x, y] = gers(x0, t, a); return [x, y, x0, -3.3]; });
  setFita(espuma, (x0) => { const [x, y] = gers(x0, t, a); return [x, y + 0.06, x, y - 0.1]; });
  setFita(fundoAg, (x0) => { const [x, y] = gers(x0, t, a); return [x, y - 0.1, x0, -3.3]; }); fundoAg.m.visible = false; }

// ── praia: o fundo sobe, a onda cresce e vira ────────────────────────────
const sx = (x0) => (x0 - XA) / (XB - XA);
const fundoY = (x0) => lerp(-3.0, 0.2, Math.pow(sx(x0), 1.25));
function perfilPraia(t) { const aAt = (x0) => lerp(0.3, 1.0, Math.pow(sx(x0), 1.3));
  const topo = (x0) => { const a = aAt(x0); const [x, y] = gers(x0, t, a, 1.9); return [x, Math.max(y, fundoY(x0) + 0.04)]; };
  setFita(agua, (x0) => { const [x, y] = topo(x0); return [x, y, x0, fundoY(x0)]; });
  setFita(espuma, (x0) => { const [x, y] = topo(x0); const q = Math.pow(sx(x0), 3); return [x, y + 0.05 + 0.1 * q, x, y - 0.1]; }); }

const hum = (par, x, y, z) => { const g = grupo(par, [x, y, z]);
  add(new T.CylinderGeometry(0.04, 0.04, 2.2, 8), M('#8a6440'), [0, 1.1, 0], [1, 1, 1], [0, 0, 0], g);
  add(new T.ConeGeometry(1.1, 0.5, 14), M('#e83a3a'), [0, 2.3, 0], [1, 1, 1], [0, 0, 0], g); return g; };
const guardaSol = hum(P, 4.4, 0.7, 0.3); guardaSol.visible = false;

function quadro(t) {
  const falando = { ...POSES.falando(t) };
  const aceno = mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9));
  ze.raiz.visible = false; barcoL.visible = false; barcoP.visible = false; seta.visible = false; guardaSol.visible = false;
  [agua.m, espuma.m, fundoAg.m, areiaMesh, destaque, anel, ...parts.map((q) => q.m), ...rastro].forEach((o) => { o.visible = false; });
  vento.forEach((v) => (v.visible = false)); ventoS.forEach((v) => (v.visible = false));
  // ───── gancho
  if (t < E.w_vento) {
    zeFala(t, mix(falando, POSES.aponta(t), seg(t, 0.5, 1.2)));
    const p = io(seg(t, 0, E.w_vento));
    return { mundo: S, cam: [lerp(0.3, 0.2, p), 2.0, lerp(10.8, 9.6, p)], olha: [0.1, 1.7, 0], fov: 36 };
  }
  // ───── vento empurra a água
  if (t < E.w_forte) {
    ondas(t, 0.25 + 0.3 * seg(t, E.w_vento, E.w_forte)); barcoL.visible = true; const ph = t * 2.1;
    barcoL.position.set(0, 0.25 + 0.2 * Math.sin(ph), -3); barcoL.rotation.set(0, 0, 0.1 * Math.cos(ph));
    vento.forEach((v, i) => { v.visible = true; const u = (t * 0.55 * (1 + hash(i)) + hash(i + 3)) % 1; v.position.set(lerp(-9, 9, u), 1.0 + hash(i + 5) * 3.2, -1 - hash(i + 7) * 6); v.scale.set(1 + hash(i + 2), 1, 1); });
    const p = io(seg(t, E.w_vento, E.w_forte));
    return { mundo: MA, cam: [lerp(-0.8, 0.6, p), 2.6, 11.5], olha: [0, 1.0, -3.5], fov: 44 };
  }
  // ───── vento mais forte e mais tempo: ondas maiores
  if (t < E.w_dentro) {
    const f = oc(seg(t, E.w_forte, E.w_forte + 3.2)); ondas(t, lerp(0.5, 1.15, f)); barcoL.visible = true; const ph = t * 2.1;
    barcoL.position.set(0, 0.45 + 0.7 * f * Math.sin(ph), -3); barcoL.rotation.set(0, 0, 0.22 * f * Math.cos(ph));
    vento.forEach((v, i) => { v.visible = true; const u = (t * (0.9 + 0.8 * f) * (1 + hash(i)) + hash(i + 3)) % 1; v.position.set(lerp(-9, 9, u), 1.0 + hash(i + 5) * 3.6, -1 - hash(i + 7) * 6); v.scale.set(1.2 + hash(i + 2), 1.4, 1.4); });
    const p = io(seg(t, E.w_forte, E.w_dentro));
    return { mundo: MA, cam: [lerp(0.6, -0.4, p), lerp(2.6, 3.4, p), 11.5], olha: [0, 1.0, -3.5], fov: 44 };
  }
  // ───── por dentro: a água gira em círculos
  if (t < E.w_energia) {
    agua.m.visible = espuma.m.visible = true; perfilAberto(t, A_TOP);
    parts.forEach((q) => { q.m.visible = true; const a = A_TOP * Math.exp(-K0 * q.d); const th = K0 * q.x0 - W0 * t; q.m.position.set(q.x0 - a * Math.sin(th), -q.d + a * Math.cos(th), 0.1); });
    const sh = seg(t, E.w_dentro + 0.6, E.w_dentro + 1.5), a0 = A_TOP * Math.exp(-K0 * 0.55), x0 = 0.1, y0 = -0.55;
    destaque.visible = true; destaque.scale.setScalar(0.6 + 0.4 * ob(sh)); const th = K0 * x0 - W0 * t; destaque.position.set(x0 - a0 * Math.sin(th), y0 + a0 * Math.cos(th), 0.3);
    anel.visible = sh > 0; anel.geometry.dispose(); anel.geometry = new T.RingGeometry(Math.max(0.001, a0 - 0.015), a0 + 0.015, 48); anel.position.set(x0, y0, 0.2);
    rastro.forEach((q, i) => { q.visible = sh > 0; const tt = t - i * 0.11; const tth = K0 * x0 - W0 * tt; q.position.set(x0 - a0 * Math.sin(tth), y0 + a0 * Math.cos(tth), 0.25); q.scale.setScalar(1 - i / 28); });
    const p = io(seg(t, E.w_dentro, E.w_energia));
    return { mundo: P, cam: [0, 0.2, lerp(14, 12.2, p)], olha: [0, 0.0, 0], fov: 40 };
  }
  // ───── a energia viaja, o barquinho fica
  if (t < E.w_praia) {
    agua.m.visible = espuma.m.visible = true; perfilAberto(t, A_TOP);
    parts.forEach((q) => { q.m.visible = true; const a = A_TOP * Math.exp(-K0 * q.d); const th = K0 * q.x0 - W0 * t; q.m.position.set(q.x0 - a * Math.sin(th), -q.d + a * Math.cos(th), 0.1); });
    const [bx, by, th] = gers(0.0, t, A_TOP); barcoP.visible = true; barcoP.position.set(bx, by - 0.12, 0.4); barcoP.rotation.set(0, 0, Math.max(-0.6, Math.min(0.6, Math.atan2(-A_TOP * K0 * Math.sin(th), 1 - A_TOP * K0 * Math.cos(th)) * 0.8)));
    const s = oc(seg(t, E.w_energia + 0.2, E.w_energia + 0.9)); seta.visible = s > 0; seta.scale.setScalar(Math.max(0.001, s)); seta.position.set(-0.5 + 0.12 * Math.sin(t * 5), 2.4, 0.3);
    const p = io(seg(t, E.w_energia, E.w_praia));
    return { mundo: P, cam: [0, 0.4, lerp(12.2, 11.4, p)], olha: [0, 0.4, 0], fov: 40 };
  }
  // ───── praia: a onda empina e quebra
  if (t < E.w_fim) {
    agua.m.visible = espuma.m.visible = areiaMesh.visible = true; guardaSol.visible = true; perfilPraia(t);
    const p = io(seg(t, E.w_praia, E.w_fim));
    return { mundo: P, cam: [lerp(1.6, 2.4, p), 0.4, 12.5], olha: [lerp(1.7, 2.4, p), 0.0, 0], fov: 44 };
  }
  zeFala(t, t > E.w_fim + 0.6 ? aceno : falando);
  return { mundo: S, cam: [0.2, 2.0, 10.0], olha: [0.1, 1.8, 0], fov: 36 };
}

roda({
  quadro,
  destaque: /mar|ondas|vento|água|círculos|energia|barquinho|praia|raso|quebra|forte|segue|curte|dentro/i,
  textos: {
    titulo: [0.25, E.w_vento - 0.1, 'POR QUE O MAR<br><i>TEM ONDAS?</i><small>por dentro da onda</small>'],
    chips: [[E.w_vento + 0.05, E.w_forte - 0.1, '<b>💨</b>O VENTO EMPURRA A ÁGUA'], [E.w_forte + 0.05, E.w_dentro - 0.1, '<b>🌬️</b>MAIS VENTO, ONDA MAIOR'],
      [E.w_dentro + 0.05, E.w_energia - 0.1, '<b>🔄</b>A ÁGUA GIRA EM CÍRCULOS'], [E.w_energia + 0.05, E.w_praia - 0.1, '<b>⚡</b>QUEM VIAJA É A ENERGIA'],
      [E.w_praia + 0.05, E.w_fim - 0.1, '<b>🏖️</b>FUNDO RASO: A ONDA QUEBRA']],
    grandes: [],
    flash: [E.d_gira, E.d_energia, E.x_quebra],
  },
});

// E se: a chuva caísse sem o ar segurar (gota a 2000 m; hoje ~30 km/h; sem ar ~700 km/h; o ar é um paraquedas).
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda, v3, texCanvas } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';
import { nuvens } from '/motor3d/objetos.js';

const MB = (c, o = {}) => new T.MeshBasicMaterial({ color: c, ...o });
const mat4 = new T.Matrix4(), q4 = new T.Quaternion(), e4 = new T.Euler(), pv = new T.Vector3(), sv = new T.Vector3();

// guarda-chuva
function guardaChuva(par, cor = '#e0402a') { const g = grupo(par);
  add(new T.CylinderGeometry(0.025, 0.025, 1.5, 8), M('#5a4028'), [0, 0.75, 0], [1, 1, 1], [0, 0, 0], g);
  const cp = add(new T.SphereGeometry(1.0, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), M(cor, { side: T.DoubleSide }), [0, 1.45, 0], [1, 0.5, 1], [0, 0, 0], g);
  add(new T.SphereGeometry(0.05, 10, 8), M('#5a4028'), [0, 1.98, 0], [1, 1, 1], [0, 0, 0], g);
  return g; }
// gota
function gota(par, esc = 1) { const g = grupo(par);
  add(SPH(0.22, 20, 16), MB('#4aa8f0'), [0, 0, 0], [1, 1, 1], [0, 0, 0], g);
  add(new T.ConeGeometry(0.2, 0.42, 20), MB('#4aa8f0'), [0, 0.32, 0], [1, 1, 1], [0, 0, 0], g);
  add(SPH(0.07, 10, 8), MB('#ffffff', { transparent: true, opacity: 0.8 }), [-0.08, 0.06, 0.18], [1, 1, 1], [0, 0, 0], g);
  g.scale.setScalar(esc); return g; }
// chuva instanciada: v = velocidade, len = comprimento do risco
function chuvaI(par, n, { area = [14, 7], alt = 22, cor = '#9fc4ea', op = 0.7, larg = 0.035 } = {}) {
  const im = new T.InstancedMesh(new T.BoxGeometry(larg, 1, larg), new T.MeshBasicMaterial({ color: cor, transparent: true, opacity: op }), n); par.add(im);
  const base = [...Array(n)].map((_, i) => [(hash(i * 3 + 1) - 0.5) * area[0], hash(i * 3 + 2) * alt, -5 + hash(i * 3 + 3) * area[1], 0.8 + hash(i + 77) * 0.5]);
  im.visible = false;
  im.atualiza = (t, v, len, yBase = 0, skip = () => false) => { base.forEach((b, i) => { const y = ((((b[1] - t * v * b[3]) % alt) + alt) % alt) + yBase;
    const x = b[0], z = b[2], ok = !skip(x, y, z);
    im.setMatrixAt(i, mat4.compose(pv.set(x, y, z), q4.identity(), sv.set(ok ? 1 : 0.0001, ok ? len : 0.0001, ok ? 1 : 0.0001))); }); im.instanceMatrix.needsUpdate = true; };
  return im; }

// ── sala do Seu Zé ───────────────────────────────────────────────────────
const KS = mundo({ ceu: '#cfe9f2', hemi: ['#fff6e4', '#8a7a60', 1.1], sol: ['#fff1d6', 1.8, [4, 9, 8]], sombra: 7 });
const S = KS.s;
add(new T.PlaneGeometry(26, 14), M('#e4cf9f'), [0, 0, 2], [1, 1, 1], [-Math.PI / 2, 0, 0], S);
add(new T.BoxGeometry(26, 12, 0.2), M('#a8cfe0'), [0, 6, -1.6], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(26, 0.2, 0.26), M('#8a6440'), [0, 0.1, -1.45], [1, 1, 1], [0, 0, 0], S);
// janela com chuva atrás
add(new T.BoxGeometry(3.4, 3.6, 0.1), M('#5a7a90'), [-2.6, 3.0, -1.45], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(3.0, 3.2, 0.08), MB('#7f93a8'), [-2.6, 3.0, -1.38], [1, 1, 1], [0, 0, 0], S);
for (let i = 0; i < 9; i++) add(new T.BoxGeometry(0.04, 0.5, 0.02), MB('#d8ecff'), [-3.9 + i * 0.32, 3.0 + (i % 3) * 0.5 - 0.5, -1.3], [1, 1, 1], [0, 0, 0.15], S);
const guardaS = guardaChuva(S, '#e0402a'); guardaS.position.set(2.1, 0, -0.5); guardaS.rotation.z = 0.1; guardaS.scale.set(0.3, 0.9, 0.3);
const ze = pessoa(S, { ze: true, camisa: '#4a7a9a', escala: 0.9 });
function zeFala(t, pose) { ze.raiz.visible = true; ze.raiz.position.set(0.5, 0, 0.8); ze.raiz.rotation.set(0, -0.3, 0); ze.pose(pose); ze.rosto(t, { boca: fala(t) }); }

// ── céu: nuvem e gota que nasce ──────────────────────────────────────────
const KC = mundo({ ceu: '#6c88a8', hemi: ['#dfe9f5', '#4a5a70', 1.1], sol: ['#fff4e0', 1.2, [3, 10, 8]], sombra: 8 });
const C = KC.s;
nuvens(C, [[0, 14, -4, 3.2], [-4, 13, -6, 2.4], [4.5, 13.5, -5, 2.6]], { cor: '#c9d3df', emis: 0.15 });
add(new T.PlaneGeometry(60, 40), M('#4f7a3c'), [0, -7, -6], [1, 1, 1], [-Math.PI / 2, 0, 0], C);
// régua de altura
const regua = grupo(C, [-3.2, 0, 0]); add(new T.BoxGeometry(0.08, 21, 0.08), MB('#ffffff'), [0, 3.5, 0], [1, 1, 1], [0, 0, 0], regua);
for (let i = 0; i <= 4; i++) add(new T.BoxGeometry(0.7, 0.07, 0.07), MB('#ffd23a'), [0.3, -7 + i * 5, 0], [1, 1, 1], [0, 0, 0], regua);
const gotaC = gota(C, 1.1);
const chuvaC = chuvaI(C, 90, { area: [16, 6], alt: 24 }); chuvaC.visible = false;

// ── chão: pessoa com guarda-chuva, chuva ─────────────────────────────────
const KG = mundo({ ceu: '#8b97a6', nevoa: ['#8b97a6', 18, 55], hemi: ['#f2f6fa', '#6a7a5a', 1.7], sol: ['#f4f6fb', 1.8, [-2, 8, 10]], sombra: 9 });
const G = KG.s;
add(new T.PlaneGeometry(80, 60), M('#527a42'), [0, 0, -8], [1, 1, 1], [-Math.PI / 2, 0, 0], G);
add(new T.BoxGeometry(80, 6, 0.3), M('#7e8d9c'), [0, 3, -14], [1, 1, 1], [0, 0, 0], G);
const gente = pessoa(G, { camisa: '#e8a02a', calca: '#3d4a63', cabelo: { estilo: 'curto', cor: '#3a2a1a' }, escala: 1.25 });
const guardaG = guardaChuva(G, '#e0402a');
const chuvaG = chuvaI(G, 260, { area: [14, 6.5], alt: 18 });
const poça = add(new T.CircleGeometry(2.2, 30), MB('#7aa6cc', { transparent: true, opacity: 0.55 }), [1.8, 0.02, 1.2], [1, 1, 1], [-Math.PI / 2, 0, 0], G);
// respingos
const resp = []; for (let i = 0; i < 14; i++) resp.push(add(SPH(0.07, 8, 6), MB('#d8ecff'), [0, 0, 0], [1, 1, 1], [0, 0, 0], G));
const fumaca = []; // faíscas de impacto no guarda-chuva
for (let i = 0; i < 16; i++) fumaca.push(add(SPH(0.06, 8, 6), MB('#ffe27a'), [0, 0, 0], [1, 1, 1], [0, 0, 0], G));

// gota com paraquedas
const paraq = grupo(C); add(new T.SphereGeometry(1.1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M('#ffb020', { side: T.DoubleSide }), [0, 0, 0], [1, 0.7, 1], [0, 0, 0], paraq);
for (const a of [0, 1, 2, 3, 4, 5]) { const ang = a * Math.PI / 3, x = Math.cos(ang) * 1.0, z = Math.sin(ang) * 1.0;
  const L = new T.BufferGeometry().setFromPoints([v3(x, 0.05, z), v3(0, -1.5, 0)]); paraq.add(new T.Line(L, new T.LineBasicMaterial({ color: '#fff3d0' }))); }

function poseSeg(p) { return p; }
function quadro(t) {
  const falando = { ...POSES.falando(t) };
  const aceno = mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9));
  ze.raiz.visible = false; guardaS.visible = true; [gotaC, paraq, chuvaC, gente.raiz, guardaG, chuvaG, poça, ...resp, ...fumaca].forEach((o) => { o.visible = false; });
  // ───── gancho
  if (t < E.w_nuvem) {
    zeFala(t, mix(falando, POSES.aponta(t), seg(t, 0.5, 1.2)));
    const p = io(seg(t, 0, E.w_nuvem));
    return { mundo: S, cam: [lerp(0.3, 0.2, p), 2.0, lerp(10.8, 9.6, p)], olha: [0.1, 1.7, 0], fov: 36 };
  }
  // ───── a gota nasce numa nuvem a 2000 m
  if (t < E.w_hoje) {
    gotaC.visible = true; const nasce = oc(seg(t, E.w_nuvem + 0.3, E.w_nuvem + 1.3));
    gotaC.scale.setScalar(Math.max(0.001, nasce * lerp(1.1, 2.0, seg(t, E.w_nuvem + 1.5, E.w_hoje)))); gotaC.position.set(0.5 + 0.1 * Math.sin(t * 2), 12.2 - 0.25 * Math.sin(t * 1.5), -2);
    gotaC.rotation.z = 0.2 * Math.sin(t * 2);
    const p = io(seg(t, E.w_nuvem, E.w_hoje));
    return { mundo: C, cam: [0, lerp(14, 6, p), lerp(15, 32, p)], olha: [0, lerp(12.0, 5.5, p), -2], fov: 44 };
  }
  // ───── hoje: o ar segura a gota (devagar)
  if (t < E.w_sem) {
    gente.raiz.visible = guardaG.visible = chuvaG.visible = poça.visible = true;
    gente.raiz.position.set(0, 0, 0); gente.raiz.rotation.set(0, 0, 0);
    gente.pose(mix(POSES.parado(t), { oR: [0.2, -1.5], cR: -0.8 }, 1)); gente.rosto(t, { boca: 0 });
    guardaG.position.set(0.45, 1.3, 0.35); guardaG.rotation.set(0, 0, 0); guardaG.scale.setScalar(1.15);
    chuvaG.atualiza(t, 9, 0.6, 0, (x, y, z) => Math.hypot(x - 0.45, z - 0.35) < 1.25 && y > 1.5);
    const p = io(seg(t, E.w_hoje, E.w_sem));
    return { mundo: G, cam: [lerp(-1.2, 1.0, p), 2.3, 8.5], olha: [0.3, 1.9, 0], fov: 40 };
  }
  // ───── sem ar: pedra a 700 km/h
  if (t < E.w_pedra) {
    gente.raiz.visible = guardaG.visible = chuvaG.visible = poça.visible = true;
    const f = seg(t, E.w_sem, E.w_sem + 1.5);
    gente.raiz.position.set(0, 0, 0); gente.raiz.rotation.set(0, 0, 0);
    gente.pose(mix(POSES.parado(t), { oR: [0.2, -1.5], cR: -0.8 }, 1)); gente.rosto(t, { boca: 0 });
    guardaG.position.set(0.45, 1.3, 0.35); guardaG.rotation.set(0, 0, 0); guardaG.scale.setScalar(1.15);
    chuvaG.atualiza(t, lerp(9, 90, oc(f)), lerp(0.6, 5.5, oc(f)), 0, (x, y, z) => Math.hypot(x - 0.45, z - 0.35) < 1.25 && y > 1.5);
    const p = io(seg(t, E.w_sem, E.w_pedra));
    return { mundo: G, cam: [lerp(1.0, -0.6, p), 2.3, 8.5], olha: [0.3, 1.9, 0], fov: 40 };
  }
  // ───── pedrinhas: o guarda-chuva não aguenta
  if (t < E.w_ar) {
    gente.raiz.visible = guardaG.visible = chuvaG.visible = poça.visible = true;
    const q = seg(t, E.w_pedra + 0.8, E.w_ar - 0.3);
    gente.raiz.position.set(0, 0, 0); gente.raiz.rotation.set(0, 0, 0);
    gente.pose(mix(POSES.parado(t), { oR: [0.2, -1.5], cR: -0.8 }, 1 - q)); gente.rosto(t, { boca: 0 });
    guardaG.position.set(0.45 + 3.2 * Math.sqrt(q), 1.3 + 1.2 * q, 0.35 - 3 * q); guardaG.rotation.set(0.3 * q, 0.5 * q * 6, 1.2 * q); guardaG.scale.setScalar(1.15 * (1 - 0.35 * q));
    chuvaG.atualiza(t, 90, 5.5, 0, (x, y, z) => q < 0.5 && Math.hypot(x - 0.45, z - 0.35) < 1.25 && y > 1.5);
    fumaca.forEach((s, i) => { s.visible = q < 0.6; const u = (t * 6 + i * 0.37) % 1; s.position.set(0.45 + Math.cos(i * 1.7) * (0.5 + u), 1.65 + 0.9 * u, 0.35 + Math.sin(i * 1.7) * (0.5 + u)); s.scale.setScalar(1 - u); });
    const p = io(seg(t, E.w_pedra, E.w_ar));
    return { mundo: G, cam: [lerp(-0.6, 0.6, p), 2.3, lerp(8.5, 7.5, p)], olha: [0.5, 1.8, 0], fov: 40 };
  }
  // ───── o ar é um paraquedas
  if (t < E.w_fim) {
    gotaC.visible = paraq.visible = true;
    const u = ((t - E.w_ar) * 0.25) % 1; const y = lerp(9, 1.5, io(seg(t, E.w_ar, E.w_fim)));
    gotaC.scale.setScalar(0.9); gotaC.position.set(0.3 * Math.sin(t * 1.4), y, -2); gotaC.rotation.z = 0.15 * Math.sin(t * 1.4);
    paraq.position.set(gotaC.position.x, y + 1.5, -2); paraq.rotation.z = gotaC.rotation.z;
    const p = io(seg(t, E.w_ar, E.w_fim));
    return { mundo: C, cam: [0, lerp(8, 3.5, p), 13], olha: [0, lerp(8, 2.0, p), -2], fov: 44 };
  }
  zeFala(t, t > E.w_fim + 0.6 ? aceno : falando);
  return { mundo: S, cam: [0.2, 2.0, 10.0], olha: [0.1, 1.8, 0], fov: 36 };
}

// atualiza das chuvas precisa existir como método nas instâncias (acima); aliases
roda({
  quadro,
  destaque: /chuva|gota|nuvem|ar|dois|trinta|setecentos|pedra|guarda|paraquedas|segue|curte|quil/i,
  textos: {
    titulo: [0.25, E.w_nuvem - 0.1, 'E SE A CHUVA<br><i>CAÍSSE SEM AR?</i><small>e se...?</small>'],
    chips: [[E.w_nuvem + 0.05, E.w_hoje - 0.1, '<b>☁️</b>A GOTA NASCE A 2.000 m'], [E.w_hoje + 0.05, E.w_sem - 0.1, '<b>☂️</b>HOJE: ~30 km/h (DEVAGAR)'],
      [E.w_sem + 0.05, E.w_pedra - 0.1, '<b>🪨</b>SEM AR: ~700 km/h'], [E.w_pedra + 0.05, E.w_ar - 0.1, '<b>💥</b>GUARDA-CHUVA NÃO AGUENTA'],
      [E.w_ar + 0.05, E.w_fim - 0.1, '<b>🪂</b>O AR É UM PARAQUEDAS']],
    grandes: [],
    flash: [E.d_dois, E.d_trinta, E.d_setecentos, E.x_guarda],
  },
});

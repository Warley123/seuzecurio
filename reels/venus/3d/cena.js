// Você sabia: em Vênus o dia (243 dias terrestres) é mais longo que o ano (225); gira ao contrário.
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda, v3 } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';
import { nuvens, aviao } from '/motor3d/objetos.js';

const MB = (c, o = {}) => new T.MeshBasicMaterial({ color: c, ...o });

// ── sala do Seu Zé ───────────────────────────────────────────────────────
const KS = mundo({ ceu: '#cfe9f2', hemi: ['#fff6e4', '#8a7a60', 1.1], sol: ['#fff1d6', 1.8, [4, 9, 8]], sombra: 7 });
const S = KS.s;
add(new T.PlaneGeometry(26, 14), M('#e4cf9f'), [0, 0, 2], [1, 1, 1], [-Math.PI / 2, 0, 0], S);
add(new T.BoxGeometry(26, 12, 0.2), M('#f0d9a8'), [0, 6, -1.6], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(26, 0.2, 0.26), M('#8a6440'), [0, 0.1, -1.45], [1, 1, 1], [0, 0, 0], S);
// janela com sol
add(new T.BoxGeometry(3.2, 3.4, 0.1), M('#5a3a22'), [-2.4, 3.2, -1.42], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(2.8, 3.0, 0.08), MB('#8fd0ff'), [-2.4, 3.2, -1.36], [1, 1, 1], [0, 0, 0], S);
add(SPH(0.6, 24, 16), MB('#ffd23a'), [-2.0, 3.8, -1.3], [1, 1, 0.3], [0, 0, 0], S);
for (let i = 0; i < 8; i++) add(new T.BoxGeometry(0.1, 0.5, 0.02), MB('#ffd23a'), [-2.0 + Math.cos(i * Math.PI / 4) * 0.95, 3.8 + Math.sin(i * Math.PI / 4) * 0.95, -1.3], [1, 1, 1], [0, 0, i * Math.PI / 4 + Math.PI / 2], S);
add(new T.BoxGeometry(0.05, 3.0, 0.1), M('#5a3a22'), [-2.4, 3.2, -1.3], [1, 1, 1], [0, 0, 0], S);
const ze = pessoa(S, { ze: true, camisa: '#d0883a', escala: 0.9 });
function zeFala(t, pose) { ze.raiz.visible = true; ze.raiz.position.set(0.6, 0, 0.8); ze.raiz.rotation.set(0, -0.3, 0); ze.pose(pose); ze.rosto(t, { boca: fala(t) }); }

// ── espaço: Terra embaixo, Sol em cima ───────────────────────────────────
function estrelas(par, n = 400, raio = 60) {
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { pos[i * 3] = (hash(i * 3 + 1) - 0.5) * raio; pos[i * 3 + 1] = (hash(i * 3 + 2) - 0.5) * raio * 1.2; pos[i * 3 + 2] = -10 - hash(i * 3 + 3) * 30; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3));
  const p = new T.Points(g, new T.PointsMaterial({ color: '#ffffff', size: 0.16, sizeAttenuation: true })); par.add(p); return p; }
function terra(par, rr) { const g = grupo(par);
  add(SPH(rr, 40, 30), M('#2f78d0', { roughness: 0.6 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], g);
  const cont = grupo(g);
  for (const [a, b, s] of [[0.5, 0.3, 0.32], [-0.6, 0.1, 0.36], [0.1, -0.6, 0.26], [-0.2, 0.7, 0.22], [1.2, -0.1, 0.3], [2.2, 0.3, 0.3], [3.0, -0.3, 0.3]]) {
    const x = Math.cos(a) * Math.cos(b), y = Math.sin(b), z = Math.sin(a) * Math.cos(b);
    const m = add(SPH(rr * s, 14, 10), M('#4a9a3c', { roughness: 0.9 }), [x * rr * 0.97, y * rr * 0.97, z * rr * 0.97], [1, 1, 0.3], [0, 0, 0], cont); m.lookAt(x * 3 * rr, y * 3 * rr, z * 3 * rr); }
  add(SPH(rr * 1.07, 30, 22), MB('#9fd8ff', { transparent: true, opacity: 0.22, side: T.BackSide }), [0, 0, 0], [1, 1, 1], [0, 0, 0], g);
  g.cont = cont; return g; }
function solzao(par, rr) { const g = grupo(par);
  add(SPH(rr, 40, 30), MB('#ffcf2a'), [0, 0, 0], [1, 1, 1], [0, 0, 0], g);
  add(SPH(rr * 1.18, 30, 22), MB('#ff9a1a', { transparent: true, opacity: 0.35 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], g);
  add(SPH(rr * 1.45, 30, 22), MB('#ff7a10', { transparent: true, opacity: 0.16 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], g);
  const raios = grupo(g); for (let i = 0; i < 14; i++) add(new T.ConeGeometry(rr * 0.12, rr * 0.5, 8), MB('#ffb21a'), [Math.cos(i * Math.PI / 7) * rr * 1.2, Math.sin(i * Math.PI / 7) * rr * 1.2, 0], [1, 1, 1], [0, 0, i * Math.PI / 7 - Math.PI / 2], raios);
  g.raios = raios; return g; }


function venus(par, rr) { const g = grupo(par); const c = grupo(g);
  add(SPH(rr, 40, 30), M('#e8b24e', { roughness: 0.9 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], c);
  for (const [y, s] of [[0.45, 0.88], [0.1, 1.0], [-0.35, 0.93], [0.7, 0.7], [-0.7, 0.72]]) add(new T.TorusGeometry(rr * Math.sqrt(1 - y * y) * 1.003, rr * 0.05, 8, 60), M(s > 0.9 ? '#f3d089' : '#c98a2c', { roughness: 1 }), [0, rr * y, 0], [1, 1, 1], [Math.PI / 2, 0, 0], c);
  for (const [a, b] of [[0.3, 0.2], [2.0, -0.3], [3.6, 0.4], [5.0, -0.1]]) { const x = Math.cos(a) * Math.cos(b), y = Math.sin(b), z = Math.sin(a) * Math.cos(b);
    const m = add(SPH(rr * 0.2, 12, 8), M('#b8731c', { roughness: 1 }), [x * rr, y * rr, z * rr], [1, 1, 0.3], [0, 0, 0], c); m.lookAt(x * 3 * rr, y * 3 * rr, z * 3 * rr); }
  add(SPH(rr * 1.06, 30, 22), MB('#ffd88a', { transparent: true, opacity: 0.2, side: T.BackSide }), [0, 0, 0], [1, 1, 1], [0, 0, 0], g);
  g.cont = c; return g; }

const KE = mundo({ ceu: '#050816', hemi: ['#cfd8ff', '#5a70b0', 1.6], sol: ['#fff3d0', 2.2, [0, 12, 8]], sombra: 6 });
const E_ = KE.s; estrelas(E_);
const venA = venus(E_, 1.5); venA.position.set(0, 0.4, 0);
const marcaA = add(new T.BoxGeometry(0.1, 0.1, 0.1), MB('#ffffff'), [0, 0, 0], [1, 1, 1], [0, 0, 0], E_); marcaA.visible = false;

// órbita ao redor do Sol
const KO = mundo({ ceu: '#050816', hemi: ['#ffe9c0', '#403020', 1.5], sol: ['#fff3d0', 2.2, [0, 6, 10]], sombra: 6 });
const O_ = KO.s; estrelas(O_);
const solO = solzao(O_, 0.8); solO.position.set(0, 0.4, 0);
const venO = venus(O_, 0.4);
add(new T.TorusGeometry(2.0, 0.015, 6, 90), MB('#ffffff', { transparent: true, opacity: 0.35 }), [0, 0.4, 0], [1, 1, 1], [Math.PI / 2 - 0.0, 0, 0], O_);
O_.children[O_.children.length - 1].rotation.x = 0; // anel de frente, círculo no plano da tela
const pontosO = []; for (let i = 0; i < 20; i++) pontosO.push(add(SPH(0.04, 8, 6), MB('#ffd88a'), [0, 0, 0], [1, 1, 1], [0, 0, 0], O_));

// barras: dia x ano
const KB = mundo({ ceu: '#0b1030', hemi: ['#cfd8ff', '#5a70b0', 1.5], sol: ['#fff3d0', 2.0, [0, 8, 10]], sombra: 6 });
const B_ = KB.s;
add(new T.BoxGeometry(6, 0.1, 1.2), M('#33406a'), [0, -2.05, 0], [1, 1, 1], [0, 0, 0], B_);
const barD = add(RB(1.5, 1, 1.0, 0.08), M('#ff9a2a', { roughness: 0.5 }), [-1.2, 0, 0], [1, 1, 1], [0, 0, 0], B_);
const barA = add(RB(1.5, 1, 1.0, 0.08), M('#3aa0ff', { roughness: 0.5 }), [1.2, 0, 0], [1, 1, 1], [0, 0, 0], B_);
const coroa = add(new T.ConeGeometry(0.3, 0.5, 5), MB('#ffe04a'), [-1.2, 0, 0], [1, 1, 1], [0, 0, 0], B_);

// Sol nasce no oeste
const KW = mundo({ ceu: '#050816', hemi: ['#cfd8ff', '#5a70b0', 1.5], sol: ['#fff3d0', 2.2, [-6, 3, 8]], sombra: 6 });
const W_ = KW.s; estrelas(W_);
const venW = venus(W_, 1.2); venW.position.set(0.5, -0.4, 0);
const solW = solzao(W_, 0.55); solW.position.set(-1.5, 2.5, -1);
const seta = grupo(W_, [0.5, -0.4, 1.9]);
add(new T.TorusGeometry(1.25, 0.05, 8, 40, Math.PI * 1.3), MB('#ffffff'), [0, 0, 0], [1, 1, 1], [0, 0, 0], seta);
add(new T.ConeGeometry(0.2, 0.4, 3), MB('#ffffff'), [0, 0, 0], [1, 1, 1], [0, 0, 0], seta);

function quadro(t) {
  const falando = { ...POSES.falando(t) };
  const aceno = mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9));
  ze.raiz.visible = false;
  if (t < E.w_dia) {
    zeFala(t, mix(falando, POSES.aponta(t), seg(t, 0.5, 1.2)));
    const p = io(seg(t, 0, E.w_dia));
    return { mundo: S, cam: [lerp(0.3, 0.2, p), 2.0, lerp(10.8, 9.6, p)], olha: [0.1, 1.7, 0], fov: 36 };
  }
  if (t < E.w_ano) { // gira devagar
    venA.cont.rotation.y = -(t - E.w_dia) * 0.28; venA.position.y = 0.4 + 0.05 * Math.sin(t * 1.5);
    const p = seg(t, E.w_dia, E.w_ano);
    return { mundo: E_, cam: [0, 0.4, lerp(12.5, 11.2, io(p))], olha: [0, 0.4, 0], fov: 40 };
  }
  if (t < E.w_mais) { // volta no Sol
    const p = seg(t, E.w_ano, E.w_mais - 0.3), a = -Math.PI / 2 + io(p) * Math.PI * 2;
    solO.raios.rotation.z = t * 0.3; venO.position.set(Math.cos(a) * 2.0, 0.4 + Math.sin(a) * 2.0, 0); venO.cont.rotation.y = -t * 0.28;
    pontosO.forEach((q, i) => { const b = a - 0.12 * (i + 1); q.position.set(Math.cos(b) * 2.0, 0.4 + Math.sin(b) * 2.0, 0); q.visible = (i + 1) * 0.12 < io(p) * Math.PI * 2; });
    return { mundo: O_, cam: [0, 0.4, 13.5], olha: [0, 0.4, 0], fov: 40 };
  }
  if (t < E.w_contra) { // dia maior que o ano
    const p = io(seg(t, E.w_mais, E.d_mais + 0.5)), h1 = 3.9 * p, h2 = 3.6 * p;
    barD.scale.set(1, Math.max(0.01, h1), 1); barD.position.y = -2.0 + h1 / 2; barA.scale.set(1, Math.max(0.01, h2), 1); barA.position.y = -2.0 + h2 / 2;
    coroa.position.set(-1.2, -2.0 + h1 + 0.4 + 0.08 * Math.sin(t * 5), 0); coroa.rotation.y = t * 2; coroa.visible = p > 0.95;
    return { mundo: B_, cam: [0, 0.3, 12], olha: [0, 0.3, 0], fov: 40 };
  }
  if (t < E.w_fim) { // ao contrário
    venW.cont.rotation.y = t * 0.5; solW.raios.rotation.z = t * 0.3; solW.scale.setScalar(1 + 0.03 * Math.sin(t * 3));
    seta.rotation.z = 0.3 + 0.1 * Math.sin(t * 2);
    return { mundo: W_, cam: [0, 0.4, 12], olha: [0, 0.4, 0], fov: 40 };
  }
  zeFala(t, t > E.w_fim + 0.6 ? aceno : falando);
  return { mundo: S, cam: [0.2, 2.0, 10.0], olha: [0.1, 1.8, 0], fov: 36 };
}

roda({
  quadro,
  destaque: /vênus|dia|ano|duzentos|quarenta|vinte|oeste|contrário|segue|curte|sol/i,
  textos: {
    titulo: [0.25, E.w_dia - 0.1, 'EM VÊNUS O DIA<br><i>DURA MAIS QUE O ANO</i><small>você sabia?</small>'],
    chips: [[E.w_dia + 0.05, E.w_ano - 0.1, '<b>🔄</b>1 VOLTA EM SI: 243 DIAS'], [E.w_ano + 0.05, E.w_mais - 0.1, '<b>☀️</b>1 VOLTA NO SOL: 225 DIAS'],
      [E.w_mais + 0.05, E.w_contra - 0.1, '<b>🟧</b>DIA 243  <b>🟦</b>ANO 225'], [E.w_contra + 0.05, E.w_fim - 0.1, '<b>↩️</b>SOL NASCE NO OESTE']],
    grandes: [],
    flash: [E.d_243, E.d_225, E.d_mais, E.d_oeste],
  },
});

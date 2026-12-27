// Você sabia: a Torre Eiffel fica até 15 cm mais alta no verão (ferro dilata) e o topo se inclina para longe do Sol.
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';

const MB = (c, o = {}) => new T.MeshBasicMaterial({ color: c, ...o });
const vis = (o, v) => { o.visible = v; };

// ── a torre (altura 6,6): pernas que afinam, travas em X, plataformas e antena ─────────────────
const FERRO = () => M('#8a6a4c', { roughness: 0.55, metalness: 0.35 });
const meia = (y) => 0.22 + 1.5 * Math.pow(Math.max(0, 1 - y / 5.2), 2.1); // meia-largura na altura y
function haste(par, a, b, r, mat) { const d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length();
  const m = add(new T.CylinderGeometry(r, r, L, 6), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [1, 1, 1], [0, 0, 0], par);
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); return m; }
function trecho(par, y0, y1, mat) { // pernas + travas entre as alturas y0 e y1
  const w0 = meia(y0), w1 = meia(y1);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) haste(par, [sx * w0, y0, sz * w0], [sx * w1, y1, sz * w1], 0.05, mat);
  for (const [ax, az, bx, bz] of [[-1, -1, 1, -1], [-1, 1, 1, 1], [-1, -1, -1, 1], [1, -1, 1, 1]]) {
    haste(par, [ax * w0, y0, az * w0], [bx * w1, y1, bz * w1], 0.025, mat); haste(par, [bx * w0, y0, bz * w0], [ax * w1, y1, az * w1], 0.025, mat);
    haste(par, [ax * w1, y1, az * w1], [bx * w1, y1, bz * w1], 0.03, mat); } }
function torreEiffel(par) {
  const g = grupo(par), baixo = grupo(g), topo = grupo(g, [0, 4.0, 0]), MT = FERRO();
  for (const [a, b] of [[0, 0.8], [0.8, 1.6]]) trecho(baixo, a, b, MT);
  add(RB(meia(1.6) * 2 + 0.5, 0.14, meia(1.6) * 2 + 0.5, 0.04), M('#6a4e36', { metalness: 0.3 }), [0, 1.6, 0], [1, 1, 1], [0, 0, 0], baixo);
  for (const [a, b] of [[1.6, 2.4], [2.4, 3.2], [3.2, 4.0]]) trecho(baixo, a, b, MT);
  add(RB(meia(3.2) * 2 + 0.35, 0.12, meia(3.2) * 2 + 0.35, 0.04), M('#6a4e36', { metalness: 0.3 }), [0, 3.2, 0], [1, 1, 1], [0, 0, 0], baixo);
  // parte de cima: por baixo do pivô em y=4 (coordenadas locais de topo, y relativo)
  const cima = grupo(topo, [0, -4.0, 0]);
  for (const [a, b] of [[4.0, 4.6], [4.6, 5.2]]) trecho(cima, a, b, MT);
  add(RB(0.5, 0.1, 0.5, 0.03), M('#6a4e36'), [0, 5.2, 0], [1, 1, 1], [0, 0, 0], cima);
  add(new T.CylinderGeometry(0.03, 0.14, 1.3, 8), MT, [0, 5.9, 0], [1, 1, 1], [0, 0, 0], cima);
  add(SPH(0.07, 10, 8), MB('#ff5a3a'), [0, 6.6, 0], [1, 1, 1], [0, 0, 0], cima);
  return { g, topo, cima, baixo };
}
const termometro = (par) => { const g = grupo(par);
  add(CAP(0.14, 1.9), M('#f2f2ee', { roughness: 0.3 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], g);
  const liq = add(CAP(0.07, 1), M('#e83a2a'), [0, -0.5, 0.12], [1, 1, 1], [0, 0, 0], g); liq.castShadow = false;
  const bulbo = add(SPH(0.24, 16, 12), M('#e83a2a'), [0, -1.05, 0], [1, 1, 1], [0, 0, 0], g);
  for (let i = 0; i < 6; i++) add(RB(0.14, 0.03, 0.03, 0.01), M('#555'), [0.2, -0.6 + i * 0.32, 0.06], [1, 1, 1], [0, 0, 0], g);
  g.userData = { liq, bulbo }; return g; };
const solRaios = (par, rr, cor = '#ffd23a') => { const g = grupo(par);
  add(SPH(rr, 32, 24), MB(cor), [0, 0, 0], [1, 1, 1], [0, 0, 0], g).castShadow = false;
  add(SPH(rr * 1.25, 24, 18), MB('#ffb21a', { transparent: true, opacity: 0.3 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], g).castShadow = false;
  const raios = grupo(g); for (let i = 0; i < 12; i++) add(new T.ConeGeometry(rr * 0.13, rr * 0.55, 8), MB('#ffb21a'), [Math.cos(i * Math.PI / 6) * rr * 1.35, Math.sin(i * Math.PI / 6) * rr * 1.35, 0], [1, 1, 1], [0, 0, i * Math.PI / 6 - Math.PI / 2], raios).castShadow = false;
  g.userData.raios = raios; return g; };
const arvore = (par, x, z, s = 1) => { const g = grupo(par, [x, 0, z]); add(new T.CylinderGeometry(0.1 * s, 0.14 * s, 0.7 * s, 8), M('#6a4a30'), [0, 0.35 * s, 0], [1, 1, 1], [0, 0, 0], g);
  add(SPH(0.5 * s, 14, 10), M('#3f8f3a', { roughness: 0.9 }), [0, 0.95 * s, 0], [1, 1, 1], [0, 0, 0], g); return g; };

// ── personagens e sala ────────────────────────────────────────────────────────────────
const ze = pessoa(new T.Group(), { ze: true, camisa: '#4f7a9a', escala: 0.9 });
const KS = mundo({ ceu: '#cfe9f2', hemi: ['#fff6e4', '#8a7a60', 1.1], sol: ['#fff1d6', 1.8, [4, 9, 8]], sombra: 7 });
const S = KS.s;
add(new T.PlaneGeometry(26, 14), M('#e4cf9f'), [0, 0, 2], [1, 1, 1], [-Math.PI / 2, 0, 0], S);
add(new T.BoxGeometry(26, 12, 0.2), M('#e9d3c4'), [0, 6, -1.6], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(26, 0.2, 0.26), M('#8a6440'), [0, 0.1, -1.45], [1, 1, 1], [0, 0, 0], S);
S.add(ze.raiz);
const zeFala = (t, pose) => { ze.raiz.visible = true; ze.raiz.position.set(0.9, 0, 0.8); ze.raiz.rotation.set(0, -0.3, 0); ze.pose(pose); ze.rosto(t, { boca: fala(t) }); };
const mesa = grupo(S, [-0.95, 0, 1.0]);
add(new T.CylinderGeometry(0.62, 0.62, 0.08, 28), M('#8a6440'), [0, 0.95, 0], [1, 1, 1], [0, 0, 0], mesa);
add(new T.CylinderGeometry(0.07, 0.07, 0.95, 10), M('#6a4a30'), [0, 0.47, 0], [1, 1, 1], [0, 0, 0], mesa);
add(new T.CylinderGeometry(0.38, 0.38, 0.06, 20), M('#6a4a30'), [0, 0.03, 0], [1, 1, 1], [0, 0, 0], mesa);
const miniT = torreEiffel(mesa); miniT.g.scale.setScalar(0.16); miniT.g.position.set(0, 0.99, 0);

// ── barra de ferro esquentando ────────────────────────────────────────────────────────
const KB = mundo({ ceu: '#241a2e', hemi: ['#ffd9b0', '#40302a', 1.3], sol: ['#fff3d0', 1.8, [0, 8, 10]], sombra: 6 });
const B_ = KB.s;
add(new T.BoxGeometry(14, 0.2, 5), M('#3a3340'), [0, -1.6, 0], [1, 1, 1], [0, 0, 0], B_);
add(RB(0.7, 2.4, 1.3, 0.05), M('#6a6a72', { metalness: 0.5 }), [-2.55, -0.3, 0], [1, 1, 1], [0, 0, 0], B_);
const barraMat = M('#8a8a92', { metalness: 0.6, roughness: 0.4 });
const barra = add(RB(1, 0.7, 0.7, 0.07), barraMat, [0, 0, 0], [1, 1, 1], [0, 0, 0], B_);
const parede2 = add(RB(0.7, 2.4, 1.3, 0.05), M('#6a6a72', { metalness: 0.5 }), [2.55, -0.3, 0], [1, 1, 1], [0, 0, 0], B_);
const pontaE = add(RB(0.1, 1.0, 1.0, 0.02), M('#f2f2ee'), [0, 0, 0], [1, 1, 1], [0, 0, 0], B_);
const chama = []; for (let i = 0; i < 7; i++) chama.push(add(new T.ConeGeometry(0.22, 0.9, 8), MB(i % 2 ? '#ff7a1a' : '#ffc02a', { transparent: true, opacity: 0.9 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], B_));
const faixaMed = add(RB(1, 0.04, 0.04, 0.01), MB('#ffffff'), [0, 0.7, 0.45], [1, 1, 1], [0, 0, 0], B_);

// ── dia de verão / inverno / sol no lado ──────────────────────────────────────────────
function cenarioDia(cor, { chao = '#6fae4a', nevoa = null } = {}) {
  const K = mundo({ ceu: cor, hemi: ['#fff6e4', '#6a8a50', 1.15], sol: ['#fff1d6', 2.0, [-6, 10, 8]], sombra: 12, nevoa });
  const s = K.s; const c = add(new T.CircleGeometry(40, 48), M(chao, { roughness: 1 }), [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0], s); c.castShadow = false;
  const praca = add(new T.CircleGeometry(3.6, 40), M('#d8cba8', { roughness: 1 }), [0, 0.01, 0], [1, 1, 1], [-Math.PI / 2, 0, 0], s); praca.castShadow = false;
  return { K, s, chao: c, praca }; }
const V = cenarioDia('#7fc4f0'); const VT = torreEiffel(V.s); VT.g.position.z = -1;
const sol = solRaios(V.s, 1.1); sol.position.set(-3.6, 8.6, -6);
const termV = termometro(V.s); termV.position.set(2.8, 1.5, 0.8); termV.scale.setScalar(0.8);
const regua = grupo(V.s, [1.3, 0, 0]); const marca15 = add(RB(0.7, 0.04, 0.04, 0.01), MB('#ff3b5c'), [0, 0, 0], [1, 1, 1], [0, 0, 0], regua);
const seta15 = add(new T.ConeGeometry(0.12, 0.28, 3), MB('#ff3b5c'), [0.42, 0, 0], [1, 1, 1], [0, 0, Math.PI / 2], regua);
for (const [x, z, s] of [[-3, 1.8, 1.2], [3.3, 2, 1], [-2.2, 3, 0.9], [2.4, 3.2, 1.1]]) arvore(V.s, x, z, s);

const I = cenarioDia('#b8c8d8', { chao: '#eef2f6' }); const IT = torreEiffel(I.s); IT.g.position.z = -1;
I.K.sol.intensity = 1.2; I.K.hemi.intensity = 1.0;
const termI = termometro(I.s); termI.position.set(2.8, 1.5, 0.8); termI.scale.setScalar(0.8); termI.userData.liq.material.color.set('#3a8aff'); termI.userData.bulbo.material.color.set('#3a8aff');
const neve = []; for (let i = 0; i < 90; i++) neve.push(add(SPH(0.05, 6, 5), MB('#ffffff'), [0, 0, 0], [1, 1, 1], [0, 0, 0], I.s));
for (const [x, z, s] of [[-3, 1.8, 1.2], [3.3, 2, 1], [-2.2, 3, 0.9], [2.4, 3.2, 1.1]]) { const a = arvore(I.s, x, z, s); a.children[1].material = M('#d8e6ee'); }

const L = cenarioDia('#7fc4f0'); const LT = torreEiffel(L.s); LT.g.position.z = -1;
const solL = solRaios(L.s, 1.3); solL.position.set(-4.2, 5.4, -5);
const feixe = add(new T.CylinderGeometry(0.02, 0.02, 1, 5), MB('#fff2a0', { transparent: true, opacity: 0.6 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], L.s);
const prumo = add(new T.CylinderGeometry(0.012, 0.012, 7, 4), MB('#ffffff', { transparent: true, opacity: 0.8 }), [0.4, 3.5, -1], [1, 1, 1], [0, 0, 0], L.s);
const setaT = grupo(L.s, [1.5, 6.2, -1]); add(new T.TorusGeometry(0.5, 0.05, 6, 24, Math.PI * 1.1), MB('#ff3b5c'), [0, 0, 0], [1, 1, 1], [0, 0, 0], setaT); add(new T.ConeGeometry(0.14, 0.3, 3), MB('#ff3b5c'), [0.5, 0, 0], [1, 1, 1], [0, 0, 0], setaT);
for (const [x, z, s] of [[-3, 1.8, 1.2], [3.3, 2, 1], [-2.2, 3, 0.9], [2.4, 3.2, 1.1]]) arvore(L.s, x, z, s);

function quadro(t) {
  const falando = { ...POSES.falando(t) }, aceno = mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9));
  ze.raiz.visible = false;
  if (t < E.w_ferro) {
    zeFala(t, mix(falando, POSES.aponta(t), seg(t, 0.6, 1.3)));
    miniT.g.rotation.y = t * 0.8; const p = io(seg(t, 0, E.w_ferro));
    return { mundo: S, cam: [lerp(0.2, 0.0, p), 2.0, lerp(10.4, 9.2, p)], olha: [-0.1, 1.6, 0], fov: 36 };
  }
  if (t < E.w_calor) { // barra de ferro esquenta e cresce
    const p = io(seg(t, E.w_ferro + 0.8, E.w_calor - 0.4)), len = lerp(4.4, 4.9, p), pulso = 0.5 + 0.5 * Math.sin(t * 9);
    barra.scale.set(len, 1, 1); barra.position.x = 0; barra.position.y = 0;
    barraMat.color.set(new T.Color('#8a8a92').lerp(new T.Color('#ff5a22'), p)); barraMat.emissive.set(new T.Color('#000000').lerp(new T.Color('#ff3a10'), p * 0.7));
    pontaE.position.set(len / 2 + 0.08, 0, 0); pontaE.scale.set(1, 1, 1); faixaMed.visible = true; faixaMed.position.set(0.45, 0.7, 0.45); faixaMed.scale.set(len, 1, 1);
    parede2.position.x = 2.55;
    chama.forEach((c, i) => { c.visible = true; const k = i / 6; c.position.set((k - 0.5) * 3.6, -1.1 + 0.1 * Math.sin(t * 11 + i * 2), 0); c.scale.set(1, 0.8 + 0.45 * Math.sin(t * 13 + i * 1.7) ** 2, 1); c.rotation.z = 0.15 * Math.sin(t * 8 + i); });
    return { mundo: B_, cam: [0, 0.6, 17], olha: [0, 0.2, 0], fov: 40 };
  }
  chama.forEach((c) => (c.visible = false)); faixaMed.visible = false;
  if (t < E.w_frio) { // verão: torre cresce 15 cm
    const p = io(seg(t, E.w_calor + 0.6, E.d_15 + 0.3)), tt = V;
    VT.g.scale.y = 1 + 0.045 * p; VT.g.rotation.y = 0.35; VT.topo.rotation.set(0, 0, 0);
    sol.userData.raios.rotation.z = t * 0.4; sol.scale.setScalar(1 + 0.03 * Math.sin(t * 3));
    termV.userData.liq.scale.y = 0.3 + 1.0 * p; termV.userData.liq.position.y = -0.62 + 0.5 * (0.3 + 1.0 * p);
    regua.position.y = 6.6 * (1 + 0.045 * p); marca15.visible = seta15.visible = p > 0.02; regua.position.x = 0.9;
    return { mundo: V.s, cam: [lerp(0, 0.2, p), 3.4, 16.5], olha: [0, 3.2, 0], fov: 42 };
  }
  if (t < E.w_topo) { // inverno: encolhe de volta
    const p = io(seg(t, E.w_frio + 0.7, E.w_topo - 0.6));
    IT.g.scale.y = 1.045 - 0.045 * p; IT.g.rotation.y = 0.35; IT.topo.rotation.set(0, 0, 0);
    termI.userData.liq.scale.y = 1.3 - 1.0 * p; termI.userData.liq.position.y = -0.62 + 0.5 * (1.3 - 1.0 * p);
    neve.forEach((s, i) => { const c = (t * (0.6 + hash(i) * 0.5) + hash(i + 3) * 9) % 1; s.position.set((hash(i + 1) - 0.5) * 12 + Math.sin(t * 2 + i) * 0.3, 11 - c * 11.5, (hash(i + 7) - 0.5) * 8); });
    return { mundo: I.s, cam: [0.2, 3.4, 16.5], olha: [0, 3.2, 0], fov: 42 };
  }
  if (t < E.w_fim) { // sol de um lado: o topo se inclina para o outro
    const p = io(seg(t, E.w_topo + 0.5, E.d_topo + 0.6));
    LT.g.rotation.y = 0.35; LT.topo.rotation.set(0, 0, -0.07 * p);
    solL.userData.raios.rotation.z = t * 0.4; solL.scale.setScalar(1 + 0.03 * Math.sin(t * 3));
    feixe.visible = true; const a = [-4.2, 5.4, -5], b = [-0.5, 3.6, -1]; feixe.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
    feixe.scale.set(1, Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), 1); feixe.rotation.set(0, 0, Math.atan2(b[0] - a[0], b[1] - a[1]) * -1 + 0.0);
    feixe.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize());
    setaT.visible = p > 0.3; setaT.rotation.z = -0.4 + 0.1 * Math.sin(t * 3);
    return { mundo: L.s, cam: [0.4, 3.4, 16.5], olha: [0, 3.2, 0], fov: 42 };
  }
  zeFala(t, t > E.w_fim + 0.6 ? aceno : falando); miniT.g.rotation.y = t * 0.8;
  return { mundo: S, cam: [0.2, 2.0, 10.0], olha: [0.1, 1.8, 0], fov: 36 };
}

roda({
  quadro,
  destaque: /torre|eiffel|ferro|calor|quinze|centímetros|inverno|frio|encolher|sol|topo|inclinar|segue|curte|verão/i,
  textos: {
    titulo: [0.25, E.w_ferro - 0.1, 'A TORRE EIFFEL<br><i>CRESCE NO VERÃO</i><small>você sabia?</small>'],
    chips: [[E.w_ferro + 0.05, E.w_calor - 0.1, '<b>🔥</b>FERRO ESQUENTA, FERRO CRESCE'], [E.w_calor + 0.05, E.w_frio - 0.1, '<b>☀️</b>VERÃO: A TORRE GANHA ALTURA'],
      [E.w_frio + 0.05, E.w_topo - 0.1, '<b>❄️</b>INVERNO: ELA ENCOLHE DE VOLTA'], [E.w_topo + 0.05, E.w_fim - 0.1, '<b>↗️</b>O TOPO FOGE DO SOL']],
    grandes: [[E.d_15 - 0.1, E.w_frio - 0.1, () => '+15 CM']],
    flash: [E.d_15, E.d_topo],
  },
});

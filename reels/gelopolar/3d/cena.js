// E se todo o gelo da Antártida derretesse? (~58-60 m de mar a mais; prédio de 20 andares). Tomadas casadas com E.*.
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda, v3, texCanvas } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';

// ── sala do Seu Zé, com globo ───────────────────────────────────────────
const KS = mundo({ ceu: '#f2dca6', hemi: ['#fff6e4', '#8a7a60', 1.1], sol: ['#fff1d6', 1.8, [4, 9, 8]], sombra: 7 });
const S = KS.s;
const piso = texCanvas(512, 512, (c) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? '#e9dcc0' : '#c9ab80'; c.fillRect(i * 64, j * 64, 64, 64); } });
piso.wrapS = piso.wrapT = T.RepeatWrapping; piso.repeat.set(5, 3);
add(new T.PlaneGeometry(22, 12), M('#fff', { map: piso, roughness: 0.5 }), [0, 0, 2], [1, 1, 1], [-Math.PI / 2, 0, 0], S);
add(new T.BoxGeometry(22, 10, 0.2), M('#a9d9ea'), [0, 5, -1.6], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(22, 0.18, 0.24), M('#8a6440'), [0, 0.09, -1.45], [1, 1, 1], [0, 0, 0], S);
const globo = add(SPH(0.8, 40, 28), M('#2a73c4'), [-0.9, 2.6, 0.2], [1, 1, 1], [0, 0, 0.4], S);
for (const [x, y, z, s] of [[-1.3, 2.8, 0.85, 0.3], [-0.5, 2.3, 0.88, 0.26], [-0.8, 3.1, 0.55, 0.2]]) add(SPH(s, 12, 9), M('#4ea23c'), [x, y, z], [1, 0.8, 0.5], [0, 0, 0], S);
add(SPH(0.4, 20, 12), M('#ffffff'), [-0.9, 1.88, 0.2], [1, 0.35, 1], [0, 0, 0], S); // calota branca (polo sul)
add(new T.CylinderGeometry(0.06, 0.06, 1.0, 10), M('#8a6440'), [-0.9, 1.7, 0.2], [1, 1, 1], [0, 0, 0], S);
const ze = pessoa(S, { ze: true, camisa: '#4f8a5a', escala: 0.9 });
function zeFala(t, pose) { ze.raiz.position.set(1.0, 0, 0.8); ze.raiz.rotation.set(0, -0.35, 0); ze.pose(pose); ze.rosto(t, { boca: fala(t) }); }

// ── Antártida: corte do bloco de gelo ───────────────────────────────────
const KA = mundo({ ceu: '#9fd0f0', hemi: ['#f4fbff', '#6a8aa0', 1.2], sol: ['#fff8ee', 2.0, [5, 9, 8]], sombra: 9 });
const A = KA.s;
add(new T.BoxGeometry(40, 3, 14), M('#1f6fa8', { roughness: 0.3 }), [0, -2.0, 0], [1, 1, 1], [0, 0, 0], A); // mar
add(RB(7.2, 0.6, 5.2, 0.05), M('#6a5a4a'), [0, -0.45, 0], [1, 1, 1], [0, 0, 0], A); // rocha
const camadas = ['#f4fbff', '#e2f3fb', '#cfeaf7', '#bfe2f4', '#add9f0'];
camadas.forEach((c, i) => add(RB(7.0, 0.8, 5.0, 0.05), M(c, { roughness: 0.4 }), [0, 0.3 + i * 0.8 + 0.4 - 0.4, 0], [1, 1, 1], [0, 0, 0], A));
add(RB(7.0, 0.35, 5.0, 0.12), M('#ffffff', { roughness: 0.9 }), [0, 4.45, 0], [1, 1, 1], [0, 0, 0], A);
// seta de altura (4 km)
const setaMat = new T.MeshBasicMaterial({ color: '#ffe14a' });
add(new T.CylinderGeometry(0.07, 0.07, 4.1, 10), setaMat, [-4.1, 2.3, 2.6], [1, 1, 1], [0, 0, 0], A);
add(new T.ConeGeometry(0.22, 0.4, 14), setaMat, [-4.1, 4.5, 2.6], [1, 1, 1], [0, 0, 0], A);
add(new T.ConeGeometry(0.22, 0.4, 14), setaMat, [-4.1, 0.1, 2.6], [1, 1, 1], [Math.PI, 0, 0], A);
const pinguins = [];
function pinguim(par, x, z, ry, esc = 1) {
  const g = grupo(par, [x, 0, z]); g.rotation.y = ry; g.scale.setScalar(esc);
  add(CAP(0.22, 0.35), M('#1a1c24'), [0, 0.45, 0], [1, 1, 0.9], [0, 0, 0], g);
  add(SPH(0.2, 14, 10), M('#f7f7f2'), [0, 0.43, 0.1], [1, 1.3, 0.6], [0, 0, 0], g);
  add(SPH(0.17, 14, 10), M('#1a1c24'), [0, 0.95, 0], [1, 1, 1], [0, 0, 0], g);
  add(new T.ConeGeometry(0.06, 0.18, 8), M('#f09a28'), [0, 0.92, 0.2], [1, 1, 1], [Math.PI / 2, 0, 0], g);
  for (const sx of [-0.07, 0.07]) { add(SPH(0.04, 8, 6), M('#ffffff'), [sx, 1.0, 0.14], [1, 1, 1], [0, 0, 0], g); add(SPH(0.02, 6, 5), M('#000'), [sx, 1.0, 0.17], [1, 1, 1], [0, 0, 0], g); }
  for (const sx of [-0.12, 0.12]) add(SPH(0.07, 8, 6), M('#f09a28'), [sx, 0.04, 0.1], [1.2, 0.5, 1.6], [0, 0, 0], g);
  for (const sx of [-1, 1]) add(CAP(0.05, 0.3), M('#1a1c24'), [sx * 0.27, 0.5, 0], [1, 1, 0.6], [0, 0, sx * 0.25], g);
  pinguins.push({ g, x, z, y0: 4.62 });
  return g;
}
[[-1.8, 0.6, 0.5], [0.2, 1.4, -0.2], [1.9, 0.2, -0.6], [-0.4, -0.9, 0.9], [2.4, 1.3, 0.3]].forEach(([x, z, r], i) => { const g = pinguim(A, x, z, r, 1.0 + (i % 2) * 0.1); g.position.y = 4.62; });
const neve = []; for (let i = 0; i < 90; i++) neve.push(add(SPH(0.05, 6, 5), new T.MeshBasicMaterial({ color: '#ffffff' }), [0, 0, 0], [1, 1, 1], [0, 0, 0], A));
const icebergs = [[-9, 4, 2.2], [8.5, 3.2, 1.7], [10, -3, 2.5], [-8, -3.6, 1.5]];
icebergs.forEach(([x, z, s]) => add(RB(s * 1.6, 0.9 * s, s * 1.3, 0.2), M('#eaf7ff'), [x, -0.3, z], [1, 1, 1], [0, 0.5, 0], A));

// ── costa: corte com o mar subindo ──────────────────────────────────────
const KC = mundo({ ceu: '#8fcdf4', hemi: ['#fff4e0', '#4a6a3a', 1.15], sol: ['#fff1d6', 2.0, [5, 12, 10]], sombra: 16 });
const C = KC.s;
add(new T.BoxGeometry(18, 3.4, 6), M('#6f8f3a'), [-5, -1.65, 0], [1, 1, 1], [0, 0, 0], C); // terra (x -14..4)
add(new T.BoxGeometry(14, 0.6, 6), M('#d9c08a'), [11, -2.8, 0], [1, 1, 1], [0, 0, 0], C); // fundo do mar
add(new T.BoxGeometry(60, 40, 2), M('#cfe9f7'), [0, 8, -4.2], [1, 1, 1], [0, 0, 0], C); // fundo
const janelas = texCanvas(256, 1024, (c, w, h) => { c.fillStyle = '#d8d2c4'; c.fillRect(0, 0, w, h); for (let a = 0; a < 20; a++) for (let j = 0; j < 4; j++) { c.fillStyle = (a + j) % 5 === 0 ? '#ffe9a0' : '#5a86b0'; c.fillRect(20 + j * 58, h - (a + 1) * 51 + 9, 38, 32); }
  c.strokeStyle = '#8a8478'; c.lineWidth = 2; for (let a = 0; a <= 20; a++) { c.beginPath(); c.moveTo(0, h - a * 51.2); c.lineTo(w, h - a * 51.2); c.stroke(); } });
const TH = 10;
const torreMat = M('#ffffff', { map: janelas });
add(new T.BoxGeometry(1.8, TH, 1.8), torreMat, [-1.0, TH / 2, 0], [1, 1, 1], [0, 0, 0], C);
add(new T.BoxGeometry(1.9, 0.18, 1.9), M('#8a8478'), [-1.0, TH + 0.09, 0], [1, 1, 1], [0, 0, 0], C);
add(new T.CylinderGeometry(0.03, 0.03, 0.9, 6), M('#555'), [-1.0, TH + 0.6, 0], [1, 1, 1], [0, 0, 0], C);
function casa(par, x, z, h, cor, roof = '#b4452e') { const g = grupo(par, [x, 0, z]);
  add(RB(0.9, h, 0.8, 0.04), M(cor), [0, h / 2, 0], [1, 1, 1], [0, 0, 0], g);
  add(new T.ConeGeometry(0.72, 0.4, 4), M(roof), [0, h + 0.2, 0], [1, 1, 1], [0, Math.PI / 4, 0], g);
  add(new T.BoxGeometry(0.2, 0.3, 0.02), M('#6a4a30'), [0, 0.18, 0.41], [1, 1, 1], [0, 0, 0], g); return g; }
const cores = ['#f2d6a0', '#e8a98a', '#c9dff0', '#f0e68c', '#d9b8e0'];
for (let i = 0; i < 16; i++) { const x = -13 + (i % 8) * 1.45 + (hash(i) - 0.5) * 0.3; if (Math.abs(x + 1) < 1.3) continue; casa(C, x, i < 8 ? 1.4 : -1.5, 0.7 + hash(i + 3) * 0.7, cores[i % 5]); }
for (const [x, z, h] of [[-3.4, 0.3, 3.2], [1.2, -0.9, 2.2], [-6.5, -0.4, 4.4], [-9.5, 0.5, 5.4]]) add(new T.BoxGeometry(1.1, h, 1.1), M('#d8d2c4', { map: janelas }), [x, h / 2, z], [1, 1, 1], [0, 0, 0], C);
const aguaMat = new T.MeshStandardMaterial({ color: '#1f7fc0', transparent: true, opacity: 0.58, roughness: 0.15, depthWrite: false });
const mar = add(new T.BoxGeometry(34, 1, 6.6), aguaMat, [0, -0.5, 0], [1, 1, 1], [0, 0, 0], C);
mar.castShadow = false;
const peixes = []; for (let i = 0; i < 8; i++) { const g = grupo(C); add(SPH(0.18, 10, 8), M(i % 2 ? '#ffb02e' : '#ff6a4d'), [0, 0, 0], [1.6, 0.8, 0.5], [0, 0, 0], g); add(new T.ConeGeometry(0.12, 0.28, 6), M(i % 2 ? '#ffb02e' : '#ff6a4d'), [-0.3, 0, 0], [1, 1, 0.4], [0, 0, Math.PI / 2], g); peixes.push({ g, i }); }
const barraY = add(new T.BoxGeometry(0.08, 1, 0.08), new T.MeshBasicMaterial({ color: '#ffe14a' }), [2.0, 0, 2.6], [1, 1, 1], [0, 0, 0], C);
const nuvens = []; for (let i = 0; i < 4; i++) { const g = grupo(C, [-6 + i * 5, 11 + (i % 2) * 2.5, -3]); for (let k = 0; k < 4; k++) add(SPH(1.2 - k * 0.15, 12, 9), M('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.4 }), [k * 1.0 - 1.5, (k % 2) * 0.3, 0], [1.3, 0.8, 0.8], [0, 0, 0], g); nuvens.push(g); }
const sol = add(SPH(1.3, 20, 14), new T.MeshBasicMaterial({ color: '#fff2a8' }), [8, 16, -3], [1, 1, 1], [0, 0, 0], C);
const nivel = (t) => (t < E.w_mar + 0.8 ? 0 : t < E.w_predio + 0.3 ? 10 * io(seg(t, E.w_mar + 0.8, E.w_predio + 0.3)) : 10);

function quadro(t) {
  const falando = { ...POSES.falando(t) };
  const aceno = mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9));
  ze.raiz.visible = false; globo.rotation.y = t * 0.6;
  if (t < E.w_gelo) {
    ze.raiz.visible = true; zeFala(t, mix(falando, POSES.aponta(t), seg(t, 0.4, 1.0)));
    const p = io(seg(t, 0, E.w_gelo));
    return { mundo: S, cam: [lerp(0.3, 0.2, p), 2.0, lerp(10.8, 9.6, p)], olha: [0.1, 1.7, 0], fov: 36 };
  }
  if (t < E.w_mar) { // a Antártida por dentro
    const p = seg(t, E.w_gelo, E.w_mar);
    neve.forEach((n, i) => { const u = ((t * 0.5 + hash(i) * 3) % 1); n.position.set((hash(i + 1) - 0.5) * 14, 9 - u * 10, (hash(i + 2) - 0.5) * 8); });
    pinguins.forEach((q, i) => { q.g.position.y = q.y0 + Math.abs(Math.sin(t * 5 + i)) * 0.05; q.g.rotation.z = Math.sin(t * 5 + i) * 0.08; });
    const a = lerp(-0.35, 0.3, io(p));
    return { mundo: A, cam: [Math.sin(a) * 25, lerp(6.5, 4.5, p), Math.cos(a) * 25], olha: [-0.4, 2.5, 0], fov: 40 };
  }
  // costa
  const h = nivel(t > E.w_calma ? 0 : t); // calma: recomeça devagar abaixo
  let lv = h;
  if (t >= E.w_calma) lv = 10 * io(seg(t, E.w_calma + 0.3, E.w_fim - 0.3));
  mar.scale.y = Math.max(0.001, lv + 3); mar.position.y = (lv - 3) / 2 + 0.0; // base em y=-3
  barraY.scale.y = Math.max(0.01, lv); barraY.position.y = lv / 2;
  peixes.forEach((f) => { const u = t * 0.35 + f.i * 0.7; f.g.position.set(-8 + ((u * 3) % 14) , lv * (0.25 + 0.5 * hash(f.i)) , -1.5 + 3 * hash(f.i + 5)); f.g.visible = lv > 1.4; f.g.rotation.y = 0; });
  nuvens.forEach((n, i) => { n.position.x = -9 + ((i * 6 + t * 0.4) % 26); });
  const tarde = t >= E.w_calma ? seg(t, E.w_calma, E.w_fim) : 0;
  sol.position.set(lerp(-10, 12, tarde * 2 % 1 || 0), 14 + 5 * Math.sin(Math.PI * ((tarde * 2) % 1)), -3); sol.visible = t >= E.w_calma;
  KC.sol.position.set(sol.visible ? sol.position.x * 0.8 : 5, 12, 10);
  if (t < E.w_predio) { // tomada baixa, ao lado do prédio, o mar sobe
    const p = seg(t, E.w_mar, E.w_predio);
    return { mundo: C, cam: [lerp(0.6, 0.2, p), lerp(3.2, 6.0, io(p)), 21], olha: [-0.4, lerp(2.4, 5.2, io(p)), 0], fov: 36 };
  }
  if (t < E.w_cidade) { // o prédio de 20 andares
    const p = seg(t, E.w_predio, E.w_cidade);
    return { mundo: C, cam: [lerp(-0.2, -0.9, p), lerp(6.5, 9.0, io(p)), lerp(15, 12, p)], olha: [-1.0, lerp(5.2, 8.4, io(p)), 0], fov: 36 };
  }
  if (t < E.w_calma) { // cidade submersa
    const p = seg(t, E.w_cidade, E.w_calma);
    return { mundo: C, cam: [lerp(2.5, -5, io(p)), lerp(9, 7, p), lerp(26, 22, p)], olha: [lerp(-0.5, -4.5, io(p)), 3.5, 0], fov: 38 };
  }
  { const p = seg(t, E.w_calma, E.w_fim); // tempo passando
    return { mundo: C, cam: [lerp(0.5, -1.5, p), 6.5, 26], olha: [-1.0, 4.2, 0], fov: 40 }; }
}
function quadroFim(t) {
  const falando = { ...POSES.falando(t) };
  const aceno = mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9));
  ze.raiz.visible = true; zeFala(t, t > E.w_fim + 0.6 ? aceno : falando);
  return { mundo: S, cam: [0.2, 2.0, 10.0], olha: [0.1, 1.8, 0], fov: 36 };
}
const q0 = quadro; 
roda({
  quadro: (t) => (t >= E.w_fim ? (globo.rotation.y = t * 0.6, quadroFim(t)) : q0(t)),
  destaque: /gelo|antártida|noventa|quilômetros|sessenta|metros|prédio|vinte|andares|cidades|água|séculos|segue|curte/i,
  textos: {
    titulo: [0.25, E.w_gelo - 0.1, 'E SE O GELO<br><i>DERRETESSE?</i><small>e se...?</small>'],
    chips: [[E.w_gelo + 0.05, E.d_noventa - 0.1, '<b>🧊</b>ANTÁRTIDA: GELO DEMAIS'], [E.d_noventa + 0.05, E.w_mar - 0.1, '<b>📏</b>UNS 4 KM DE GROSSURA'],
      [E.w_mar + 0.05, E.d_sessenta - 0.1, '<b>🌊</b>TUDO VIRA ÁGUA'], [E.w_predio + 0.05, E.w_cidade - 0.1, '<b>🏢</b>20 ANDARES DE ÁGUA'],
      [E.w_cidade + 0.05, E.w_calma - 0.1, '<b>🏘️</b>CIDADES DA COSTA SUBMERSAS'], [E.w_calma + 0.05, E.w_fim - 0.1, '<b>⏳</b>MUITOS SÉCULOS']],
    grandes: [[E.d_noventa - 0.3, E.d_noventa + 2.0, () => `90%<small>de todo o gelo do planeta</small>`], [E.d_sessenta - 0.3, E.w_predio - 0.1, () => `+ 60 metros<small>de mar</small>`]],
    flash: [E.d_noventa, E.d_sessenta],
  },
});

// Como funciona por dentro: a geladeira. Tomadas casadas com os eventos de roteiro.yaml (E.*).
import { T, E, DUR, seg, lerp, io, oc, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda, v3, texCanvas } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';

const K = mundo({ ceu: '#f2dca6', hemi: ['#fff6e4', '#8a7a60', 1.1], sol: ['#fff1d6', 1.8, [4, 9, 8]], sombra: 7 });
const S = K.s;

// ── cozinha ──────────────────────────────────────────────────────────────
const piso = texCanvas(512, 512, (c, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? '#e9dcc0' : '#c9ab80'; c.fillRect(i * 64, j * 64, 64, 64); } });
piso.wrapS = piso.wrapT = T.RepeatWrapping; piso.repeat.set(5, 3);
add(new T.PlaneGeometry(20, 12), M('#fff', { map: piso, roughness: 0.5 }), [0, 0, 2], [1, 1, 1], [-Math.PI / 2, 0, 0], S);
const azul = texCanvas(512, 512, (c, w, h) => { c.fillStyle = '#f4e6bd'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d8c58e'; c.lineWidth = 4;
  for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, h); c.stroke(); c.beginPath(); c.moveTo(0, i * 64); c.lineTo(w, i * 64); c.stroke(); } });
azul.wrapS = azul.wrapT = T.RepeatWrapping; azul.repeat.set(4, 2.5);
add(new T.BoxGeometry(20, 8, 0.2), M('#fff', { map: azul }), [0, 4, -0.72], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(20, 0.18, 0.24), M('#8a6440'), [0, 0.09, -0.6], [1, 1, 1], [0, 0, 0], S);
// bancada à esquerda com fruteira
add(RB(2.0, 1.2, 0.8, 0.04), M('#a8703a'), [-2.7, 0.6, -0.1], [1, 1, 1], [0, 0, 0], S);
add(RB(2.1, 0.1, 0.9, 0.03), M('#e9e2d4'), [-2.7, 1.25, -0.1], [1, 1, 1], [0, 0, 0], S);
add(new T.CylinderGeometry(0.3, 0.2, 0.16, 24), M('#c0463c'), [-2.5, 1.38, -0.1], [1, 1, 1], [0, 0, 0], S);
[['#e03a2c', -2.58, 0.0], ['#f0b020', -2.4, 0.05], ['#7ab030', -2.5, -0.15]].forEach(([c, x, z]) => add(SPH(0.1, 16, 12), M(c), [x, 1.5, -0.1 + z], [1, 1, 1], [0, 0, 0], S));
// relógio de parede e janela
add(new T.CylinderGeometry(0.34, 0.34, 0.06, 32), M('#fffbe8'), [3.2, 3.6, -0.6], [1, 1, 1], [Math.PI / 2, 0, 0], S);
add(new T.TorusGeometry(0.34, 0.04, 8, 32), M('#c0463c'), [3.2, 3.6, -0.58], [1, 1, 1], [0, 0, 0], S);
const rH = add(new T.BoxGeometry(0.03, 0.18, 0.02), M('#222'), [3.2, 3.69, -0.55], [1, 1, 1], [0, 0, 0], S);
add(new T.PlaneGeometry(1.6, 1.4), new T.MeshBasicMaterial({ color: '#bfe3ff' }), [-2.7, 3.2, -0.6], [1, 1, 1], [0, 0, 0], S);
for (const [x, y, w, h] of [[-2.7, 3.92, 1.8, 0.12], [-2.7, 2.48, 1.8, 0.12], [-3.5, 3.2, 0.12, 1.5], [-1.9, 3.2, 0.12, 1.5], [-2.7, 3.2, 0.06, 1.4]])
  add(new T.BoxGeometry(w, h, 0.12), M('#8a6440'), [x, y, -0.58], [1, 1, 1], [0, 0, 0], S);

// ── geladeira (aberta na frente, para ver por dentro) ────────────────────
const G = grupo(S, [0, 0, 0]);
const BR = M('#eef3f6', { roughness: 0.45 }), INT = M('#dbe9f1', { roughness: 0.6 }), METAL = M('#b8c2c8', { metalness: 0.6, roughness: 0.35 });
const X0 = 0.85, Z0 = 0.45, YB = 0.2, YT = 3.4;
add(new T.BoxGeometry(2 * X0, YT - YB, 0.08), INT, [0, (YT + YB) / 2, -Z0 + 0.04], [1, 1, 1], [0, 0, 0], G);  // fundo
for (const sx of [-1, 1]) add(new T.BoxGeometry(0.1, YT - YB, 2 * Z0), BR, [sx * (X0 + 0.05 - 0.05), (YT + YB) / 2, 0], [1, 1, 1], [0, 0, 0], G);  // lados
add(new T.BoxGeometry(2 * X0 + 0.1, 0.1, 2 * Z0), BR, [0, YT + 0.05, 0], [1, 1, 1], [0, 0, 0], G);          // topo
add(new T.BoxGeometry(2 * X0 + 0.1, 0.1, 2 * Z0), BR, [0, YB - 0.05, 0], [1, 1, 1], [0, 0, 0], G);          // base
add(new T.BoxGeometry(2 * X0, 0.06, 2 * Z0 - 0.08), BR, [0, 1.12, 0.04], [1, 1, 1], [0, 0, 0], G);          // divisória
for (const sx of [-1, 1]) add(new T.CylinderGeometry(0.06, 0.08, 0.14, 12), M('#555'), [sx * 0.7, 0.07, 0.2], [1, 1, 1], [0, 0, 0], G); // pezinhos
// plaquinha "MÁQUINA" no pé do compartimento de baixo
add(new T.BoxGeometry(2 * X0, 0.04, 0.04), M('#c0463c'), [0, 1.17, Z0 - 0.02], [1, 1, 1], [0, 0, 0], G);
// prateleiras e comida
const vidro = M('#cfe8f2', { roughness: 0.1, transparent: true, opacity: 0.75 });
add(new T.BoxGeometry(1.6, 0.04, 0.8), vidro, [0, 1.62, 0.02], [1, 1, 1], [0, 0, 0], G);
add(new T.BoxGeometry(1.6, 0.04, 0.8), vidro, [0, 2.2, 0.02], [1, 1, 1], [0, 0, 0], G);
add(RB(1.4, 0.28, 0.7, 0.05), M('#9fd0b0', { transparent: true, opacity: 0.85 }), [0, 1.3, 0.03], [1, 1, 1], [0, 0, 0], G);   // gaveta de verduras
add(SPH(0.16, 16, 12), M('#6faa3a'), [-0.3, 1.5, 0.05], [1, 0.8, 1], [0, 0, 0], G); add(SPH(0.12, 16, 12), M('#e07a2a'), [0.1, 1.46, 0.0], [1, 1.3, 0.8], [0, 0, 0], G); add(SPH(0.11, 16, 12), M('#b03a6a'), [0.4, 1.45, 0.1], [1, 1, 1], [0, 0, 0], G);
// prateleira 1 (y 1.62): leite, ovos, queijo, maçãs
add(RB(0.22, 0.4, 0.22, 0.03), M('#ffffff'), [-0.55, 1.84, 0.1], [1, 1, 1], [0, 0, 0], G); add(RB(0.23, 0.1, 0.23, 0.02), M('#3f7fd0'), [-0.55, 2.0, 0.1], [1, 1, 1], [0, 0, 0], G);
add(RB(0.55, 0.12, 0.3, 0.04), M('#c8a870'), [0.05, 1.7, 0.05], [1, 1, 1], [0, 0, 0], G);
for (let i = 0; i < 4; i++) add(SPH(0.075, 12, 10), M('#f6efe0'), [-0.14 + i * 0.13, 1.8, 0.05], [1, 1.25, 1], [0, 0, 0], G);
add(new T.CylinderGeometry(0.19, 0.19, 0.2, 3), M('#f0c030'), [0.55, 1.75, 0.1], [1, 1, 1], [Math.PI / 2, 0, 0.3], G);
// prateleira 2 (y 2.2): garrafa, pote, melancia
add(new T.CylinderGeometry(0.1, 0.1, 0.5, 16), M('#3f9a5a', { roughness: 0.2 }), [-0.55, 2.47, 0.12], [1, 1, 1], [0, 0, 0], G); add(new T.CylinderGeometry(0.04, 0.05, 0.15, 12), M('#3f9a5a'), [-0.55, 2.78, 0.12], [1, 1, 1], [0, 0, 0], G);
add(new T.CylinderGeometry(0.17, 0.17, 0.2, 20), M('#f0e6d0'), [-0.1, 2.34, 0.1], [1, 1, 1], [0, 0, 0], G); add(new T.CylinderGeometry(0.18, 0.18, 0.05, 20), M('#c0463c'), [-0.1, 2.46, 0.1], [1, 1, 1], [0, 0, 0], G);
add(SPH(0.22, 20, 16), M('#3f8a4a'), [0.45, 2.45, 0.1], [1, 0.85, 1.1], [0, 0, 0], G);
// porta de cima, aberta
const portaPivo = grupo(G, [-X0 - 0.02, 0, Z0]);
add(RB(2 * X0 + 0.06, 2.3, 0.14, 0.05), BR, [X0 + 0.03, 2.27, 0.05], [1, 1, 1], [0, 0, 0], portaPivo);
add(RB(0.06, 0.8, 0.08, 0.02), METAL, [2 * X0 - 0.12, 2.1, 0.16], [1, 1, 1], [0, 0, 0], portaPivo);
add(RB(1.3, 0.05, 0.16, 0.02), vidro, [X0, 1.9, -0.06], [1, 1, 1], [0, 0, 0], portaPivo);
// luz de dentro
const luzDentro = new T.PointLight('#ffffff', 3.2, 6, 1.5); luzDentro.position.set(0, 3.1, 0.6); S.add(luzDentro);
const luzBaixo = new T.PointLight('#ffffff', 2.2, 4, 1.5); luzBaixo.position.set(0.1, 0.9, 0.8); S.add(luzBaixo);

// ── compressor ───────────────────────────────────────────────────────────
const comp = grupo(G, [-0.45, 0.5, -0.1]);
add(new T.CylinderGeometry(0.2, 0.22, 0.46, 28), M('#33383c', { roughness: 0.4, metalness: 0.4 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], comp);
add(SPH(0.2, 24, 12), M('#33383c', { roughness: 0.4, metalness: 0.4 }), [0, 0.23, 0], [1.05, 0.55, 1.05], [0, 0, 0], comp);
add(RB(0.2, 0.14, 0.12, 0.03), M('#c0463c'), [0.0, 0.1, 0.22], [1, 1, 1], [0, 0, 0], comp);
add(new T.CylinderGeometry(0.23, 0.23, 0.05, 28), METAL, [0, -0.2, 0], [1, 1, 1], [0, 0, 0], comp);

// ── tubulação: um circuito fechado ───────────────────────────────────────
const PTS = [
  [-0.45, 0.72, -0.1, 3], [-0.45, 1.0, -0.1, 3], [-0.45, 1.0, -0.38, 4],
  [0.7, 1.0, -0.38, 4], [0.7, 0.82, -0.38, 4], [-0.1, 0.82, -0.38, 4], [-0.1, 0.64, -0.38, 4], [0.7, 0.64, -0.38, 4],
  [0.7, 0.46, -0.38, 4], [-0.1, 0.46, -0.38, 4], [-0.1, 0.28, -0.38, 4], [0.7, 0.28, -0.38, 4],
  [0.8, 0.28, -0.38, 5], [0.8, 2.65, -0.38, 5],
  [-0.75, 2.65, -0.38, 6], [-0.75, 2.9, -0.38, 6], [0.75, 2.9, -0.38, 6], [0.75, 3.15, -0.38, 6], [-0.78, 3.15, -0.38, 6],
  [-0.8, 0.55, -0.38, 7], [-0.8, 0.55, -0.1, 7], [-0.65, 0.55, -0.1, 7], [-0.45, 0.72, -0.1, 0],
];
const P = PTS.map((p) => v3(p[0], p[1], p[2]));
const cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + P[i].distanceTo(P[i - 1]));
const TOTAL = cum[cum.length - 1];
const RAMPA = [[0, '#e8352a'], [0.26, '#e8352a'], [0.44, '#ff9a3c'], [0.5, '#ffb15a'], [0.58, '#6fd0ff'], [0.7, '#3fb4ff'], [0.88, '#7fd8ff'], [1, '#e8352a']];
const cor = (f) => { for (let i = 1; i < RAMPA.length; i++) if (f <= RAMPA[i][0]) { const a = RAMPA[i - 1], b = RAMPA[i];
  return new T.Color(a[1]).lerp(new T.Color(b[1]), (f - a[0]) / (b[0] - a[0] || 1)); } return new T.Color(RAMPA[RAMPA.length - 1][1]); };
const canos = [];
for (let i = 0; i < P.length - 1; i++) {
  const sec = PTS[i][3]; if (!sec) continue;
  const a = P[i], b = P[i + 1], d = b.clone().sub(a), L = d.length(), rr = sec === 5 ? 0.014 : 0.032;
  const mat = new T.MeshStandardMaterial({ color: cor((cum[i] + cum[i + 1]) / 2 / TOTAL), roughness: 0.35, metalness: 0.3, emissive: '#000' });
  const m = new T.Mesh(new T.CylinderGeometry(rr, rr, L, 12), mat); m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); m.castShadow = true; G.add(m);
  const j = new T.Mesh(new T.SphereGeometry(rr, 12, 10), mat); j.position.copy(a); G.add(j);
  canos.push({ mat, sec, base: mat.color.clone() });
}
// bolinhas de gás/líquido correndo pelo circuito
const bolas = [];
for (let i = 0; i < 64; i++) { const m = new T.Mesh(new T.SphereGeometry(0.05, 10, 8), new T.MeshBasicMaterial({ color: '#fff' })); G.add(m); bolas.push(m); }
function aponta(u) { u = ((u % TOTAL) + TOTAL) % TOTAL; let i = 1; while (i < cum.length - 1 && cum[i] < u) i++;
  const p = (u - cum[i - 1]) / (cum[i] - cum[i - 1] || 1); return P[i - 1].clone().lerp(P[i], p); }
function bolasAt(t, ligado) {
  bolas.forEach((m, i) => { const u = (i / bolas.length) * TOTAL + t * 0.9; const q = ((u % TOTAL) + TOTAL) % TOTAL / TOTAL;
    m.position.copy(aponta(u)); m.visible = ligado; m.material.color.copy(cor(q));
    const gas = q < 0.46 || q > 0.78; const s = gas ? 1.15 : q < 0.58 ? 0.9 : 0.6; m.scale.setScalar(s); });
}

// ── calor (laranja), neve (azul) ─────────────────────────────────────────
const ar = []; for (let i = 0; i < 26; i++) { const m = new T.Mesh(new T.SphereGeometry(0.07, 10, 8), new T.MeshBasicMaterial({ color: '#ff8a2a', transparent: true })); S.add(m); ar.push(m); }
function calor(t, modo, a, b) {
  const on = t >= a && t < b;
  ar.forEach((m, i) => { m.visible = on; if (!on) return; const f = ((t * 0.55 + i / ar.length) % 1), h = hash(i + 3), h2 = hash(i + 40);
    const orig = modo === 'dentro' ? v3(-0.6 + h * 1.2, 1.7 + h2 * 0.9, 0.2) : v3(-0.1 + h * 0.8, 0.3 + h2 * 0.7, -0.2);
    const dest = modo === 'dentro' ? v3(1.55 + h * 0.5, 3.0 + h2 * 0.5, 1.4) : v3(0.9 + h * 0.9, 1.9 + h2 * 0.6, 1.6);
    m.position.set(lerp(orig.x, dest.x, f) + 0.05 * Math.sin(t * 6 + i), lerp(orig.y, dest.y, f * f), lerp(orig.z, dest.z, f));
    m.material.opacity = Math.sin(f * Math.PI); m.scale.set(1, 1.5, 1); });
}
const neve = []; for (let i = 0; i < 28; i++) { const m = new T.Mesh(new T.SphereGeometry(0.035, 8, 6), new T.MeshBasicMaterial({ color: '#e8f8ff', transparent: true })); S.add(m); neve.push(m); }
function flocos(t, a, b) { const on = t >= a && t < b;
  neve.forEach((m, i) => { m.visible = on; if (!on) return; const f = ((t * 0.5 + i / neve.length) % 1);
    m.position.set(-0.7 + hash(i + 9) * 1.4 + 0.03 * Math.sin(t * 3 + i), lerp(2.6, 1.7, f), -0.3 + hash(i + 20) * 0.3); m.material.opacity = Math.sin(f * Math.PI); }); }

// ── Seu Zé ───────────────────────────────────────────────────────────────
const dummy = new T.Group();
const ze = pessoa(dummy, { ze: true, camisa: '#3f6fb0', escala: 0.85 });
S.add(ze.raiz);
function zeFala(t, x, z, ry, pose) {
  ze.raiz.visible = !(t >= E.w_comp && t < E.w_dentro); ze.raiz.position.set(x, 0, z); ze.raiz.rotation.set(0, ry, 0); ze.pose(pose); ze.rosto(t, { boca: fala(t) });
}

// ── câmera ───────────────────────────────────────────────────────────────
function quadro(t) {
  const aberta = io(seg(t, 0.4, 1.8)) * 1.75;
  portaPivo.rotation.y = -aberta;
  comp.position.x = -0.45 + 0.004 * Math.sin(t * 70); comp.position.y = 0.5 + 0.003 * Math.sin(t * 83);
  rH.rotation.z = -t * 0.1;
  // brilho dos trechos em foco
  const jan = { 3: [E.w_comp, E.w_grade], 4: [E.w_grade, E.w_tubo], 5: [E.w_tubo, E.d_gelo + 0.3], 6: [E.d_gelo + 0.3, E.w_fim], 7: [E.w_dentro, E.w_fim] };
  canos.forEach((c) => { const j = jan[c.sec]; const em = (j && t >= j[0] && t < j[1]) ? 0.5 + 0.35 * Math.sin(t * 8) : 0; c.mat.emissive.copy(c.base).multiplyScalar(em); });
  bolasAt(t, t >= E.w_comp - 0.05);
  calor(t, 'dentro', E.w_calor, E.w_comp);
  calor(t, 'grade', E.w_grade + 0.3, E.w_tubo);
  flocos(t, E.w_tubo + 0.5, E.w_dentro + 1.5);
  const falando = { ...POSES.falando(t) };
  const fala1 = mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9));
  if (t < E.w_calor) { // abertura: Seu Zé ao lado da geladeira, acenando
    zeFala(t, 1.3, 0.5, -0.3, mix(falando, POSES.aceno(t), seg(t, 0.2, 0.6) * (1 - seg(t, 1.9, 2.4))));
    const p = io(seg(t, 0, E.w_calor));
    return { mundo: S, cam: [lerp(1.2, 0.9, p), lerp(2.0, 1.9, p), lerp(11.8, 10.6, p)], olha: [0.55, 1.15, 0], fov: 36 };
  }
  if (t < E.w_comp) { // o calor sai de dentro
    zeFala(t, 1.3, 0.5, -0.5, mix(falando, POSES.aponta(t), seg(t, E.w_calor, E.w_calor + 0.6)));
    const p = io(seg(t, E.w_calor, E.w_comp));
    return { mundo: S, cam: [lerp(0.5, 0.7, p), lerp(2.0, 1.9, p), lerp(9.0, 8.4, p)], olha: [0.55, 1.45, 0], fov: 36 };
  }
  if (t < E.w_grade) { // compressor
    zeFala(t, 1.3, 0.5, -0.5, POSES.falando(t));
    const p = io(seg(t, E.w_comp, E.w_grade));
    return { mundo: S, cam: [lerp(-0.1, 0.1, p), lerp(1.2, 1.1, p), lerp(6.0, 5.4, p)], olha: [lerp(-0.2, 0.1, p), 0.75, 0], fov: 36 };
  }
  if (t < E.w_tubo) { // grade (condensador)
    zeFala(t, 1.3, 0.5, -0.5, POSES.falando(t));
    const p = io(seg(t, E.w_grade, E.w_tubo));
    return { mundo: S, cam: [lerp(0.1, 0.5, p), lerp(1.05, 1.05, p), lerp(5.4, 5.8, p)], olha: [lerp(0.1, 0.4, p), 0.65, 0], fov: 36 };
  }
  if (t < E.w_dentro) { // tubo fino, depois o evaporador gelado
    zeFala(t, 1.3, 0.5, -0.5, POSES.falando(t));
    const p = io(seg(t, E.w_tubo + 0.2, E.d_gelo + 0.4));
    return { mundo: S, cam: [lerp(0.8, 0.3, p), lerp(1.5, 2.55, p), lerp(7.4, 5.8, p)], olha: [lerp(0.7, 0.0, p), lerp(1.0, 2.3, p), 0], fov: 36 };
  }
  if (t < E.w_fim) { // o ciclo inteiro
    zeFala(t, 1.3, 0.5, -0.5, mix(falando, POSES.aponta(t), 0.8));
    const p = io(seg(t, E.w_dentro, E.w_fim));
    return { mundo: S, cam: [lerp(0.5, 0.8, p), lerp(1.9, 1.95, p), lerp(8.6, 10.0, p)], olha: [0.55, 1.35, 0], fov: 36 };
  }
  // fecho: Seu Zé acenando
  zeFala(t, 1.3, 0.5, -0.3, t > E.w_fim + 0.6 ? fala1 : falando);
  const k = io(seg(t, E.w_fim, E.w_fim + 0.8));
  return { mundo: S, cam: [lerp(0.8, 1.0, k), 2.0, lerp(10.0, 9.2, k)], olha: [0.6, lerp(1.35, 1.6, k), 0], fov: 36 };
}

const temp = (t) => lerp(22, 4, io(seg(t, E.w_dentro + 0.3, E.w_fim - 0.2)));
roda({
  quadro,
  destaque: /\d|calor|compressor|grade|morna|geladíssimo|ciclo|segue|curte|gás|frio|líquido/i,
  textos: {
    titulo: [0.25, E.w_calor - 0.1, 'COMO A GELADEIRA<br><i>GELA?</i><small>por dentro dela</small>'],
    chips: [[E.w_calor + 0.05, E.w_comp, '<b>1</b>TIRA O CALOR DE DENTRO'], [E.w_comp + 0.05, E.w_grade, '<b>2</b>COMPRESSOR: GÁS QUENTE'],
      [E.w_grade + 0.05, E.w_tubo, '<b>3</b>GRADE: ESFRIA O GÁS'], [E.w_tubo + 0.05, E.w_dentro, '<b>4</b>TUBO FINO: GELADÍSSIMO'],
      [E.w_dentro + 0.05, E.w_fim - 0.1, '<b>5</b>PUXA O CALOR E VOLTA']],
    medidores: [[E.w_dentro + 0.2, E.w_fim - 0.1, 'TEMPERATURA DA COMIDA', (t) => (temp(t) - 4) / 18, (t) => Math.round(temp(t)) + ' °C']],
    flash: [E.d_gelo],
  },
});

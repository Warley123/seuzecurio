// Por dentro: como a bússola acha o norte (agulha é ímã; a Terra é um ímã gigante; ímã/ferro perto engana).
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda, texCanvas } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';
import { chao, floresta, moitas, espalha } from '/motor3d/objetos.js';

const MB = (c, o = {}) => new T.MeshBasicMaterial({ color: c, ...o });
const VERM = '#e23a2a', AZ = '#3a7ae0';

const mostrador = texCanvas(512, 512, (c, w, h) => {
  c.fillStyle = '#f6efd8'; c.fillRect(0, 0, w, h); c.translate(w / 2, h / 2);
  c.strokeStyle = '#6a5a40'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 238, 0, 7); c.stroke();
  for (let i = 0; i < 72; i++) { c.save(); c.rotate((i / 72) * Math.PI * 2); c.lineWidth = i % 9 === 0 ? 5 : 2; c.beginPath(); c.moveTo(0, -238); c.lineTo(0, i % 9 === 0 ? -205 : -222); c.stroke(); c.restore(); }
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 74px Arial';
  [['N', 0, VERM], ['L', 1, '#3a3a3a'], ['S', 2, '#3a3a3a'], ['O', 3, '#3a3a3a']].forEach(([l, k, col]) => { c.save(); c.rotate(k * Math.PI / 2); c.translate(0, -158); c.fillStyle = col; c.fillText(l, 0, 0); c.restore(); });
});

function bussola(par, esc = 1) {
  const g = grupo(par); g.scale.setScalar(esc);
  add(new T.CylinderGeometry(1.75, 1.8, 0.34, 48), M('#2f5d3a', { roughness: 0.5 }), [0, 0.17, 0], [1, 1, 1], [0, 0, 0], g);
  add(new T.TorusGeometry(1.62, 0.1, 12, 48), M('#c8a04a', { metalness: 0.7, roughness: 0.3 }), [0, 0.36, 0], [1, 1, 1], [Math.PI / 2, 0, 0], g);
  const d = add(new T.CircleGeometry(1.55, 48), M('#ffffff', { map: mostrador, roughness: 0.6 }), [0, 0.36, 0], [1, 1, 1], [-Math.PI / 2, 0, 0], g); d.castShadow = false;
  // tampinha com argola
  add(RB(0.36, 0.12, 0.3, 0.04), M('#c8a04a', { metalness: 0.7, roughness: 0.3 }), [0, 0.15, 1.95], [1, 1, 1], [0, 0, 0], g);
  const ag = grupo(g, [0, 0.52, 0]);
  add(new T.ConeGeometry(0.2, 1.35, 4), M(VERM, { roughness: 0.4 }), [0, 0, -0.68], [1, 1, 0.45], [-Math.PI / 2, 0, 0], ag);
  add(new T.ConeGeometry(0.2, 1.35, 4), M('#f4f4f4', { roughness: 0.4 }), [0, 0, 0.68], [1, 1, 0.45], [Math.PI / 2, 0, 0], ag);
  add(SPH(0.11, 14, 10), M('#c8a04a', { metalness: 0.7, roughness: 0.3 }), [0, 0.06, 0], [1, 1, 1], [0, 0, 0], ag);
  return { g, ag };
}

// ── sala do Seu Zé ───────────────────────────────────────────────────────
const KS = mundo({ ceu: '#cfe9f2', hemi: ['#fff6e4', '#8a7a60', 1.1], sol: ['#fff1d6', 1.8, [4, 9, 8]], sombra: 7 });
const S = KS.s;
add(new T.PlaneGeometry(26, 14), M('#e4cf9f'), [0, 0, 2], [1, 1, 1], [-Math.PI / 2, 0, 0], S);
add(new T.BoxGeometry(26, 12, 0.2), M('#f0c27a'), [0, 6, -1.6], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(26, 0.2, 0.26), M('#8a6440'), [0, 0.1, -1.45], [1, 1, 1], [0, 0, 0], S);
const ze = pessoa(S, { ze: true, camisa: '#2f6a3a', escala: 0.9 });
function zeFala(t, pose) { ze.raiz.visible = true; ze.raiz.position.set(0.9, 0, 0.8); ze.raiz.rotation.set(0, -0.3, 0); ze.pose(pose); ze.rosto(t, { boca: fala(t) }); }
const mesa = grupo(S, [-0.95, 0, 1.0]);
add(new T.CylinderGeometry(0.62, 0.62, 0.08, 28), M('#8a6440'), [0, 0.95, 0], [1, 1, 1], [0, 0, 0], mesa);
add(new T.CylinderGeometry(0.07, 0.07, 0.95, 10), M('#6a4a30'), [0, 0.47, 0], [1, 1, 1], [0, 0, 0], mesa);
add(new T.CylinderGeometry(0.38, 0.38, 0.06, 20), M('#6a4a30'), [0, 0.03, 0], [1, 1, 1], [0, 0, 0], mesa);
const bS = bussola(mesa, 0.17); bS.g.position.set(0, 0.99, 0);

// ── bússola de perto (fundo claro) ───────────────────────────────────────
const KC = mundo({ ceu: '#8fc3d8', hemi: ['#fff6e4', '#7a8a8a', 1.15], sol: ['#fff1d6', 1.9, [3, 9, 6]], sombra: 6 });
const C = KC.s;
add(new T.PlaneGeometry(40, 40), M('#d9c08a'), [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0], C);
const bC = bussola(C, 1);
const campo = []; for (let i = 0; i < 6; i++) { const g = grupo(C); add(RB(0.1, 0.05, 1.1, 0.02), MB('#7ad0ff', { transparent: true, opacity: 0.9 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], g).castShadow = false;
  add(new T.ConeGeometry(0.22, 0.4, 3), MB('#7ad0ff', { transparent: true, opacity: 0.9 }), [0, 0, -0.7], [1, 0.4, 1], [-Math.PI / 2, 0, 0], g).castShadow = false; campo.push(g); }
const ima = grupo(C, [6, 0.55, 0]);
add(RB(2.2, 0.55, 0.7, 0.08), M(VERM), [-0.55, 0, 0], [0.5, 1, 1], [0, 0, 0], ima).position.x = -0.55;
add(RB(1.1, 0.55, 0.7, 0.08), M(VERM), [-0.55, 0, 0], [1, 1, 1], [0, 0, 0], ima);
add(RB(1.1, 0.55, 0.7, 0.08), M('#c8ccd4', { metalness: 0.5, roughness: 0.3 }), [0.55, 0, 0], [1, 1, 1], [0, 0, 0], ima);
ima.children[0].visible = false;

// ── a Terra, um ímã gigante ──────────────────────────────────────────────
const KT = mundo({ ceu: '#0a1230', hemi: ['#cfe0ff', '#1a2040', 1.0], sol: ['#fff1d6', 1.7, [5, 6, 9]], sombra: 6 });
const TT = KT.s;
const terraTx = texCanvas(512, 256, (c, w, h) => { c.fillStyle = '#2f7ad0'; c.fillRect(0, 0, w, h); const a = (n) => hash(n);
  for (let i = 0; i < 22; i++) { c.fillStyle = i % 3 ? '#4aa04a' : '#7ab04a'; c.beginPath(); c.ellipse(a(i) * w, 30 + a(i + 50) * (h - 60), 18 + a(i + 9) * 40, 10 + a(i + 3) * 22, a(i + 7) * 3, 0, 7); c.fill(); } });
const terra = grupo(TT);
const manto = add(SPH(1.5, 40, 30), M('#ffffff', { map: terraTx, transparent: true, opacity: 0.5, roughness: 0.7 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], terra); manto.castShadow = false;
add(SPH(1.0, 30, 22), M('#ff7a1a', { emissive: '#ff5a00', emissiveIntensity: 0.9, roughness: 0.4 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], terra).castShadow = false;
const redemoinho = []; for (let i = 0; i < 26; i++) redemoinho.push(add(SPH(0.09, 8, 6), MB(i % 2 ? '#ffd24a' : '#fff0a0'), [0, 0, 0], [1, 1, 1], [0, 0, 0], TT));
const barra = grupo(TT);
add(CAP(0.17, 0.7), M(VERM), [0, 0.55, 0], [1, 1, 1], [0, 0, 0], barra).castShadow = false;
add(CAP(0.17, 0.7), M(AZ), [0, -0.55, 0], [1, 1, 1], [0, 0, 0], barra).castShadow = false;
const linhas = grupo(TT);
for (let k = 0; k < 8; k++) { const psi = (k / 8) * Math.PI * 2; [3.0, 4.5, 6.2].forEach((L) => { const pts = [];
  for (let i = 0; i <= 60; i++) { const th = 0.18 + (i / 60) * (Math.PI - 0.36), r = L * Math.pow(Math.sin(th), 2); pts.push(new T.Vector3(r * Math.sin(th) * Math.cos(psi), r * Math.cos(th), r * Math.sin(th) * Math.sin(psi))); }
  add(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 60, 0.028, 5, false), MB('#7ad0ff', { transparent: true, opacity: 0.8 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], linhas).castShadow = false; }); }

// ── mata ─────────────────────────────────────────────────────────────────
const KW = mundo({ ceu: '#a8d8e8', hemi: ['#fff4e0', '#5a6a3a', 1.05], sol: ['#fff1d6', 2.0, [5, 9, 6]], nevoa: ['#b9dccc', 22, 60], sombra: 8 });
const W = KW.s;
chao(W, { tam: 80, rep: 14 });
floresta(W, espalha(26, { semente: 11, x: [-18, 18], z: [-34, -6], livre: (x, z) => Math.abs(x) < 2.2 && z > -9 }), { semente: 4 });
floresta(W, espalha(10, { semente: 12, x: [-14, 14], z: [2, 8], livre: (x, z) => Math.abs(x) < 5 }), { semente: 6 });
moitas(W, espalha(14, { semente: 13, x: [-7, 7], z: [-4, 3], livre: (x, z) => Math.abs(x) < 2 && Math.abs(z) < 2.5 }));
const toco = add(new T.CylinderGeometry(1.9, 2.1, 0.9, 24), M('#7a5a3a', { roughness: 0.95 }), [0, 0.45, 0], [1, 1, 1], [0, 0, 0], W);
add(new T.CylinderGeometry(1.7, 1.7, 0.03, 24), M('#c9a070'), [0, 0.91, 0], [1, 1, 1], [0, 0, 0], W);
const bW = bussola(W, 0.7); bW.g.position.set(0, 0.92, 0);

const sob = (a, b, t) => seg(t, a, b);
function quadro(t) {
  const falando = { ...POSES.falando(t) };
  const aponta = mix(falando, POSES.aponta(t), 0.6 + 0.4 * Math.sin(t * 1.2));
  ze.raiz.visible = false;
  // ───── gancho
  if (t < E.w_agulha) {
    zeFala(t, mix(falando, aponta, seg(t, 0.6, 1.2)));
    bS.ag.rotation.y = 0.8 * Math.sin(t * 2.2) * Math.exp(-0.2 * t);
    const p = io(seg(t, 0, E.w_agulha));
    return { mundo: S, cam: [lerp(0.2, 0.0, p), 2.0, lerp(10.4, 9.4, p)], olha: [-0.1, 1.6, 0], fov: 36 };
  }
  // ───── agulha: um ímã levinho, solta pra girar
  if (t < E.w_terra) {
    const u = t - E.w_agulha; bC.g.visible = true; ima.visible = false; campo.forEach((c) => (c.visible = false));
    bC.ag.rotation.y = 2.6 * Math.sin(u * 1.5) * Math.exp(-0.12 * u) + u * 0.4;
    bC.g.rotation.y = 0.5 * Math.sin(u * 0.7); bC.g.scale.setScalar(ob(seg(u, 0, 0.6)));
    const p = io(seg(t, E.w_agulha, E.w_terra));
    return { mundo: C, cam: [0, lerp(11.5, 10.5, p), lerp(7.0, 6.2, p)], olha: [0, 0.2, 0], fov: 42 };
  }
  // ───── a Terra é um ímã gigante
  if (t < E.w_gira) {
    const u = t - E.w_terra, ll = io(seg(t, E.d_ima, E.d_ima + 1.2));
    terra.rotation.y = u * 0.35; linhas.rotation.y = u * 0.12; linhas.scale.setScalar(Math.max(0.001, ll)); linhas.visible = ll > 0.01;
    barra.visible = true; barra.rotation.z = 0;
    redemoinho.forEach((s, i) => { const a = u * (1.2 + hash(i) * 1.4) + i * 2.4, b = u * (0.9 + hash(i + 3)) + i, r = 1.15 + 0.2 * hash(i + 7);
      s.position.set(Math.cos(a) * Math.cos(b) * r, Math.sin(b * 1.3) * r * 0.8, Math.sin(a) * Math.cos(b) * r); });
    const p = io(seg(t, E.w_terra, E.w_gira));
    return { mundo: TT, cam: [lerp(0.4, 0, p), lerp(0.8, 0.3, p), lerp(9.0, 15.5, p)], olha: [0, 0, 0], fov: 40 };
  }
  // ───── a agulha gira até o norte
  if (t < E.w_pilha) {
    const u = t - E.w_gira; bC.g.visible = true; ima.visible = false; bC.g.rotation.y = 0; bC.g.scale.setScalar(1);
    const q = Math.max(0, u - 0.4);
    bC.ag.rotation.y = 2.3 * Math.exp(-1.0 * q) * Math.cos(5.5 * q) + 0.012 * Math.sin(t * 7);
    campo.forEach((c, i) => { const f = ((t * 0.45 + i / 6) % 1); c.visible = true; c.position.set(-2.5 + i * 1.0, 0.4, lerp(-3.2, -4.8, 0) - 0 + 1.2 - f * 2.4 - 1.0); c.rotation.y = 0;
      c.children.forEach((m) => (m.material.opacity = 0.9 * Math.sin(f * Math.PI))); });
    const p = io(seg(t, E.w_gira, E.w_pilha));
    return { mundo: C, cam: [0, lerp(10.5, 11.0, p), lerp(6.2, 6.6, p)], olha: [0, 0.2, -0.6], fov: 42 };
  }
  // ───── sem pilha, até no meio da mata
  if (t < E.w_erra) {
    const u = t - E.w_pilha; bW.ag.rotation.y = 0.05 * Math.sin(t * 3.1) + 0.02 * Math.sin(t * 7.3);
    const p = io(seg(t, E.w_pilha, E.w_erra));
    return { mundo: W, cam: [lerp(-1.0, 0.8, p), lerp(5.0, 4.6, p), lerp(8.2, 7.4, p)], olha: [0, 0.9, 0], fov: 44 };
  }
  // ───── ímã perto faz a agulha errar
  if (t < E.w_fim) {
    const u = t - E.w_erra; bC.g.visible = true; bC.g.rotation.y = 0; bC.g.scale.setScalar(1); campo.forEach((c) => (c.visible = false)); ima.visible = true;
    const ent = io(seg(t, 20.6, 23.0)); const mx = lerp(6.2, 2.5, ent), mz = lerp(-0.6, -0.1, ent) + 0.04 * Math.sin(t * 6) * ent;
    ima.position.set(mx, 0.55, mz); ima.rotation.y = 0;
    const alvo = Math.atan2(-mx, -mz); const inf = io(seg(t, 21.2, 23.1));
    const wob = Math.sin(t * 9) * 0.25 * Math.exp(-3 * Math.max(0, t - 23.1)) * inf + 0.03 * Math.sin(t * 5);
    bC.ag.rotation.y = lerp(0.012 * Math.sin(t * 7), alvo, inf) + wob * 1.0;
    if (t > E.x_erra) bC.g.position.x = 0.04 * Math.sin(t * 50) * Math.exp(-6 * (t - E.x_erra)); else bC.g.position.x = 0;
    const p = io(seg(t, E.w_erra, E.w_fim));
    return { mundo: C, cam: [lerp(0.0, 1.0, p), lerp(11.0, 11.5, p), lerp(6.4, 6.8, p)], olha: [lerp(0, 1.0, p), 0.2, -0.2], fov: 44 };
  }
  // ───── fecho
  zeFala(t, t > E.w_fim + 0.6 ? mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9)) : falando);
  bS.ag.rotation.y = 0.05 * Math.sin(t * 3);
  return { mundo: S, cam: [0.2, 2.0, 9.8], olha: [0.0, 1.7, 0], fov: 36 };
}

roda({
  quadro,
  destaque: /bússola|norte|ímã|agulha|terra|ferro|gigante|pilha|mata|errar|segue|curte|cuidado/i,
  textos: {
    titulo: [0.25, E.w_agulha - 0.1, 'COMO A BÚSSOLA<br><i>ACHA O NORTE?</i><small>por dentro dela</small>'],
    chips: [[E.w_agulha + 0.05, E.w_terra - 0.1, '<b>🧲</b>A AGULHA É UM ÍMÃ'], [E.w_terra + 0.05, E.w_gira - 0.1, '<b>🌍</b>A TERRA É UM ÍMÃ GIGANTE'],
      [E.w_gira + 0.05, E.w_pilha - 0.1, '<b>⬆️</b>O ÍMÃ PUXA A AGULHA PRO NORTE'], [E.w_pilha + 0.05, E.w_erra - 0.1, '<b>🔋</b>SEM PILHA, ATÉ NA MATA'],
      [E.w_erra + 0.05, E.w_fim - 0.1, '<b>⚠️</b>ÍMÃ PERTO: AGULHA ERRA']],
    grandes: [], flash: [E.d_ima, E.d_norte, E.x_erra],
  },
});

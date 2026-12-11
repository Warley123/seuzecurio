// E se a Terra parasse de girar? Tomadas casadas com E.*.
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda, v3, texCanvas } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';
import { casinha } from '/motor3d/objetos.js';

// ── textura da Terra ─────────────────────────────────────────────────────
const tex = texCanvas(1024, 512, (c, w, h) => {
  c.fillStyle = '#2a73c4'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#4ea23c';
  const bl = [[200, 150, 110, 70], [260, 330, 60, 90], [520, 140, 70, 60], [560, 280, 70, 100], [720, 150, 140, 70], [830, 360, 50, 35], [330, 90, 60, 30]];
  for (const [x, y, rx, ry] of bl) for (let k = 0; k < 14; k++) { c.beginPath(); c.ellipse(x + (hash(k + x) - 0.5) * rx, y + (hash(k + y) - 0.5) * ry, rx * 0.5 * (0.5 + hash(k)), ry * 0.5 * (0.5 + hash(k + 3)), 0, 0, 6.3); c.fill(); }
  c.fillStyle = '#f4f8ff'; c.fillRect(0, 0, w, 22); c.fillRect(0, h - 22, w, 22);
});
const terraMat = () => M('#ffffff', { map: tex, roughness: 0.8 });

// ── mundo 1: sala do Seu Zé ──────────────────────────────────────────────
const KS = mundo({ ceu: '#f2dca6', hemi: ['#fff6e4', '#8a7a60', 1.1], sol: ['#fff1d6', 1.8, [4, 9, 8]], sombra: 7 });
const S = KS.s;
const piso = texCanvas(512, 512, (c) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? '#e9dcc0' : '#c9ab80'; c.fillRect(i * 64, j * 64, 64, 64); } });
piso.wrapS = piso.wrapT = T.RepeatWrapping; piso.repeat.set(5, 3);
add(new T.PlaneGeometry(22, 12), M('#fff', { map: piso, roughness: 0.5 }), [0, 0, 2], [1, 1, 1], [-Math.PI / 2, 0, 0], S);
add(new T.BoxGeometry(22, 10, 0.2), M('#a9d9ea'), [0, 5, -1.6], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(22, 0.18, 0.24), M('#8a6440'), [0, 0.09, -1.45], [1, 1, 1], [0, 0, 0], S);
const globoS = add(SPH(0.65, 40, 28), terraMat(), [-0.62, 2.3, 0.3], [1, 1, 1], [0.2, 0, 0.41], S);
add(new T.CylinderGeometry(0.04, 0.2, 1.4, 12), M('#6a4426'), [-0.62, 1.0, 0.3], [1, 1, 1], [0, 0, 0], S);
const ze = pessoa(S, { ze: true, camisa: '#3f6fb0', escala: 0.9 });
function zeFala(t, pose) { ze.raiz.position.set(0.95, 0, 0.8); ze.raiz.rotation.set(0, -0.35, 0); ze.pose(pose); ze.rosto(t, { boca: fala(t) }); }

// ── mundo 2: espaço ──────────────────────────────────────────────────────
const KP = mundo({ ceu: '#050a1c', hemi: ['#6a7a9a', '#101828', 0.28], sol: ['#fff4dc', 2.6, [-6, 2.2, 0]], sombra: 6 });
const SP = KP.s;
for (let i = 0; i < 160; i++) { const a = hash(i) * 6.28, b = (hash(i + 7) - 0.5) * 2.6, rr = 14 + hash(i + 3) * 6;
  add(SPH(0.03 + hash(i + 9) * 0.04, 6, 5), new T.MeshBasicMaterial({ color: '#fff' }), [Math.cos(a) * rr * 0.6, 2.2 + b * 6, -10 - hash(i + 4) * 8], [1, 1, 1], [0, 0, 0], SP); }
const terra = add(SPH(1.1, 56, 40), terraMat(), [0, 2.3, 0], [1, 1, 1], [0, 0, 0.41], SP);
const marca = add(SPH(0.07, 12, 10), new T.MeshBasicMaterial({ color: '#ff2a2a' }), [0, 0, 0], [1, 1, 1], [0, 0, 0], SP);
const solM = add(SPH(0.6, 28, 20), new T.MeshBasicMaterial({ color: '#ffd23a' }), [-3.8, 2.3, 0], [1, 1, 1], [0, 0, 0], SP);
const halo = add(SPH(0.85, 28, 20), new T.MeshBasicMaterial({ color: '#ffb020', transparent: true, opacity: 0.25 }), [-3.8, 2.3, 0], [1, 1, 1], [0, 0, 0], SP);

// ── mundo 3: cidade ao ar livre ──────────────────────────────────────────
const KG = mundo({ ceu: '#8fc8f0', hemi: ['#fff6e4', '#5a7a3a', 1.1], sol: ['#fff1d6', 2.0, [4, 9, 8]], sombra: 9 });
const G = KG.s;
add(new T.PlaneGeometry(60, 40), M('#6ab04a', { roughness: 1 }), [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0], G);
add(new T.PlaneGeometry(60, 1.6), M('#6b6b70', { roughness: 0.9 }), [0, 0.01, 1.7], [1, 1, 1], [-Math.PI / 2, 0, 0], G);
function arvore(par, x, z, s = 1) { const g = grupo(par, [x, 0, z]); g.scale.setScalar(s);
  add(new T.CylinderGeometry(0.1, 0.13, 0.8, 10), M('#7a4f28'), [0, 0.4, 0], [1, 1, 1], [0, 0, 0], g);
  add(new T.ConeGeometry(0.55, 1.2, 12), M('#2f8a3a'), [0, 1.3, 0], [1, 1, 1], [0, 0, 0], g); add(new T.ConeGeometry(0.42, 0.9, 12), M('#37a044'), [0, 1.85, 0], [1, 1, 1], [0, 0, 0], g); return g; }
const coisas = []; // { g, x0, z0, vel, giro, atraso }
const cores = ['#f2d6a0', '#f0b0a0', '#a8d0f0', '#f6e08a'];
function cidade(lista) { const out = [];
  for (let i = 0; i < 4; i++) { const h = casinha(G, [0, 0, 0], 1.0 + 0.15 * (i % 2), cores[i]).g; out.push({ g: h, x0: lista[i], z0: -0.6 - (i % 2) * 0.5, h: true }); }
  for (const [x, z, s] of [[-2.4, -0.3, 1], [-0.6, -0.9, 0.9], [1.2, -0.2, 1.1], [2.5, -0.8, 1]]) out.push({ g: arvore(G, 0, 0, s), x0: x, z0: z, h: false });
  return out; }
const grupoA = cidade([-2.2, -0.6, 1.1, 2.4]);
const grupoB = cidade([-1.8, -0.4, 1.0, 2.2]);
const vento = []; for (let i = 0; i < 26; i++) vento.push(add(new T.BoxGeometry(1.4, 0.03, 0.03), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], G));
const detr = []; for (let i = 0; i < 20; i++) detr.push(add(RB(0.2 + hash(i) * 0.15, 0.12, 0.15, 0.02), M(['#a8703a', '#e0d0b0', '#c0463c'][i % 3]), [0, 0, 0], [1, 1, 1], [0, 0, 0], G));
const agua = add(new T.BoxGeometry(34, 2.4, 14), M('#2f86c8', { transparent: true, opacity: 0.86, roughness: 0.15 }), [0, 0, 0.5], [1, 1, 1], [0, 0, 0], G);
const espuma = add(new T.BoxGeometry(0.6, 2.7, 14), M('#e8f6ff', { roughness: 0.4 }), [0, 0, 0.5], [1, 1, 1], [0, 0, 0], G);
const ze2 = null;

function voa(o, t, t0, v, k) { // objeto levado para o leste (direita) depois de t0
  const dt = Math.max(0, t - t0 - (o.atraso || 0)); const x = o.x0 + v * Math.pow(dt, 1.8), y = dt > 0 ? Math.abs(Math.sin(dt * 4 + o.x0)) * Math.min(1.2, dt * 1.5) * 0.7 : 0;
  o.g.position.set(x, y, o.z0); o.g.rotation.set(0, 0, -Math.min(dt, 2) * k * (o.x0 > 0 ? 1.2 : 1)); }

function quadro(t) {
  const falando = { ...POSES.falando(t) };
  const aceno = mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9));
  globoS.rotation.y = t * 0.8;
  if (t < E.w_giro) {
    zeFala(t, mix(falando, POSES.aponta(t), seg(t, 0.5, 1.0)));
    const p = io(seg(t, 0, E.w_giro));
    return { mundo: S, cam: [lerp(0.3, 0.2, p), 2.0, lerp(10.8, 9.6, p)], olha: [0.1, 1.7, 0], fov: 36 };
  }
  if (t < E.w_para) { // a Terra girando
    terra.rotation.y = t * 1.1; const a = terra.rotation.y;
    marca.position.set(Math.sin(a) * 1.1, 2.3, Math.cos(a) * 1.1).add(v3(0, 0, 0)); marca.visible = Math.cos(a) > 0.1;
    // marca no equador (inclinação da Terra desprezada na marca)
    marca.position.y = 2.3 - 0.0;
    solM.visible = halo.visible = false; KP.sol.position.set(-6, 3.2, 6); KP.sol.target.position.set(0, 2.3, 0);
    const p = io(seg(t, E.w_giro, E.w_para));
    return { mundo: SP, cam: [0, 2.3, lerp(12.0, 10.0, p)], olha: [0, 2.3, 0], fov: 36 };
  }
  if (t < E.w_dia - 0.0 && t < E.w_vento) { // para de repente: tudo voa
    const t0 = E.w_para + 0.35;
    grupoA.forEach((o, i) => { o.atraso = (i % 4) * 0.12; voa(o, t, t0, 2.2, 1.4); o.g.visible = true; });
    grupoB.forEach((o) => { o.g.visible = false; });
    agua.visible = espuma.visible = false;
    vento.forEach((m, i) => { const f = ((t * 3.0 + hash(i) * 4) % 1); m.visible = t > t0; m.position.set(lerp(-4.5, 4.5, f), 0.4 + hash(i + 2) * 3, -0.5 + hash(i + 5) * 2); m.scale.x = 0.8 + hash(i); m.material.opacity = t > t0 ? 0.8 : 0; });
    detr.forEach((m, i) => { const f = ((t - t0) * 0.7 + hash(i) * 3) % 1; m.visible = t > t0; m.position.set(lerp(-4, 5, f), 0.3 + Math.abs(Math.sin(f * 9 + i)) * 1.6, -0.2 + hash(i + 6) * 1.2); m.rotation.set(f * 8, f * 6, f * 5); });
    const sh = t > t0 && t < t0 + 1.2 ? 0.05 * Math.sin(t * 60) : 0;
    return { mundo: G, cam: [sh, 2.4 + sh, 12.0], olha: [0, 1.2, 0], fov: 36 };
  }
  if (t < E.w_dia) { // oceanos invadem
    const t0 = E.w_vento;
    grupoA.forEach((o) => { o.g.visible = false; });
    grupoB.forEach((o) => { o.g.visible = true; const f = io(seg(t, t0, t0 + 3.6)); const front = lerp(-14, 7, f); const passou = front - o.x0;
      const sob = seg(passou, 0, 1.4); o.g.position.set(o.x0 + Math.max(0, sob) * 2.2 + (sob > 0 ? 0.3 * (t - t0) : 0), sob * 0.5, o.z0); o.g.rotation.set(0, 0, -sob * (o.h ? 1.0 : 1.3)); });
    const f = io(seg(t, t0, t0 + 3.6)), front = lerp(-14, 7, f);
    agua.visible = espuma.visible = true; agua.position.set(front - 17, 0.2 + 0.08 * Math.sin(t * 5), 0.5); espuma.position.set(front - 0.3, 0.2, 0.5);
    agua.position.y = lerp(-0.5, 0.45, seg(t, t0, t0 + 1)) + 0.08 * Math.sin(t * 5);
    vento.forEach((m, i) => { const ff = ((t * 3.0 + hash(i) * 4) % 1); m.visible = true; m.position.set(lerp(-4.5, 4.5, ff), 0.4 + hash(i + 2) * 3, -0.5 + hash(i + 5) * 2); });
    detr.forEach((m, i) => { const ff = ((t - t0) * 0.7 + hash(i) * 3) % 1; m.visible = true; m.position.set(lerp(-4, 5, ff), 0.3 + Math.abs(Math.sin(ff * 9 + i)) * 1.6, -0.2 + hash(i + 6) * 1.2); m.rotation.set(ff * 8, ff * 6, ff * 5); });
    return { mundo: G, cam: [0, 2.3, 12.0], olha: [0, 1.2, 0], fov: 36 };
  }
  if (t < E.w_bem) { // dia enorme: a luz do Sol dá a volta bem devagar
    terra.rotation.y = 0.4;
    const u = io(seg(t, E.w_dia + 0.5, E.w_bem - 0.4)); const th = u * Math.PI;
    const sx = -3.8 * Math.cos(th), sz = -3.8 * Math.sin(th);
    solM.visible = halo.visible = true; solM.position.set(sx, 2.3, sz); halo.position.copy(solM.position);
    KP.sol.position.set(sx, 2.8, sz); KP.sol.target.position.set(0, 2.3, 0); marca.visible = false;
    const p = io(seg(t, E.w_dia, E.w_bem));
    return { mundo: SP, cam: [0, 2.4, lerp(12.5, 11.0, p)], olha: [0, 2.3, 0], fov: 36 };
  }
  if (t < E.w_fim) { // ainda bem
    zeFala(t, mix(falando, POSES.aponta(t), 0.5));
    const p = io(seg(t, E.w_bem, E.w_fim));
    return { mundo: S, cam: [lerp(0.3, 0.2, p), 2.0, lerp(9.6, 10.4, p)], olha: [0.1, 1.7, 0], fov: 36 };
  }
  zeFala(t, t > E.w_fim + 0.6 ? aceno : falando);
  return { mundo: S, cam: [0.2, 2.0, 10.0], olha: [0.1, 1.8, 0], fov: 36 };
}

roda({
  quadro,
  destaque: /terra|girar|gira|mil|seiscentos|quilômetros|ar|mar|leste|ventos|oceanos|seis|meses|sol|noite|segue|curte/i,
  textos: {
    titulo: [0.25, E.w_giro - 0.1, 'E SE A TERRA<br><i>PARASSE?</i><small>de girar</small>'],
    chips: [[E.w_giro + 0.05, E.w_para, '<b>🌍</b>GIRA RÁPIDO DEMAIS'], [E.w_para + 0.05, E.w_vento, '<b>💨</b>TUDO VOARIA PARA O LESTE'],
      [E.w_vento + 0.05, E.w_dia, '<b>🌊</b>OS OCEANOS INVADEM'], [E.w_dia + 0.05, E.d_meses - 0.4, '<b>⏳</b>O DIA FICARIA ENORME'],
      [E.d_meses - 0.4, E.w_bem - 0.1, '<b>☀️</b>6 MESES DE SOL, 6 DE NOITE'], [E.w_bem + 0.05, E.w_fim - 0.1, '<b>😅</b>AINDA BEM QUE GIRA']],
    grandes: [[E.d_vel - 0.3, E.w_para - 0.1, () => `+1.600<small>km/h no Equador</small>`]],
    flash: [E.d_vel, E.w_para + 0.3],
  },
});

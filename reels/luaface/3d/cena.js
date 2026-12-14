// Você sabia? A Lua mostra sempre o mesmo lado (gira uma vez a cada volta, ~27 dias). Tomadas casadas com E.*.
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda, v3, texCanvas } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';

// textura da Lua: lado de cá em u=0.25 (de frente para +z), lado escondido em u=0.75
function texLua(marca) {
  return texCanvas(1024, 512, (c, w, h) => {
    c.fillStyle = '#c9c6c0'; c.fillRect(0, 0, w, h);
    const mancha = (u, v, rx, ry, cor, a = 1) => { c.save(); c.globalAlpha = a; c.fillStyle = cor; c.beginPath(); c.ellipse(u * w, v * h, rx, ry, 0, 0, 7); c.fill(); c.restore(); };
    for (const [u, v, rx, ry] of [[0.2, 0.38, 70, 55], [0.27, 0.32, 60, 45], [0.31, 0.45, 55, 40], [0.24, 0.55, 50, 38], [0.19, 0.62, 38, 28], [0.3, 0.6, 30, 24], [0.35, 0.36, 28, 22]]) mancha(u, v, rx, ry, '#8d8b88', 0.9);
    for (let i = 0; i < 260; i++) { const u = hash(i * 2) , v = 0.1 + 0.8 * hash(i * 2 + 1), r = 3 + hash(i + 40) * 14;
      const lado = u > 0.5 && u < 1 ? 1.0 : 0.6; if (hash(i + 9) > lado) continue;
      c.strokeStyle = 'rgba(70,68,66,0.55)'; c.lineWidth = 2; c.beginPath(); c.ellipse(u * w, v * h, r, r * 0.8, 0, 0, 7); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.18)'; c.beginPath(); c.ellipse(u * w - 1, v * h - 1, r * 0.8, r * 0.6, 0, 0, 7); c.fill(); }
    for (const [u, v, rx, ry] of [[0.69, 0.55, 40, 30], [0.83, 0.3, 30, 22]]) mancha(u, v, rx, ry, '#8d8b88', 0.8);
    if (marca) { mancha(0.25, 0.5, 34, 34, '#ffffff'); mancha(0.25, 0.5, 26, 26, '#e0342f'); }
  });
}
function lua(par, r, marca) {
  return add(SPH(r, 64, 48), M('#ffffff', { map: texLua(marca), roughness: 0.95 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], par);
}
function estrelas(par, n = 500, R = 60) {
  const g = new T.BufferGeometry(), p = [];
  for (let i = 0; i < n; i++) { const a = hash(i) * 6.283, b = Math.acos(2 * hash(i + 300) - 1); p.push(R * Math.sin(b) * Math.cos(a), Math.abs(R * Math.cos(b)) * 0.8 + 1, -Math.abs(R * Math.sin(b) * Math.sin(a)) - 6); }
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  par.add(new T.Points(g, new T.PointsMaterial({ color: '#ffffff', size: 0.22, sizeAttenuation: true })));
}

// ── mundo 1: noite, Seu Zé olhando a Lua ───────────────────────────────
const KN = mundo({ ceu: '#0a1430', hemi: ['#9fb4e8', '#1e2a1e', 0.9], sol: ['#cfd8ff', 1.2, [3, 6, 8]], sombra: 7 });
const S = KN.s;
estrelas(S, 400, 40);
const chao = add(new T.PlaneGeometry(40, 20), M('#2f4a2a'), [0, 0, 2], [1, 1, 1], [-Math.PI / 2, 0, 0], S);
for (const [x, z, s] of [[-3.6, -2, 1.3], [3.8, -3, 1.6], [-5.5, -5, 1.2], [5.6, -1, 1]]) { // moitas de fundo
  add(SPH(0.8 * s, 20, 14), M('#244a2c'), [x, 0.4 * s, z], [1.3, 0.8, 1], [0, 0, 0], S); }
const luaGrande = lua(S, 0.95, false); luaGrande.position.set(1.25, 3.45, -3.5);
const halo = add(SPH(1.25, 32, 24), new T.MeshBasicMaterial({ color: '#cfe0ff', transparent: true, opacity: 0.12, depthWrite: false }), [1.25, 3.45, -3.55], [1, 1, 1], [0, 0, 0], S); halo.castShadow = false;
const ze = pessoa(S, { ze: true, camisa: '#3f6fb0', escala: 0.9 });

// ── mundo 2: espaço ─────────────────────────────────────────────────────
const KP = mundo({ ceu: '#050818', hemi: ['#6a7aa8', '#10142a', 0.55], sol: ['#fff4e0', 2.6, [9, 2, 4]], sombra: 5 });
const P = KP.s;
estrelas(P, 600, 50);
const terraTex = texCanvas(512, 256, (c, w, h) => { c.fillStyle = '#2f7fd0'; c.fillRect(0, 0, w, h); c.fillStyle = '#3f9a4a';
  for (const [u, v, rx, ry] of [[0.22, 0.35, 60, 50], [0.3, 0.62, 30, 50], [0.58, 0.4, 50, 44], [0.7, 0.35, 70, 36], [0.82, 0.68, 36, 22]]) { c.beginPath(); c.ellipse(u * w, v * h, rx, ry, 0.3, 0, 7); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,0.7)'; for (let i = 0; i < 22; i++) { c.beginPath(); c.ellipse(hash(i) * w, hash(i + 7) * h, 26, 6, 0, 0, 7); c.fill(); } });
const terra = add(SPH(0.6, 48, 36), M('#fff', { map: terraTex, roughness: 0.7 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], P);
const RO = 1.6;
const anel = add(new T.TorusGeometry(RO, 0.012, 8, 120), new T.MeshBasicMaterial({ color: '#8fb4ff', transparent: true, opacity: 0.6 }), [0, 0, 0], [1, 1, 1], [Math.PI / 2, 0, 0], P); anel.castShadow = false;
const luaO = grupo(P); const luaP = lua(luaO, 0.34, true);
add(SPH(0.09, 16, 12), new T.MeshBasicMaterial({ color: '#ff3b30' }), [0, 0, 0.34], [1, 1, 1], [0, 0, 0], luaO).castShadow = false;
const fio = add(new T.BoxGeometry(1, 0.025, 0.025), new T.MeshBasicMaterial({ color: '#ffd84a' }), [0, 0, 0], [1, 1, 1], [0, 0, 0], P); fio.castShadow = false;
const luaG = lua(P, 0.92, false); luaG.position.set(0, 0.1, 0);
const halo2 = add(SPH(1.08, 32, 24), new T.MeshBasicMaterial({ color: '#9fb4ff', transparent: true, opacity: 0.0, depthWrite: false }), [0, 0.1, 0], [1, 1, 1], [0, 0, 0], P); halo2.castShadow = false;

function quadro(t) {
  const falando = { ...POSES.falando(t) };
  const aceno = mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9));
  const zeNoite = (pose, cam) => { ze.raiz.position.set(0.3, 0, 0.8); ze.raiz.rotation.set(0, -0.15, 0); ze.pose(pose); ze.rosto(t, { boca: fala(t) }); return cam; };
  if (t < E.w_orbita) {
    const p = io(seg(t, 0, E.w_orbita));
    ze.raiz.visible = true;
    return zeNoite(mix(falando, POSES.aponta(t), seg(t, 0.5, 1.2)), { mundo: S, cam: [0.2, 2.0, lerp(10.8, 9.6, p)], olha: [0.1, 2.0, 0], fov: 36 });
  }
  if (t < E.w_outro) {
    const a = (t - E.w_orbita) * 2 * Math.PI / 5.2 + 0.4;
    luaO.position.set(RO * Math.cos(a), 0, RO * Math.sin(a)); luaO.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a));
    luaO.visible = true; terra.visible = true; terra.rotation.y = t * 0.5; anel.visible = true; luaG.visible = false; halo2.material.opacity = 0;
    const ang = Math.atan2(luaO.position.z, luaO.position.x);
    fio.visible = t > E.w_mesmo; fio.position.set(luaO.position.x / 2, 0, luaO.position.z / 2); fio.rotation.y = -ang; fio.scale.x = RO - 0.3;
    KP.sol.position.set(9, 2, 4);
    const p = io(seg(t, E.w_orbita, E.w_outro));
    return { mundo: P, cam: [0, lerp(7.8, 8.6, p), lerp(7.4, 8.0, p)], olha: [0, -1.5, 0.2], fov: 38 };
  }
  // lado escondido de perto
  luaO.visible = false; terra.visible = false; anel.visible = false; fio.visible = false; luaG.visible = true;
  const giro = Math.PI * io(seg(t, E.w_outro + 0.3, E.w_outro + 3.2));
  luaG.rotation.y = t < E.w_fim ? giro + 0.06 * Math.sin(t) : Math.PI + 0.1 * Math.sin(t * 0.8);
  const clar = io(seg(t, E.w_escuro, E.w_escuro + 1.4));
  KP.sol.position.set(lerp(9, 1.5, clar), 2.2, lerp(2, 9, clar));
  halo2.material.opacity = 0.12 * clar;
  if (t >= E.w_fim) { // fecho: volta para a noite com o Seu Zé
    ze.raiz.visible = true; luaGrande.rotation.y = 0;
    return zeNoite(t > E.w_fim + 0.6 ? aceno : falando, { mundo: S, cam: [0.2, 2.0, 9.8], olha: [0.1, 2.0, 0], fov: 36 });
  }
  const p = io(seg(t, E.w_outro, E.w_fim));
  return { mundo: P, cam: [0, 0.5, lerp(5.6, 4.9, p)], olha: [0, 0.1, 0], fov: 38 };
}

roda({
  quadro,
  destaque: /lua|lado|vinte|sete|dias|mesmo|sonda|escuro|escondido|segue|curte|cinquenta|nove/i,
  textos: {
    titulo: [0.25, E.w_orbita - 0.1, 'A LUA MOSTRA<br><i>SEMPRE O MESMO LADO</i><small>você sabia?</small>'],
    chips: [[E.w_orbita + 0.05, 5.3, '<b>🌍</b>GIRA EM VOLTA DA TERRA'], [5.3, E.w_orbita + 3.95, '<b>🔄</b>E EM SI MESMA'],
      [7.2, E.d_27 - 0.1, '<b>⏱</b>AS DUAS VOLTAS: O MESMO TEMPO'],
      [E.w_mesmo + 0.05, E.w_outro - 0.1, '<b>👀</b>SEMPRE O MESMO ROSTO'],
      [E.w_outro + 0.05, E.d_1959 - 0.1, '<b>🌙</b>O OUTRO LADO EXISTE'], [E.w_escuro + 0.05, E.w_fim - 0.1, '<b>☀️</b>NÃO É ESCURO, É ESCONDIDO']],
    grandes: [[E.d_27 - 0.1, E.w_mesmo - 0.1, () => '27<small>dias nas duas voltas</small>'],
      [E.d_1959 - 0.1, E.w_escuro - 0.1, () => '1959<small>primeira vez visto por uma sonda</small>']],
    flash: [E.d_27, E.d_1959],
  },
});

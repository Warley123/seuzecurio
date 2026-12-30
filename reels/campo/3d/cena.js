// E se a Terra perdesse o campo magnético? (escudo, partículas do Sol, bússola e aves, satélites, o ar protege)
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda, texCanvas } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';
const MB = (c, o = {}) => new T.MeshBasicMaterial({ color: c, ...o });

// sala do Seu Zé
const KS = mundo({ ceu: '#cfe9f2', hemi: ['#fff6e4', '#8a7a60', 1.1], sol: ['#fff1d6', 1.8, [4, 9, 8]], sombra: 7 });
const S = KS.s;
add(new T.PlaneGeometry(26, 14), M('#e4cf9f'), [0, 0, 2], [1, 1, 1], [-Math.PI / 2, 0, 0], S);
add(new T.BoxGeometry(26, 12, 0.2), M('#cfe0d4'), [0, 6, -1.6], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(26, 0.2, 0.26), M('#8a6440'), [0, 0.1, -1.45], [1, 1, 1], [0, 0, 0], S);
const ze = pessoa(S, { ze: true, camisa: '#2f6fb0', escala: 0.9 });
function zeFala(t, pose) { ze.raiz.visible = true; ze.raiz.position.set(0.6, 0, 0.8); ze.raiz.rotation.set(0, -0.3, 0); ze.pose(pose); ze.rosto(t, { boca: fala(t) }); }
// globinho na mesinha
add(RB(1.6, 0.4, 1.0, 0.06), M('#8a6440'), [-1.3, 0.2, 0.2], [1, 1, 1], [0, 0, 0], S);
add(SPH(0.42, 24, 18), M('#3a8ad0'), [-1.3, 0.85, 0.2], [1, 1, 1], [0, 0, 0], S);

// espaço
const KE = mundo({ ceu: '#05061a', hemi: ['#cfd8ff', '#20284a', 0.9], sol: ['#fff3d0', 2.2, [-6, 7, 8]], sombra: 6 });
const E_ = KE.s;
add(new T.PlaneGeometry(40, 40), MB('#05061a'), [0, 0, -9], [1, 1, 1], [0, 0, 0], E_);
for (let i = 0; i < 70; i++) add(SPH(0.03 + 0.03 * hash(i), 6, 5), MB('#ffffff'), [(hash(i + 1) - 0.5) * 14, (hash(i + 2) - 0.5) * 22, -6], [1, 1, 1], [0, 0, 0], E_);
const terraTx = texCanvas(512, 256, (c, w, h) => { c.fillStyle = '#2a78d0'; c.fillRect(0, 0, w, h); c.fillStyle = '#3fa655';
  for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(hash(i) * w, 40 + hash(i + 5) * (h - 80), 26 + 40 * hash(i + 9), 14 + 22 * hash(i + 3), hash(i) * 3, 0, 7); c.fill(); }
  c.fillStyle = '#f4f8ff'; c.fillRect(0, 0, w, 14); c.fillRect(0, h - 14, w, 14); });
const terra = add(SPH(1.0, 48, 36), M('#ffffff', { map: terraTx, roughness: 0.7 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], E_);
const nucleo = add(SPH(0.35, 24, 18), M('#ff8a20', { emissive: '#c04a00', roughness: 0.4 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], E_);
const ar = add(SPH(1.08, 40, 30), MB('#9fd0ff', { transparent: true, opacity: 0.3 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], E_);
// linhas do campo
const campo = grupo(E_); const linhas = [];
for (const L of [1.5, 2.0, 2.6]) for (let a = 0; a < 8; a++) {
  const pts = []; for (let k = -1; k <= 1.0001; k += 0.04) { const lat = k * 1.35; const rr = L * Math.cos(lat) ** 2; if (rr < 1.02) continue; pts.push(new T.Vector3(rr * Math.cos(lat), rr * Math.sin(lat), 0)); }
  const m = new T.MeshBasicMaterial({ color: '#5ad0ff', transparent: true, opacity: 0.8 });
  const tubo = add(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 60, 0.022, 6), m, [0, 0, 0], [1, 1, 1], [0, a * Math.PI / 8, 0], campo); linhas.push(m); }
// o eixo do campo fica na vertical; as linhas saem pelos polos
campo.rotation.z = Math.PI / 2 - Math.PI / 2;
const NPT = 40, parts = [];
for (let i = 0; i < NPT; i++) parts.push(add(SPH(0.07, 8, 6), MB('#ffd23a'), [0, 0, 0], [1, 1, 1], [0, 0, 0], E_));
const brilhos = []; for (let i = 0; i < 10; i++) brilhos.push(add(SPH(0.1, 8, 6), MB('#ff6a3a', { transparent: true, opacity: 0.9 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], E_));
// satélite
const sat = grupo(E_, [1.9, 1.0, 0.6]);
add(RB(0.34, 0.34, 0.34, 0.04), M('#c8ccd4', { metalness: 0.6, roughness: 0.4 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], sat);
add(RB(0.9, 0.5, 0.03, 0.01), M('#2a4a9a', { metalness: 0.4 }), [-0.62, 0, 0], [1, 1, 1], [0, 0, 0], sat);
add(RB(0.9, 0.5, 0.03, 0.01), M('#2a4a9a', { metalness: 0.4 }), [0.62, 0, 0], [1, 1, 1], [0, 0, 0], sat);
add(SPH(0.07, 8, 6), MB('#ff3030'), [0, 0.24, 0], [1, 1, 1], [0, 0, 0], sat);

function particulas(t, escudo, rEsc, comeco) {
  parts.forEach((p, i) => {
    const u = ((t - comeco) * 0.28 + i / NPT) % 1; const x0 = (hash(i * 3 + 1) - 0.5) * 5.4; let y = 6.5 - 13 * u; let x = x0;
    const r = Math.hypot(x, y);
    if (escudo && r < rEsc) { const k = rEsc / Math.max(r, 0.01); x *= k; y *= k; }
    if (!escudo && r < rEsc) { /* entra até o ar */ }
    p.position.set(x, y, 0.4 * Math.sin(i)); p.visible = true;
  });
}

// céu para a bússola e a ave
const KC = mundo({ ceu: '#9fd0ff', hemi: ['#fff6e4', '#6a7a60', 1.15], sol: ['#fff1d6', 1.9, [4, 9, 8]], sombra: 7 });
const C = KC.s;
add(new T.PlaneGeometry(30, 20), M('#8ac96a'), [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0], C);
const bus = grupo(C, [0, 2.2, 0]);
add(new T.CylinderGeometry(1.5, 1.5, 0.25, 40), M('#8a6a3a', { metalness: 0.4 }), [0, 0, 0], [1, 1, 1], [Math.PI / 2, 0, 0], bus);
add(new T.CylinderGeometry(1.35, 1.35, 0.05, 40), M('#f6f2e4'), [0, 0, 0.14], [1, 1, 1], [Math.PI / 2, 0, 0], bus);
for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; add(new T.BoxGeometry(0.05, i % 3 ? 0.14 : 0.26, 0.02), M('#2a2a2a'), [Math.sin(a) * 1.2, Math.cos(a) * 1.2, 0.17], [1, 1, 1], [0, 0, -a], bus); }
const agulha = grupo(bus, [0, 0, 0.2]);
add(new T.ConeGeometry(0.15, 1.1, 12), M('#e03030'), [0, 0.55, 0], [1, 1, 0.3], [0, 0, 0], agulha);
add(new T.ConeGeometry(0.15, 1.1, 12), M('#e8e8e8'), [0, -0.55, 0], [1, 1, 0.3], [0, 0, Math.PI], agulha);
add(SPH(0.1, 12, 8), M('#444'), [0, 0, 0.05], [1, 1, 1], [0, 0, 0], agulha);
function ave(par) { const g = grupo(par); add(SPH(0.38, 20, 14), M('#e8a020'), [0, 0, 0], [1.4, 1, 1], [0, 0, 0], g); add(SPH(0.22, 16, 12), M('#e8a020'), [0.5, 0.18, 0], [1, 1, 1], [0, 0, 0], g);
  add(new T.ConeGeometry(0.07, 0.22, 8), M('#ff7a20'), [0.74, 0.16, 0], [1, 1, 1], [0, 0, -Math.PI / 2], g); add(SPH(0.04, 8, 6), MB('#111'), [0.58, 0.26, 0.17], [1, 1, 1], [0, 0, 0], g); add(SPH(0.04, 8, 6), MB('#111'), [0.58, 0.26, -0.17], [1, 1, 1], [0, 0, 0], g);
  add(new T.ConeGeometry(0.1, 0.45, 6), M('#b87a18'), [-0.7, -0.05, 0], [1, 1, 1], [0, 0, Math.PI / 2 + 0.3], g);
  const asaA = grupo(g, [0, 0.1, 0.25]), asaB = grupo(g, [0, 0.1, -0.25]);
  add(new T.BoxGeometry(0.5, 0.04, 0.8), M('#c88a1a'), [0, 0, 0.4], [1, 1, 1], [0, 0, 0], asaA); add(new T.BoxGeometry(0.5, 0.04, 0.8), M('#c88a1a'), [0, 0, -0.4], [1, 1, 1], [0, 0, 0], asaB); g.asaA = asaA; g.asaB = asaB; return g; }
const passaro = ave(C);

function quadro(t) {
  const falando = { ...POSES.falando(t) };
  ze.raiz.visible = false; sat.visible = false; brilhos.forEach((b) => (b.visible = false)); parts.forEach((p) => (p.visible = false));
  const campoVis = (a) => { campo.visible = a > 0.01; linhas.forEach((m) => (m.opacity = 0.85 * a)); };
  terra.rotation.y = t * 0.25; nucleo.visible = false; ar.visible = false; campo.visible = false;
  if (t < E.w_escudo) {
    zeFala(t, mix(falando, POSES.aponta(t), seg(t, 0.8, 1.4)));
    const p = io(seg(t, 0, E.w_escudo));
    return { mundo: S, cam: [lerp(0.3, 0.0, p), 2.0, lerp(10.8, 9.6, p)], olha: [-0.1, 1.7, 0], fov: 36 };
  }
  if (t < E.w_part) { // escudo vindo do núcleo
    campoVis(ob(seg(t, E.w_escudo + 0.4, E.w_escudo + 1.8))); nucleo.visible = true; terra.material.transparent = true; terra.material.opacity = 0.35; nucleo.scale.setScalar(1 + 0.04 * Math.sin(t * 3));
    const p = io(seg(t, E.w_escudo, E.w_part));
    return { mundo: E_, cam: [0, lerp(0.8, 0.2, p), lerp(14, 13, p)], olha: [0, 0, 0], fov: 40 };
  }
  terra.material.transparent = false; terra.material.opacity = 1;
  if (t < E.w_sem) { // escudo desvia as partículas
    campoVis(1); particulas(t, true, 2.2, E.w_part - 1);
    const p = io(seg(t, E.w_part, E.w_sem));
    return { mundo: E_, cam: [lerp(-0.6, 0.4, p), lerp(0.6, 0.0, p), lerp(14, 13, p)], olha: [0, 0.2, 0], fov: 40 };
  }
  if (t < E.w_sat) { // bússola e ave perdidas
    const ag = t - E.w_sem; agulha.rotation.z = 2.5 * Math.sin(ag * 3.1) + 1.5 * Math.sin(ag * 7.3) + ag * 0.6; bus.position.y = 2.0;
    const b = ag * 1.3; passaro.position.set(0.6 * Math.sin(b), 4.7 + 0.5 * Math.sin(b * 2.3), 0.4 * Math.cos(b)); passaro.rotation.y = -b * 0.5 + 0.5 * Math.sin(b * 3); passaro.rotation.z = 0.2 * Math.sin(b * 4);
    const fl = Math.sin(t * 14) * 0.4; passaro.asaA.rotation.x = fl; passaro.asaB.rotation.x = -fl; passaro.scale.setScalar(1.0); passaro.visible = true;
    const p = io(seg(t, E.w_sem, E.w_sat));
    return { mundo: C, cam: [lerp(-0.6, 0.6, p), 3.2, lerp(11, 10, p)], olha: [0, 3.2, 0], fov: 40 };
  }
  passaro.visible = false;
  if (t < E.w_ar) { // satélite sofre, sem escudo
    particulas(t, false, 0.0, E.w_sat - 1); const u = t - E.w_sat; sat.visible = true; const a = u * 0.5; sat.position.set(1.05 * Math.cos(a + 0.5), 1.6 + 0.5 * Math.sin(a + 0.5), 0.6); sat.rotation.z = u * 0.4;
    brilhos.forEach((b, i) => { const q = (u * 2 + i * 0.37) % 1; b.visible = true; b.position.set(sat.position.x + (hash(i) - 0.5) * 0.9, sat.position.y + (hash(i + 3) - 0.5) * 0.9, 0.9); b.scale.setScalar(1.5 * (1 - q)); b.material.opacity = 0.9 * (1 - q); });
    const p = io(seg(t, E.w_sat, E.w_ar));
    return { mundo: E_, cam: [lerp(0.5, 0, p), 0.3, lerp(11, 10, p)], olha: [0, 0.6, 0], fov: 40 };
  }
  if (t < E.w_fim) { // o ar segura
    ar.visible = true; particulas(t, true, 1.12, E.w_ar - 1);
    const p = io(seg(t, E.w_ar, E.w_fim));
    return { mundo: E_, cam: [lerp(-0.4, 0.4, p), 0.4, lerp(10, 8.4, p)], olha: [0, 0.2, 0], fov: 40 };
  }
  zeFala(t, t > E.w_fim + 0.6 ? mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9)) : falando);
  return { mundo: S, cam: [0.2, 2.0, 9.8], olha: [0.0, 1.7, 0], fov: 36 };
}

roda({
  quadro,
  destaque: /campo|escudo|Sol|partículas|bússola|aves|satélites|energia|ar|segue|curte/i,
  textos: {
    titulo: [0.25, E.w_escudo - 0.1, 'E SE A TERRA PERDESSE<br><i>O CAMPO MAGNÉTICO?</i><small>e se...?</small>'],
    chips: [[E.w_escudo + 0.05, E.w_part - 0.1, '<b>🛡️</b>UM ESCUDO INVISÍVEL'], [E.w_part + 0.05, E.w_sem - 0.1, '<b>☀️</b>DESVIA AS PARTÍCULAS DO SOL'],
      [E.w_sem + 0.05, E.w_sat - 0.1, '<b>🧭</b>BÚSSOLA E AVES FICAM PERDIDAS'], [E.w_sat + 0.05, E.w_ar - 0.1, '<b>🛰️</b>SATÉLITES SOFREM'],
      [E.w_ar + 0.05, E.w_fim - 0.1, '<b>🌍</b>O AR AINDA PROTEGE POR MUITO TEMPO']],
    grandes: [], flash: [E.d_escudo],
  },
});

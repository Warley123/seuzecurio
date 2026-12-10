// E se a Lua sumisse? Tomadas casadas com os eventos do roteiro (E.*).
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda, v3, texCanvas } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';
import { chao } from '/motor3d/objetos.js';

// ── texturas ─────────────────────────────────────────────────────────────
const texLua = texCanvas(512, 256, (c, w, h) => { c.fillStyle = '#e9e5d4'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) { const x = hash(i) * w, y = hash(i + 100) * h, r = 6 + hash(i + 200) * 26;
    c.fillStyle = `rgba(150,146,130,${0.25 + hash(i + 7) * 0.3})`; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,245,.5)'; c.beginPath(); c.arc(x - r * 0.2, y - r * 0.2, r * 0.7, 0, 7); c.fill(); } });
const texTerra = texCanvas(512, 256, (c, w, h) => { c.fillStyle = '#2f7fd0'; c.fillRect(0, 0, w, h); c.fillStyle = '#4aa04a';
  for (const [x, y, rx, ry] of [[100, 90, 60, 45], [170, 170, 30, 55], [330, 80, 70, 40], [380, 150, 40, 50], [440, 190, 30, 20], [250, 50, 30, 15], [60, 200, 40, 14]]) {
    c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 14; i++) { c.beginPath(); c.ellipse(hash(i + 5) * w, hash(i + 55) * h, 40 + hash(i) * 30, 9, 0, 0, 7); c.fill(); } });
const estrelas = (par, n, raio, sem = 1) => { const p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const a = hash(i * 3 + sem) * 6.283, b = Math.acos(2 * hash(i * 3 + sem + 1) - 1), r = raio;
    p[i * 3] = r * Math.sin(b) * Math.cos(a); p[i * 3 + 1] = Math.abs(r * Math.cos(b)) * 0.8 + 3; p[i * 3 + 2] = -Math.abs(r * Math.sin(b) * Math.sin(a)) - 10; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3));
  const pts = new T.Points(g, new T.PointsMaterial({ color: '#ffffff', size: 1.3, sizeAttenuation: false })); par.add(pts); return pts; };

// ══ mundo 1: noite na colina ═════════════════════════════════════════════
const N = mundo({ ceu: '#0a1130', hemi: ['#9fb4e8', '#1b2a1a', 0.9], sol: ['#cfd8ff', 1.2, [-6, 14, 10]], sombra: 9 });
const SN = N.s; SN.fog = new T.Fog('#0a1130', 30, 90);
chao(SN, { tam: 90, cor: '#2f4a2a', rep: 18 });
estrelas(SN, 600, 80);
// colina, árvores simples, cerca
add(SPH(7, 32, 16), M('#34552d'), [-5, -5.2, -6], [1.6, 1, 1], [0, 0, 0], SN);
for (const [x, z, s] of [[-7, -9, 1.2], [-9.5, -6, 1], [6.5, -8, 1.3], [8.5, -5, 0.9]]) { add(new T.CylinderGeometry(0.15 * s, 0.2 * s, 1.4 * s, 8), M('#4a3220'), [x, 0.7 * s, z], [1, 1, 1], [0, 0, 0], SN);
  add(SPH(0.9 * s, 16, 12), M('#274a2a'), [x, 2 * s, z], [1, 1.2, 1], [0, 0, 0], SN); }
// Lua no céu
const luaN = new T.Mesh(SPH(2.6, 48, 32), new T.MeshBasicMaterial({ map: texLua })); luaN.position.set(3.2, 8.5, -22); SN.add(luaN);
const halo = new T.Mesh(SPH(3.6, 24, 16), new T.MeshBasicMaterial({ color: '#cfe0ff', transparent: true, opacity: 0.18 })); halo.position.copy(luaN.position); SN.add(halo);
const ze = pessoa(SN, { ze: true, camisa: '#3f6fb0', escala: 0.95 });
// fundo: cidadezinha de casas baixas (luzes acesas)
for (const [x, z, c] of [[-4, -13, '#8a6a5a'], [-1.5, -14, '#9a7a5a'], [2.5, -13, '#7a6a8a'], [5, -15, '#8a7a5a']]) {
  add(RB(2, 1.3, 1.6, 0.05), M(c), [x, 0.65, z], [1, 1, 1], [0, 0, 0], SN); add(new T.ConeGeometry(1.6, 0.8, 4), M('#6a3a2a'), [x, 1.7, z], [1, 1, 1], [0, Math.PI / 4, 0], SN);
  add(new T.PlaneGeometry(0.4, 0.4), new T.MeshBasicMaterial({ color: '#ffd878' }), [x, 0.7, z + 0.81], [1, 1, 1], [0, 0, 0], SN); }

// ══ mundo 2: praia e mar ═════════════════════════════════════════════════
const P = mundo({ ceu: '#0c1a3a', hemi: ['#a9bfe8', '#223020', 0.8], sol: ['#cfe0ff', 1.0, [-5, 12, 8]], sombra: 9 });
const SP = P.s; SP.fog = new T.Fog('#0c1a3a', 25, 80);
estrelas(SP, 500, 80, 9);
const areia = M('#cdb88a', { roughness: 1 });
const rampa = add(new T.BoxGeometry(30, 0.3, 14), areia, [0, 0.1, 1.5], [1, 1, 1], [0.12, 0, 0], SP);   // praia inclinada para o mar
add(new T.BoxGeometry(60, 0.2, 14), areia, [0, -0.3, -12], [1, 1, 1], [0, 0, 0], SP);
const mar = add(new T.BoxGeometry(80, 3, 60), M('#2a6fb0', { roughness: 0.15, metalness: 0.2, transparent: true, opacity: 0.88 }), [0, -1.5, -30], [1, 1, 1], [0, 0, 0], SP);
const espuma = add(new T.BoxGeometry(30, 0.06, 0.5), M('#ffffff', { transparent: true, opacity: 0.8 }), [0, 0.05, -5], [1, 1, 1], [0, 0, 0], SP);
// régua das marés
const reg = grupo(SP, [1.6, 0, 0.2]);
add(new T.CylinderGeometry(0.07, 0.07, 3.6, 10), M('#8a6440'), [0, 1.6, 0], [1, 1, 1], [0, 0, 0], reg);
for (let i = 0; i < 8; i++) add(new T.BoxGeometry(0.5, 0.06, 0.06), M(i % 2 ? '#e8352a' : '#ffffff'), [0.16, 0.4 + i * 0.42, 0.04], [1, 1, 1], [0, 0, 0], reg);
const luaP = new T.Mesh(SPH(2.6, 48, 32), new T.MeshBasicMaterial({ map: texLua })); luaP.position.set(-2.5, 6.5, -22); SP.add(luaP);
const sol = new T.Mesh(SPH(2.0, 32, 24), new T.MeshBasicMaterial({ color: '#ffd23a' })); sol.position.set(6, 6.5, -22); SP.add(sol);
const ze2 = pessoa(SP, { ze: true, camisa: '#3f6fb0', escala: 0.95 });
ze2.raiz.position.set(-0.1, 0.5, 2.2); ze2.raiz.rotation.y = 0.2;

// ══ mundo 3: besouro ═════════════════════════════════════════════════════
const B = mundo({ ceu: '#070c22', hemi: ['#8ea6e0', '#2a2418', 0.9], sol: ['#cfd8ff', 1.3, [-3, 8, 5]], sombra: 6 });
const SB = B.s; estrelas(SB, 500, 70, 21);
const terra = add(new T.CircleGeometry(30, 48), M('#5a4a30'), [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0], SB);
for (let i = 0; i < 60; i++) add(SPH(0.05 + hash(i) * 0.08, 8, 6), M('#6a5a3a'), [(hash(i + 1) - 0.5) * 8, 0.02, (hash(i + 2) - 0.5) * 6], [1, 0.5, 1], [0, 0, 0], SB);
const luaB = new T.Mesh(SPH(1.3, 32, 24), new T.MeshBasicMaterial({ map: texLua })); luaB.position.set(2.2, 3.6, -5); SB.add(luaB);
const bes = grupo(SB, [0, 0, 0]); const BC = M('#1c1a22', { roughness: 0.3, metalness: 0.3 });
add(SPH(0.32, 24, 16), BC, [0, 0.3, 0], [1.05, 0.75, 1.5], [0, 0, 0], bes);
add(SPH(0.2, 16, 12), BC, [0, 0.3, 0.55], [1.1, 0.8, 0.8], [0, 0, 0], bes);
for (const sx of [-1, 1]) { add(SPH(0.05, 8, 6), M('#fff'), [0.1 * sx, 0.38, 0.7], [1, 1, 1], [0, 0, 0], bes); add(CAP(0.012, 0.25), BC, [0.14 * sx, 0.42, 0.78], [1, 1, 1], [0.7, 0, -0.5 * sx], bes); }
const pernas = [];
for (const sx of [-1, 1]) for (const z of [-0.2, 0.1, 0.4]) { const pg = grupo(bes, [0.25 * sx, 0.28, z]); add(CAP(0.025, 0.4), BC, [0.18 * sx, -0.05, 0], [1, 1, 1], [0, 0, 1.0 * sx], pg); pernas.push([pg, sx, z]); }
const bola = add(SPH(0.55, 32, 24), M('#6a4a2a', { roughness: 1 }), [0, 0.55, 0], [1, 1, 1], [0, 0, 0], SB);
const interroga = []; // pontinhos de "perdido"

// ══ mundo 4: espaço ══════════════════════════════════════════════════════
const X = mundo({ ceu: '#03040c', hemi: ['#8aa0d0', '#10142a', 0.6], sol: ['#fff4e0', 2.6, [8, 4, 10]], sombra: 6 });
const SX = X.s; estrelas(SX, 900, 90, 33);
SX.children.forEach((c) => { if (c.isPoints) c.position.z = 0; });
const inclin = grupo(SX, [0, 0, 0]);   // inclina o eixo
const terraG = grupo(inclin, [0, 0, 0]);
add(SPH(1.5, 64, 48), M('#ffffff', { map: texTerra, roughness: 0.7 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], terraG);
const eixo = add(CAP(0.04, 4.6), new T.MeshBasicMaterial({ color: '#ff3b5c' }), [0, 0, 0], [1, 1, 1], [0, 0, 0], inclin);
const aro = add(new T.TorusGeometry(2.0, 0.025, 8, 80), new T.MeshBasicMaterial({ color: '#ffd23a', transparent: true, opacity: 0.8 }), [0, 0, 0], [1, 1, 1], [Math.PI / 2, 0, 0], SX);
const luaX = new T.Mesh(SPH(0.4, 32, 24), M('#ffffff', { map: texLua, emissive: '#444', emissiveMap: texLua })); luaX.position.set(5, 1, -3); SX.add(luaX);

// ── Seu Zé em cada mundo ─────────────────────────────────────────────────
const dummy = new T.Group();
function zeFala(z, t, pose) { z.pose(pose); z.rosto(t, { boca: fala(t) }); }

// ── câmera ───────────────────────────────────────────────────────────────
const tFim = E.w_fim, TSOME = 1.5;
function quadro(t) {
  const falando = { ...POSES.falando(t) };
  const aceno = mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9));
  // a Lua some de repente (piscada branca) e volta no final
  const vol = seg(t, tFim - 0.1, tFim + 1.0);
  const somePE = 1 - seg(t, TSOME, TSOME + 0.25);
  const lunaVis = t < TSOME ? 1 : vol;
  const luz = t < TSOME ? 1 : lerp(0.25, 1, vol);
  luaN.visible = halo.visible = lunaVis > 0.01; luaN.scale.setScalar(Math.max(0.01, lunaVis)); halo.scale.setScalar(Math.max(0.01, lunaVis));
  luaN.rotation.y = t * 0.05;
  N.sol.intensity = 1.4 * luz; N.hemi.intensity = 0.28 + 0.62 * luz;
  P.sol.intensity = 0.25 + 0.75 * seg(t, 0, 0.01) * (t < E.w_mare ? 1 : 0); P.hemi.intensity = 0.3;
  if (t < E.w_noite || t >= tFim) { // colina, Seu Zé de frente para a Lua
    const fim = t >= tFim;
    ze.raiz.visible = true; ze.raiz.position.set(0.9, 0, 0.2); ze.raiz.rotation.y = fim ? -0.1 : 0.0;
    zeFala(ze, t, fim ? (t > tFim + 1.0 ? aceno : falando) : mix(falando, POSES.aponta(t), seg(t, 0.2, 0.7) * (1 - seg(t, 1.4, 1.9))));
    const p = io(seg(t, 0, E.w_noite));
    if (fim) { const k = io(seg(t, tFim, tFim + 1.0)); return { mundo: SN, cam: [0.4, 1.7, 10], olha: [0.5, lerp(3.7, 3.9, k), 0], fov: 38 }; }
    return { mundo: SN, cam: [0.4, 1.7, lerp(9.0, 10.0, p)], olha: [0.5, lerp(3.6, 3.8, p), 0], fov: 38 };
  }
  if (t < E.w_mare) { // noites escuras: sem Lua, só estrelas
    ze.raiz.visible = true; ze.raiz.position.set(0.9, 0, 0.2); ze.raiz.rotation.y = 0.25;
    zeFala(ze, t, mix(falando, POSES.aponta(t), 0.6));
    const p = io(seg(t, E.w_noite, E.w_mare));
    return { mundo: SN, cam: [0.4, 1.7, lerp(10.0, 9.4, p)], olha: [0.5, lerp(3.8, 4.2, p), 0], fov: 38 };
  }
  if (t < E.w_bicho) { // marés
    const alto = lerp(1.55, 0.35, io(seg(t, E.w_mare + 1.8, E.d_mare - 0.5)));
    const onda = 0.05 * Math.sin(t * 2.2);
    mar.position.y = -1.5 + alto + onda; espuma.position.set(0, alto + onda + 0.02, -5 + (alto - 0.4) * -0.5);
    // a água "sobe" a praia: avança em z conforme o nível
    mar.position.z = -30; espuma.position.z = -0.2;
    luaP.visible = t < E.w_mare + 1.8; luaP.scale.setScalar(Math.max(0.01, 1 - seg(t, E.w_mare + 1.5, E.w_mare + 1.9)));
    zeFala(ze2, t, mix(falando, POSES.aponta(t), 0.7)); ze.raiz.visible = false;
    const p = io(seg(t, E.w_mare, E.w_bicho));
    return { mundo: SP, cam: [0.8, 2.4, lerp(12.5, 11.8, p)], olha: [0.8, 3.4, 0], fov: 40 };
  }
  if (t < E.w_eixo) { // besouro perdido, sem a Lua
    const luaOn = t < E.w_bicho + 1.2;
    luaB.visible = luaOn; luaB.scale.setScalar(Math.max(0.01, 1 - seg(t, E.w_bicho + 1.0, E.w_bicho + 1.3)));
    const tp = t - E.w_bicho, perdido = seg(tp, 1.4, 1.7);
    // antes: caminha reto empurrando a bola; depois: gira em círculos sem saber para onde ir
    let x, z, ry;
    if (perdido === 0) { x = lerp(-2.4, 0, seg(tp, 0, 1.4)); z = 0.4; ry = Math.PI / 2; }
    else { const a = (tp - 1.4) * 1.9; x = 0 + 0.7 * Math.sin(a) * perdido; z = 0.4 + 0.5 * (1 - Math.cos(a)) * perdido; ry = Math.PI / 2 - a * 0.9 * perdido; }
    bes.position.set(x, 0, z); bes.rotation.y = ry;
    const f = Math.sin(t * 14);
    bola.position.set(x + Math.sin(ry) * 0.95, 0.55, z + Math.cos(ry) * 0.95); bola.rotation.x = t * 3;
    pernas.forEach(([pg, sx, zz], i) => { pg.rotation.x = 0.5 * Math.sin(t * 14 + i * 1.3); });
    ze.raiz.visible = false;
    const p = io(seg(t, E.w_bicho, E.w_eixo));
    return { mundo: SB, cam: [0, 3.0, lerp(7.0, 7.6, p)], olha: [0, 0.6, 0.4], fov: 40 };
  }
  // eixo da Terra balançando (espaço); no fim volta o Seu Zé (mundo 1)
  const q = t - E.w_eixo;
  const bal = seg(t, E.w_eixo + 1.8, E.d_eixo + 0.5);
  inclin.rotation.z = lerp(0.41, 0.41, 0) + (bal > 0 ? 0.9 * Math.sin(q * 1.6) * io(bal) : 0);
  inclin.rotation.x = 0.35 * Math.sin(q * 1.1) * io(bal);
  terraG.rotation.y = t * 0.7;
  luaX.position.set(3 * Math.cos(t * 0.4), 0.5, 3 * Math.sin(t * 0.4) - 1); luaX.visible = q < 1.7;  // a Lua sumiu: só aparece no início
  luaX.scale.setScalar(Math.max(0.01, 1 - seg(q, 1.2, 1.7)));
  const p = io(seg(t, E.w_eixo, E.w_fim));
  return { mundo: SX, cam: [lerp(0, 0.4, p), lerp(1.2, 1.0, p), lerp(11, 10, p)], olha: [0, 0, 0], fov: 38 };
}

roda({
  quadro,
  destaque: /\d|escuras|menores|perdidos|bagunçadas|segue|curte|lua|mar|marés|eixo|estações/i,
  textos: {
    titulo: [0.25, E.w_noite - 0.1, 'E SE A LUA<br><i>SUMISSE?</i><small>de repente</small>'],
    chips: [[E.w_noite + 0.05, E.w_mare, '<b>1</b>NOITES MAIS ESCURAS'], [E.w_mare + 0.05, E.w_bicho, '<b>2</b>MARÉS MENORES'],
      [E.w_bicho + 0.05, E.w_eixo, '<b>3</b>BICHOS PERDIDOS'], [E.w_eixo + 0.05, E.w_fim - 0.1, '<b>4</b>ESTAÇÕES BAGUNÇADAS']],
    flash: [TSOME],
  },
});

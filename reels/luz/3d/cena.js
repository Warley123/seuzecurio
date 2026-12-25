// E se: viajasse na velocidade da luz.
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


const KE = mundo({ ceu: '#050816', hemi: ['#cfd8ff', '#5a70b0', 1.6], sol: ['#fff3d0', 2.2, [0, 12, 8]], sombra: 6 });
const E_ = KE.s; estrelas(E_);
const terraE = terra(E_, 1.1); terraE.position.set(0, 0.4, 0);
const orb = grupo(E_, [0, 0.4, 0]); orb.rotation.x = 1.15;
const luzB = add(SPH(0.16, 16, 12), MB('#fff6a0'), [2.0, 0, 0], [1, 1, 1], [0, 0, 0], orb);
add(SPH(0.3, 16, 12), MB('#ffe860', { transparent: true, opacity: 0.35 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], luzB);
const rastro = []; for (let i = 0; i < 14; i++) rastro.push(add(SPH(0.12 * (1 - i / 16), 10, 8), MB('#ffe860', { transparent: true, opacity: 0.6 * (1 - i / 14) }), [0, 0, 0], [1, 1, 1], [0, 0, 0], orb));
const aviO = aviao(orb); aviO.g.scale.setScalar(0.11);
const anel = add(new T.TorusGeometry(2.0, 0.015, 6, 90), MB('#ffffff', { transparent: true, opacity: 0.3 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], orb);
function orbita(ang) { luzB.position.set(Math.cos(ang) * 2.0, Math.sin(ang) * 2.0, 0);
  rastro.forEach((r, i) => { const a = ang - 0.09 * (i + 1); r.position.set(Math.cos(a) * 2.0, Math.sin(a) * 2.0, 0); }); }

// ── Terra e Lua ──────────────────────────────────────────────────────────
const KL = mundo({ ceu: '#050816', hemi: ['#cfd8ff', '#5a70b0', 1.6], sol: ['#fff3d0', 2.2, [0, 12, 8]], sombra: 6 });
const L_ = KL.s; estrelas(L_);
const terraL = terra(L_, 1.2); terraL.position.set(0, -2.4, 0);
const luaL = add(SPH(0.5, 24, 18), M('#c9c9c4', { roughness: 1 }), [0, 3.0, 0], [1, 1, 1], [0, 0, 0], L_);
for (const [x, y, s] of [[-0.2, 0.15, 0.12], [0.18, -0.1, 0.15], [0.05, 0.3, 0.08]]) add(SPH(s, 10, 8), M('#a4a49e', { roughness: 1 }), [x, y, 0.42], [1, 1, 0.4], [0, 0, 0], luaL);
const luzL = add(SPH(0.18, 16, 12), MB('#fff6a0'), [0, 0, 0], [1, 1, 1], [0, 0, 0], L_);
add(SPH(0.34, 16, 12), MB('#ffe860', { transparent: true, opacity: 0.35 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], luzL);
const rastroL = []; for (let i = 0; i < 12; i++) rastroL.push(add(SPH(0.13 * (1 - i / 14), 10, 8), MB('#ffe860', { transparent: true, opacity: 0.55 * (1 - i / 12) }), [0, 0, 0], [1, 1, 1], [0, 0, 0], L_));

// ── foguete devagar e a luz passando ─────────────────────────────────────
const KF = mundo({ ceu: '#050816', hemi: ['#aab8ff', '#101830', 1.1], sol: ['#fff3d0', 2.0, [4, 8, 8]], sombra: 6 });
const F = KF.s; estrelas(F, 300);
const fog = grupo(F);
add(CAP(0.38, 1.6), M('#f4f4f0', { roughness: 0.3, metalness: 0.2 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], fog);
add(new T.ConeGeometry(0.38, 0.8, 24), M('#e03a2a'), [0, 1.6, 0], [1, 1, 1], [0, 0, 0], fog);
add(SPH(0.15, 14, 10), MB('#7fd0ff'), [0, 0.7, 0.34], [1, 1, 0.5], [0, 0, 0], fog);
for (const a of [0, 1, 2]) add(RB(0.08, 0.9, 0.6, 0.03), M('#e03a2a'), [Math.cos(a * 2.094) * 0.42, -0.85, Math.sin(a * 2.094) * 0.42], [1, 1, 1], [0, -a * 2.094, 0], fog);
const chama = add(new T.ConeGeometry(0.28, 1.5, 16), MB('#ffb21a'), [0, -1.95, 0], [1, 1, 1], [Math.PI, 0, 0], fog);
const feixes = []; for (let i = 0; i < 4; i++) feixes.push(add(new T.BoxGeometry(0.18, 7, 0.06), MB('#fff6a0', { transparent: true, opacity: 0.8 }), [0, 0, 0.6], [1, 1, 1], [0, 0, 0], F));

function quadro(t) {
  const falando = { ...POSES.falando(t) };
  const aceno = mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9));
  ze.raiz.visible = false;
  if (t < E.w_luz) {
    zeFala(t, mix(falando, POSES.aponta(t), seg(t, 0.5, 1.2)));
    const p = io(seg(t, 0, E.w_luz));
    return { mundo: S, cam: [lerp(0.3, 0.2, p), 2.0, lerp(10.8, 9.6, p)], olha: [0.1, 1.7, 0], fov: 36 };
  }
  // ── luz: 300 mil km/s
  if (t < E.w_voltas) {
    terraE.rotation.y = t * 0.3; aviO.g.visible = false; anel.visible = true;
    const u = seg(t, E.w_luz, E.w_voltas); orbita(u * u * 6 + t * 1.0);
    return { mundo: E_, cam: [0, 0.4, lerp(14, 12.5, io(u))], olha: [0, 0.4, 0], fov: 40 };
  }
  // ── 7 voltas e meia em 1 s
  if (t < E.w_aviao) {
    terraE.rotation.y = t * 0.3; aviO.g.visible = false;
    const u = seg(t, E.d_sete - 0.3, E.w_aviao - 0.4); orbita(io(u) * Math.PI * 2 * 7.5);
    return { mundo: E_, cam: [0, 0.4, 12.5], olha: [0, 0.4, 0], fov: 40 };
  }
  // ── avião devagar
  if (t < E.w_lua) {
    terraE.rotation.y = t * 0.3; aviO.g.visible = true; aviO.gira(t);
    const u = seg(t, E.w_aviao, E.w_lua); const a = 1.9 + u * 0.55;
    aviO.g.position.set(Math.cos(a) * 2.0, Math.sin(a) * 2.0, 0); aviO.g.rotation.set(0, 0, a - 0.2);
    orbita(t * 9);
    return { mundo: E_, cam: [0, 0.4, 12.5], olha: [0, 0.4, 0], fov: 40 };
  }
  aviO.g.visible = false;
  // ── Lua em ~1,3 s
  if (t < E.w_nada) {
    terraL.rotation.y = t * 0.3; luaL.rotation.y = t * 0.1;
    const u = seg(t, E.w_lua, E.w_nada), c = (u * 5) % 1;
    const y = lerp(-1.1, 2.55, c); luzL.position.set(0, y, 0.2);
    rastroL.forEach((r, i) => { r.position.set(0, y - 0.22 * (i + 1), 0.2); r.visible = y - 0.22 * (i + 1) > -1.2; });
    return { mundo: L_, cam: [0, 0.3, 12.5], olha: [0, 0.3, 0], fov: 40 };
  }
  // ── nada com peso chega lá
  if (t < E.w_fim) {
    const u = seg(t, E.w_nada, E.w_fim);
    fog.position.set(0, lerp(-1.6, -0.6, io(u)), 0); fog.rotation.z = 0.03 * Math.sin(t * 3);
    chama.scale.set(1, 0.85 + 0.25 * Math.sin(t * 30), 1);
    feixes.forEach((f, i) => { const c = (t * 1.3 + i * 0.25) % 1; f.position.set(lerp(-2.6, 2.6, c), 0.6 + (i - 1.5) * 1.3, 0.6); f.rotation.z = Math.PI / 2; f.scale.set(1, 1, 1); });
    return { mundo: F, cam: [0, 0.4, 12], olha: [0, 0.3, 0], fov: 40 };
  }
  zeFala(t, t > E.w_fim + 0.6 ? aceno : falando);
  return { mundo: S, cam: [0.2, 2.0, 10.0], olha: [0.1, 1.8, 0], fov: 36 };
}

roda({
  quadro,
  destaque: /luz|trezentos|sete|voltas|avião|dois|dias|Lua|segundo|segue|curte|quil/i,
  textos: {
    titulo: [0.25, E.w_luz - 0.1, 'E SE VOCÊ VIAJASSE<br><i>NA VELOCIDADE DA LUZ?</i><small>e se...?</small>'],
    chips: [[E.w_luz + 0.05, E.w_voltas - 0.1, '<b>💡</b>LUZ: ~300 MIL km POR SEGUNDO'], [E.w_voltas + 0.05, E.w_aviao - 0.1, '<b>🌍</b>7,5 VOLTAS NA TERRA EM 1 s'],
      [E.w_aviao + 0.05, E.w_lua - 0.1, '<b>✈️</b>AVIÃO: QUASE 2 DIAS PRA 1 VOLTA'], [E.w_lua + 0.05, E.w_nada - 0.1, '<b>🌙</b>ATÉ A LUA: ~1,3 SEGUNDO'],
      [E.w_nada + 0.05, E.w_fim - 0.1, '<b>🚫</b>SÓ A LUZ CORRE ASSIM']],
    grandes: [],
    flash: [E.d_trezentos, E.d_sete, E.d_lua],
  },
});

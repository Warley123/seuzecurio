// Relato 3D: Poon Lim, 133 dias numa balsa no Atlântico (1942-1943). Tomadas casadas com os eventos (E.*).
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda, texCanvas } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';

const MB = (c, o = {}) => new T.MeshBasicMaterial({ color: c, ...o });
const vis = (o, v) => { o.visible = v; };
const poe = (obj, pai) => { if (obj.parent !== pai) pai.add(obj); };
const sacode = (t, k) => k * Math.sin(t * 47);

function mar(par, cor, { tam = 220, n = 90, rough = 0.25 } = {}) {
  const geo = new T.PlaneGeometry(tam, tam, n, n), m = add(geo, M(cor, { roughness: rough, metalness: 0.1 }), [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0], par); m.castShadow = false;
  const b = Float32Array.from(geo.attributes.position.array), esp = tam / n;
  return (t, cx, cz, amp = 0.1) => { const ox = Math.round(cx / esp) * esp, oz = Math.round(cz / esp) * esp; m.position.set(ox, 0, oz); const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = b[i * 3] + ox, z = -b[i * 3 + 1] + oz;
      p.setZ(i, amp * (Math.sin(x * 0.33 + t * 1.3) * 0.6 + Math.sin(z * 0.27 - t * 1.1 + x * 0.1) * 0.5 + Math.sin((x + z) * 0.7 + t * 2.1) * 0.15)); }
    p.needsUpdate = true; geo.computeVertexNormals(); };
}
function navio(par) { // cargueiro: proa à direita (+x)
  const g = grupo(par), L = 5;
  const s = new T.Shape(); s.moveTo(-L, -1.2); s.lineTo(L * 0.7, -1.2); s.quadraticCurveTo(L * 1.1, 0, L * 0.7, 1.2); s.lineTo(-L, 1.2); s.lineTo(-L, -1.2);
  const ex = (d) => { const geo = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); geo.rotateX(-Math.PI / 2); return geo; };
  add(ex(0.7), M('#8a2a22', { roughness: 0.6 }), [0, -0.7, 0], [1, 1, 1], [0, 0, 0], g);
  add(ex(1.3), M('#2a3038', { roughness: 0.55 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], g);
  add(RB(3.6, 0.1, 2.3, 0.03), M('#b09a70'), [-0.2, 1.32, 0], [1, 1, 1], [0, 0, 0], g);
  add(RB(2.0, 2.0, 2.0, 0.08), M('#f2f2ee'), [-3.9, 2.3, 0], [1, 1, 1], [0, 0, 0], g);
  add(RB(1.5, 0.8, 1.7, 0.06), M('#f2f2ee'), [-3.9, 3.7, 0], [1, 1, 1], [0, 0, 0], g);
  add(new T.CylinderGeometry(0.3, 0.34, 1.1, 18), M('#c0402a'), [-4.3, 4.6, 0], [1, 1, 1], [0, 0, 0], g);
  for (let i = 0; i < 6; i++) add(RB(0.9, 0.85, 1.0, 0.04), M(['#c0402a', '#2f6aa8', '#e0a02a'][i % 3]), [0.1 + (i % 3) * 1.0, 1.8, i > 2 ? 0.5 : -0.5], [1, 1, 1], [0, 0, 0], g);
  for (const x of [-1.0, 2.2]) { add(new T.CylinderGeometry(0.06, 0.06, 2.4, 8), M('#8a8f98'), [x, 2.5, 0], [1, 1, 1], [0, 0, 0], g); }
  add(RB(3.4, 0.07, 0.07, 0.02), M('#8a8f98'), [0.6, 3.5, 0], [1, 1, 1], [0, 0, 0], g);
  return g;
}
function balsa(par) {
  const g = grupo(par);
  add(RB(3.0, 0.22, 3.0, 0.05), M('#a8814a', { roughness: 0.9 }), [0, 0.0, 0], [1, 1, 1], [0, 0, 0], g);
  for (let i = -3; i <= 3; i++) add(new T.BoxGeometry(0.02, 0.01, 3.0), M('#5a4228'), [i * 0.4, 0.115, 0], [1, 1, 1], [0, 0, 0], g);
  for (const [x, z, ry] of [[-1.62, 0, 0], [1.62, 0, 0]]) add(new T.CylinderGeometry(0.17, 0.17, 3.2, 14), M('#f1e6c8', { roughness: 0.8 }), [x, 0.05, z], [1, 1, 1], [Math.PI / 2, 0, 0], g);
  for (const z of [-1.62, 1.62]) add(new T.CylinderGeometry(0.17, 0.17, 3.2, 14), M('#f1e6c8', { roughness: 0.8 }), [0, 0.05, z], [1, 1, 1], [0, 0, Math.PI / 2], g);
  add(new T.CylinderGeometry(0.04, 0.05, 2.6, 8), M('#6a4a30'), [-1.2, 1.4, -1.2], [1, 1, 1], [0, 0, 0], g); // mastro (a corda dos nós)
  return g;
}
const gaivota = (par) => { const g = grupo(par); add(SPH(0.2, 12, 8), M('#f6f6f2'), [0, 0, 0], [1.4, 0.8, 0.8], [0, 0, 0], g); add(SPH(0.1, 10, 8), M('#f6f6f2'), [0.26, 0.1, 0], [1, 1, 1], [0, 0, 0], g);
  add(new T.ConeGeometry(0.03, 0.1, 6), M('#e8a020'), [0.38, 0.08, 0], [1, 1, 1], [0, 0, -Math.PI / 2], g);
  for (const s of [-1, 1]) add(RB(0.1, 0.02, 0.5, 0.01), M('#d8d8d4'), [0, 0.04, 0.28 * s], [1, 1, 1], [0, 0, 0], g); return g; };
const peixe = (par) => { const g = grupo(par); add(SPH(0.22, 12, 8), M('#8aa8c0', { metalness: 0.3, roughness: 0.3 }), [0, 0, 0], [1.8, 0.8, 0.5], [0, 0, 0], g);
  add(new T.ConeGeometry(0.14, 0.26, 4), M('#6a88a0'), [-0.45, 0, 0], [1, 1, 0.3], [0, 0, Math.PI / 2], g); return g; };
function barco(par) { // barco de pesca com bandeira do Brasil; proa em +x
  const g = grupo(par);
  const s = new T.Shape(); s.moveTo(-2, -0.8); s.lineTo(1.6, -0.8); s.quadraticCurveTo(2.6, 0, 1.6, 0.8); s.lineTo(-2, 0.8); s.lineTo(-2, -0.8);
  const geo = new T.ExtrudeGeometry(s, { depth: 0.9, bevelEnabled: false }); geo.rotateX(-Math.PI / 2);
  add(geo, M('#2f6aa8', { roughness: 0.6 }), [0, -0.3, 0], [1, 1, 1], [0, 0, 0], g);
  add(RB(4.0, 0.12, 1.6, 0.03), M('#c8a870'), [-0.2, 0.62, 0], [1, 1, 1], [0, 0, 0], g);
  add(RB(1.0, 1.0, 1.1, 0.06), M('#f2f2ee'), [-1.3, 1.15, 0], [1, 1, 1], [0, 0, 0], g);
  add(new T.CylinderGeometry(0.04, 0.05, 2.8, 8), M('#6a4a30'), [0.4, 1.9, 0], [1, 1, 1], [0, 0, 0], g);
  const f = grupo(g, [0.4, 2.8, 0]); add(new T.PlaneGeometry(1.2, 0.84), MB('#1a9a3a', { side: T.DoubleSide }), [0.62, -0.1, 0], [1, 1, 1], [0, 0, 0], f);
  add(new T.PlaneGeometry(0.72, 0.5), MB('#ffd21a', { side: T.DoubleSide }), [0.62, -0.1, 0.005], [1, 1, 1], [0, 0, Math.PI / 4], f).scale.set(0.75, 0.75, 1);
  add(new T.CircleGeometry(0.17, 20), MB('#1a3a9a', { side: T.DoubleSide }), [0.62, -0.1, 0.01], [1, 1, 1], [0, 0, 0], f);
  g.userData.bandeira = f; return g;
}
const medalha = (par) => { const g = grupo(par); add(new T.CylinderGeometry(0.55, 0.55, 0.08, 36), M('#e8b830', { metalness: 0.8, roughness: 0.25 }), [0, 0, 0], [1, 1, 1], [Math.PI / 2, 0, 0], g);
  add(new T.CylinderGeometry(0.4, 0.4, 0.1, 36), M('#f6d060', { metalness: 0.8, roughness: 0.2 }), [0, 0, 0.01], [1, 1, 1], [Math.PI / 2, 0, 0], g);
  add(RB(0.34, 0.7, 0.05, 0.01), M('#2a4a9a'), [0, 0.8, 0], [1, 1, 1], [0, 0, 0], g); return g; };

// ── personagens ──────────────────────────────────────────────────────────
const dummy = new T.Group();
const ze = pessoa(dummy, { ze: true, camisa: '#8a3a2a' });
const poon = pessoa(dummy, { pele: '#e2b88e', camisa: '#f2f2ee', calca: '#2a2f3a', cabelo: { estilo: 'curto', cor: '#15100c' }, escala: 0.8, barriga: 0.15 });
const pesc = [
  pessoa(dummy, { pele: '#c8946a', camisa: '#d9a83a', calca: '#3a4a63', chapeu: '#d8c488', bigode: '#2a1a10', escala: 0.8, barriga: 0.3 }),
  pessoa(dummy, { pele: '#a8744a', camisa: '#2f7a5a', calca: '#2a2f3a', bone: '#c83a2a', escala: 0.8, barriga: 0.2 }),
  pessoa(dummy, { pele: '#d8a47e', camisa: '#c8c8d0', calca: '#4a3a2a', chapeu: '#8a6a3a', barba: '#cfcfcf', escala: 0.8, barriga: 0.5 })];
const POON_BASE = poon.raiz.scale.x;
const emP = (par, x, y, z, ry, pose, t, o = {}) => { poe(poon.raiz, par); vis(poon.raiz, true); poon.raiz.scale.setScalar(POON_BASE * (o.sc || 1)); poon.raiz.position.set(x, y, z); poon.raiz.rotation.set(0, ry, o.rz || 0); poon.pose(pose); poon.rosto(t, { boca: 0, ...o.rosto }); };

// ── sala do Seu Zé ───────────────────────────────────────────────────────
const KS = mundo({ ceu: '#cfe9f2', hemi: ['#fff6e4', '#8a7a60', 1.1], sol: ['#fff1d6', 1.8, [4, 9, 8]], sombra: 7 });
const S = KS.s;
add(new T.PlaneGeometry(26, 14), M('#e4cf9f'), [0, 0, 2], [1, 1, 1], [-Math.PI / 2, 0, 0], S);
add(new T.BoxGeometry(26, 12, 0.2), M('#a9cfe0'), [0, 6, -1.6], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(26, 0.2, 0.26), M('#8a6440'), [0, 0.1, -1.45], [1, 1, 1], [0, 0, 0], S);
const zeFala = (t, pose) => { poe(ze.raiz, S); vis(ze.raiz, true); ze.raiz.position.set(0.9, 0, 0.8); ze.raiz.rotation.set(0, -0.3, 0); ze.pose(pose); ze.rosto(t, { boca: fala(t) }); };
const mesa = grupo(S, [-0.95, 0, 1.0]);
add(new T.CylinderGeometry(0.62, 0.62, 0.08, 28), M('#8a6440'), [0, 0.95, 0], [1, 1, 1], [0, 0, 0], mesa);
add(new T.CylinderGeometry(0.07, 0.07, 0.95, 10), M('#6a4a30'), [0, 0.47, 0], [1, 1, 1], [0, 0, 0], mesa);
add(new T.CylinderGeometry(0.38, 0.38, 0.06, 20), M('#6a4a30'), [0, 0.03, 0], [1, 1, 1], [0, 0, 0], mesa);
add(new T.CylinderGeometry(0.58, 0.5, 0.18, 32, 1, true), M('#d8e4ec', { side: T.DoubleSide }), [0, 1.08, 0], [1, 1, 1], [0, 0, 0], mesa);
add(new T.CylinderGeometry(0.56, 0.56, 0.02, 32), M('#2f8fc8', { roughness: 0.2 }), [0, 1.13, 0], [1, 1, 1], [0, 0, 0], mesa);
const miniBalsa = balsa(mesa); miniBalsa.scale.setScalar(0.09); miniBalsa.position.set(0, 1.18, 0);

// ── mar (dia, chuva, noite) ──────────────────────────────────────────────
const KD = mundo({ ceu: '#a9d6ef', nevoa: ['#bfe0f2', 30, 150], hemi: ['#f4f8ff', '#3a6a8a', 1.15], sol: ['#fff4e0', 2.0, [20, 30, 30]], sombra: 14 });
const D = KD.s; const marD = mar(D, '#2f86c8'); KD.sol.shadow.camera.far = 120;
const corCeu = new T.Color(), cDia = new T.Color('#a9d6ef'), cChuva = new T.Color('#6f7f8c'), cNoite = new T.Color('#0a1430'), cPoente = new T.Color('#f2a868');
const ambiente = (ceu, hemi, sol) => { D.background.copy(ceu); D.fog.color.copy(ceu); KD.hemi.intensity = hemi; KD.sol.intensity = sol; };
const nav = navio(D);
const raft = balsa(D);
const sub = grupo(D); add(CAP(0.5, 4.2), M('#3a4048', { roughness: 0.5, metalness: 0.4 }), [0, 0, 0], [1, 1, 1], [0, 0, Math.PI / 2], sub);
add(RB(1.0, 0.9, 0.5, 0.1), M('#3a4048', { metalness: 0.4 }), [0.3, 0.7, 0], [1, 1, 1], [0, 0, 0], sub); add(new T.CylinderGeometry(0.04, 0.04, 0.8, 8), M('#2a2f35'), [0.5, 1.4, 0], [1, 1, 1], [0, 0, 0], sub);
const rg = grupo(D); const torp = grupo(D); add(CAP(0.1, 0.9), M('#5a6068', { metalness: 0.5 }), [0, 0, 0], [1, 1, 1], [0, 0, Math.PI / 2], torp);
const rastro = add(new T.PlaneGeometry(1, 0.35), MB('#ffffff', { transparent: true, opacity: 0.7 }), [0.5, 0.04, 0], [1, 1, 1], [-Math.PI / 2, 0, 0], rg); rastro.castShadow = false;
const bolaFogo = add(SPH(1, 18, 14), MB('#ffa020', { transparent: true, opacity: 0.95 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], D); bolaFogo.castShadow = false;
const coluna = add(new T.CylinderGeometry(0.7, 1.1, 1, 16), MB('#e8f4ff', { transparent: true, opacity: 0.8 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], D); coluna.castShadow = false;
const fumaca = []; for (let i = 0; i < 12; i++) fumaca.push(add(SPH(0.5, 10, 8), MB('#3a3a3e', { transparent: true, opacity: 0.6 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], D));
const chuvaGotas = []; for (let i = 0; i < 70; i++) chuvaGotas.push(add(new T.CylinderGeometry(0.012, 0.012, 0.7, 4), MB('#cfe8ff', { transparent: true, opacity: 0.7 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], D));
const capa = add(RB(1.3, 0.04, 1.0, 0.02), M('#ece4d0', { roughness: 0.95, side: T.DoubleSide }), [0, 0, 0], [1, 1, 1], [0, 0, 0], D);
const pingos = []; for (let i = 0; i < 10; i++) pingos.push(add(SPH(0.05, 8, 6), MB('#9fd0ff'), [0, 0, 0], [1, 1, 1], [0, 0, 0], D));
const pedaco = peixe(D), aves = [gaivota(D), gaivota(D)];
const linha = add(new T.CylinderGeometry(0.008, 0.008, 1, 4), MB('#f0f0e8'), [0, 0, 0], [1, 1, 1], [0, 0, 0], D);
const lua = add(SPH(3.2, 30, 20), MB('#fff8e0'), [-14, 14, -55], [1, 1, 1], [0, 0, 0], D); lua.castShadow = false; lua.visible = false;
const nos = []; for (let i = 0; i < 16; i++) nos.push(add(SPH(0.07, 8, 6), M('#d8c8a0'), [0, 0, 0], [1, 1, 1], [0, 0, 0], D));
const corda = add(new T.CylinderGeometry(0.015, 0.015, 1, 5), M('#d8c8a0'), [0, 0, 0], [1, 1, 1], [0, 0, 0], D);
const barcoPesca = barco(D);
const med = medalha(D);

const falando0 = (t) => ({ ...POSES.falando(t) });
const BAL = (t, k = 1) => 0.1 + 0.05 * Math.sin(t * 1.4 * k);
function balsaPos(t, x = 0, z = 0) { poe(raft, D); vis(raft, true); raft.position.set(x, BAL(t), z); raft.rotation.set(0.03 * Math.sin(t * 1.1), 0.0, 0.035 * Math.sin(t * 0.9 + 1)); }

function quadro(t) {
  const falando = falando0(t), aceno = mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9));
  ze.raiz.visible = false; poon.raiz.visible = false; pesc.forEach((p) => (p.raiz.visible = false));
  [nav, raft, sub, torp, rg, rastro, bolaFogo, coluna, ...fumaca, ...chuvaGotas, capa, ...pingos, pedaco, ...aves, linha, lua, ...nos, corda, barcoPesca, med, miniBalsa].forEach((o) => vis(o, false));
  ambiente(cDia, 1.15, 2.0); const BX = 0;
  // ───── gancho
  if (t < E.w_poon) {
    zeFala(t, mix(falando, POSES.aponta(t), seg(t, 0.6, 1.2) * (0.5 + 0.5 * Math.sin(t * 0.9)))); vis(miniBalsa, true);
    miniBalsa.rotation.set(0.05 * Math.sin(t * 1.5), 0.4 + 0.3 * Math.sin(t * 0.5), 0.05 * Math.sin(t * 1.3)); miniBalsa.position.y = 1.18 + 0.01 * Math.sin(t * 1.6);
    const p = io(seg(t, 0, E.w_poon)); return { mundo: S, cam: [lerp(0.2, 0.0, p), 2.0, lerp(10.4, 9.4, p)], olha: [-0.1, 1.6, 0], fov: 36 };
  }
  // ───── Poon, garçom num navio de carga
  if (t < E.w_navio) {
    poe(nav, D); vis(nav, true); nav.position.set(0, 0.35 + 0.05 * Math.sin(t * 1.2), 0); nav.rotation.set(0, 0, 0.012 * Math.sin(t * 1.1)); marD(t, 0, 0, 0.1);
    const u = t - E.w_poon;
    emP(nav, -1.75, 1.72, 0.2, 0.15, mix(POSES.parado(t), POSES.aceno(t), seg(u, 0.8, 1.4)), t);
    const p = io(seg(t, E.w_poon, E.w_navio)); return { mundo: D, cam: [lerp(-2.1, -1.8, p), lerp(3.0, 2.8, p), lerp(7.4, 6.4, p)], olha: [-1.75, 2.5, 0], fov: 40 };
  }
  // ───── submarino, torpedo, o navio afunda
  if (t < E.w_balsa) {
    const hit = E.x_afunda, s = Math.max(0, t - hit), a = seg(t, hit, hit + 1.6), sink = io(seg(t, hit, E.w_balsa + 0.3));
    marD(t, 0, 0, 0.12); poe(nav, D); vis(nav, true); nav.position.set(0, 0.35 - 2.6 * sink, 0); nav.rotation.set(0.02 * Math.sin(s * 6) * (1 - a), 0, -0.5 * sink + 0.012 * Math.sin(t));
    const emerg = io(seg(t, E.w_navio + 0.6, E.w_navio + 2.4)); vis(sub, emerg > 0.02); sub.position.set(-4.6, -0.9 + 0.75 * emerg, 5.2); sub.rotation.set(0, -0.2, 0.02 * Math.sin(t * 1.3));
    const P0 = [-3.3, 4.6], P1 = [0.3, 1.2], tl = seg(t, E.w_navio + 2.6, hit), dx = P1[0] - P0[0], dz = P1[1] - P0[1], fi = -Math.atan2(dz, dx);
    vis(torp, tl > 0 && t < hit); torp.position.set(P0[0] + dx * tl, -0.12, P0[1] + dz * tl); torp.rotation.set(0, fi, 0);
    vis(rg, tl > 0 && t < hit + 0.3); vis(rastro, tl > 0 && t < hit + 0.3); rg.position.set(P0[0], 0, P0[1]); rg.rotation.set(0, fi, 0); rastro.scale.set(Math.max(0.1, Math.hypot(dx, dz) * tl), 1, 1);
    vis(coluna, a > 0 && a < 1); coluna.position.set(0.2, 1.4 * a, 1.2); coluna.scale.set(1.2 * (0.5 + a), Math.max(0.01, 4 * Math.sin(a * 2.2)), 1.2 * (0.5 + a));
    vis(bolaFogo, a > 0 && a < 0.5); bolaFogo.position.set(0.3, 1.0, 1.4); bolaFogo.scale.setScalar(Math.max(0.01, 1.5 * Math.sin(a * 6.28)));
    fumaca.forEach((f, i) => { const b = seg(t, hit + 0.1, hit + 4); vis(f, b > 0 && b < 1); f.position.set(0 + (hash(i) - 0.5) * 2 + b, 1 + b * 3.5 * (0.5 + hash(i + 2)), 1 + hash(i + 4)); f.scale.setScalar(0.5 + b * 1.6 * (0.5 + hash(i + 6))); f.material.opacity = 0.6 * (1 - b); });
    const sh = t > hit && t < hit + 0.8 ? (1 - (t - hit) / 0.8) * 0.12 : 0;
    return { mundo: D, cam: [-0.5 + sacode(t, sh), 3.6 + sacode(t + 2, sh), 22], olha: [-0.5, 1.2, 1.5], fov: 48 };
  }
  // ───── a balsa pequena, longe de tudo
  if (t < E.w_comida) {
    const p = io(seg(t, E.w_balsa, E.w_comida)); marD(t, 0, 0, 0.12); balsaPos(t);
    emP(raft, 0, -0.2, 0.2, 0.0, { ...POSES.sentado_medo(t) }, t, { rosto: { medo: 0.4 } });
    poon.cab && null;
    return { mundo: D, cam: [lerp(0, 0.6, p), lerp(9.0, 2.6, p), lerp(20, 8.8, p)], olha: [0, lerp(0.2, 1.1, p), 0], fov: 42 };
  }
  // ───── comida e água, que não duram para sempre
  if (t < E.w_l1) {
    marD(t, 0, 0, 0.1); balsaPos(t); const u = t - E.w_comida;
    add; emP(raft, 0, -0.2, 0.2, 0.0, mix(POSES.sentado(), { oR: [0.5, -1.2], cR: -1.9, pR: -0.2 }, 0.6 + 0.4 * Math.sin(u * 2)), t);
    return { mundo: D, cam: [0.4, 2.4, 8.4], olha: [0, 1.1, 0], fov: 42 };
  }
  // ───── lição 1: a água da chuva
  if (t < E.w_l2) {
    const u = t - E.w_l1; ambiente(cChuva, 0.9, 0.8); marD(t, 0, 0, 0.2); balsaPos(t, 0, 0);
    emP(raft, 0, -0.2, 0.2, 0.0, { ...POSES.bracos_cima(t) }, t, { rosto: { fecha: 0 } });
    vis(capa, true); capa.position.set(0, 1.92 + BAL(t), 0.2); capa.rotation.set(-0.4, 0, 0);
    chuvaGotas.forEach((g, i) => { vis(g, true); const c = (t * 7 + hash(i) * 5) % 1; g.position.set((hash(i + 2) - 0.5) * 8, 7 - c * 7.5, (hash(i + 5) - 0.5) * 6 + 0.5); g.rotation.z = 0.15; });
    pingos.forEach((g, i) => { vis(g, true); const c = (t * 1.4 + i / 10) % 1; g.position.set(0.1 + (hash(i) - 0.5) * 0.5, 1.9 - c * 0.9 * (0.4 + 0.6 * c), 0.2 + (hash(i + 4) - 0.5) * 0.4); });
    return { mundo: D, cam: [0.4, 2.7, 8.4], olha: [0, 1.5, 0], fov: 42 };
  }
  // ───── lição 2: o anzol de mola vira pescaria
  if (t < E.w_l3) {
    const u = t - E.w_l2; marD(t, 0, 0, 0.1); balsaPos(t);
    const puxa = Math.sin(u * 2.6); emP(raft, 0, -0.2, 0.2, 0.0, { ...POSES.remando(t * 0.65), tr: 0.1 }, t);
    const fx = 1.7, fz = 0.9, fy = BAL(t);
    const pe = u > 3.2; const pj = seg(u, 3.2, 4.6); // peixe sai da água
    vis(linha, true); const topo = [0.5, 1.05 + fy, 1.0], fim = [fx, pe ? 1.0 + fy : -0.3, fz + 0.5];
    linha.position.set((topo[0] + fim[0]) / 2, (topo[1] + fim[1]) / 2, (topo[2] + fim[2]) / 2); linha.scale.set(1, Math.hypot(fim[0] - topo[0], fim[1] - topo[1], fim[2] - topo[2]), 1);
    linha.rotation.set(0, 0, Math.atan2(fim[0] - topo[0], fim[1] - topo[1]) * -1 + 0.0);
    vis(pedaco, true); pedaco.position.set(fx, pe ? 1.0 + 0.3 * Math.sin(pj * 3.1) + fy : -0.45, fz + 0.5); pedaco.rotation.set(0, 0, pe ? 0.7 * Math.sin(u * 14) : 0.3 * Math.sin(u * 3));
    aves.forEach((a, i) => { vis(a, true); const k = (u * 0.4 + i * 0.5) % 1; a.position.set(-3 + 6 * k, 3.2 + 0.4 * Math.sin(u * 3 + i), -2 + i); a.rotation.set(0, Math.PI * 0, 0.1 * Math.sin(u * 6 + i)); a.children.slice(3).forEach((w, j) => (w.rotation.x = 0.5 * Math.sin(u * 14 + j * 3))); });
    return { mundo: D, cam: [0.8, 2.4, 8.6], olha: [0.6, 1.0, 0], fov: 42 };
  }
  // ───── lição 3: nós na corda, luas cheias
  if (t < E.w_longe) {
    const u = t - E.w_l3, tl = seg(t, E.w_l3, E.w_longe); const noite = io(seg(u, 0.5, 2.2)); corCeu.copy(cDia).lerp(cNoite, noite); ambiente(corCeu, lerp(1.15, 0.45, noite), lerp(2.0, 0.5, noite));
    D.fog.far = 150; marD(t, 0, 0, 0.1); balsaPos(t); vis(lua, noite > 0.2); lua.position.set(-6, 13, -55); lua.scale.setScalar(1 + 0.0);
    emP(raft, 0, -0.2, 0.2, 0.0, mix(POSES.sentado(), { oL: [-0.9, -1.1], cL: -1.6, cab: [0.25, 0.5, 0] }, 0.5 + 0.5 * Math.sin(u * 2.1)), t);
    const n = 1 + Math.floor(14 * tl), mx = -1.2, mz = -1.2, base = 2.65 + BAL(t);
    vis(corda, true); corda.position.set(mx + 0.06, base - 1.2, mz + 0.08); corda.scale.set(1, 2.4, 1);
    nos.forEach((k, i) => { vis(k, i < n); k.position.set(mx + 0.06, base - 0.2 - i * 0.14, mz + 0.08); k.scale.setScalar(i === n - 1 ? 1 + 0.5 * Math.sin(u * 12) : 1); });
    return { mundo: D, cam: [-0.4, 2.6, 8.2], olha: [-0.2, 1.7, 0], fov: 42 };
  }
  // ───── mais de quatro meses à deriva (dia e noite passando)
  if (t < E.w_resgate) {
    const u = seg(t, E.w_longe, E.w_resgate); const ciclo = 0.5 + 0.5 * Math.sin(u * Math.PI * 2 * 2.5 - 1.2);
    corCeu.copy(cNoite).lerp(cPoente, Math.min(1, ciclo * 1.6)).lerp(cDia, Math.max(0, ciclo * 1.6 - 0.6)); ambiente(corCeu, lerp(0.5, 1.15, ciclo), lerp(0.6, 2.0, ciclo));
    marD(t, u * 40, 0, 0.18); balsaPos(t, 0, 0); vis(lua, ciclo < 0.35); lua.position.set(-6, 13, -55);
    emP(raft, 0, -0.2, 0.2, 0.0, mix(POSES.sentado(), { cab: [0.15, 0.6 * Math.sin(t * 0.8), 0] }, 0.5), t);
    return { mundo: D, cam: [lerp(-2.8, 2.8, io(u)), 2.4, 8.8], olha: [0, 2.3, 0], fov: 42 };
  }
  // ───── pescadores brasileiros o encontram
  if (t < E.w_medalha) {
    const u = seg(t, E.w_resgate, E.w_medalha); marD(t, 0, 0, 0.1); balsaPos(t, 0, 0);
    const bx = lerp(-14, -3.6, io(seg(t, E.w_resgate, E.d_vivo + 0.5)));
    poe(barcoPesca, D); vis(barcoPesca, true); barcoPesca.position.set(bx, 0.25 + 0.05 * Math.sin(t * 1.3), 1.0); barcoPesca.rotation.set(0.02 * Math.sin(t * 1.1), -0.12, 0.03 * Math.sin(t * 0.9));
    barcoPesca.userData.bandeira.rotation.y = 0.3 * Math.sin(t * 5);
    pesc.forEach((p, i) => { poe(p.raiz, barcoPesca); vis(p.raiz, true); p.raiz.position.set([-0.2, 0.7, 1.2][i], 0.7, [0.2, -0.15, 0.2][i]); p.raiz.rotation.set(0, 0.5, 0); p.pose(i === 1 ? POSES.bracos_cima(t + i) : POSES.aceno(t + i)); p.rosto(t, { semente: i, boca: 0.4 }); });
    emP(raft, 0, -0.2, 0.2, 0.3, t < E.d_vivo ? mix(POSES.sentado(), POSES.socorro(t), 0.0) : { ...POSES.bracos_cima(t) }, t);
    if (t < E.d_vivo - 1.2) poon.pose({ ...POSES.sentado(), oR: [2.4, -0.3], cR: -0.4 + 0.4 * Math.sin(t * 12), pR: -1.4 });
    return { mundo: D, cam: [lerp(-1.4, -0.8, u), 2.8, 13], olha: [-1.7, 1.3, 0.5], fov: 44 };
  }
  // ───── a medalha, setenta e dois anos de vida
  if (t < E.w_fim) {
    const u = seg(t, E.w_medalha, E.w_fim); marD(t, 0, 0, 0.0); ambiente(cDia, 1.15, 2.0);
    poe(raft, D); vis(raft, true); raft.position.set(0, 0.0, 0); raft.rotation.set(0, 0, 0);
    D.background.set('#cfe3ef'); vis(med, true); med.position.set(-0.12, 1.2, 0.5); med.rotation.set(0, 0.25 * Math.sin(t * 1.5), 0); med.scale.setScalar(0.34 * ob(seg(u, 0, 0.2)));
    emP(D, 0, 0.11, 0, 0.0, mix(POSES.parado(t), POSES.aceno(t), seg(t, E.w_medalha + 1.2, E.w_medalha + 1.8)), t, { sc: 1.0 });
    return { mundo: D, cam: [lerp(-0.2, 0.2, u), 2.4, lerp(8.4, 7.2, u)], olha: [0.0, 1.75, 0], fov: 40 };
  }
  // ───── fecho
  zeFala(t, t > E.w_fim + 0.6 ? aceno : falando);
  return { mundo: S, cam: [0.2, 2.0, 10.0], olha: [0.1, 1.8, 0], fov: 36 };
}

const diasTxt = (t) => `${Math.max(1, Math.min(133, Math.round(1 + 132 * io(seg(t, E.w_longe + 0.2, E.w_resgate - 0.3)))))} DIAS`;
roda({
  quadro,
  destaque: /poon|balsa|navio|submarino|água|chuva|lição|anzol|nós|luas|dias|pescadores|brasileiros|vivo|medalha|segue|curte|cuidar|inventar|firme/i,
  textos: {
    titulo: [0.25, E.w_poon - 0.1, 'POON LIM<br><i>133 DIAS NO MAR</i><small>sozinho numa balsa</small>'],
    chips: [[E.w_poon + 0.1, E.w_navio - 0.1, '<b>🍽️</b>POON ERA GARÇOM DE UM NAVIO'], [E.w_navio + 0.1, E.w_balsa - 0.1, '<b>💥</b>1942: O SUBMARINO ATACA'],
      [E.w_balsa + 0.1, E.w_comida - 0.1, '<b>🛟</b>UMA BALSA DE 2,5 METROS'], [E.w_comida + 0.1, E.w_l1 - 0.1, '<b>🍫</b>COMIDA E ÁGUA NÃO DURAM'],
      [E.w_l1 + 0.1, E.w_l2 - 0.1, '<b>1️⃣</b>CUIDAR DA ÁGUA: JUNTAR CHUVA'], [E.w_l2 + 0.1, E.w_l3 - 0.1, '<b>2️⃣</b>INVENTAR: ANZOL DE MOLA'],
      [E.w_l3 + 0.1, E.w_longe - 0.1, '<b>3️⃣</b>CABEÇA FIRME: NÓS E LUAS'], [E.w_resgate + 0.1, E.w_medalha - 0.1, '<b>🇧🇷</b>PESCADORES BRASILEIROS, 1943'],
      [E.w_medalha + 0.1, E.w_fim - 0.1, '<b>🏅</b>MEDALHA DO REI DA INGLATERRA']],
    grandes: [[E.w_longe + 0.2, E.w_resgate - 0.1, (t) => diasTxt(t)], [E.w_medalha + 2.6, E.w_fim - 0.1, () => '72 ANOS']],
    flash: [E.d_dias, E.x_afunda, E.d_vivo],
  },
});

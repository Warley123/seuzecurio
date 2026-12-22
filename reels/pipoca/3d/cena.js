// Por dentro: por que o milho vira pipoca (água presa no grão vira vapor, pressão ~9x, estoura e vira do avesso).
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda, texCanvas } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';

const MB = (c, o = {}) => new T.MeshBasicMaterial({ color: c, ...o });
const AM = '#f2b81e';

function pipoca(par, sc = 1) {
  const g = grupo(par), cs = ['#fff8e6', '#fff0c6', '#fffdf4'];
  [[0, 0, 0, 0.5], [0.4, 0.1, 0.1, 0.38], [-0.38, 0.05, 0.1, 0.4], [0.1, 0.4, -0.1, 0.38], [0.15, -0.3, 0.2, 0.34], [-0.2, 0.3, 0.2, 0.3], [0.05, 0.05, 0.45, 0.34], [-0.1, -0.25, -0.15, 0.3]]
    .forEach(([x, y, z, rr], i) => add(SPH(rr, 14, 10), M(cs[i % 3], { roughness: 0.95 }), [x, y, z], [1, 1, 1], [0, 0, 0], g));
  add(SPH(0.13, 8, 6), M(AM), [-0.1, -0.42, 0.12], [1, 0.7, 1], [0, 0, 0], g); g.scale.setScalar(sc); return g;
}
const chama = (par, n = 7, raio = 1.0) => { const l = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2;
  const c = add(new T.ConeGeometry(0.17, 0.7, 10), MB(i % 2 ? '#ff7a1a' : '#ffc02a', { transparent: true, opacity: 0.92 }), [Math.cos(a) * raio, 0, Math.sin(a) * raio], [1, 1, 1], [0, 0, 0], par); c.castShadow = false; l.push(c); }
  return (t, f = 1) => l.forEach((c, i) => { const s = (0.8 + 0.35 * Math.sin(t * 13 + i * 2.1)) * f; c.scale.set(1, Math.max(0.01, s), 1); c.position.y = 0.45 * s; }); };

// ── sala do Seu Zé ───────────────────────────────────────────────────────
const KS = mundo({ ceu: '#cfe9f2', hemi: ['#fff6e4', '#8a7a60', 1.1], sol: ['#fff1d6', 1.8, [4, 9, 8]], sombra: 7 });
const S = KS.s;
add(new T.PlaneGeometry(26, 14), M('#e4cf9f'), [0, 0, 2], [1, 1, 1], [-Math.PI / 2, 0, 0], S);
add(new T.BoxGeometry(26, 12, 0.2), M('#f0c27a'), [0, 6, -1.6], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(26, 0.2, 0.26), M('#8a6440'), [0, 0.1, -1.45], [1, 1, 1], [0, 0, 0], S);
const ze = pessoa(S, { ze: true, camisa: '#c0402a', escala: 0.9 });
function zeFala(t, pose) { ze.raiz.visible = true; ze.raiz.position.set(0.9, 0, 0.8); ze.raiz.rotation.set(0, -0.3, 0); ze.pose(pose); ze.rosto(t, { boca: fala(t) }); }
// mesinha com tigela de pipoca
const mesa = grupo(S, [-0.95, 0, 1.0]);
add(new T.CylinderGeometry(0.62, 0.62, 0.08, 28), M('#8a6440'), [0, 0.95, 0], [1, 1, 1], [0, 0, 0], mesa);
add(new T.CylinderGeometry(0.07, 0.07, 0.95, 10), M('#6a4a30'), [0, 0.47, 0], [1, 1, 1], [0, 0, 0], mesa);
add(new T.CylinderGeometry(0.38, 0.38, 0.06, 20), M('#6a4a30'), [0, 0.03, 0], [1, 1, 1], [0, 0, 0], mesa);
add(new T.CylinderGeometry(0.5, 0.32, 0.45, 28, 1, true), M('#d8382a', { side: T.DoubleSide }), [0, 1.2, 0], [1, 1, 1], [0, 0, 0], mesa);
add(new T.CylinderGeometry(0.32, 0.32, 0.03, 24), M('#d8382a'), [0, 0.99, 0], [1, 1, 1], [0, 0, 0], mesa);
const pilhaS = []; for (let i = 0; i < 12; i++) { const a = hash(i) * 6.28, d = hash(i + 4) * 0.28; const p = pipoca(mesa, 0.2 + hash(i + 7) * 0.05); p.position.set(Math.cos(a) * d, 1.4 + hash(i + 9) * 0.1 - d * 0.1, Math.sin(a) * d); p.rotation.set(hash(i), hash(i + 1) * 6, 0); pilhaS.push(p); }

// ── corte do grão ────────────────────────────────────────────────────────
const KG = mundo({ ceu: '#2b1a12', hemi: ['#ffe9c8', '#5a3a2a', 1.15], sol: ['#fff1d6', 1.6, [2, 6, 10]], sombra: 6 });
const G = KG.s;
const fundoTx = texCanvas(256, 256, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.7); g.addColorStop(0, '#7a4a2a'); g.addColorStop(1, '#2b1a12'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
add(new T.PlaneGeometry(40, 40), MB('#ffffff', { map: fundoTx }), [0, 0, -4], [1, 1, 1], [0, 0, 0], G).castShadow = false;
const grao = grupo(G, [0, 0, 0]);
const bico = add(new T.ConeGeometry(0.62, 0.9, 20), M(AM, { roughness: 0.4 }), [0, -1.45, 0], [1, 1, 0.3], [Math.PI, 0, 0], grao);
const casca = add(SPH(1, 40, 30), M(AM, { roughness: 0.35 }), [0, 0, 0], [1.0, 1.3, 0.3], [0, 0, 0], grao);
const miolo = add(SPH(1, 40, 30), M('#fff3cc', { roughness: 0.9 }), [0, 0, 0.12], [0.86, 1.14, 0.3], [0, 0, 0], grao);
const gota = add(SPH(1, 24, 18), M('#3fa0ff', { roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.95 }), [0, 0.15, 0.4], [0.34, 0.4, 0.3], [0, 0, 0], grao);
const vap = []; for (let i = 0; i < 46; i++) vap.push(add(SPH(0.1, 10, 8), MB('#ffffff', { transparent: true, opacity: 0.85 }), [0, 0, 0.55], [1, 1, 1], [0, 0, 0], grao));
const setas = []; for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2, g = grupo(grao, [0, 0, 0.45]); g.rotation.z = a;
  add(RB(0.5, 0.12, 0.08, 0.04), MB('#ff3a1a'), [1.0, 0, 0], [1, 1, 1], [0, 0, 0], g).castShadow = false;
  add(new T.ConeGeometry(0.2, 0.34, 3), MB('#ff3a1a'), [1.38, 0, 0], [1, 1, 1], [0, 0, -Math.PI / 2], g).castShadow = false; setas.push(g); }
const corCasca = new T.Color(AM), corQuente = new T.Color('#e8401a');
const grao3 = pipoca(G, 1.9); grao3.visible = false;
const casqueiro = add(SPH(0.2, 10, 8), M(AM), [0, 0, 0], [1, 0.7, 0.5], [0, 0, 0], G);
const fG = grupo(G, [0, -2.2, 0.3]); const animaChama = chama(fG, 7, 1.15);
const panG = add(new T.CylinderGeometry(2.2, 2.0, 0.3, 40), M('#3a3a42', { roughness: 0.4, metalness: 0.5 }), [0, -2.75, 0.3], [1, 1, 1], [0, 0, 0], G);

// ── panela ───────────────────────────────────────────────────────────────
const KP = mundo({ ceu: '#3a2a22', hemi: ['#fff0d8', '#4a3a30', 1.0], sol: ['#fff1d6', 1.6, [3, 8, 8]], sombra: 7 });
const P = KP.s;
add(new T.PlaneGeometry(30, 20), M('#5a4a42'), [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0], P);
add(new T.BoxGeometry(30, 14, 0.2), M('#c9a070'), [0, 7, -3.5], [1, 1, 1], [0, 0, 0], P);
add(RB(4.4, 0.7, 4.4, 0.15), M('#2a2a30', { roughness: 0.5, metalness: 0.3 }), [0, 0.35, 0], [1, 1, 1], [0, 0, 0], P);
const fP = grupo(P, [0, 0.7, 0]); const animaChamaP = chama(fP, 9, 0.9);
const panela = grupo(P, [0, 1.3, 0]);
add(new T.CylinderGeometry(1.45, 1.3, 0.8, 40, 1, true), M('#8a8f98', { roughness: 0.35, metalness: 0.6, side: T.DoubleSide }), [0, 0.4, 0], [1, 1, 1], [0, 0, 0], panela);
add(new T.CylinderGeometry(1.3, 1.3, 0.05, 40), M('#2a2a2e'), [0, 0.03, 0], [1, 1, 1], [0, 0, 0], panela);
add(new T.TorusGeometry(1.45, 0.05, 8, 40), M('#aeb4bc', { metalness: 0.6, roughness: 0.3 }), [0, 0.8, 0], [1, 1, 1], [Math.PI / 2, 0, 0], panela);
add(RB(1.0, 0.1, 0.22, 0.04), M('#3a2a20'), [0.55, 0.65, -1.6], [1, 1, 1], [0, 0.5, 0], panela);
const NK = 16; const nuc = [];
for (let i = 0; i < NK; i++) { const a = hash(i * 3) * 6.28, d = Math.sqrt(hash(i * 3 + 1)) * 0.95;
  nuc.push({ x: Math.cos(a) * d, z: Math.sin(a) * d, tp: 0.4 + hash(i + 40) * 3.2, k: add(SPH(0.14, 12, 10), M(AM), [0, 0, 0], [0.9, 1.1, 0.9], [0, 0, 0], panela), p: pipoca(panela, 0.34 + hash(i + 2) * 0.1) }); }
const bocaCalor = []; for (let i = 0; i < 12; i++) bocaCalor.push(add(SPH(0.05, 6, 5), MB('#ffd9a0', { transparent: true, opacity: 0.5 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], P));

function quadro(t) {
  const falando = { ...POSES.falando(t) };
  const aponta = mix(falando, POSES.aponta(t), 0.6 + 0.4 * Math.sin(t * 1.2));
  ze.raiz.visible = false; grao3.visible = false; casqueiro.visible = false;
  // ───── gancho
  if (t < E.w_agua) {
    zeFala(t, mix(falando, aponta, seg(t, 0.6, 1.2)));
    pilhaS.forEach((p, i) => { p.position.y = 1.4 + hash(i + 9) * 0.1 + Math.max(0, Math.sin(t * 3 + i * 1.7)) * 0.015; });
    const p = io(seg(t, 0, E.w_agua));
    return { mundo: S, cam: [lerp(0.2, 0.0, p), 2.0, lerp(10.4, 9.4, p)], olha: [-0.1, 1.6, 0], fov: 36 };
  }
  // helper do grão (mundo G)
  const grP = (opt) => { const { pos = [0, 0, 0], s = 1, rot = 0, tremor = 0, quente = 0, gotaS = 1, nVap = 0, vel = 1, seta = 0, chamaF = 0, casc = true } = opt;
    grao.visible = casc; grao.position.set(pos[0] + tremor * Math.sin(t * 61) * 0.05, pos[1] + tremor * Math.sin(t * 53 + 1) * 0.05, pos[2]); grao.scale.setScalar(s); grao.rotation.y = rot;
    casca.material.color.copy(corCasca).lerp(corQuente, quente); bico.material.color.copy(casca.material.color);
    gota.visible = gotaS > 0.02; gota.scale.set(0.34 * gotaS, 0.4 * gotaS, 0.3 * gotaS);
    vap.forEach((v, i) => { const on = i < nVap; v.visible = on; if (!on) return; const a = t * vel * (1.5 + hash(i) * 2) + i * 2.3, b = t * vel * (1.3 + hash(i + 5) * 2) + i * 1.1;
      v.position.set(Math.sin(a) * 0.55 * (0.5 + hash(i + 2) * 0.5), 0.1 + Math.sin(b) * 0.9 * (0.4 + hash(i + 3) * 0.6), 0.55); v.scale.setScalar(0.8 + 0.5 * hash(i + 8)); });
    setas.forEach((g, i) => { g.visible = seta > 0; g.scale.setScalar(Math.max(0.001, seta));
      g.children[0].position.x = 1.0 + 0.12 * Math.sin(t * 12 + i); g.children[1].position.x = 1.38 + 0.12 * Math.sin(t * 12 + i); });
    animaChama(t, chamaF); fG.visible = chamaF > 0; panG.visible = chamaF > 0; };
  fG.visible = false; panG.visible = false; grao.visible = false;
  const gCam = (z = 9.2, x = 0) => ({ mundo: G, cam: [x, -0.7, z], olha: [x, -1.0, 0], fov: 40 });
  // ───── dentro do grão tem uma gotinha de água
  if (t < E.w_calor) {
    const p = seg(t, E.w_agua, E.w_agua + 0.7);
    grP({ pos: [0, 0.3, 0], s: 0.9 * ob(p), rot: 0.35 * Math.sin(t * 0.8), gotaS: 1 + 0.12 * Math.sin(t * 5) });
    const q = io(seg(t, E.w_agua, E.w_calor)); return gCam(lerp(10.5, 8.6, q));
  }
  // ───── calor: panela, depois grão em cima do fogo
  if (t < E.d_vapor) {
    const tt = t - E.w_calor;
    if (tt < 2.0) { // panela vista de cima
      const c = seg(tt, 0, 2.0); animaChamaP(t, 0.5 + oc(c) * 0.9); fP.visible = true; panela.visible = true;
      nuc.forEach((n, i) => { n.k.visible = true; n.p.visible = false; n.k.position.set(n.x, 0.15, n.z); });
      bocaCalor.forEach((b, i) => { const u = (t * 0.5 + hash(i)) % 1; b.position.set((hash(i + 3) - 0.5) * 2.2, 1.5 + u * 2.2, (hash(i + 6) - 0.5) * 2.2); b.material.opacity = 0.5 * (1 - u); });
      return { mundo: P, cam: [lerp(0.4, 0, c), lerp(4.2, 3.6, c), 8.0], olha: [0, 1.2, 0], fov: 40 };
    }
    const q = seg(tt, 2.0, E.d_vapor - E.w_calor);
    grP({ pos: [0, 0.3, 0], s: 0.85, rot: 0.3 * Math.sin(t * 0.8), quente: q * 0.35, gotaS: 1 - 0.7 * q, nVap: Math.floor(q * 22), vel: 1 + q, chamaF: oc(seg(tt, 2.0, 2.6)) });
    return gCam(8.8);
  }
  // ───── pressão sobe
  if (t < E.t_pof) {
    const q = io(seg(t, E.d_vapor, E.t_pof - 0.25)); const rq = seg(t, E.w_pressao, E.t_pof);
    grP({ pos: [0, 0.3, 0], s: 0.85 * (1 + 0.04 * Math.sin(t * 9) * q), tremor: 0.2 + 1.8 * rq, quente: 0.35 + 0.65 * q, gotaS: 0, nVap: 46, vel: 2 + 3 * q, seta: oc(seg(t, E.w_pressao + 0.3, E.w_pressao + 1.0)) * (0.8 + 0.3 * Math.sin(t * 14)), chamaF: 1 });
    return gCam(lerp(8.8, 7.8, q));
  }
  // ───── pof! vira do avesso
  if (t < E.w_fofa) {
    const u = t - E.t_pof;
    const kk = seg(u, 0, 0.35), k = ob(kk);
    if (u < 0.06) grP({ pos: [0, 0.3, 0], s: 0.85, tremor: 2, quente: 1, nVap: 46, vel: 5, chamaF: 1 });
    fG.visible = true; panG.visible = true; animaChama(t, 1);
    grao3.visible = true; grao3.position.set(0, 0.3 + 0.35 * Math.sin(u * 3) * (1 - kk), 0.4); grao3.scale.setScalar(Math.max(0.001, 1.9 * k)); grao3.rotation.set(0, u * 0.8, 0.1 * Math.sin(u * 3));
    casqueiro.visible = true; casqueiro.position.set(2.2 * u, 0.3 + 3.2 * u - 6 * u * u, 0.6 + u); casqueiro.rotation.set(u * 8, u * 6, 0);
    return gCam(lerp(7.8, 9.0, kk));
  }
  // ───── pipoca estourando na panela
  if (t < E.w_fim) {
    fP.visible = true; panela.visible = true; animaChamaP(t, 1.4);
    nuc.forEach((n, i) => { const tp = E.t_pof + 0.1 + n.tp; const dt = t - tp;
      if (dt < 0) { n.k.visible = true; n.p.visible = false; n.k.position.set(n.x + 0.015 * Math.sin(t * 40 + i), 0.15, n.z); return; }
      n.k.visible = false; n.p.visible = true; const per = 0.9 + hash(i) * 0.4, ph = (dt % per) / per; const alt = dt < per ? 4 * ph * (1 - ph) * (1.7 + hash(i + 4)) : 0.18 * Math.max(0, Math.sin(ph * Math.PI));
      const gr = Math.min(1, dt / 0.15); n.p.position.set(n.x * (1 + 0.1 * Math.min(dt, 1)), 0.35 + alt * 1.5 + 0.2 * Math.min(1, dt), n.z); n.p.rotation.set(dt * 2, dt * 3 + i, 0);
      n.p.scale.setScalar((0.34 + hash(i + 2) * 0.1) * ob(gr)); });
    const q = io(seg(t, E.w_fofa, E.w_fim));
    return { mundo: P, cam: [lerp(0.0, 0.4, q), lerp(4.0, 3.4, q), 8.4], olha: [0, 1.7, 0], fov: 42 };
  }
  // ───── fecho
  zeFala(t, t > E.w_fim + 0.6 ? mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9)) : falando);
  pilhaS.forEach((p, i) => { p.position.y = 1.4 + hash(i + 9) * 0.1 + Math.max(0, Math.sin(t * 3 + i * 1.7)) * 0.02; });
  return { mundo: S, cam: [0.2, 2.0, 9.8], olha: [0.0, 1.7, 0], fov: 36 };
}

roda({
  quadro,
  destaque: /pipoca|milho|água|vapor|nove|pressão|estoura|pof|avesso|fofinha|segue|curte|casca|graus/i,
  textos: {
    titulo: [0.25, E.w_agua - 0.1, 'POR QUE O MILHO<br><i>VIRA PIPOCA?</i><small>por dentro do grão</small>'],
    chips: [[E.w_agua + 0.05, E.w_calor - 0.1, '<b>💧</b>UMA GOTINHA DE ÁGUA NO GRÃO'], [E.w_calor + 0.05, E.w_pressao - 0.1, '<b>🔥</b>CALOR: A ÁGUA VIRA VAPOR'],
      [E.w_pressao + 0.05, E.t_pof - 0.1, '<b>💥</b>PRESSÃO 9 VEZES MAIOR'], [E.t_pof + 0.05, E.w_fofa - 0.1, '<b>🍿</b>ESTOURA E VIRA DO AVESSO'],
      [E.w_fofa + 0.05, E.w_fim - 0.1, '<b>☁️</b>O MIOLO INCHA, FOFINHO']],
    grandes: [[E.w_calor + 2.2, E.w_pressao - 0.1, (t) => `${Math.round(25 + 155 * io(seg(t, E.w_calor + 2.2, E.d_vapor + 0.4)))}°C`]],
    flash: [E.d_vapor, E.d_nove, E.t_pof],
  },
});

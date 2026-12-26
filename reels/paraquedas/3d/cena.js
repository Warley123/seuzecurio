// Por dentro: como o paraquedas funciona (queda livre ~200 km/h; copa enche de ar; o ar empurra de volta; ~20 km/h; cordas dirigem).
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda, texCanvas } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';
import { nuvens } from '/motor3d/objetos.js';

const MB = (c, o = {}) => new T.MeshBasicMaterial({ color: c, ...o });
const UP = new T.Vector3(0, 1, 0);
function linha(par, a, b, cor = '#f4f0e0', r = 0.018) {
  const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A);
  const m = add(new T.CylinderGeometry(r, r, 1, 5), MB(cor), [0, 0, 0], [1, 1, 1], [0, 0, 0], par); m.castShadow = false;
  m.position.copy(A.clone().add(B).multiplyScalar(0.5)); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(UP, d.normalize()); return m;
}

// ── sala do Seu Zé ───────────────────────────────────────────────────────
const KS = mundo({ ceu: '#cfe9f2', hemi: ['#fff6e4', '#8a7a60', 1.1], sol: ['#fff1d6', 1.8, [4, 9, 8]], sombra: 7 });
const S = KS.s;
add(new T.PlaneGeometry(26, 14), M('#e4cf9f'), [0, 0, 2], [1, 1, 1], [-Math.PI / 2, 0, 0], S);
add(new T.BoxGeometry(26, 12, 0.2), M('#c9dfe8'), [0, 6, -1.6], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(26, 0.2, 0.26), M('#8a6440'), [0, 0.1, -1.45], [1, 1, 1], [0, 0, 0], S);
const ze = pessoa(S, { ze: true, camisa: '#c4452f', escala: 0.9 });
function zeFala(t, pose) { ze.raiz.visible = true; ze.raiz.position.set(0.6, 0, 0.8); ze.raiz.rotation.set(0, -0.3, 0); ze.pose(pose); ze.rosto(t, { boca: fala(t) }); }
// quadro de paraquedas na parede
const quad = grupo(S, [-2.3, 3.6, -1.4]);
add(new T.BoxGeometry(3.0, 3.0, 0.1), M('#5a3a22'), [0, 0, 0], [1, 1, 1], [0, 0, 0], quad);
add(new T.BoxGeometry(2.7, 2.7, 0.08), MB('#8fd0ff'), [0, 0, 0.04], [1, 1, 1], [0, 0, 0], quad);
add(new T.SphereGeometry(0.9, 24, 12, 0, 6.283, 0, 1.5), MB('#e23a2a'), [0, 0.35, 0.1], [1, 0.7, 0.2], [0, 0, 0], quad);
add(new T.BoxGeometry(0.2, 0.3, 0.05), MB('#2f6a3a'), [0, -0.9, 0.1], [1, 1, 1], [0, 0, 0], quad);

// ── céu ──────────────────────────────────────────────────────────────────
const KC = mundo({ ceu: '#6fb4ee', hemi: ['#fff6e4', '#8fb4d8', 1.2], sol: ['#fff1d6', 2.0, [4, 12, 8]], sombra: 9 });
const C = KC.s;
const nv = []; for (let i = 0; i < 6; i++) { const g = grupo(C); nuvens(g, [[0, 0, 0, 1.1 + hash(i) * 0.6]], { semente: 20 + i }); g.userData = { x: (hash(i + 3) - 0.5) * 9, z: -4 - hash(i + 9) * 8, f: hash(i + 5) }; nv.push(g); }
function nuvensMove(v, t) { nv.forEach((g) => { const ci = ((g.userData.f + t * v / 30) % 1 + 1) % 1; g.position.set(g.userData.x, lerp(-14, 14, ci), g.userData.z); }); }
const riscos = []; for (let i = 0; i < 14; i++) riscos.push(add(new T.BoxGeometry(0.04, 1.6, 0.04), MB('#ffffff', { transparent: true, opacity: 0.55 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], C));
// pessoa em queda livre (de bruços)
const qg = grupo(C); const qp = pessoa(qg, { camisa: '#e07a1f', calca: '#2f3a63', escala: 1.0, capacete: '#1d5fb0' });
qp.raiz.rotation.set(Math.PI / 2, 0, 0); qp.raiz.position.set(0, 0, 0); qg.rotation.y = Math.PI / 2;
// paraquedista com copa
const pq = grupo(C);
const tecido = texCanvas(512, 64, (c, w, h) => { for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#e23a2a'; c.fillRect(i * w / 12, 0, w / 12 + 1, h); } });
const copaG = grupo(pq);
add(new T.SphereGeometry(2.0, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2), M('#ffffff', { map: tecido, side: T.DoubleSide, roughness: 0.7 }), [0, 0, 0], [1, 0.62, 1], [0, 0, 0], copaG);
const pilar = pessoa(pq, { camisa: '#e07a1f', calca: '#2f3a63', escala: 1.0, capacete: '#1d5fb0' });
pilar.raiz.position.set(0, -4.75, 0);
const cordas = []; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; cordas.push(linha(pq, [Math.cos(a) * 2.0, 0.02, Math.sin(a) * 2.0], [Math.cos(a) * 0.16, -3.15, Math.sin(a) * 0.1])); }
const pilot = add(SPH(0.28, 14, 10), M('#f2d23a'), [0, 0, 0], [1, 0.6, 1], [0, 0, 0], C);
// setas de ar
const setas = []; for (let i = 0; i < 9; i++) { const g = grupo(pq); add(new T.CylinderGeometry(0.07, 0.07, 0.9, 8), MB('#6fe0ff', { transparent: true, opacity: 0.9 }), [0, -0.2, 0], [1, 1, 1], [0, 0, 0], g).castShadow = false;
  add(new T.ConeGeometry(0.22, 0.45, 10), MB('#6fe0ff', { transparent: true, opacity: 0.9 }), [0, 0.45, 0], [1, 1, 1], [0, 0, 0], g).castShadow = false; setas.push(g); }
const setasBaixo = []; for (let i = 0; i < 5; i++) { const g = grupo(pq); add(new T.CylinderGeometry(0.06, 0.06, 0.7, 8), MB('#ffb21a', { transparent: true, opacity: 0.9 }), [0, 0.2, 0], [1, 1, 1], [0, 0, 0], g).castShadow = false;
  add(new T.ConeGeometry(0.2, 0.4, 10), MB('#ffb21a', { transparent: true, opacity: 0.9 }), [0, -0.3, 0], [1, 1, 1], [Math.PI, 0, 0], g).castShadow = false; setasBaixo.push(g); }

const POSE_PEND = (t) => mix(POSES.bracos_cima(t), { oL: [-2.3, 0], oR: [2.3, 0], cL: -0.1, cR: -0.1, cxL: 0.05, cxR: -0.05, cab: [0.1, 0, 0] }, 0.85);

function quadro(t) {
  const falando = { ...POSES.falando(t) };
  ze.raiz.visible = false; qg.visible = false; pq.visible = false; pilot.visible = false;
  riscos.forEach((r) => (r.visible = false)); setas.forEach((s) => (s.visible = false)); setasBaixo.forEach((s) => (s.visible = false));
  if (t < E.w_queda) {
    zeFala(t, mix(falando, POSES.aponta(t), seg(t, 0.6, 1.2)));
    const p = io(seg(t, 0, E.w_queda));
    return { mundo: S, cam: [lerp(0.3, 0.0, p), 2.0, lerp(10.8, 9.6, p)], olha: [-0.1, 1.7, 0], fov: 36 };
  }
  if (t < E.w_copa) {
    nuvensMove(40, t);
    qg.visible = true; qp.pose(POSES.queda(t)); qp.rosto(t, { boca: fala(t) }); qg.position.set(-1.5 + 0.05 * Math.sin(t * 2.3), 0.1 * Math.sin(t * 7.1), 0); qg.rotation.z = 0.04 * Math.sin(t * 3.7);
    riscos.forEach((r, i) => { r.visible = true; const c = ((hash(i) + t * 2.6) % 1); r.position.set((hash(i + 40) - 0.5) * 5.0, lerp(-6, 6, c), (hash(i + 70) - 0.5) * 2.5 + 0.8); });
    const p = io(seg(t, E.w_queda, E.w_copa));
    return { mundo: C, cam: [0, 0.2, lerp(10.5, 9.5, p)], olha: [0, 0, 0], fov: 40 };
  }
  if (t < E.w_ar) {
    const u = t - E.w_copa, ab = ob(seg(u, 0.3, 1.5));
    nuvensMove(lerp(40, 3, io(seg(u, 0.5, 1.8))), t);
    pq.visible = true; pq.position.set(0, 0.9, 0); pq.rotation.set(0, 0.5 * Math.sin(t * 0.5), 0.03 * Math.sin(t * 1.1));
    const k = Math.max(0.01, lerp(0.15, 1, ab)); copaG.scale.set(k, k * (1 + 0.04 * Math.sin(t * 3)), k);
    cordas.forEach((c) => (c.visible = ab > 0.2));
    pilar.pose(POSE_PEND(t)); pilar.rosto(t, { boca: fala(t) });
    pilot.visible = u < 1.3; pilot.position.set(0, lerp(-1.0, 3.2, oc(seg(u, 0, 0.9))), 0);
    const p = io(seg(t, E.w_copa, E.w_ar));
    return { mundo: C, cam: [0, lerp(0.6, 0.0, p), lerp(13.5, 14.5, p)], olha: [0, lerp(0.5, -0.4, p), 0], fov: 40 };
  }
  if (t < E.w_lento) {
    const u = t - E.w_ar; nuvensMove(3, t);
    pq.visible = true; pq.position.set(0, 0.9, 0); pq.rotation.set(0, 0.5 * Math.sin(t * 0.5), 0.03 * Math.sin(t * 1.1)); copaG.scale.set(1, 1 + 0.03 * Math.sin(t * 3), 1); cordas.forEach((c) => (c.visible = true));
    pilar.pose(POSE_PEND(t)); pilar.rosto(t, { boca: fala(t) });
    const sub = seg(u, 0.8, 1.8);
    setasBaixo.forEach((s, i) => { const f = (t * 0.9 + i / 5) % 1; s.visible = sub > 0; s.position.set(-1.7 + i * 0.85, lerp(2.3, 0.6, f), 0.3); s.children.forEach((m) => (m.material.opacity = 0.9 * Math.sin(f * Math.PI) * sub)); });
    const sup = seg(u, 2.8, 3.6);
    setas.forEach((s, i) => { const f = (t * 0.9 + i / 9) % 1; s.visible = sup > 0; s.position.set(-1.9 + (i % 5) * 0.95 + (i > 4 ? 0.45 : 0), lerp(-2.6, -0.4, f) - (i > 4 ? 0.7 : 0), 0.3); s.children.forEach((m) => (m.material.opacity = 0.9 * Math.sin(f * Math.PI) * sup)); });
    const p = io(seg(t, E.w_ar, E.w_lento));
    return { mundo: C, cam: [lerp(0.0, 0.6, p), lerp(-0.4, -0.8, p), lerp(14.5, 13.0, p)], olha: [0, lerp(-0.4, -0.2, p), 0], fov: 40 };
  }
  if (t < E.w_cordas) {
    nuvensMove(3, t);
    pq.visible = true; pq.position.set(0.1 * Math.sin(t * 0.6), 0.9 + 0.1 * Math.sin(t * 0.9), 0); pq.rotation.set(0, 0.4 * Math.sin(t * 0.4), 0.04 * Math.sin(t * 0.8)); copaG.scale.set(1, 1 + 0.02 * Math.sin(t * 2), 1); cordas.forEach((c) => (c.visible = true));
    pilar.pose(mix(POSE_PEND(t), POSES.parado(t), 0.3)); pilar.rosto(t, { boca: fala(t) });
    const p = io(seg(t, E.w_lento, E.w_cordas));
    return { mundo: C, cam: [lerp(0.6, -0.4, p), lerp(-0.8, -1.6, p), lerp(13.0, 12.2, p)], olha: [0, -0.5, 0], fov: 40 };
  }
  if (t < E.w_fim) {
    const u = t - E.w_cordas, ve = Math.sin(u * 0.9);
    nuvensMove(3, t);
    pq.visible = true; pq.position.set(0.5 * ve, 0.9, 0); pq.rotation.set(0, 0.9 * ve + 0.3, 0.16 * ve); copaG.scale.set(1, 1, 1); cordas.forEach((c) => (c.visible = true));
    pilar.pose(mix(POSE_PEND(t), { oL: [-2.1 + 0.4 * ve, 0], oR: [2.1 + 0.4 * ve, 0], cL: -0.1, cR: -0.1, cab: [0, -0.3 * ve, 0.1 * ve] }, 0.7)); pilar.rosto(t, { boca: fala(t) });
    const p = io(seg(t, E.w_cordas, E.w_fim));
    return { mundo: C, cam: [lerp(-0.4, 0.2, p), lerp(-1.4, -1.0, p), lerp(12.2, 12.8, p)], olha: [0, -0.5, 0], fov: 40 };
  }
  zeFala(t, t > E.w_fim + 0.6 ? mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9)) : falando);
  return { mundo: S, cam: [0.2, 2.0, 9.8], olha: [0.0, 1.7, 0], fov: 36 };
}

roda({
  quadro,
  destaque: /paraquedas|duzentos|quilômetros|copa|ar|queda|vinte|cordas|lado|segue|curte|coragem/i,
  textos: {
    titulo: [0.25, E.w_queda - 0.1, 'COMO O PARAQUEDAS<br><i>SEGURA A QUEDA?</i><small>por dentro dele</small>'],
    chips: [[E.w_queda + 0.05, E.w_copa - 0.1, '<b>🪂</b>QUEDA LIVRE: ~200 km/h'], [E.w_copa + 0.05, E.w_ar - 0.1, '<b>💨</b>A COPA ENCHE DE AR'],
      [E.w_ar + 0.05, E.w_lento - 0.1, '<b>⬆️</b>O AR EMPURRA DE VOLTA'], [E.w_lento + 0.05, E.w_cordas - 0.1, '<b>🐢</b>DESCIDA: ~20 km/h'],
      [E.w_cordas + 0.05, E.w_fim - 0.1, '<b>🧭</b>AS CORDAS DIRIGEM']],
    grandes: [], flash: [E.d_duzentos, E.d_vinte],
  },
});

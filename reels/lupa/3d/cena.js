// Por dentro: como a lupa queima papel (lente grossa no meio, junta a luz num ponto, calor, fogo, cuidado)
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';
const MB = (c, o = {}) => new T.MeshBasicMaterial({ color: c, ...o });

const K = mundo({ ceu: '#9fd8ff', hemi: ['#fff6e4', '#6a7a60', 1.2], sol: ['#fff1d6', 1.8, [4, 9, 8]], sombra: 7 });
const S = K.s;
add(new T.PlaneGeometry(40, 24), M('#8ac96a'), [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0], S);
for (let i = 0; i < 7; i++) add(SPH(1.1 + 0.4 * hash(i), 14, 10), MB('#ffffff', { transparent: true, opacity: 0.85 }), [-9 + i * 3, 7 + hash(i + 4) * 2, -8], [1.6, 0.6, 0.6], [0, 0, 0], S);
const ze = pessoa(S, { ze: true, camisa: '#6a8a3a', escala: 0.9 });
const zeCena = (t, pose, o = {}) => { ze.raiz.visible = true; ze.raiz.position.set(o.x ?? 1.0, 0, 1.0); ze.raiz.rotation.set(0, o.ry ?? -0.3, 0); ze.pose(pose); ze.rosto(t, { boca: o.boca ?? fala(t) }); };
// sol
const sol = add(SPH(0.6, 28, 20), MB('#ffd84a'), [-1.7, 5.5, -0.5], [1, 1, 1], [0, 0, 0], S); const halo = add(SPH(0.9, 20, 14), MB('#ffe070', { transparent: true, opacity: 0.35 }), [-1.7, 5.5, -0.5], [1, 1, 1], [0, 0, 0], S);
// lupa
const lupa = grupo(S); const lenteMat = new T.MeshStandardMaterial({ color: '#bfe8ff', transparent: true, opacity: 0.5, roughness: 0.05, metalness: 0.1, emissive: '#3a6a8a', emissiveIntensity: 0.3 });
const lente = add(SPH(1, 40, 24), lenteMat, [0, 0, 0], [1, 1, 0.22], [0, 0, 0], lupa);
add(new T.TorusGeometry(1, 0.07, 12, 48), M('#5a3a22', { roughness: 0.5 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], lupa);
const cabo = add(CAP(0.09, 0.9), M('#5a3a22'), [0, -1.55, 0], [1, 1, 1], [0, 0, 0], lupa);
// papel e raios
const papel = add(RB(2.6, 0.07, 1.3, 0.02), M('#fbf6e6'), [0, 1.5, 0.2], [1, 1, 1], [0, 0, 0], S);
const chama0 = M('#ff7a1a', { emissive: '#ff5a0a', emissiveIntensity: 1.2 });
const mancha = add(SPH(1, 16, 10), M('#2a1a10'), [0, 1.55, 0.2], [0.001, 0.001, 0.001], [0, 0, 0], S);
const chama = add(new T.ConeGeometry(0.22, 0.6, 12), chama0, [0, 1.85, 0.2], [1, 1, 1], [0, 0, 0], S);
const ponto = add(SPH(0.14, 16, 12), MB('#fff2b0'), [0, 1.62, 0.2], [1, 1, 1], [0, 0, 0], S); const brilho = add(SPH(0.3, 16, 12), MB('#ffcf50', { transparent: true, opacity: 0.5 }), [0, 1.62, 0.2], [1, 1, 1], [0, 0, 0], S);
const fumaca = []; for (let i = 0; i < 10; i++) fumaca.push(add(SPH(0.16, 10, 8), MB('#8a8a90', { transparent: true, opacity: 0.6 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], S));
const LY = 3.3, FY = 1.62; const xs = [-1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2];
const fio = (par, a, b, r, mat) => { const m = add(new T.CylinderGeometry(r, r, 1, 6), mat, [0, 0, 0], [1, 1, 1], [0, 0, 0], par); m.castShadow = false;
  m.userData.set = (p, q) => { m.position.copy(p).add(q).multiplyScalar(0.5); const d = new T.Vector3().subVectors(q, p); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); }; m.userData.set(a, b); return m; };
const RM = MB('#ffe14a', { transparent: true, opacity: 0.75 });
const raios = []; for (const x of xs) { const A = new T.Vector3(x, 5.3, 0.2), B = new T.Vector3(x, LY, 0.2), C = new T.Vector3(0, FY, 0.2);
  raios.push([fio(S, A, B, 0.025, RM), fio(S, B, C, 0.025, RM)]); }
const graos = []; for (let i = 0; i < 14; i++) graos.push(add(SPH(0.06, 8, 6), MB('#ffffff'), [0, 0, 0], [1, 1, 1], [0, 0, 0], S));
const xis = grupo(S, [-1.7, 5.5, 0.6]); for (const s of [-1, 1]) add(RB(1.8, 0.24, 0.1, 0.05), MB('#e0302a'), [0, 0, 0], [1, 1, 1], [0, 0, s * Math.PI / 4], xis);
const tt = [sol, halo, lupa, papel, mancha, chama, ponto, brilho, xis, ze.raiz, ...fumaca, ...graos, ...raios.flat()];

function sistema(t, { chegada = 1, fogo = 0, calor = 0 }) {
  const u = t; [sol, halo, papel, lupa].forEach((o) => (o.visible = true));
  lupa.position.set(0, LY, 0.2); lupa.rotation.set(Math.PI / 2, 0, 0); lupa.scale.set(1.5, 1.5, 1.5); lupa.children[1].scale.setScalar(1); cabo.visible = false; lupa.children[0].visible = true;
  lupa.rotation.x = Math.PI / 2; lente.scale.set(1, 1, 0.22);
  raios.forEach((r) => r.forEach((m) => (m.visible = true))); graos.forEach((g, i) => { const k = i % 7, ph = (u * 0.7 + i / 14) % 1, x = xs[k]; g.visible = true;
    if (ph < 0.5) g.position.set(x, lerp(5.3, LY, ph * 2), 0.2); else g.position.set(lerp(x, 0, (ph - 0.5) * 2), lerp(LY, FY, (ph - 0.5) * 2), 0.2); });
  ponto.visible = brilho.visible = true; ponto.scale.setScalar(0.6 + 0.6 * calor + 0.1 * Math.sin(u * 20)); brilho.scale.setScalar(0.5 + 2.0 * calor + 0.2 * Math.sin(u * 12));
  ponto.material.color.set('#fff6c0').lerp(new T.Color('#ff7a2a'), calor * 0.6);
  mancha.visible = fogo > 0; mancha.scale.set(0.8 * fogo + 0.001, 0.02, 0.5 * fogo + 0.001);
  chama.visible = fogo > 0.5; const fk = seg(fogo, 0.5, 1); chama.scale.set(fk * (1 + 0.2 * Math.sin(u * 17)), fk * (1 + 0.3 * Math.sin(u * 13 + 1)), fk); chama.position.y = 1.55 + 0.3 * fk;
  fumaca.forEach((f, i) => { const c = (u * 0.35 + i / 10) % 1; f.visible = fogo > 0.2; f.position.set(0.08 * Math.sin(u * 3 + i) + 0.2 * c, 1.7 + 1.6 * c, 0.2); f.scale.setScalar(Math.sin(c * Math.PI) * 1.6 * fogo); f.material.opacity = 0.5 * (1 - c); });
  halo.scale.setScalar(1 + 0.08 * Math.sin(u * 4));
}
function quadro(t) {
  const falando = { ...POSES.falando(t) };
  tt.forEach((o) => (o.visible = false)); lupa.scale.setScalar(1); cabo.visible = true; lupa.children[0].visible = true; lente.scale.set(1, 1, 0.22); lupa.rotation.set(0, 0, 0);
  // ───── gancho: Zé e a lupa
  if (t < E.w_lente) {
    const a = ob(seg(t, E.d_lupa - 0.1, E.d_lupa + 0.4));
    lupa.visible = true; lupa.position.set(-1.0, 2.5, 0.6); lupa.scale.setScalar(Math.max(0.01, a) * 0.95); lupa.rotation.set(0.1, 0.3 * Math.sin(t * 1.4), 0.2 * Math.sin(t * 1.1));
    zeCena(t, mix(falando, POSES.aponta(t), seg(t, 1.2, 1.8) * (1 - seg(t, 3.0, 3.5))), { x: 1.05, ry: -0.55 });
    const p = io(seg(t, 0, E.w_lente)); return { mundo: S, cam: [lerp(0, 0.1, p), 2.2, lerp(11.8, 10.8, p)], olha: [0, 2.1, 0], fov: 36 };
  }
  // ───── a lente: grossa no meio (vista de lado)
  if (t < E.w_junta) {
    const u = t - E.w_lente, q = io(seg(t, E.w_lente + 0.3, E.w_lente + 2.0));
    lupa.visible = true; cabo.visible = true; lupa.position.set(0, 2.6, 0.6); lupa.scale.setScalar(1.35); lupa.rotation.set(0, lerp(0, Math.PI / 2 - 0.15, q) + 0.08 * Math.sin(u * 2), 0.0);
    lente.scale.set(1, 1, lerp(0.22, 0.42, q));
    const p = io(seg(t, E.w_lente, E.w_junta)); return { mundo: S, cam: [0, 2.6, lerp(11.5, 10.5, p)], olha: [0, 2.6, 0], fov: 36 };
  }
  // ───── a luz se junta
  if (t < E.w_calor) { sistema(t, { calor: 0.1 * seg(t, E.w_junta + 3, E.w_calor) });
    const p = io(seg(t, E.w_junta, E.w_calor)); return { mundo: S, cam: [0, 3.6, lerp(13.6, 12.6, p)], olha: [0, 3.2, 0], fov: 36 }; }
  // ───── vira calor
  if (t < E.w_fogo) { const q = io(seg(t, E.w_calor + 0.3, E.w_fogo - 0.5)); sistema(t, { calor: q });
    const p = io(seg(t, E.w_calor, E.w_fogo)); return { mundo: S, cam: [0, lerp(3.4, 2.8, p), lerp(12.6, 11.2, p)], olha: [0, lerp(3.2, 2.5, p), 0], fov: 36 }; }
  // ───── pega fogo
  if (t < E.w_cuidado) { const q = io(seg(t, E.w_fogo + 0.4, E.w_fogo + 3.2)); sistema(t, { calor: 1, fogo: q });
    const p = io(seg(t, E.w_fogo, E.w_cuidado)); return { mundo: S, cam: [0, 2.6, lerp(11.2, 10.6, p)], olha: [0, 2.5, 0], fov: 36 }; }
  // ───── cuidado
  if (t < E.w_fim) {
    const u = t - E.w_cuidado; sol.visible = halo.visible = true; halo.scale.setScalar(1 + 0.08 * Math.sin(t * 4)); sol.position.set(-1.0, 4.6, 0.2); halo.position.set(-1.0, 4.6, 0.2); xis.position.set(-1.0, 4.6, 1.0);
    xis.visible = u > 1.4; xis.scale.setScalar(Math.max(0.01, ob(seg(u, 1.4, 1.8))));
    lupa.visible = true; lupa.position.set(-1.0, 2.6, 0.6); lupa.scale.setScalar(0.8); lupa.rotation.set(0.1, 0.4, 0.15);
    zeCena(t, mix(falando, POSES.aponta(t), seg(u, 0.4, 1.0)), { x: 1.15, ry: -0.6 });
    const p = io(seg(t, E.w_cuidado, E.w_fim)); return { mundo: S, cam: [0, 2.6, lerp(12.0, 11.0, p)], olha: [0, 2.7, 0], fov: 36 };
  }
  // ───── fecho
  sol.visible = halo.visible = true; sol.position.set(-1.7, 5.5, -0.5); halo.position.set(-1.7, 5.5, -0.5);
  zeCena(t, t > E.w_fim + 1.3 ? mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9)) : falando, { x: 0.3, ry: -0.2 });
  return { mundo: S, cam: [0.1, 2.2, 10.6], olha: [0.1, 2.0, 0], fov: 36 };
}
sol.position.set(-1.7, 5.5, -0.5);
roda({
  quadro,
  destaque: /lupa|lente|curva|grossa|luz|Sol|pontinho|calor|fogo|papel|cuidado|olhe|adulto|segue|curte|queimar/i,
  textos: {
    titulo: [0.25, E.w_lente - 0.1, 'COMO A LUPA<br><i>QUEIMA PAPEL?</i><small>por dentro</small>'],
    chips: [[E.w_lente + 0.05, E.w_junta - 0.1, '<b>🔍</b>LENTE CURVA, GROSSA NO MEIO'], [E.w_junta + 0.05, E.w_calor - 0.1, '<b>☀️</b>JUNTA A LUZ NUM PONTO'],
      [E.w_calor + 0.05, E.w_fogo - 0.1, '<b>🌡️</b>A LUZ VIRA CALOR'], [E.w_fogo + 0.05, E.w_cuidado - 0.1, '<b>🔥</b>O PAPEL PODE PEGAR FOGO'], [E.w_cuidado + 0.05, E.w_fim - 0.1, '<b>⚠️</b>NUNCA OLHE PARA O SOL COM LUPA']],
    grandes: [], flash: [E.d_lupa],
  },
});

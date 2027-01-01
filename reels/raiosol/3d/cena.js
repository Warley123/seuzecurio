// Você sabia? O raio é mais quente que a superfície do Sol (5.500 °C x 30.000 °C, fração de segundo, trovão)
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda, texCanvas } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';
import * as O from '/motor3d/objetos.js';
const MB = (c, o = {}) => new T.MeshBasicMaterial({ color: c, ...o });

const K = mundo({ ceu: '#1c2240', hemi: ['#8a9ac8', '#2a3a2a', 0.8], sol: ['#dfe6ff', 1.3, [4, 9, 8]], sombra: 7 });
const S = K.s;
add(new T.PlaneGeometry(40, 24), M('#36603a'), [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0], S);
const nuv = O.nuvens(S, [[-3.4, 7.2, -6, 1.6], [0, 7.6, -6, 1.9], [3.4, 7.2, -6, 1.6]], { cor: '#5a6078', emis: 0.15 });
const raio = O.raio(S, [0.4, 6.5, -4], [-0.2, 0, -3], 5); const raio2 = O.raio(S, [-1.2, 6.5, -4], [-0.6, 0, -2.5], 11);
const ze = pessoa(S, { ze: true, camisa: '#4a7ab8', escala: 0.9 });
const zeCena = (t, pose, o = {}) => { ze.raiz.visible = true; ze.raiz.position.set(o.x ?? 0.9, 0, 1.2); ze.raiz.rotation.set(0, o.ry ?? -0.3, 0); ze.pose(pose); ze.rosto(t, { boca: o.boca ?? fala(t) }); };
// termômetros
const etiqueta = (txt, cor) => add(new T.PlaneGeometry(1.9, 0.5), MB('#ffffff', { map: texCanvas(512, 136, (c, w, h) => { c.fillStyle = 'rgba(20,14,10,0.85)'; c.beginPath(); c.roundRect(0, 0, w, h, 40); c.fill(); c.fillStyle = cor; c.font = '800 72px Inter, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, w / 2, h / 2 + 4); }), transparent: true }), [0, 0, 0], [1, 1, 1], [0, 0, 0], S);
const BASE = 1.5, ALT = 3.0;
function termo(x, cor) {
  const g = grupo(S, [x, BASE, 0.4]);
  add(RB(0.34, ALT + 0.1, 0.2, 0.08), M('#f4f4f6', { transparent: true, opacity: 0.6 }), [0, ALT / 2, 0], [1, 1, 1], [0, 0, 0], g);
  add(SPH(0.3, 20, 14), M(cor, { emissive: cor, emissiveIntensity: 0.5 }), [0, -0.1, 0], [1, 1, 1], [0, 0, 0], g);
  const m = M(cor, { emissive: cor, emissiveIntensity: 0.5 }); const fill = add(RB(0.16, 1, 0.1, 0.05), m, [0, 0.5, 0], [1, 1, 1], [0, 0, 0], g);
  g.fill = (h) => { fill.scale.y = Math.max(0.02, h); fill.position.y = h / 2; };
  return g;
}
const tS = termo(-1.0, '#ff9a2a'), tR = termo(1.0, '#ff3a3a');
const sol = add(SPH(0.55, 28, 20), MB('#ffd84a'), [-1.0, 5.2, 0.4], [1, 1, 1], [0, 0, 0], S); const halo = add(SPH(0.8, 20, 14), MB('#ffb030', { transparent: true, opacity: 0.3 }), [-1.0, 5.2, 0.4], [1, 1, 1], [0, 0, 0], S);
const icoR = add(new T.ConeGeometry(0.32, 0.9, 3), MB('#fff6a0'), [1.0, 5.2, 0.4], [1, 1, 1], [0, 0, Math.PI], S);
const eS = etiqueta('5.500 °C', '#ffb84a'), eR = etiqueta('30.000 °C', '#ff7a7a'); eS.position.set(-0.9, 0.9, 0.8); eR.position.set(0.9, 0.9, 0.8); eS.scale.setScalar(0.85); eR.scale.setScalar(0.85);
const marcas = []; for (let i = 1; i <= 5; i++) marcas.push(add(RB(0.5, 0.03, 0.24, 0.01), MB('#ffffff'), [1.0, BASE + ALT * (i * 5.5 / 30), 0.4], [1, 1, 1], [0, 0, 0], S));
const ondas = []; for (let i = 0; i < 4; i++) ondas.push(add(new T.TorusGeometry(1, 0.06, 8, 48), MB('#ffe6a0', { transparent: true, opacity: 0.7 }), [0, 0.3, -2.5], [1, 1, 1], [Math.PI / 2, 0, 0], S));
const lumi = K.hemi; const pisca = (t, a) => Math.max(0, Math.sin(t * 17) * Math.sin(t * 7.3)) > 0.4 ? 1 : 0;
const tt = [tS, tR, sol, halo, icoR, eS, eR, raio, raio2, ze.raiz, ...marcas, ...ondas];

function quadro(t) {
  const falando = { ...POSES.falando(t) };
  tt.forEach((o) => (o.visible = false)); K.hemi.intensity = 1.2; S.background.set('#1c2240');
  const flash = (v) => { K.hemi.intensity = 1.2 + 2.0 * v; S.background.set(v ? '#8a9ad8' : '#1c2240'); };
  // ───── gancho
  if (t < E.w_sol) {
    const f = pisca(t) * (t > 1.6 ? 1 : 0) * (1 - seg(t, E.d_sol, E.d_sol + 0.4)); flash(f > 0 ? 1 : 0); raio.visible = f > 0;
    zeCena(t, mix(falando, POSES.aponta(t), seg(t, 1.0, 1.6) * (1 - seg(t, 3.0, 3.6))), { x: 0.8, ry: -0.6 });
    const p = io(seg(t, 0, E.w_sol)); return { mundo: S, cam: [lerp(0, 0.2, p), 2.3, lerp(12.4, 11.6, p)], olha: [0, 2.7, 0], fov: 36 };
  }
  const camT = (a, b) => { const p = io(seg(t, a, b)); return { mundo: S, cam: [0, 3.0, lerp(13.6, 12.6, p)], olha: [0, 3.0, 0], fov: 36 }; };
  // ───── o Sol
  if (t < E.w_raio) {
    const q = io(seg(t, E.w_sol + 0.2, E.w_sol + 2.2)); tS.visible = sol.visible = halo.visible = eS.visible = true; tS.fill(ALT * 5.5 / 30 * q * (30 / 5.5) * (5.5 / 30) + 0 * q);
    halo.scale.setScalar(1 + 0.1 * Math.sin(t * 4)); sol.rotation.y = t;
    return camT(E.w_sol, E.w_raio);
  }
  // ───── o raio
  if (t < E.w_cinco) {
    const q = io(seg(t, E.w_raio + 0.3, E.w_raio + 2.6)); [tS, tR].forEach((o) => (o.visible = true)); sol.visible = halo.visible = icoR.visible = eS.visible = eR.visible = true;
    tS.fill(ALT * 5.5 / 30); tR.fill(ALT * q); eR.visible = q > 0.6; icoR.rotation.y = t * 3; halo.scale.setScalar(1 + 0.1 * Math.sin(t * 4)); flash(pisca(t * 1.1) && q > 0.1 ? 1 : 0);
    return camT(E.w_raio, E.w_cinco);
  }
  // ───── cinco vezes
  if (t < E.w_fracao) {
    const u = t - E.w_cinco; [tS, tR].forEach((o) => (o.visible = true)); sol.visible = halo.visible = icoR.visible = eS.visible = eR.visible = true; tS.fill(ALT * 5.5 / 30); tR.fill(ALT); icoR.rotation.y = t * 3;
    marcas.forEach((m, i) => { m.visible = u > 0.4 + i * 0.35; m.scale.setScalar(Math.max(0.01, ob(seg(u, 0.4 + i * 0.35, 0.7 + i * 0.35)))); });
    return camT(E.w_cinco, E.w_fracao);
  }
  // ───── fração de segundo
  if (t < E.w_trovao) {
    const u = t - E.w_fracao, v = (u % 1.1) < 0.18 ? 1 : 0; flash(v); raio.visible = v > 0; raio2.visible = v > 0 && (u % 2.2) < 0.18;
    const p = io(seg(t, E.w_fracao, E.w_trovao)); return { mundo: S, cam: [0, 2.6, lerp(12.6, 11.8, p)], olha: [0, 3.2, 0], fov: 36 };
  }
  // ───── trovão
  if (t < E.w_fim) {
    const u = t - E.w_trovao; const v = u < 0.25 ? 1 : 0; flash(v); raio.visible = u < 0.25;
    ondas.forEach((o, i) => { const c = Math.max(0, u - 0.3 - i * 0.55) / 1.6; o.visible = c > 0 && c < 1; o.scale.setScalar(0.3 + c * 5); o.material.opacity = 0.7 * (1 - c); o.position.set(0, 0.3 + 1.6 * c, -2.5 + 2 * c); });
    const sh = 0.05 * Math.exp(-u * 1.2) * Math.sin(u * 60);
    const p = io(seg(t, E.w_trovao, E.w_fim)); return { mundo: S, cam: [sh, 2.6 + sh, lerp(12.6, 11.8, p)], olha: [0, 3.0, 0], fov: 36 };
  }
  // ───── fecho
  flash(0);
  zeCena(t, t > E.w_fim + 1.3 ? mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9)) : falando, { x: 0.2, ry: -0.2 });
  return { mundo: S, cam: [0.1, 2.2, 11.4], olha: [0.1, 2.5, 0], fov: 36 };
}

roda({
  quadro,
  destaque: /Sol|raio|graus|cinco|quente|quentes|fração|segundo|estouro|trovão|segue|curte|mil/i,
  textos: {
    titulo: [0.25, E.w_sol - 0.1, 'O RAIO É MAIS<br><i>QUENTE QUE O SOL</i><small>você sabia?</small>'],
    chips: [[E.w_sol + 0.05, E.w_raio - 0.1, '<b>☀️</b>SUPERFÍCIE DO SOL'], [E.w_raio + 0.05, E.w_cinco - 0.1, '<b>⚡</b>O AR DO RAIO ESQUENTA MUITO MAIS'],
      [E.w_cinco + 0.05, E.w_fracao - 0.1, '<b>5️⃣</b>UMAS 5 VEZES MAIS QUENTE'], [E.w_fracao + 0.05, E.w_trovao - 0.1, '<b>⏱️</b>SÓ UMA FRAÇÃO DE SEGUNDO'], [E.w_trovao + 0.05, E.w_fim - 0.1, '<b>💥</b>O ESTOURO É O TROVÃO']],
    grandes: [], flash: [E.d_sol],
  },
});

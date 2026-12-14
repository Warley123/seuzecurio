// Por dentro: por que o arco-íris é curvo (luz dentro da gota). Tomadas casadas com E.*.
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda, v3, texCanvas } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';
import { chuva, aviao, nuvens } from '/motor3d/objetos.js';

const CORES = ['#ff2d2d', '#ff8a1f', '#ffe11f', '#37d048', '#2f9bff', '#4a49e8', '#a64be0'];
const IOR = [1.331, 1.333, 1.335, 1.337, 1.339, 1.341, 1.344];
function arcoiris(par, p, R0, passo, tubo, arco) {
  const g = grupo(par, p);
  CORES.forEach((c, k) => add(new T.TorusGeometry(R0 - k * passo, tubo, 12, 160, arco), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.92 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], g).castShadow = false);
  return g;
}

// ── mundo campo ─────────────────────────────────────────────────────────
const KF = mundo({ ceu: '#7fc4ee', hemi: ['#fff4e0', '#4f7a3a', 1.1], sol: ['#fff1d6', 1.8, [4, 9, 8]], sombra: 8 });
const F = KF.s;
add(new T.PlaneGeometry(60, 40), M('#4f9a3e'), [0, 0, -8], [1, 1, 1], [-Math.PI / 2, 0, 0], F);
for (const [x, z, s] of [[-6, -14, 3], [5.5, -13, 3.6], [0, -17, 4.5]]) add(SPH(s, 28, 16), M('#3f8a38'), [x, -s * 0.35, z], [1.6, 0.8, 1], [0, 0, 0], F);
const arcoF = arcoiris(F, [0, 0.6, -9], 3.0, 0.12, 0.055, Math.PI);
const nuv = grupo(F); for (const [x, y, z, s] of [[-3.2, 5.6, -12, 1.2], [3.4, 6.4, -13, 1.5], [0.4, 7.2, -15, 1.4]]) { const c = grupo(nuv, [x, y, z]); for (const [dx, dy, r] of [[0, 0, 1], [0.9, -0.1, 0.8], [-0.9, -0.1, 0.8], [0.4, 0.4, 0.7]]) add(SPH(r * s, 16, 12), M('#ffffff', { roughness: 1 }), [dx * s, dy * s, 0], [1.3, 0.85, 1], [0, 0, 0], c); }
const chuvaF = chuva(F, { n: 260, area: 12, alt: 9 });
const ze = pessoa(F, { ze: true, camisa: '#3f6fb0', escala: 0.9 });
function zeFala(t, pose, x = 0.3, z = 0.8, ry = -0.15) { ze.raiz.position.set(x, 0, z); ze.raiz.rotation.set(0, ry, 0); ze.pose(pose); ze.rosto(t, { boca: fala(t) }); }

// ── mundo da gota (escuro) ──────────────────────────────────────────────
const KG = mundo({ ceu: '#0c1430', hemi: ['#b8c8ff', '#202850', 1.0], sol: ['#ffffff', 1.0, [2, 4, 9]], sombra: 5 });
const G = KG.s;
const gota = add(SPH(1, 64, 48), M('#bfe6ff', { transparent: true, opacity: 0.22, roughness: 0.05 }), [0, 0, 0], [1, 1, 0.5], [0, 0, 0], G); gota.castShadow = false;
const borda = add(new T.TorusGeometry(1, 0.018, 8, 100), new T.MeshBasicMaterial({ color: '#dff4ff' }), [0, 0, 0.0], [1, 1, 1], [0, 0, 0], G); borda.castShadow = false;
const sol = add(SPH(0.4, 24, 18), new T.MeshBasicMaterial({ color: '#ffd84a' }), [-2.7, 1.5, 0], [1, 1, 1], [0, 0, 0], G); sol.castShadow = false;
const caixaRaio = (cor, w = 0.04) => { const m = add(new T.BoxGeometry(1, w, w), new T.MeshBasicMaterial({ color: cor }), [0, 0, 0], [1, 1, 1], [0, 0, 0], G); m.castShadow = false; m.visible = false; return m; };
const poe = (m, a, b, f) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); m.visible = f > 0.001; m.scale.x = Math.max(0.001, L * f);
  m.position.set(a[0] + dx * f / 2, a[1] + dy * f / 2, 0.05); m.rotation.z = Math.atan2(dy, dx); };
// física: entra, refrata, reflete no fundo, sai
const b = 0.86, P1 = [-Math.sqrt(1 - b * b), b];
const dot = (a, c) => a[0] * c[0] + a[1] * c[1];
const refr = (d, n, eta) => { const ci = -dot(n, d), k = 1 - eta * eta * (1 - ci * ci); const s = eta * ci - Math.sqrt(k); return [eta * d[0] + s * n[0], eta * d[1] + s * n[1]]; };
function caminho(ior) {
  const t1 = refr([1, 0], P1, 1 / ior), s1 = -2 * dot(P1, t1), P2 = [P1[0] + s1 * t1[0], P1[1] + s1 * t1[1]];
  const r = [t1[0] - 2 * dot(t1, P2) * P2[0], t1[1] - 2 * dot(t1, P2) * P2[1]], s2 = -2 * dot(P2, r), P3 = [P2[0] + s2 * r[0], P2[1] + s2 * r[1]];
  const ex = refr(r, [-P3[0], -P3[1]], ior); return { P2, P3, ang: Math.atan2(ex[1], ex[0]) };
}
const base = caminho(1.337), angs = IOR.map((n) => caminho(n).ang);
const meio = angs[3];
const raioIn = caixaRaio('#ffffff', 0.06), raioA = caixaRaio('#ffffff', 0.05), raioB = caixaRaio('#ffffff', 0.05);
const leque = CORES.map((c) => caixaRaio(c, 0.045));
const extra = {};

// ── pessoa pequena + gotas (ângulos) ────────────────────────────────────
const zeP = pessoa(G, { ze: true, camisa: '#3f6fb0', escala: 0.38 });
const gota1 = add(SPH(0.34, 32, 24), M('#bfe6ff', { transparent: true, opacity: 0.3, roughness: 0.05 }), [1.15, 1.0, 0], [1, 1, 0.6], [0, 0, 0], G);
const gota2 = add(SPH(0.34, 32, 24), M('#bfe6ff', { transparent: true, opacity: 0.3, roughness: 0.05 }), [1.15, -0.6, 0], [1, 1, 0.6], [0, 0, 0], G);
gota1.castShadow = gota2.castShadow = false;
const olho = [-0.7, -1.28];
const rv = caixaRaio(CORES[0], 0.06), rl = caixaRaio(CORES[6], 0.06);
const solzinho = [-1.0, 2.2];
const luzA = caixaRaio('#fff3b0', 0.035), luzB = caixaRaio('#fff3b0', 0.035);

// ── mundo céu (avião) ───────────────────────────────────────────────────
const KC = mundo({ ceu: '#5fb4ee', hemi: ['#ffffff', '#9bc4e8', 1.2], sol: ['#fff6e4', 1.8, [4, 9, 8]], sombra: 6 });
const C = KC.s;
const arcoC = arcoiris(C, [0, 0, -9], 3.0, 0.12, 0.055, Math.PI * 2);
for (const [x, y, z, s] of [[-3, -4.4, -5, 1.6], [2.6, -4.6, -4, 1.8], [0, -5.2, -8, 2.2], [-1.2, -4.4, 1, 1.6], [3.4, -4.2, -9, 1.6]]) { const c = grupo(C, [x, y, z]); for (const [dx, dy, r] of [[0, 0, 1], [0.9, -0.1, 0.8], [-0.9, -0.1, 0.8], [0.4, 0.4, 0.7]]) add(SPH(r * s, 16, 12), M('#ffffff', { roughness: 1 }), [dx * s, dy * s, 0], [1.3, 0.85, 1], [0, 0, 0], c); }
const avO = aviao(C), av = avO.g; av.position.set(0, -0.3, 0); av.scale.setScalar(0.14); av.rotation.y = Math.PI / 2;

function quadro(t) {
  const falando = { ...POSES.falando(t) };
  const aceno = mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9));
  const a2 = E.w_gota, a3 = 7.0;
  [gota, borda, sol, raioIn, raioA, raioB, ...leque, zeP.raiz, gota1, gota2, rv, rl, luzA, luzB].forEach((o) => (o.visible = false));
  if (t < E.w_gota) {
    ze.raiz.visible = true; arcoF.visible = true; nuv.visible = true; chuvaF(t, [0, 3, 0]);
    zeFala(t, mix(falando, POSES.aponta(t), seg(t, 0.5, 1.2)), 1.0, 0.8, -0.5);
    const p = io(seg(t, 0, E.w_gota));
    return { mundo: F, cam: [0.4, 2.3, lerp(11.5, 10.2, p)], olha: [0.3, 2.3, 0], fov: 38 };
  }
  if (t < E.w_angulo) {
    const gs = oc(seg(t, E.w_gota, E.w_gota + 0.7));
    gota.visible = borda.visible = true; gota.scale.set(gs, gs, 0.5 * gs); borda.scale.setScalar(gs); sol.visible = t > E.w_gota + 1.0; sol.scale.setScalar(0.9 + 0.08 * Math.sin(t * 5));
    luzA.visible = false;
    const f1 = seg(t, a3, a3 + 0.6), f2 = seg(t, a3 + 0.6, a3 + 1.4), f3 = seg(t, a3 + 1.4, a3 + 2.4), P0 = [-2.1, b];
    poe(raioIn, P0, P1, f1); poe(raioA, P1, base.P2, f2); poe(raioB, base.P2, base.P3, f3);
    const fan = seg(t, a3 + 2.4, a3 + 3.0), spread = io(seg(t, E.d_cores - 1.6, E.d_cores - 0.3));
    leque.forEach((m, k) => { const ang = meio + (angs[k] - meio) * 7 * spread; const L = 2.2;
      poe(m, base.P3, [base.P3[0] + Math.cos(ang) * L, base.P3[1] + Math.sin(ang) * L], k === 3 ? fan : fan * spread * 1.0); m.visible = fan > 0.01 && (k === 3 || spread > 0.02); });
    if (spread > 0.02) raioB.material.color.set('#ffffff'); 
    const p = io(seg(t, E.w_gota, E.w_angulo));
    return { mundo: G, cam: [lerp(0.2, -0.1, p), 0.1, lerp(9.4, 8.6, p)], olha: [-0.1, -0.9, 0], fov: 38 };
  }
  if (t < E.w_arco) {
    zeP.raiz.visible = true; zeP.raiz.position.set(-1.0, -2.2, 0.2); zeP.raiz.rotation.y = Math.PI / 2; zeP.pose(POSES.parado(t)); zeP.rosto(t, {});
    gota1.visible = gota2.visible = true; sol.visible = true; sol.position.set(-1.2, 2.3, 0); sol.scale.setScalar(0.5);
    const g = seg(t, E.w_angulo + 0.2, E.w_angulo + 1.0);
    poe(luzA, [-1.0, 2.15], [gota1.position.x - 0.2, gota1.position.y + 0.1], g); poe(luzB, [-1.0, 2.1], [gota2.position.x - 0.2, gota2.position.y + 0.1], g);
    const fr = seg(t, 13.9, 14.9), fv = seg(t, 15.8, 16.8);
    poe(rv, [gota1.position.x - 0.2, gota1.position.y - 0.1], [olho[0] + 0.15, olho[1] + 0.1], fr);
    poe(rl, [gota2.position.x - 0.2, gota2.position.y - 0.1], [olho[0] + 0.15, olho[1] + 0.1], fv);
    const p = io(seg(t, E.w_angulo, E.w_arco));
    return { mundo: G, cam: [lerp(-0.2, 0, p), -0.3, lerp(8.6, 8.3, p)], olha: [-0.1, -0.6, 0], fov: 38 };
  }
  if (t < E.d_circulo - 0.35) {
    ze.raiz.visible = true; arcoF.visible = true; nuv.visible = true; chuvaF(t, [0, 3, 0]);
    zeFala(t, mix(POSES.parado(t), POSES.aponta(t), 0.3), -0.7, 3.4, Math.PI);
    const p = io(seg(t, E.w_arco, E.d_circulo));
    return { mundo: F, cam: [0, lerp(2.4, 3.0, p), lerp(10.5, 9.6, p)], olha: [0, 2.5, -9], fov: 40 };
  }
  if (t < E.w_fim) {
    const p = io(seg(t, E.d_circulo - 0.35, E.w_fim));
    av.position.y = -0.3 + 0.04 * Math.sin(t * 2);
    return { mundo: C, cam: [lerp(0.5, 0, p), lerp(0.9, 0.4, p), lerp(5.2, 4.6, p)], olha: [0, 0.1, -6], fov: 44 };
  }
  ze.raiz.visible = true; arcoF.visible = true; nuv.visible = true; chuvaF(t, [0, 3, 0]);
  zeFala(t, t > E.w_fim + 0.6 ? aceno : falando, 1.0, 0.8, -0.5);
  return { mundo: F, cam: [0.4, 2.3, 10.4], olha: [0.3, 2.3, 0], fov: 38 };
}

roda({
  quadro,
  destaque: /arco|íris|gota|luz|cores|vermelho|violeta|círculo|redondo|avião|segue|curte|ângulo/i,
  textos: {
    titulo: [0.25, E.w_gota - 0.1, 'POR QUE O ARCO-ÍRIS<br><i>É CURVO?</i><small>por dentro da gota de chuva</small>'],
    chips: [[E.w_gota + 0.05, 5.0, '<b>💧</b>DENTRO DE UMA GOTA'], [5.0, 6.9, '<b>☀️</b>SOL ATRÁS DE VOCÊ'], [7.0, 8.3, '<b>➡️</b>A LUZ ENTRA'],
      [8.3, 9.4, '<b>↩️</b>BATE NO FUNDO E VOLTA'], [9.4, E.w_angulo - 0.1, '<b>🌈</b>SE ABRE EM CORES'],
      [E.w_angulo + 0.05, 14.8, '<b>🔴</b>VERMELHO EM CIMA'], [14.8, E.w_arco - 0.1, '<b>🟣</b>VIOLETA EMBAIXO'],
      [E.w_arco + 0.05, E.d_circulo - 0.4, '<b>👁️</b>GOTAS EM VOLTA DE VOCÊ'], [E.d_circulo - 0.3, E.w_fim - 0.1, '<b>✈️</b>DE AVIÃO: UM CÍRCULO']],
    flash: [E.d_cores, E.d_circulo - 0.35],
  },
});

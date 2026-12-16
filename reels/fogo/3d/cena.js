// Por dentro: por que o fogo sobe (ar quente é mais leve; na estação espacial a chama é redonda). Tomadas casadas com E.*.
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda, v3, texCanvas } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';

const bas = (c, op = 1) => new T.MeshBasicMaterial({ color: c, transparent: op < 1, opacity: op, depthWrite: op >= 1 });
function estrelas(par, n = 400, R = 40) {
  const g = new T.BufferGeometry(), p = [];
  for (let i = 0; i < n; i++) { const a = hash(i) * 6.283, b = Math.acos(2 * hash(i + 300) - 1); p.push(R * Math.sin(b) * Math.cos(a), R * Math.cos(b) * 0.8 + 2, -Math.abs(R * Math.sin(b) * Math.sin(a)) - 6); }
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); par.add(new T.Points(g, new T.PointsMaterial({ color: '#ffffff', size: 0.2 })));
}
// chama em camadas (gota: esfera + ponta). redonda = 1 vira bolinha azul
function chama(par, esc = 1) {
  const g = grupo(par);
  const camada = (r, h, cor, op, y) => { const k = grupo(g, [0, y, 0]);
    add(SPH(r, 20, 14), bas(cor, op), [0, 0, 0], [1, 1, 1], [0, 0, 0], k).castShadow = false; add(new T.ConeGeometry(r * 0.98, h, 18, 1, true), bas(cor, op), [0, h / 2 * 0.98, 0], [1, 1, 1], [0, 0, 0], k).castShadow = false; return k; };
  const ext = camada(0.3 * esc, 0.95 * esc, '#ff7a1a', 0.5, 0.3 * esc), mei = camada(0.2 * esc, 0.62 * esc, '#ffc83a', 0.85, 0.24 * esc), azu = camada(0.11 * esc, 0.2 * esc, '#4a7bff', 0.95, 0.06 * esc);
  const bola = add(SPH(0.4 * esc, 28, 20), bas('#3f86ff', 0.95), [0, 0.4 * esc, 0], [1, 1, 1], [0, 0, 0], g); bola.castShadow = false; bola.visible = false;
  const nucleo = add(SPH(0.2 * esc, 20, 14), bas('#cfe4ff', 0.9), [0, 0.4 * esc, 0], [1, 1, 1], [0, 0, 0], g); nucleo.castShadow = false; nucleo.visible = false;
  const halo = add(SPH(0.62 * esc, 24, 16), bas('#9ccaff', 0.18), [0, 0.4 * esc, 0], [1, 1, 1], [0, 0, 0], g); halo.castShadow = false; halo.visible = false;
  return { g, mexe(t, redonda = 0) { const f = 1 + 0.06 * Math.sin(t * 13) + 0.04 * Math.sin(t * 23 + 1);
    [ext, mei, azu].forEach((k, i) => { k.visible = redonda < 0.5; k.scale.set(1 + (f - 1) * 0.4 * (3 - i), f * (1 + 0.04 * i), 1 + (f - 1) * 0.4 * (3 - i)); k.rotation.z = 0.05 * Math.sin(t * 7 + i); });
    bola.visible = halo.visible = nucleo.visible = redonda > 0.5; bola.scale.setScalar(1 + 0.03 * Math.sin(t * 5)); halo.scale.setScalar(1 + 0.06 * Math.sin(t * 3)); } };
}
function vela(par, esc = 1) {
  const g = grupo(par);
  add(new T.CylinderGeometry(0.36 * esc, 0.38 * esc, 1.7 * esc, 28), M('#f3ead2', { roughness: 0.7 }), [0, 0.85 * esc, 0], [1, 1, 1], [0, 0, 0], g);
  add(new T.TorusGeometry(0.33 * esc, 0.05 * esc, 8, 28), M('#fff8e4'), [0, 1.7 * esc, 0], [1, 1, 1], [Math.PI / 2, 0, 0], g);
  add(new T.CylinderGeometry(0.015 * esc, 0.02 * esc, 0.2 * esc, 6), M('#2a2420'), [0, 1.78 * esc, 0], [1, 1, 1], [0, 0, 0], g);
  return g;
}

// ── mundo 1: noite no quintal, vela na mesa ─────────────────────────────
const KN = mundo({ ceu: '#0b1424', hemi: ['#9fb0e8', '#2a3a28', 1.3], sol: ['#b8c4f0', 1.3, [3, 6, 8]], sombra: 7 });
const N = KN.s;
estrelas(N, 300, 40);
add(new T.PlaneGeometry(40, 20), M('#26401f'), [0, 0, 2], [1, 1, 1], [-Math.PI / 2, 0, 0], N);
const mesa = grupo(N, [-0.75, 0, 1.9]);
add(RB(1.5, 0.12, 0.9, 0.04), M('#8a5a34'), [0, 0.95, 0], [1, 1, 1], [0, 0, 0], mesa);
for (const [x, z] of [[-0.62, -0.34], [0.62, -0.34], [-0.62, 0.34], [0.62, 0.34]]) add(RB(0.1, 0.95, 0.1, 0.02), M('#6b4526'), [x, 0.47, z], [1, 1, 1], [0, 0, 0], mesa);
const velaN = vela(mesa, 0.3); velaN.position.set(0, 1.01, 0);
const chN = chama(mesa, 0.3); chN.g.position.set(0, 1.01 + 0.3 * 1.78, 0);
const luzN = new T.PointLight('#ffb050', 2.2, 6); luzN.position.set(-0.75, 1.7, 2.4); N.add(luzN);
const ze = pessoa(N, { ze: true, camisa: '#3f6fb0', escala: 0.9 });

// ── mundo 2: vela em close ──────────────────────────────────────────────
const KV = mundo({ ceu: '#0a0f1c', hemi: ['#5a6a98', '#1a1420', 0.5], sol: ['#8090c8', 0.5, [3, 5, 8]], sombra: 5 });
const V = KV.s;
const velaV = vela(V, 1.0); velaV.position.set(0, -2.2, 0);
const chV = chama(V, 1.25); chV.g.position.set(0, -2.2 + 1.78 + 0.02, 0);
const luzV = new T.PointLight('#ffb050', 3.0, 9); luzV.position.set(0, -0.2, 1.6); V.add(luzV);
// ondas de calor (esferas que crescem)
const ondas = []; for (let i = 0; i < 4; i++) ondas.push(add(SPH(1, 24, 16), bas('#ff9a40', 0.2), [0, 0, 0], [1, 1, 1], [0, 0, 0], V)); ondas.forEach((o) => (o.castShadow = false));
const FY = -2.2 + 1.78 + 0.25; // centro da chama
// partículas de ar: quente (laranja, sobe) e frio (azul, entra por baixo)
const mkp = (n, cor, r) => Array.from({ length: n }, (_, i) => ({ m: add(SPH(r, 10, 8), bas(cor, 0.9), [0, 0, 0], [1, 1, 1], [0, 0, 0], V), i }));
const quentes = mkp(26, '#ff6a2a', 0.07), frias = mkp(26, '#5aa8ff', 0.07);
quentes.concat(frias).forEach((p) => (p.m.castShadow = false));
const setas = []; // setinhas azuis (ar fresco)
function fluxo(t, aQ, aF, ciclo = 2.6) {
  quentes.forEach((p) => { const u = ((t / ciclo + hash(p.i * 3)) % 1), x = (hash(p.i + 11) - 0.5) * 0.7 * (0.3 + u * 1.4) + 0.15 * Math.sin(t * 3 + p.i), y = FY - 0.1 + u * u * 4.8 + u * 0.8;
    p.m.visible = aQ > 0.01; p.m.position.set(x, y, 0.2 + 0.3 * hash(p.i)); p.m.scale.setScalar(aQ * (0.6 + u * 1.4) * (1 - 0.5 * seg(u, 0.8, 1))); p.m.material.opacity = 0.9 * (1 - seg(u, 0.75, 1)); });
  frias.forEach((p) => { const u = ((t / (ciclo * 1.2) + hash(p.i * 5)) % 1), lado = p.i % 2 ? 1 : -1, x0 = lado * (1.9 + 0.4 * hash(p.i)), x = x0 * Math.pow(1 - u, 1.6) + lado * 0.1 * u,
    y = lerp(-2.0, FY - 0.4, u) + 0.12 * Math.sin(t * 2 + p.i);
    p.m.visible = aF > 0.01; p.m.position.set(x, y, 0.3 + 0.3 * hash(p.i + 2)); p.m.scale.setScalar(aF * (1 - 0.4 * u)); p.m.material.opacity = 0.9 * (1 - seg(u, 0.9, 1)); });
}

// ── mundo 3: balança (ar frio pesa mais) ────────────────────────────────
const KB = mundo({ ceu: '#142038', hemi: ['#b8c8f0', '#202838', 1.0], sol: ['#ffffff', 1.6, [2, 6, 9]], sombra: 6 });
const B = KB.s;
add(new T.PlaneGeometry(30, 20), M('#1c2a44'), [0, -3.3, -1], [1, 1, 1], [-Math.PI / 2, 0, 0], B);
add(new T.ConeGeometry(0.7, 2.4, 3), M('#caa44a'), [0, -2.05, 0], [1, 1, 0.5], [0, 0, 0], B);
const viga = grupo(B, [0, -0.7, 0]);
add(RB(4.2, 0.14, 0.4, 0.05), M('#e8d8b0'), [0, 0, 0], [1, 1, 1], [0, 0, 0], viga);
add(SPH(0.14, 14, 10), M('#caa44a'), [0, 0, 0.25], [1, 1, 1], [0, 0, 0], B).position.set(0, -0.7, 0.25);
const caixa = (cor) => { const g = grupo(B); add(RB(1.25, 1.25, 0.9, 0.05), new T.MeshStandardMaterial({ color: cor, transparent: true, opacity: 0.22, roughness: 0.1, depthWrite: false }), [0, 0, 0], [1, 1, 1], [0, 0, 0], g).castShadow = false;
  add(RB(1.3, 0.05, 0.95, 0.02), M('#e8d8b0'), [0, -0.65, 0], [1, 1, 1], [0, 0, 0], g); return g; };
const cxF = caixa('#5aa8ff'), cxQ = caixa('#ff7a3a');
const molF = Array.from({ length: 34 }, (_, i) => add(SPH(0.065, 8, 6), bas('#6ab4ff'), [0, 0, 0], [1, 1, 1], [0, 0, 0], cxF)), molQ = Array.from({ length: 11 }, (_, i) => add(SPH(0.065, 8, 6), bas('#ff6a2a'), [0, 0, 0], [1, 1, 1], [0, 0, 0], cxQ));
molF.forEach((m) => (m.castShadow = false)); molQ.forEach((m) => (m.castShadow = false));
function balanca(t, tilt) {
  const th = 0.2 * tilt; viga.rotation.z = th;
  const px = (lado) => [lado * 1.85 * Math.cos(th), -0.7 + lado * 1.85 * Math.sin(th) + 0.68];
  const [fx, fy] = px(-1), [qx, qy] = px(1);
  cxF.position.set(fx, fy, 0.1); cxQ.position.set(qx, qy, 0.1);
  molF.forEach((m, i) => m.position.set((hash(i) - 0.5) * 1.0 + 0.06 * Math.sin(t * 5 + i), (hash(i + 20) - 0.5) * 1.0 + 0.06 * Math.cos(t * 4 + i * 2), (hash(i + 40) - 0.5) * 0.6));
  molQ.forEach((m, i) => m.position.set((hash(i + 60) - 0.5) * 1.0 + 0.16 * Math.sin(t * 11 + i), (hash(i + 80) - 0.5) * 1.0 + 0.16 * Math.cos(t * 9 + i * 2), (hash(i + 90) - 0.5) * 0.6));
}

// ── mundo 4: estação espacial e chama redonda ───────────────────────────
const KE = mundo({ ceu: '#02040c', hemi: ['#8aa0d8', '#10182c', 0.8], sol: ['#fff4e0', 2.4, [8, 4, 6]], sombra: 6 });
const Z = KE.s;
estrelas(Z, 500, 50);
const terra = add(SPH(14, 64, 48), M('#2f7fd0', { roughness: 0.7 }), [0, -17.5, -6], [1, 1, 1], [0, 0, 0], Z);
add(SPH(14.2, 48, 32), new T.MeshBasicMaterial({ color: '#7fb4ff', transparent: true, opacity: 0.15, depthWrite: false }), [0, -17.5, -6], [1, 1, 1], [0, 0, 0], Z).castShadow = false;
const est = grupo(Z, [0, 0, 0]);
add(CAP(0.38, 3.0), M('#e8e8ea', { metalness: 0.3, roughness: 0.4 }), [0, 0, 0], [1, 1, 1], [0, 0, Math.PI / 2], est);
add(CAP(0.3, 1.8), M('#d8d8dc', { metalness: 0.3 }), [0, 0, 0], [1, 1, 1], [Math.PI / 2, 0, 0], est);
for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(new T.BoxGeometry(2.0, 0.9, 0.03), M('#2a4a9a', { metalness: 0.5, roughness: 0.3, emissive: '#183070' }), [sx * 2.6, sz * 0.55, 0], [1, 1, 1], [0, 0, 0], est);
add(new T.CylinderGeometry(0.03, 0.03, 4, 6), M('#999'), [0, 0, 0], [1, 1, 1], [0, 0, Math.PI / 2], est);
// close: vela flutuando com chama redonda
const velaZ = vela(Z, 0.6); velaZ.position.set(0, -1.3, 0); const chZ = chama(Z, 0.75); chZ.g.position.set(0, -1.3 + 0.6 * 1.78 + 0.02, 0);
const luzZ = new T.PointLight('#8ab8ff', 2.5, 6); luzZ.position.set(0, -0.1, 1.5); Z.add(luzZ);
const flut = Array.from({ length: 24 }, (_, i) => add(SPH(0.03 + 0.03 * hash(i), 8, 6), bas('#cfe0ff', 0.7), [0, 0, 0], [1, 1, 1], [0, 0, 0], Z)); flut.forEach((m) => (m.castShadow = false));

function quadro(t) {
  const falando = { ...POSES.falando(t) };
  const aceno = mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9));
  const noZe = (pose, cam) => { ze.raiz.visible = true; ze.raiz.position.set(0.95, 0, 0.6); ze.raiz.rotation.set(0, 0.2, 0); ze.pose(pose); ze.rosto(t, { boca: fala(t) }); return cam; };
  const f = 1 + 0.12 * Math.sin(t * 13) + 0.08 * Math.sin(t * 21);
  if (t < E.w_vela || t >= E.w_fim) {
    chN.mexe(t); luzN.intensity = 2.2 * f; chN.g.scale.setScalar(1);
    const fim = t >= E.w_fim;
    return noZe(fim ? (t > E.w_fim + 0.6 ? aceno : falando) : mix(falando, POSES.aponta(t), seg(t, 1.0, 1.8)), { mundo: N, cam: [0.2, 1.9, fim ? 9.9 : lerp(11, 9.8, io(seg(t, 0, E.w_vela)))], olha: [0.0, 1.8, 0], fov: 36 });
  }
  if (t < E.w_balanca || (t >= E.w_puxa && t < E.w_estacao)) { // vela em close
    const aQ = t < E.w_balanca ? seg(t, E.w_ar, E.w_ar + 0.8) : 1;
    const aF = t >= E.w_puxa ? seg(t, E.w_puxa, E.w_puxa + 0.8) : 0;
    chV.mexe(t); chV.g.scale.set(1, f * 0.98, 1); luzV.intensity = 3 * f;
    ondas.forEach((o, i) => { const u = ((t - E.w_ar) / 2.2 + i / 4) % 1, a = t >= E.w_ar && t < E.w_balanca ? 1 : 0; o.visible = a > 0; o.position.set(0, FY, 0); o.scale.setScalar(0.5 + u * 2.6); o.material.opacity = 0.22 * (1 - u); });
    fluxo(t, Math.max(aQ, 0), aF);
    const p = io(seg(t, E.w_vela, E.w_ar + 2)), q = t >= E.w_puxa ? io(seg(t, E.w_puxa, E.w_oxi)) : 0;
    return { mundo: V, cam: [0, lerp(-0.6, 0.4, t >= E.w_puxa ? 0.6 + 0.4 * q : p * 0.6), lerp(8.2, 9.0, t >= E.w_puxa ? 0.6 + 0.4 * q : p * 0.6)], olha: [0, lerp(-0.4, 0.5, t >= E.w_puxa ? 0.6 + 0.4 * q : p * 0.6), 0], fov: 38 };
  }
  if (t < E.w_puxa) { // balança
    const tilt = io(seg(t, E.w_balanca + 0.4, E.d_leve + 1.4));
    balanca(t, tilt); const p = io(seg(t, E.w_balanca, E.w_puxa));
    return { mundo: B, cam: [0, 0.0, lerp(19, 17.5, p)], olha: [0, -0.2, 0], fov: 38 };
  }
  // estação espacial
  const eP = io(seg(t, E.w_estacao, E.d_redonda - 1.4)), cl = oc(seg(t, E.d_redonda - 1.4, E.d_redonda - 0.6));
  est.visible = cl < 1; terra.visible = cl < 1; velaZ.visible = chZ.g.visible = cl > 0;
  est.rotation.y = 0.12 + 0.05 * Math.sin(t * 0.5); est.position.set(0, 0.2 + 0.05 * Math.sin(t), 0);
  chZ.mexe(t, cl > 0.5 ? 1 : 0); velaZ.position.set(0.1 * Math.sin(t * 0.7), -1.3 + 0.05 * Math.sin(t), 0); chZ.g.position.set(velaZ.position.x, velaZ.position.y + 0.6 * 1.78 + 0.02, 0);
  flut.forEach((m, i) => { m.visible = cl > 0.3; m.position.set((hash(i) - 0.5) * 5 + 0.2 * Math.sin(t * 0.7 + i), (hash(i + 30) - 0.5) * 7 + 0.2 * Math.cos(t * 0.6 + i), -1 + hash(i + 60) * 3); });
  if (cl < 1) return { mundo: Z, cam: [lerp(-1.2, 0.8, eP), lerp(0.6, 0.3, eP), lerp(13, 10, eP)], olha: [0, 0, 0], fov: 38 };
  return { mundo: Z, cam: [0, 0, 6.0 - 0.3 * seg(t, E.d_redonda, E.w_fim)], olha: [0, -0.5, 0], fov: 38 };
}

roda({
  quadro,
  destaque: /fogo|vela|chama|quente|leve|frio|sobe|oxigênio|fresco|redonda|azulzinha|peso|espacial|segue|curte/i,
  textos: {
    titulo: [0.25, E.w_vela - 0.1, 'POR QUE O FOGO<br><i>SOBE?</i><small>por dentro de uma vela</small>'],
    chips: [[E.w_vela + 0.05, E.w_ar - 0.1, '<b>🕯️</b>POR DENTRO DA CHAMA'], [E.w_ar + 0.05, E.w_balanca - 0.1, '<b>🔥</b>A CHAMA ESQUENTA O AR'],
      [E.w_balanca + 0.05, E.d_leve + 0.3, '<b>⚖️</b>AR FRIO PESA MAIS'], [E.d_leve + 0.35, E.w_puxa - 0.1, '<b>🎈</b>AR QUENTE É LEVE: SOBE'],
      [E.w_puxa + 0.05, E.w_oxi - 0.1, '<b>💨</b>PUXA AR FRESCO DE BAIXO'], [E.w_oxi + 0.05, E.w_estacao - 0.1, '<b>🫧</b>O AR FRESCO TRAZ OXIGÊNIO'],
      [E.w_estacao + 0.05, E.d_redonda - 1.5, '<b>🛰️</b>ESTAÇÃO ESPACIAL: SEM PESO'], [E.d_redonda - 1.4, E.w_fim - 0.1, '<b>🔵</b>CHAMA REDONDA E AZUL']],
    flash: [E.d_leve, E.d_redonda],
  },
});

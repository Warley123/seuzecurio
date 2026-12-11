// Por dentro: por que a pimenta arde (capsaicina engana o sensor de calor). Tomadas casadas com E.*.
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda, v3, texCanvas } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';

const K = mundo({ ceu: '#f6d9a0', hemi: ['#fff6e4', '#9a7a60', 1.15], sol: ['#fff1d6', 1.8, [4, 9, 8]], sombra: 7 });
const S = K.s;
const piso = texCanvas(512, 512, (c) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? '#ead9b8' : '#cfae82'; c.fillRect(i * 64, j * 64, 64, 64); } });
piso.wrapS = piso.wrapT = T.RepeatWrapping; piso.repeat.set(5, 3);
add(new T.PlaneGeometry(22, 12), M('#fff', { map: piso, roughness: 0.5 }), [0, 0, 2], [1, 1, 1], [-Math.PI / 2, 0, 0], S);
add(new T.BoxGeometry(22, 10, 0.2), M('#f2dcae'), [0, 5, -1.6], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(22, 0.18, 0.24), M('#8a6440'), [0, 0.09, -1.45], [1, 1, 1], [0, 0, 0], S);

// ── pimenta grande em cima de uma mesa ───────────────────────────────────
const mesa = grupo(S, [0, 0, 0]);
add(RB(5, 0.14, 1.8, 0.04), M('#a8703a'), [0, 0.95, 0], [1, 1, 1], [0, 0, 0], mesa);
for (const sx of [-2.2, 2.2]) for (const sz of [-0.7, 0.7]) add(new T.CylinderGeometry(0.08, 0.1, 0.9, 12), M('#7a4f28'), [sx, 0.45, sz], [1, 1, 1], [0, 0, 0], mesa);
const pim = grupo(mesa, [-0.15, 1.03, 0.2]);
const PV = M('#d9231c', { roughness: 0.28 });
const pimI = grupo(pim, [0, 0, 0]); pimI.rotation.z = 1.15; pimI.position.set(0.7, 0.05, 0);
add(new T.CylinderGeometry(0.3, 0.03, 1.8, 28, 8), PV, [0, 0.9, 0], [1, 1, 1], [0, 0, 0], pimI);
add(SPH(0.3, 28, 18), PV, [0, 1.8, 0], [1, 0.8, 1], [0, 0, 0], pimI);
add(new T.CylinderGeometry(0.05, 0.08, 0.3, 12), M('#3f8a2a'), [0, 2.05, 0], [1, 1, 1], [0, 0, 0.3], pimI);
add(new T.ConeGeometry(0.22, 0.08, 8), M('#3f8a2a'), [0, 1.98, 0], [1, 1, 1], [Math.PI, 0, 0], pimI);
// partículas de capsaicina (laranja)
const cap = []; for (let i = 0; i < 40; i++) { const m = new T.Mesh(new T.SphereGeometry(0.05, 10, 8), new T.MeshBasicMaterial({ color: '#ff8a1e', transparent: true })); S.add(m); cap.push(m); }

// ── boca: língua com sensores ────────────────────────────────────────────
const boca = grupo(S, [0, 0, 0]);
add(RB(3.4, 1.6, 1.6, 0.1), M('#7a1a24', { roughness: 0.7 }), [0, 1.1, -0.2], [1, 1, 1], [0, 0, 0], boca);
for (let i = 0; i < 6; i++) add(RB(0.48, 0.3, 0.16, 0.05), M('#fbfaf2'), [-1.3 + i * 0.52, 1.82, 0.65], [1, 1, 1], [0, 0, 0], boca);
for (let i = 0; i < 6; i++) add(RB(0.48, 0.3, 0.16, 0.05), M('#fbfaf2'), [-1.3 + i * 0.52, 0.5, 0.65], [1, 1, 1], [0, 0, 0], boca);
const lingua = add(SPH(1, 36, 20), M('#e8667a', { roughness: 0.55 }), [0, 0.92, 0.1], [1.45, 0.34, 0.9], [0, 0, 0], boca);
const sens = []; for (let i = 0; i < 12; i++) { const a = hash(i + 4) * 2 - 1, b = hash(i + 14);
  const x = a * 1.1, z = -0.45 + b * 0.95, y = 0.92 + 0.34 * Math.sqrt(Math.max(0.05, 1 - (x / 1.45) ** 2 - ((z - 0.1) / 0.9) ** 2)) + 0.04;
  const m = add(SPH(0.075, 14, 10), M('#ffe14a', { emissive: '#ff9a00', emissiveIntensity: 0 }), [x, y, z], [1, 1, 1], [0, 0, 0], boca); sens.push(m); }
boca.visible = false;

// ── cérebro e nervo ──────────────────────────────────────────────────────
const cer = grupo(S, [0, 4.0, -0.2]);
const CM = M('#f0a0b4', { roughness: 0.6, emissive: '#ff0000', emissiveIntensity: 0 });
add(SPH(0.75, 28, 20), CM, [-0.38, 0, 0], [0.9, 0.85, 1], [0, 0, 0], cer); add(SPH(0.75, 28, 20), CM, [0.38, 0, 0], [0.9, 0.85, 1], [0, 0, 0], cer);
for (let i = 0; i < 14; i++) { const a = hash(i) * 6.28, b = hash(i + 5) * 2.4 - 1.2; add(new T.TorusGeometry(0.12, 0.025, 6, 12, 3.2), M('#d9728a'), [Math.cos(a) * 0.9 * 0.7, Math.sin(b) * 0.55, 0.55 + 0.1 * Math.cos(b)], [1, 1, 1], [0, 0, a], cer); }
add(CAP(0.14, 0.4), M('#d9728a'), [0, -0.7, -0.1], [1, 1, 1], [0, 0, 0], cer);
cer.visible = false;
const nervoP = [v3(0, 1.3, -0.3), v3(0.2, 1.9, -0.3), v3(-0.2, 2.5, -0.3), v3(0, 3.1, -0.3)];
const curva = new T.CatmullRomCurve3(nervoP);
const nervo = add(new T.TubeGeometry(curva, 30, 0.05, 8), M('#f4d046', { emissive: '#aa7700', emissiveIntensity: 0.4 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], S); nervo.visible = false;
const pulsos = []; for (let i = 0; i < 8; i++) { const m = new T.Mesh(new T.SphereGeometry(0.11, 12, 10), new T.MeshBasicMaterial({ color: '#ff3a1a' })); S.add(m); pulsos.push(m); }
const chamas = []; for (let i = 0; i < 18; i++) { const m = new T.Mesh(new T.ConeGeometry(0.12, 0.4, 8), new T.MeshBasicMaterial({ color: i % 2 ? '#ffb020' : '#ff4a1a', transparent: true })); S.add(m); chamas.push(m); }

// ── pessoa que sua ──────────────────────────────────────────────────────
const dummy = new T.Group();
const vit = pessoa(dummy, { camisa: '#e0b030', pele: '#e8b48e', escala: 1.0 }); S.add(vit.raiz); vit.raiz.visible = false;
const gotas = []; for (let i = 0; i < 16; i++) { const m = new T.Mesh(new T.SphereGeometry(0.06, 10, 8), new T.MeshStandardMaterial({ color: '#7fc8ff', roughness: 0.1 })); m.scale.set(1.1, 1.7, 1.1); S.add(m); gotas.push(m); }
const peles = new Set(); vit.raiz.traverse((o) => { if (o.material && o.material.color && o.material.color.getHex() === new T.Color('#e8b48e').getHex()) peles.add(o.material); });
const corVerm = new T.Color('#e0503c'), corNorm = new T.Color('#e8b48e');

// ── copos ────────────────────────────────────────────────────────────────
function copo(x, cor, op) { const g = grupo(S, [x, 1.02, 0.1]);
  add(new T.CylinderGeometry(0.32, 0.25, 0.9, 28, 1, true), M('#dff2fb', { transparent: true, opacity: 0.35, side: T.DoubleSide, roughness: 0.05 }), [0, 0.45, 0], [1, 1, 1], [0, 0, 0], g);
  add(new T.CylinderGeometry(0.3, 0.25, 0.66, 28), M(cor, { transparent: true, opacity: op, roughness: 0.2 }), [0, 0.35, 0], [1, 1, 1], [0, 0, 0], g); return g; }
const copoA = copo(-0.6, '#74b8ff', 0.8), copoL = copo(0.6, '#fffdf4', 1);
copoA.visible = copoL.visible = false;
const gA = [], gL = []; for (let i = 0; i < 6; i++) for (const [arr, x] of [[gA, -0.6], [gL, 0.6]]) { const m = new T.Mesh(new T.SphereGeometry(0.075, 10, 8), new T.MeshBasicMaterial({ color: '#ff7a10' })); S.add(m); arr.push(m); }

// ── Seu Zé ───────────────────────────────────────────────────────────────
const ze = pessoa(dummy, { ze: true, camisa: '#3f6fb0', escala: 0.9 }); S.add(ze.raiz);
function zeFala(t, x, z, ry, pose, vis = true) { ze.raiz.visible = vis; ze.raiz.position.set(x, 0, z); ze.raiz.rotation.set(0, ry, 0); ze.pose(pose); ze.rosto(t, { boca: fala(t) }); }

function quadro(t) {
  const falando = { ...POSES.falando(t) };
  const aceno = mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9));
  const emBoca = t >= E.w_sensor && t < E.w_suor;
  mesa.visible = t < E.w_sensor || t >= E.w_leite && false;
  mesa.visible = t < E.w_sensor || t >= E.w_leite;
  boca.visible = emBoca;
  cer.visible = nervo.visible = t >= E.w_cerebro - 0.2 && t < E.w_suor;
  vit.raiz.visible = t >= E.w_suor && t < E.w_leite;
  copoA.visible = copoL.visible = t >= E.w_leite && t < E.w_fim;
  pim.visible = t < E.w_sensor || t >= E.w_leite && false;
  pimI.rotation.z = 1.15 + 0.04 * Math.sin(t * 2);
  // capsaicina saindo da pimenta e indo para a língua
  const cOn = t >= E.w_capsa && t < E.w_cerebro;
  cap.forEach((m, i) => { m.visible = cOn; if (!cOn) return;
    if (t < E.w_sensor) { const f = ((t - E.w_capsa) * 0.5 + i / cap.length) % 1; m.position.set(-0.3 + (hash(i) - 0.5) * 1.4 * f, 1.5 + f * 1.4 + (hash(i + 3) - 0.5) * 0.4, 0.2 + (hash(i + 9) - 0.5) * 0.6); m.material.opacity = Math.sin(f * Math.PI); }
    else { const k = sens[i % sens.length]; const f = io(seg(t, E.w_sensor + 0.2 + (i % 5) * 0.12, E.w_sensor + 1.5 + (i % 7) * 0.1)); const a = v3(k.position.x + (hash(i) - 0.5) * 2, 2.6 + hash(i + 2), 0.5);
      m.position.copy(a).lerp(k.position.clone().add(v3(0, 0.1, 0)), f); m.material.opacity = 1; }
  });
  sens.forEach((m, i) => { m.material.emissiveIntensity = seg(t, E.w_sensor + 1.4, E.w_sensor + 2.0) * (0.6 + 0.4 * Math.sin(t * 9 + i)) * (t < E.w_suor ? 1 : 0); });
  // pulsos no nervo
  const pOn = t >= E.w_cerebro - 0.2 && t < E.w_suor;
  pulsos.forEach((m, i) => { m.visible = pOn; if (pOn) m.position.copy(curva.getPoint(((t * 0.6 + i / pulsos.length) % 1))); });
  const fogo = seg(t, E.w_cerebro + 0.8, E.w_cerebro + 1.4) * (t < E.w_suor ? 1 : 0);
  CM.emissiveIntensity = fogo * (0.35 + 0.25 * Math.sin(t * 10));
  cer.position.y = 4.0 + 0.04 * Math.sin(t * 14) * fogo;
  chamas.forEach((m, i) => { m.visible = fogo > 0.1 && t < E.w_suor; const f = ((t * 1.6 + i / chamas.length) % 1);
    m.position.set(cer.position.x + (hash(i) - 0.5) * 1.5, 4.6 + f * 0.9, -0.1 + (hash(i + 4) - 0.5) * 0.4); m.scale.set(1 - f * 0.5, 0.8 + f * 0.6, 1); m.material.opacity = 1 - f; });
  // pessoa suando
  const vo = t >= E.w_suor && t < E.w_leite;
  if (vo) { vit.raiz.position.set(0, 0, 0); vit.raiz.rotation.y = 0; vit.pose(mix(POSES.parado(t), { oL: [-0.5, -0.4], oR: [0.5, -0.4], cL: -0.8, cR: -0.8 }, 0.5)); vit.rosto(t, { boca: 0.35 + 0.35 * Math.abs(Math.sin(t * 6)) });
    }
  gotas.forEach((m, i) => { m.visible = vo && t > E.w_suor + 0.5; if (!m.visible) return; const f = ((t * 0.8 + i * 0.37) % 1);
    const lado = i % 2 ? 1 : -1; m.position.set(lado * (0.38 + 0.08 * hash(i)), 2.65 - f * 0.5, 0.1); m.material.opacity = 1; });
  // copos
  const cl = t >= E.w_leite;
  gA.forEach((m, i) => { m.visible = cl && t < E.w_fim; m.position.set(-0.6 + (hash(i) - 0.5) * 0.4, 1.2 + hash(i + 7) * 0.45 + 0.03 * Math.sin(t * 3 + i), 0.1 + (hash(i + 2) - 0.5) * 0.3); });
  gL.forEach((m, i) => { m.visible = cl && t < E.w_fim; const s = 1 - seg(t, E.d_leite - 0.2 + i * 0.12, E.d_leite + 0.5 + i * 0.12);
    m.position.set(0.6 + (hash(i + 20) - 0.5) * 0.4, 1.2 + hash(i + 27) * 0.45, 0.1 + (hash(i + 22) - 0.5) * 0.3); m.scale.setScalar(Math.max(0.001, s)); });

  if (t < E.w_capsa) { // abertura
    zeFala(t, 1.2, 0.8, -0.4, mix(falando, POSES.aponta(t), seg(t, 0.5, 1.0)));
    const p = io(seg(t, 0, E.w_capsa));
    return { mundo: S, cam: [lerp(0.2, 0.1, p), lerp(2.2, 2.0, p), lerp(10.5, 9.4, p)], olha: [0.2, 1.6, 0], fov: 36 };
  }
  if (t < E.w_sensor) { // capsaicina
    zeFala(t, 1.1, 0.8, -0.5, mix(falando, POSES.aponta(t), 0.8), false);
    const p = io(seg(t, E.w_capsa, E.w_sensor));
    return { mundo: S, cam: [lerp(-0.1, -0.3, p), lerp(2.0, 2.2, p), lerp(7.0, 6.0, p)], olha: [-0.3, 1.8, 0], fov: 36 };
  }
  ze.raiz.visible = false;
  if (t < E.w_cerebro) { // língua e sensores
    const p = io(seg(t, E.w_sensor, E.w_cerebro));
    return { mundo: S, cam: [lerp(0.3, -0.2, p), lerp(3.4, 2.8, p), lerp(5.4, 4.6, p)], olha: [0, 1.0, 0], fov: 36 };
  }
  if (t < E.w_suor) { // alerta para o cérebro
    const p = io(seg(t, E.w_cerebro, E.w_cerebro + 1.2));
    return { mundo: S, cam: [0, lerp(2.0, 2.7, p), lerp(7.4, 10.0, p)], olha: [0, lerp(1.6, 2.7, p), 0], fov: 36 };
  }
  if (t < E.w_leite) { // suor, choro e rosto vermelho
    const v = seg(t, E.w_suor + 0.2, E.w_suor + 2.0);
    const c = corNorm.clone().lerp(corVerm, v);
    peles.forEach((m) => m.color.copy(c));
    const p = io(seg(t, E.w_suor, E.w_leite));
    return { mundo: S, cam: [0.1, lerp(2.15, 2.0, p), lerp(5.4, 4.9, p)], olha: [0, 1.95, 0], fov: 36 };
  }
  if (t < E.w_fim) { // copos
    zeFala(t, 0.0, 1.8, 0.0, mix(falando, POSES.aponta(t), seg(t, E.d_leite - 0.4, E.d_leite)), false);
    const p = io(seg(t, E.w_leite, E.w_fim));
    return { mundo: S, cam: [lerp(0, 0.2, p), lerp(2.0, 1.9, p), lerp(7.4, 6.8, p)], olha: [0, 1.3, 0], fov: 36 };
  }
  zeFala(t, 0.4, 1.6, -0.3, t > E.w_fim + 0.6 ? aceno : falando);
  const k = io(seg(t, E.w_fim, E.w_fim + 0.8));
  return { mundo: S, cam: [lerp(0.5, 0.7, k), 1.9, lerp(9.0, 8.0, k)], olha: [0.4, 1.6, 0], fov: 36 };
}

roda({
  quadro,
  destaque: /pimenta|arde|capsaicina|sensores?|cérebro|engano|sua|leite|gordura|segue|curte|fogo|água/i,
  textos: {
    titulo: [0.25, E.w_capsa - 0.1, 'POR QUE A PIMENTA<br><i>ARDE?</i><small>por dentro da boca</small>'],
    chips: [[E.w_capsa + 0.05, E.w_sensor, '<b>🌶️</b>CAPSAICINA'], [E.w_sensor + 0.05, E.w_cerebro, '<b>👅</b>SENSOR DE CALOR'],
      [E.w_cerebro + 0.05, E.w_suor, '<b>🧠</b>CÉREBRO: "É FOGO!"'], [E.w_suor + 0.05, E.w_leite, '<b>💦</b>SUOR, LÁGRIMA, ROSTO VERMELHO'],
      [E.w_leite + 0.05, E.d_leite, '<b>💧</b>ÁGUA NÃO RESOLVE'], [E.d_leite + 0.05, E.w_fim - 0.1, '<b>🥛</b>LEITE AJUDA']],
    flash: [E.d_capsa, E.d_engano, E.d_leite],
  },
});

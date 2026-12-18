// Por dentro: como o micro-ondas esquenta a comida (ondas fazem as moléculas de água balançar, ~2,4 bilhões de vezes por segundo; atrito vira calor).
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda, v3, texCanvas } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';
const preto = (c) => new T.MeshBasicMaterial({ color: c });

// ── cozinha: Seu Zé, micro-ondas na bancada ─────────────────────────────
const KK = mundo({ ceu: '#f2e3c4', hemi: ['#fff4e0', '#8a7a5a', 1.1], sol: ['#fff1d6', 2.0, [4, 9, 8]], sombra: 8 });
const K = KK.s;
add(new T.PlaneGeometry(60, 30), M('#c9b48a'), [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0], K);
add(new T.PlaneGeometry(40, 20), M('#f6ead0'), [0, 8, -3.2], [1, 1, 1], [0, 0, 0], K);
add(RB(9, 0.9, 1.5, 0.05), M('#7a5a3a'), [1, 0.45, -1.2], [1, 1, 1], [0, 0, 0], K);
add(RB(9.1, 0.1, 1.6, 0.03), M('#e9e4da'), [1, 0.92, -1.2], [1, 1, 1], [0, 0, 0], K);
const mic = grupo(K, [1.55, 0.97, -1.1]); mic.scale.setScalar(0.9);
add(RB(1.9, 1.15, 1.2, 0.08), M('#d6dae0', { metalness: 0.3, roughness: 0.4 }), [0, 0.58, 0], [1, 1, 1], [0, 0, 0], mic);
add(RB(1.15, 0.8, 0.06, 0.03), M('#14161a'), [-0.28, 0.6, 0.62], [1, 1, 1], [0, 0, 0], mic);
const luzMic = add(RB(1.0, 0.65, 0.02, 0.02), preto('#ffb347'), [-0.28, 0.6, 0.655], [1, 1, 1], [0, 0, 0], mic); luzMic.castShadow = false;
add(RB(0.32, 0.8, 0.05, 0.02), M('#9aa0aa'), [0.62, 0.6, 0.62], [1, 1, 1], [0, 0, 0], mic);
for (let i = 0; i < 3; i++) add(new T.CylinderGeometry(0.05, 0.05, 0.04, 12), M('#333'), [0.62, 0.88 - i * 0.2, 0.66], [1, 1, 1], [Math.PI / 2, 0, 0], mic);
const ze = pessoa(K, { ze: true, camisa: '#c2402f', escala: 0.9 });
// tigela com sopa e vapor
const sopa = grupo(K, [0.35, 0.97, -1.0]);
add(SPH(0.4, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M('#eef0f2'), [0, 0.4, 0], [1, 1, 1], [0, 0, 0], sopa);
add(new T.CylinderGeometry(0.37, 0.37, 0.03, 20), M('#e8962a'), [0, 0.38, 0], [1, 1, 1], [0, 0, 0], sopa);
add(new T.TorusGeometry(0.4, 0.025, 8, 24), M('#eef0f2'), [0, 0.4, 0], [1, 1, 1], [Math.PI / 2, 0, 0], sopa);
const vapor = []; for (let i = 0; i < 12; i++) vapor.push(add(SPH(0.09, 10, 8), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, depthWrite: false }), [0, 0.5, 0], [1, 1, 1], [0, 0, 0], sopa));
sopa.visible = false;

// ── por dentro do micro-ondas (corte) ───────────────────────────────────
const KI = mundo({ ceu: '#2b2f3a', hemi: ['#dfe6ff', '#3a3028', 1.0], sol: ['#fff1d6', 1.6, [2, 8, 10]], sombra: 7 });
const I = KI.s;
add(new T.PlaneGeometry(14, 7), M('#8d939e', { metalness: 0.4, roughness: 0.5 }), [0, 1.9, -1.3], [1, 1, 1], [0, 0, 0], I);
add(RB(6.2, 0.18, 2.6, 0.04), M('#aab0ba', { metalness: 0.4 }), [0, -0.1, 0], [1, 1, 1], [0, 0, 0], I);
add(RB(6.2, 0.18, 2.6, 0.04), M('#aab0ba', { metalness: 0.4 }), [0, 3.7, 0], [1, 1, 1], [0, 0, 0], I);
add(RB(0.18, 3.8, 2.6, 0.04), M('#aab0ba', { metalness: 0.4 }), [-3.05, 1.8, 0], [1, 1, 1], [0, 0, 0], I);
add(RB(0.18, 3.8, 2.6, 0.04), M('#aab0ba', { metalness: 0.4 }), [3.05, 1.8, 0], [1, 1, 1], [0, 0, 0], I);
const mag = grupo(I, [-2.35, 3.0, 0.2]); // o magnetron
add(new T.CylinderGeometry(0.42, 0.42, 0.9, 20), M('#2e3440', { metalness: 0.6 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], mag);
for (let k = 0; k < 6; k++) add(new T.CylinderGeometry(0.5, 0.5, 0.05, 20), M('#c7cbd3', { metalness: 0.6 }), [0, -0.38 + k * 0.15, 0], [1, 1, 1], [0, 0, 0], mag);
const brilho = add(SPH(0.22, 14, 10), preto('#ff5ad8'), [0.5, -0.35, 0.3], [1, 1, 1], [0, 0, 0], mag);
const luzMag = new T.PointLight('#ff6adf', 0, 8); luzMag.position.set(0.5, -0.4, 1.0); mag.add(luzMag);
const ondas = []; for (let i = 0; i < 10; i++) ondas.push(add(new T.TorusGeometry(0.5, 0.045, 8, 28), new T.MeshBasicMaterial({ color: '#ff7ae6', transparent: true, opacity: 0.8, depthWrite: false }), [0, 0, 0.3], [1, 1, 1], [0, 0, 0], I));
const prato = grupo(I, [0.9, 0.1, 0.2]);
add(new T.CylinderGeometry(1.5, 1.5, 0.08, 36), M('#e5f3f6', { transparent: true, opacity: 0.8 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], prato);
const tig = add(SPH(0.8, 22, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M('#eef0f2'), [0, 0.95, 0], [1, 1, 1], [0, 0, 0], prato);
add(new T.CylinderGeometry(0.76, 0.76, 0.04, 22), M('#e8962a'), [0.0, 0.93, 0], [1, 1, 1], [0, 0, 0], prato);
prato.position.y = 0.22;
const flashIn = add(SPH(1, 16, 12), new T.MeshBasicMaterial({ color: '#ff7ae6', transparent: true, opacity: 0, depthWrite: false }), [0.9, 1.2, 0.2], [1.4, 0.8, 1.4], [0, 0, 0], I);

// ── molécula de água em ação ─────────────────────────────────────────────
const KW = mundo({ ceu: '#0a2447', hemi: ['#bfe0ff', '#102040', 1.2], sol: ['#ffffff', 1.5, [2, 6, 10]], sombra: 6 });
const W = KW.s; const mols = [];
for (let r = 0; r < 8; r++) for (let c = 0; c < 6; c++) { const i = r * 6 + c, g = grupo(W, [(c - 2.5) * 0.56 + (r % 2) * 0.12, (r - 3.5) * 0.66, 0]);
  const o = add(SPH(0.2, 16, 12), M('#ff4d4d', { emissive: '#000000' }), [0, 0, 0], [1, 1, 1], [0, 0, 0], g);
  const h1 = add(SPH(0.115, 12, 10), M('#ffffff'), [0.2, -0.16, 0.02], [1, 1, 1], [0, 0, 0], g), h2 = add(SPH(0.115, 12, 10), M('#ffffff'), [-0.2, -0.16, 0.02], [1, 1, 1], [0, 0, 0], g);
  mols.push({ g, o, h1, h2, x: g.position.x, y: g.position.y, i }); }

function quadro(t) {
  const falando = { ...POSES.falando(t) };
  const aceno = mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9));
  const noZe = (pose, cam) => { ze.raiz.visible = true; ze.raiz.position.set(-0.95, 0, 0.9); ze.raiz.rotation.set(0, 0.2, 0); ze.pose(pose); ze.rosto(t, { boca: fala(t) }); return cam; };
  const camK = { mundo: K, cam: [0.15, 1.85, 12.2], olha: [0.15, 1.55, 0], fov: 36 };
  if (t < E.w_peca) { sopa.visible = false;
    return noZe(mix(falando, POSES.aponta(t), seg(t, 1.2, 2.0)), { ...camK, cam: [0.15, 1.85, lerp(13.2, 12.2, io(seg(t, 0, E.w_peca)))] }); }
  if (t >= E.w_rapido) { sopa.visible = true; sopa.scale.setScalar(0.8 * oc(seg(t, E.w_rapido, E.w_rapido + 0.6)) + 0.001);
    vapor.forEach((v, i) => { const u = ((t * 0.45 + i / 12) % 1); v.position.set(0.1 * Math.sin(t * 2 + i), 0.55 + u * 1.2, 0.05 * Math.cos(i)); v.material.opacity = 0.5 * (1 - u); v.scale.setScalar(0.6 + u * 1.4); });
    luzMic.material.color.set('#ffb347');
    return noZe(t >= E.w_fim ? (t > E.w_fim + 0.6 ? aceno : falando) : mix(falando, POSES.aponta(t), seg(t, E.w_rapido + 0.3, E.w_rapido + 1.0)), camK); }
  if (t < E.w_agua) { // dentro do micro-ondas
    ze.raiz.visible = false; const p = seg(t, E.w_peca, E.w_agua);
    const on = seg(t, E.w_peca + 0.6, E.w_peca + 1.2); luzMag.intensity = 2.5 * on; brilho.scale.setScalar(1 + 0.2 * Math.sin(t * 9)); mag.rotation.y = 0;
    ondas.forEach((o, i) => { const u = (((t * 0.55 + i / 10) % 1)); const x = lerp(-2.0, 0.2, u), y = lerp(2.65, 1.3, u); o.position.set(x, y, 0.3); o.rotation.z = Math.atan2(-1.35, 2.2) + Math.PI / 2; const s = 0.7 + u * 1.5; o.scale.set(s, s, s); o.material.opacity = on * 0.85 * (1 - u * 0.5) * (u < 0.1 ? u * 10 : 1); });
    prato.rotation.y = t * 0.8; flashIn.material.opacity = on * 0.12 * (0.5 + 0.5 * Math.sin(t * 8));
    return { mundo: I, cam: [0, 1.7, lerp(16.5, 15, io(p))], olha: [0, 1.7, 0], fov: 40 };
  }
  // moléculas de água
  ze.raiz.visible = false;
  const q = seg(t, E.w_agua, E.w_calor), calor = seg(t, E.w_calor, E.w_rapido);
  const amp = 0.012 + 0.07 * seg(t, E.w_agua + 1.2, E.d_bilhoes) + 0.04 * calor, freq = 18 + 20 * seg(t, E.w_agua, E.d_bilhoes);
  const quente = Math.min(1, calor * 1.3), c1 = new T.Color('#ff4d4d'), c2 = new T.Color('#ffb02e');
  mols.forEach((m) => { const sh = (a, b) => Math.sin(t * freq + m.i * a) * amp * b; m.g.position.set(m.x + sh(1.7, 1), m.y + sh(2.3, 1), sh(0.9, 0.5)); m.g.rotation.z = Math.sin(t * freq * 0.8 + m.i) * (0.15 + 3.0 * seg(t, E.w_agua + 1.2, E.d_bilhoes));
    m.o.material.emissive.set('#ff5a00').multiplyScalar(quente * 0.9); m.o.material.color.copy(c1).lerp(c2, quente); });
  const z = lerp(9.6, 8.4, io(q));
  return { mundo: W, cam: [0, 0, z], olha: [0, 0, 0], fov: 40 };
}

roda({
  quadro,
  destaque: /micro|ondas|água|balançar|rápido|bilhões|dois|atrito|calor|rapidinho|segue|curte/i,
  textos: {
    titulo: [0.25, E.w_peca - 0.1, 'COMO O MICRO-ONDAS<br><i>ESQUENTA?</i><small>por dentro</small>'],
    chips: [[E.w_peca + 0.05, E.w_agua - 0.1, '<b>📡</b>ONDAS INVISÍVEIS'], [E.w_agua + 0.05, E.d_bilhoes - 0.1, '<b>💧</b>MOLÉCULAS DE ÁGUA BALANÇAM'],
      [E.w_calor + 0.05, E.w_rapido - 0.1, '<b>🔥</b>ATRITO VIRA CALOR'], [E.w_rapido + 0.05, E.w_fim - 0.1, '<b>🍲</b>MUITA ÁGUA = ESQUENTA RÁPIDO']],
    medidores: [[E.w_calor + 0.1, E.w_rapido - 0.1, 'CALOR', (t) => seg(t, E.w_calor, E.w_rapido), (t) => Math.round(20 + 60 * seg(t, E.w_calor, E.w_rapido)) + '°']],
    grandes: [[E.d_bilhoes - 0.1, E.d_bilhoes + 2.2, () => '+ DE 2 BILHÕES<small>de balançadas por segundo</small>']],
    flash: [E.d_bilhoes],
  },
});

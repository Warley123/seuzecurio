// Você sabia? O lugar mais fundo do mar (fossa das Marianas, quase 11 mil m). 1 unidade = 1000 m de profundidade (desenho exagerado).
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda, v3, texCanvas } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';

const FUNDO = -10.9, PICO = -2.05; // Everest 8.849 m dentro de 10.935 m
const preto = (c) => new T.MeshBasicMaterial({ color: c });

// ── mundo da superfície: praia + mar, Seu Zé ────────────────────────────
const KS = mundo({ ceu: '#8fd0f5', hemi: ['#fff4e0', '#6a7a4a', 1.1], sol: ['#fff1d6', 2.0, [4, 9, 8]], sombra: 8 });
const S = KS.s;
add(new T.PlaneGeometry(60, 30), M('#e2c88e'), [0, 0, -3], [1, 1, 1], [-Math.PI / 2, 0, 0], S);
add(new T.PlaneGeometry(80, 40), M('#2a86c0', { roughness: 0.3 }), [0, 0.03, -26], [1, 1, 1], [-Math.PI / 2, 0, 0], S);
for (let i = 0; i < 14; i++) { const o = add(new T.BoxGeometry(2.4 + hash(i) * 2, 0.02, 0.12), M('#cfeaff'), [(hash(i + 5) - 0.5) * 20, 0.06, -6 - hash(i + 9) * 18], [1, 1, 1], [0, 0, 0], S); o.castShadow = false; }
add(SPH(1, 24, 16), M('#ffe27a'), [-5, 7.5, -30], [1.6, 1.6, 1.6], [0, 0, 0], S).castShadow = false;
const ze = pessoa(S, { ze: true, camisa: '#3f6fb0', escala: 0.9 });

// ── mundo do mar fundo (corte lateral) ──────────────────────────────────
const KU = mundo({ ceu: '#02060f', hemi: ['#9ad4ff', '#0a1a30', 1.0], sol: ['#dff2ff', 1.8, [1, 8, 10]], sombra: 9 });
const U = KU.s;
const grad = texCanvas(64, 1024, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); // y: +4 (topo) ... -13 (fundo)
  const topo = 4, base = -13, yy = (y) => (topo - y) / (topo - base);
  g.addColorStop(0, '#bfe6ff'); g.addColorStop(yy(0.0) - 0.001, '#d9f0ff'); g.addColorStop(yy(0.0), '#3fb2ea'); g.addColorStop(yy(-1.0), '#1f86c6');
  g.addColorStop(yy(-3), '#0f5a96'); g.addColorStop(yy(-6), '#07305a'); g.addColorStop(yy(-9), '#031327'); g.addColorStop(1, '#010409');
  c.fillStyle = g; c.fillRect(0, 0, w, h); });
const fundoPlano = add(new T.PlaneGeometry(60, 17), new T.MeshBasicMaterial({ map: grad, toneMapped: false }), [0, -4.5, -5], [1, 1, 1], [0, 0, 0], U); fundoPlano.castShadow = false;
// leito do mar com o vale (fossa) em corte
const sh = new T.Shape(); sh.moveTo(-9, -4); sh.lineTo(-3.5, -4); sh.lineTo(-1.9, FUNDO); sh.lineTo(1.9, FUNDO); sh.lineTo(3.5, -4); sh.lineTo(9, -4); sh.lineTo(9, -13.5); sh.lineTo(-9, -13.5); sh.closePath();
const leito = add(new T.ExtrudeGeometry(sh, { depth: 6, bevelEnabled: false }), M('#4a4f5c', { roughness: 1 }), [0, 0, -3], [1, 1, 1], [0, 0, 0], U);
for (let i = 0; i < 40; i++) { const lado = i % 2 ? 1 : -1, y = -4 - hash(i) * 6.7, xw = 3.5 - (3.5 - 1.9) * ((-4 - y) / (FUNDO + 4));
  add(SPH(0.16 + hash(i + 3) * 0.2, 8, 6), M(['#5b6170', '#3d424e', '#6a6f7c'][i % 3], { roughness: 1 }), [lado * (xw + 0.05 + hash(i + 8) * 0.1), y, 3.05], [1, 0.7, 0.5], [0, 0, 0], U); }
// superfície com ondinhas
const ondas = []; for (let i = 0; i < 18; i++) ondas.push(add(new T.BoxGeometry(1.4, 0.05, 0.4), preto('#e8f8ff'), [-8 + i * 1.0, 0.02, 1.2], [1, 1, 1], [0, 0, 0], U));
// barquinho
const barco = grupo(U, [-2.4, 0.18, 0.8]);
add(RB(1.8, 0.34, 0.7, 0.1), M('#c93a30'), [0, 0, 0], [1, 1, 1], [0, 0, 0], barco); add(RB(1.84, 0.1, 0.74, 0.04), M('#f4f4f0'), [0, 0.2, 0], [1, 1, 1], [0, 0, 0], barco);
add(RB(0.6, 0.4, 0.5, 0.05), M('#f4f4f0'), [-0.1, 0.45, 0], [1, 1, 1], [0, 0, 0], barco); add(RB(0.4, 0.14, 0.52, 0.03), M('#3a6a99'), [-0.1, 0.5, 0], [1, 1, 1], [0, 0, 0], barco);
add(new T.CylinderGeometry(0.025, 0.025, 0.9, 8), M('#888'), [0.4, 0.6, 0], [1, 1, 1], [0, 0, 0], barco); add(new T.BoxGeometry(0.4, 0.22, 0.02), M('#ffd23a'), [0.6, 0.9, 0], [1, 1, 1], [0, 0, 0], barco);
// Everest (cone com neve), dentro do vale
const ALT = PICO - FUNDO;
const monte = grupo(U, [0, FUNDO, 0.2]);
const mCone = add(new T.ConeGeometry(1.7, ALT, 9, 1), M('#7a6a58', { roughness: 1, flatShading: true }), [0, ALT / 2, 0], [1, 1, 1], [0, 0, 0], monte);
const neve = add(new T.ConeGeometry(0.62, ALT * 0.36, 9, 1), M('#fafcff', { roughness: 0.9, flatShading: true }), [0, ALT * 0.82, 0], [1, 1, 1], [0, 0, 0], monte);
monte.visible = false;
// régua: trecho de água por cima do pico
const regua = grupo(U, [1.15, 0, 0.6]);
const rLinha = add(new T.BoxGeometry(0.06, 1, 0.06), preto('#ffd84a'), [0, 0, 0], [1, 1, 1], [0, 0, 0], regua); const rA = add(new T.BoxGeometry(0.4, 0.06, 0.06), preto('#ffd84a'), [0, 0, 0], [1, 1, 1], [0, 0, 0], regua); const rB = add(new T.BoxGeometry(0.4, 0.06, 0.06), preto('#ffd84a'), [0, 0, 0], [1, 1, 1], [0, 0, 0], regua);
[rLinha, rA, rB].forEach((o) => (o.castShadow = false)); regua.visible = false;
// peixinhos na luz
function peixe(par, cor, s = 1) { const g = grupo(par);
  add(SPH(0.22 * s, 14, 10), M(cor), [0, 0, 0], [1.6, 0.8, 0.5], [0, 0, 0], g); add(new T.ConeGeometry(0.13 * s, 0.26 * s, 4), M(cor), [-0.38 * s, 0, 0], [1, 1, 0.3], [0, 0, Math.PI / 2], g);
  add(SPH(0.04 * s, 8, 6), preto('#101010'), [0.2 * s, 0.05 * s, 0.1 * s], [1, 1, 1], [0, 0, 0], g); return g; }
const cardume = []; for (let i = 0; i < 9; i++) cardume.push({ g: peixe(U, ['#ff9a3a', '#ffcf4a', '#ff6a5a'][i % 3], 0.8 + hash(i) * 0.5), y: -0.7 - hash(i + 4) * 2.4, x0: (hash(i + 8) - 0.5) * 7, v: 0.5 + hash(i) * 0.5, d: i % 2 ? 1 : -1, z: 0.4 + hash(i + 2) });
// tamboretes: peixe-pescador (escuro, isca acesa)
const pescador = grupo(U, [-1.0, -7.6, 0.8]);
add(SPH(0.5, 20, 14), M('#2a1e3a', { roughness: 0.8 }), [0, 0, 0], [1.25, 1, 0.8], [0, 0, 0], pescador);
add(SPH(0.28, 14, 10), M('#2a1e3a'), [0.55, -0.12, 0], [1.2, 0.6, 0.7], [0, 0, 0], pescador);
for (let k = 0; k < 6; k++) add(new T.ConeGeometry(0.05, 0.16, 5), M('#f4f4e8'), [0.5 + k * 0.07, -0.2, 0.12 * (k % 2 ? 1 : -1)], [1, 1, 1], [0, 0, Math.PI], pescador);
add(SPH(0.07, 10, 8), preto('#ffffff'), [0.42, 0.18, 0.4], [1, 1, 1], [0, 0, 0], pescador);
add(new T.ConeGeometry(0.28, 0.5, 4), M('#2a1e3a'), [-0.85, 0, 0], [1, 1, 0.3], [0, 0, Math.PI / 2], pescador);
add(new T.CylinderGeometry(0.015, 0.015, 0.7, 6), M('#5a4a6a'), [0.45, 0.65, 0], [1, 1, 1], [0, 0, -0.6], pescador);
const isca = add(SPH(0.09, 14, 10), preto('#fff0a0'), [0.7, 0.98, 0], [1, 1, 1], [0, 0, 0], pescador);
const luzIsca = new T.PointLight('#ffe9a0', 0, 4.5); luzIsca.position.set(0.7, 0.98, 0.4); pescador.add(luzIsca); pescador.visible = false;
// batiscafo Trieste (exagerado em tamanho)
const sub = grupo(U, [0, 0.4, 0.8]);
add(CAP(0.34, 1.3), M('#e8e2cf', { roughness: 0.5 }), [0, 0.35, 0], [1, 1, 1], [0, 0, Math.PI / 2], sub);
add(new T.CylinderGeometry(0.36, 0.36, 0.12, 24), M('#d9a81f'), [-0.5, 0.35, 0], [1, 1, 1], [0, 0, Math.PI / 2], sub);
add(new T.CylinderGeometry(0.03, 0.03, 0.34, 8), M('#555'), [0, 0.04, 0], [1, 1, 1], [0, 0, 0], sub);
add(SPH(0.3, 28, 20), M('#cfd6dd', { roughness: 0.4, metalness: 0.4 }), [0, -0.22, 0], [1, 1, 1], [0, 0, 0], sub);
add(new T.TorusGeometry(0.09, 0.025, 8, 20), M('#333'), [0, -0.22, 0.29], [1, 1, 1], [0, 0, 0], sub);
add(SPH(0.075, 14, 10), preto('#bfe6ff'), [0, -0.22, 0.29], [1, 1, 0.3], [0, 0, 0], sub);
const lampada = add(SPH(0.07, 10, 8), preto('#ffffe0'), [0.2, -0.38, 0.22], [1, 1, 1], [0, 0, 0], sub);
const facho = add(new T.ConeGeometry(0.7, 2.2, 24, 1, true), new T.MeshBasicMaterial({ color: '#fff3b0', transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide }), [0.2, -1.5, 0.2], [1, 1, 1], [0, 0, Math.PI], sub); facho.castShadow = false;
const luzSub = new T.PointLight('#fff1c0', 0, 6); luzSub.position.set(0.2, -0.5, 1.2); sub.add(luzSub); sub.visible = false;
// bichinhos do fundo: anfípode e peixe-caracol
const anf = grupo(U, [0.9, FUNDO + 0.18, 1.0]);
for (let k = 0; k < 6; k++) add(SPH(0.1 - k * 0.008, 12, 8), M('#ffb8c0', { transparent: true, opacity: 0.85, roughness: 0.4, emissive: '#552030' }), [-k * 0.11, 0.02 * Math.sin(k) + (k > 2 ? -0.03 * (k - 2) : 0), 0], [1.2, 1, 1], [0, 0, 0], anf);
for (let k = 0; k < 5; k++) add(new T.CylinderGeometry(0.008, 0.008, 0.16, 5), M('#ffd8dc'), [-k * 0.1 - 0.02, -0.12, 0.04 * (k % 2 ? 1 : -1)], [1, 1, 1], [0, 0, 0.3 * (k % 2 ? 1 : -1)], anf);
add(SPH(0.03, 8, 6), preto('#101010'), [0.08, 0.04, 0.08], [1, 1, 1], [0, 0, 0], anf);
add(new T.CylinderGeometry(0.005, 0.005, 0.22, 4), M('#ffd8dc'), [0.18, 0.12, 0], [1, 1, 1], [0, 0, -1.0], anf); anf.visible = false;
const caracol = grupo(U, [-0.4, FUNDO + 0.5, 1.2]);
add(SPH(0.16, 16, 12), M('#f2e6ee', { transparent: true, opacity: 0.9, roughness: 0.5, emissive: '#443344' }), [0, 0, 0], [1.1, 0.9, 0.9], [0, 0, 0], caracol);
add(new T.ConeGeometry(0.14, 0.62, 10), M('#f2e6ee', { transparent: true, opacity: 0.9, emissive: '#443344' }), [-0.38, 0, 0], [1, 1, 0.5], [0, 0, Math.PI / 2], caracol);
add(SPH(0.04, 8, 6), preto('#101010'), [0.1, 0.06, 0.12], [1, 1, 1], [0, 0, 0], caracol); add(SPH(0.04, 8, 6), preto('#101010'), [0.1, 0.06, -0.12], [1, 1, 1], [0, 0, 0], caracol);
add(new T.ConeGeometry(0.08, 0.2, 4), M('#f2e6ee', { transparent: true, opacity: 0.8 }), [-0.55, 0, 0], [1, 1, 0.2], [0, 0, Math.PI / 2], caracol); caracol.visible = false;
// neve marinha (partículas)
const NP = 220, nGeo = new T.BufferGeometry(); nGeo.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(NP * 3), 3));
const neveM = new T.Points(nGeo, new T.PointsMaterial({ color: '#cfe8ff', size: 0.05, transparent: true, opacity: 0.7, sizeAttenuation: true })); neveM.frustumCulled = false; U.add(neveM);
function partic(t, cy) { const a = nGeo.attributes.position; for (let i = 0; i < NP; i++) { const x = (hash(i) - 0.5) * 7, z = -1 + hash(i + 50) * 4.5; const y = cy - 7 + ((hash(i + 90) * 14 + t * (0.25 + hash(i + 7) * 0.2)) % 14) * -1 + 14; a.setXYZ(i, x + 0.15 * Math.sin(t + i), cy - 7 + ((y - cy + 7) % 14), z); } a.needsUpdate = true; }

function quadro(t) {
  const falando = { ...POSES.falando(t) };
  const aceno = mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9));
  const noZe = (pose, cam) => { ze.raiz.visible = true; ze.raiz.position.set(0.3, 0, 0.8); ze.raiz.rotation.set(0, -0.15, 0); ze.pose(pose); ze.rosto(t, { boca: fala(t) }); return cam; };
  if (t < E.w_marianas) {
    const p = io(seg(t, 0, E.w_marianas));
    return noZe(mix(falando, POSES.aponta(t), seg(t, 0.8, 1.6)), { mundo: S, cam: [0.2, 2.0, lerp(11, 9.8, p)], olha: [0.1, 2.0, 0], fov: 36 });
  }
  if (t >= E.w_fim) return noZe(t > E.w_fim + 0.6 ? aceno : falando, { mundo: S, cam: [0.2, 2.0, 9.8], olha: [0.1, 2.0, 0], fov: 36 });
  // ── debaixo d'água ──
  ondas.forEach((o, i) => { o.position.y = 0.02 + 0.03 * Math.sin(t * 2 + i); });
  barco.position.y = 0.18 + 0.05 * Math.sin(t * 1.6); barco.rotation.z = 0.04 * Math.sin(t * 1.2);
  cardume.forEach((f) => { const x = ((f.x0 + f.d * t * f.v + 4.5) % 9 + 9) % 9 - 4.5; f.g.position.set(x, f.y + 0.1 * Math.sin(t * 2 + f.x0), f.z); f.g.rotation.y = f.d > 0 ? 0 : Math.PI; f.g.rotation.z = 0.08 * Math.sin(t * 6 + f.x0); });
  const esc = seg(t, E.w_escuro, E.w_escuro + 2.5); // vai escurecendo
  KU.hemi.intensity = lerp(1.0, 0.22, esc); KU.sol.intensity = lerp(1.8, 0.25, esc);
  monte.visible = t >= E.d_everest - 1.4 && t < E.w_escuro + 0.5;
  const sobe = oc(seg(t, E.d_everest - 1.4, E.d_everest + 0.4)) * (1 - oc(seg(t, E.w_escuro, E.w_escuro + 0.5)));
  monte.scale.y = Math.max(0.001, sobe);
  const rg = seg(t, E.d_everest + 0.4, E.d_everest + 1.2);
  regua.visible = rg > 0 && t < E.w_escuro; rLinha.scale.y = Math.max(0.001, -PICO * rg); rLinha.position.y = PICO / 2 * rg; rA.position.y = 0; rB.position.y = PICO * rg;
  pescador.visible = false; sub.visible = false; anf.visible = false; caracol.visible = false; cardume.forEach((f) => (f.g.visible = t < E.w_escuro + 0.5)); facho.visible = false; luzSub.intensity = 0; luzIsca.intensity = 0;
  let cam;
  if (t < 7.3) { // desce pelo mar mostrando a fossa
    const p = io(seg(t, E.w_marianas, 7.3)); const d = lerp(13, 15, p);
    cam = { mundo: U, cam: [0, lerp(-0.6, -5.2, p), d], olha: [0, lerp(-1.2, -6.2, p), 0], fov: 38 }; partic(t, lerp(-0.6, -5.2, p));
  } else if (t < E.w_escuro) { // tudo de uma vez: o Everest cabe
    const p = io(seg(t, 7.3, 9.3));
    cam = { mundo: U, cam: [0, lerp(-5.2, -4.4, p), lerp(15, 20, p)], olha: [0, lerp(-6.2, -6.9, p), 0], fov: 38 }; partic(t, -5.2);
  } else if (t < E.d_1960 - 1.0) { // desce no escuro
    const p = io(seg(t, E.w_escuro, E.d_1960 - 1.0));
    pescador.visible = true; pescador.position.set(lerp(-1.6, -0.6, seg(t, E.w_escuro + 1, E.d_1960 - 1.0)), -7.0 - 0.15 * Math.sin(t * 1.3), 0.8);
    luzIsca.intensity = 2.2 + 0.5 * Math.sin(t * 6); isca.scale.setScalar(1 + 0.12 * Math.sin(t * 6));
    const cy = lerp(-4.4, -7.4, p); partic(t, cy);
    cam = { mundo: U, cam: [0, cy, lerp(20, 9, p)], olha: [0, cy - 0.3, 0], fov: 38 };
  } else { // o Trieste desce e chega lá
    const p = io(seg(t, E.d_1960 - 1.0, E.d_1960 + 4.0));
    sub.visible = true; sub.position.set(-0.3 + 0.12 * Math.sin(t * 1.4), lerp(0.4, FUNDO + 1.35, p), 1.0); sub.rotation.z = 0.05 * Math.sin(t * 1.1);
    const noFundo = t > E.d_1960 + 4.0;
    facho.visible = true; luzSub.intensity = 3.0; lampada.scale.setScalar(1 + 0.1 * Math.sin(t * 5));
    const cy = sub.position.y + 0.55;
    const vi = seg(t, E.w_bichos - 0.2, E.w_bichos + 0.8);
    anf.visible = caracol.visible = vi > 0; anf.scale.setScalar(oc(vi) * 1.3 + 0.001); caracol.scale.setScalar(oc(vi) * 1.3 + 0.001);
    anf.position.set(0.72 + 0.04 * Math.sin(t * 2), FUNDO + 0.18, 1.3); anf.rotation.z = 0.12 * Math.sin(t * 5);
    caracol.position.set(0.22, FUNDO + 0.75 + 0.1 * Math.sin(t * 1.4), 1.3); caracol.rotation.z = 0.1 * Math.sin(t * 4); caracol.rotation.y = Math.PI * 0.12;
    partic(t, cy);
    const dist = lerp(9, 7, seg(t, E.d_1960 + 4.0, E.w_fim));
    cam = { mundo: U, cam: [0, cy, noFundo || t > E.d_1960 + 2 ? dist : 9], olha: [0, cy - 0.35, 0], fov: 38 };
  }
  return cam;
}

roda({
  quadro,
  destaque: /onze|mil|fundo|Marianas|Everest|dois|escuro|noite|pressão|sessenta|Trieste|bichinhos|vivendo|segue|curte/i,
  textos: {
    titulo: [0.25, E.w_marianas - 0.1, 'O LUGAR MAIS FUNDO<br><i>DO MAR</i><small>você sabia?</small>'],
    chips: [[E.w_marianas + 0.05, 7.3, '<b>🌊</b>FOSSA DAS MARIANAS'], [7.4, E.d_everest + 0.4, '<b>🏔️</b>E SE O EVEREST FOSSE LÁ?'],
      [E.d_everest + 1.3, E.w_escuro - 0.1, '<b>💧</b>SOBRAM MAIS DE 2 MIL METROS'], [E.w_escuro + 0.05, E.w_escuro + 2.6, '<b>🌑</b>ESCURO COMO A NOITE'],
      [E.d_1960 - 0.9, E.w_bichos - 0.1, '<b>🛟</b>SUBMARINO TRIESTE'], [E.w_bichos + 0.05, E.w_fim - 0.1, '<b>🦐</b>TEM VIDA LÁ EMBAIXO']],
    medidores: [[E.w_escuro + 2.6, E.d_1960 - 0.9, 'PRESSÃO', (t) => seg(t, E.w_escuro + 2.6, E.d_1960 - 1.2), (t) => Math.round(1 + 1000 * seg(t, E.w_escuro + 2.6, E.d_1960 - 1.2)) + 'x']],
    grandes: [[0.5 + 3.0, E.w_marianas - 0.1, () => '≈ 11 000 m<small>de profundidade</small>'], [E.d_1960 - 0.1, E.d_1960 + 2.0, () => '1960<small>primeira descida até o fundo</small>']],
    flash: [E.d_everest, E.d_1960],
  },
});

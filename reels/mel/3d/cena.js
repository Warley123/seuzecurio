// Você sabia: o mel quase nunca estraga (pouca água, ácido, abelhas põem substância que combate germes). Não dar mel a bebê com menos de 1 ano.
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda, v3, texCanvas } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';

const ambar = M('#e8a020', { roughness: 0.15, transparent: true, opacity: 0.92 });
function pote(par, p, s = 1, tampa = true) { const g = grupo(par, p); g.scale.setScalar(s);
  add(new T.CylinderGeometry(0.55, 0.55, 1.1, 28), M('#d89a1e', { roughness: 0.12, transparent: true, opacity: 0.95 }), [0, 0.55, 0], [1, 1, 1], [0, 0, 0], g);
  add(new T.CylinderGeometry(0.57, 0.57, 0.04, 28), M('#fff4c0', { transparent: true, opacity: 0.4 }), [0, 0.6, 0.0], [0.99, 1, 0.99], [0, 0, 0], g);
  if (tampa) { add(new T.CylinderGeometry(0.5, 0.5, 0.2, 28), M('#7a4a1e'), [0, 1.2, 0], [1, 1, 1], [0, 0, 0], g); add(new T.CylinderGeometry(0.6, 0.6, 0.02, 28), M('#fff'), [0, 0.0, 0], [1, 1, 1], [0, 0, 0], g); }
  add(new T.PlaneGeometry(0.62, 0.42), M('#fff4d8'), [0, 0.55, 0.56], [1, 1, 1], [0, 0, 0], g);
  add(new T.PlaneGeometry(0.46, 0.08), M('#b0701a'), [0, 0.58, 0.565], [1, 1, 1], [0, 0, 0], g);
  return g; }
function abelha(par, p, s = 1) { const g = grupo(par, p); g.scale.setScalar(s);
  add(SPH(0.3, 16, 12), M('#f2c230'), [0, 0, 0], [1.4, 1, 1], [0, 0, 0], g);
  for (const x of [-0.12, 0.1]) add(new T.CylinderGeometry(0.29, 0.29, 0.09, 16), M('#222'), [x, 0, 0], [1, 1.0, 1.0], [0, 0, Math.PI / 2], g);
  add(SPH(0.2, 14, 10), M('#f2c230'), [0.46, 0.04, 0], [1, 1, 1], [0, 0, 0], g);
  for (const z of [-0.08, 0.08]) { add(SPH(0.06, 8, 6), M('#fff'), [0.6, 0.1, z], [1, 1, 1], [0, 0, 0], g); add(SPH(0.03, 6, 5), M('#000'), [0.65, 0.1, z], [1, 1, 1], [0, 0, 0], g); }
  const asas = []; for (const z of [-1, 1]) { const a = add(SPH(0.28, 12, 8), M('#dff3ff', { transparent: true, opacity: 0.65 }), [0.0, 0.3, z * 0.25], [1.2, 0.12, 0.8], [0, 0, 0], g); asas.push(a); }
  g.userData.asas = asas; return g; }

// ── cozinha ─────────────────────────────────────────────────────────────
const KK = mundo({ ceu: '#f2e3c4', hemi: ['#fff4e0', '#8a7a5a', 1.1], sol: ['#fff1d6', 2.0, [4, 9, 8]], sombra: 8 });
const K = KK.s;
add(new T.PlaneGeometry(60, 30), M('#c9b48a'), [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0], K);
add(new T.PlaneGeometry(40, 20), M('#f6ead0'), [0, 8, -3.2], [1, 1, 1], [0, 0, 0], K);
add(RB(9, 0.9, 1.5, 0.05), M('#7a5a3a'), [1, 0.45, -1.2], [1, 1, 1], [0, 0, 0], K);
add(RB(9.1, 0.1, 1.6, 0.03), M('#e9e4da'), [1, 0.92, -1.2], [1, 1, 1], [0, 0, 0], K);
add(RB(5, 0.1, 1.0, 0.03), M('#7a5a3a'), [1.5, 3.2, -2.5], [1, 1, 1], [0, 0, 0], K); // prateleira
const poteK = pote(K, [1.0, 0.97, -1.0], 1.3);
const poteP = pote(K, [2.4, 3.25, -2.5], 1.1); // pote fechado na prateleira
for (const [x, c] of [[0.2, '#c0502e'], [0.7, '#4f8a5a']]) add(new T.CylinderGeometry(0.28, 0.28, 0.7, 16), M(c), [x, 3.55, -2.5], [1, 1, 1], [0, 0, 0], K);
const ze = pessoa(K, { ze: true, camisa: '#d9a83a', escala: 0.9 });
function zeFala(t, pose) { ze.raiz.position.set(-1.0, 0, 0.9); ze.raiz.rotation.set(0, 0.25, 0); ze.pose(pose); ze.rosto(t, { boca: fala(t) }); }
const bebe = pessoa(K, { camisa: '#f4a8c4', calca: '#f4a8c4', escala: 0.5, barriga: 0.6, cabelo: { estilo: 'curto', cor: '#6a4a2a' } });
const proib = grupo(K, [1.0, 2.3, 0.2]);
add(new T.TorusGeometry(0.9, 0.12, 12, 40), new T.MeshBasicMaterial({ color: '#e0302a' }), [0, 0, 0], [1, 1, 1], [0, 0, 0], proib);
add(new T.BoxGeometry(1.8, 0.14, 0.12), new T.MeshBasicMaterial({ color: '#e0302a' }), [0, 0, 0], [1, 1, 1], [0, 0, Math.PI / 4], proib);
const poteB = pote(K, [1.0, 1.55, 0.2], 0.0001, true); // pote pequeno no ar acima do bebê (dentro do sinal)
poteB.position.set(1.0, 1.85, 0.2);
const relogio = grupo(K, [-3.2, 5.0, -3.0]);
add(new T.CylinderGeometry(1.0, 1.0, 0.15, 32), M('#fff'), [0, 0, 0.0], [1, 1, 1], [Math.PI / 2, 0, 0], relogio);
const pont = add(new T.BoxGeometry(0.08, 0.8, 0.05), M('#222'), [0, 0.35, 0.12], [1, 1, 1], [0, 0, 0], relogio); pont.geometry.translate(0, 0.0, 0);

// ── Egito: deserto, pirâmides, jarra na tumba ───────────────────────────
const KE = mundo({ ceu: '#f6c88a', hemi: ['#fff0d0', '#a8793a', 1.1], sol: ['#fff1d6', 2.2, [6, 8, 8]], sombra: 12 });
const EG = KE.s;
add(new T.PlaneGeometry(120, 80), M('#e2b66a', { roughness: 1 }), [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0], EG);
for (const [x, z, s] of [[-7, -14, 5], [6, -18, 7], [-1, -26, 9]]) add(new T.ConeGeometry(s * 0.9, s * 1.1, 4), M('#d9a85a'), [x, s * 0.55, z], [1, 1, 1], [0, Math.PI / 4, 0], EG);
const sol3 = add(SPH(1.6, 20, 14), new T.MeshBasicMaterial({ color: '#fff4b0' }), [9, 12, -22], [1, 1, 1], [0, 0, 0], EG);
// bancada de pedra com jarra de barro
add(RB(2.6, 0.6, 2.0, 0.08), M('#b49a72'), [0, 0.3, 0], [1, 1, 1], [0, 0, 0], EG);
const jarra = grupo(EG, [0, 0.6, 0]);
add(SPH(0.7, 24, 18), M('#b86a3a', { roughness: 0.9 }), [0, 0.7, 0], [1, 1.05, 1], [0, 0, 0], jarra);
add(new T.CylinderGeometry(0.32, 0.4, 0.4, 20), M('#b86a3a', { roughness: 0.9 }), [0, 1.5, 0], [1, 1, 1], [0, 0, 0], jarra);
add(new T.TorusGeometry(0.34, 0.07, 8, 20), M('#a05a30'), [0, 1.72, 0], [1, 1, 1], [Math.PI / 2, 0, 0], jarra);
for (let i = 0; i < 3; i++) add(new T.TorusGeometry(0.69, 0.03, 6, 30), M('#e8c070'), [0, 0.55 + i * 0.22, 0], [1, 1, 1], [Math.PI / 2, 0, 0], jarra);
for (const x of [-2.2, 2.2]) { add(RB(0.7, 3.4, 0.7, 0.05), M('#caa66a'), [x, 1.7, -0.8], [1, 1, 1], [0, 0, 0], EG); add(new T.BoxGeometry(0.18, 2.2, 0.02), M('#3a8aa8'), [x, 1.8, -0.43], [1, 1, 1], [0, 0, 0], EG); }
add(RB(5.6, 0.5, 0.9, 0.05), M('#caa66a'), [0, 3.6, -0.8], [1, 1, 1], [0, 0, 0], EG);
const poeira = []; for (let i = 0; i < 40; i++) poeira.push(add(SPH(0.03, 5, 4), new T.MeshBasicMaterial({ color: '#fff0c0' }), [0, 0, 0], [1, 1, 1], [0, 0, 0], EG));

// ── dentro do mel: bactérias secas ──────────────────────────────────────
const KM = mundo({ ceu: '#8a4a08', hemi: ['#ffd98a', '#5a3008', 1.2], sol: ['#fff0c0', 1.4, [2, 6, 10]], sombra: 6 });
const MM = KM.s;
const bolhas = []; for (let i = 0; i < 26; i++) bolhas.push(add(SPH(0.12 + hash(i) * 0.15, 10, 8), new T.MeshBasicMaterial({ color: '#ffd060', transparent: true, opacity: 0.35 }), [(hash(i + 1) - 0.5) * 7, (hash(i + 2) - 0.5) * 9, -1 - hash(i + 3) * 3], [1, 1, 1], [0, 0, 0], MM));
const gotas = []; for (let i = 0; i < 4; i++) gotas.push(add(SPH(0.13, 12, 9), M('#4aa8ff', { emissive: '#1a5a9a' }), [-1.4 + i * 0.9, 2.2 - (i % 2) * 3.2, 0.3], [0.8, 1.1, 0.8], [0, 0, 0], MM));
const germes = [];
function germe(par, x, y) { const g = grupo(par, [x, y, 0.5]);
  add(CAP(0.28, 0.4), M('#6ac04a'), [0, 0, 0], [1, 1, 1], [0, 0, Math.PI / 2], g);
  for (const sx of [-0.12, 0.12]) { add(SPH(0.09, 8, 6), M('#fff'), [sx, 0.1, 0.26], [1, 1, 1], [0, 0, 0], g); add(SPH(0.045, 6, 5), M('#000'), [sx, 0.1, 0.33], [1, 1, 1], [0, 0, 0], g); }
  const x1 = add(new T.BoxGeometry(0.7, 0.1, 0.1), new T.MeshBasicMaterial({ color: '#ff3030' }), [0, 0, 0.5], [1, 1, 1], [0, 0, 0.78], g), x2 = add(new T.BoxGeometry(0.7, 0.1, 0.1), new T.MeshBasicMaterial({ color: '#ff3030' }), [0, 0, 0.5], [1, 1, 1], [0, 0, -0.78], g);
  x1.visible = x2.visible = false; return { g, x1, x2, x, y }; }
[[-1.2, 2.8], [1.2, 1.6], [-0.9, -0.6], [1.1, -2.4], [-1.2, -3.1], [0.1, 3.6]].forEach(([x, y]) => germes.push(germe(MM, x, y)));
const bee = abelha(MM, [0, 3.2, 1.2], 1.0);
const gotaAb = add(SPH(0.16, 12, 9), M('#fff4a0', { emissive: '#ffcc30' }), [0, 0, 1], [0.8, 1.1, 0.8], [0, 0, 0], MM);
const escudo = add(new T.RingGeometry(0.2, 0.4, 24), new T.MeshBasicMaterial({ color: '#fff6a0', transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false }), [0, 0, 1], [1, 1, 1], [0, 0, 0], MM);

function quadro(t) {
  const falando = { ...POSES.falando(t) };
  const aceno = mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9));
  ze.raiz.visible = false; bebe.raiz.visible = false; proib.visible = false; poteB.visible = false; poteP.visible = false; poteK.visible = true;
  if (t < E.w_egito) { ze.raiz.visible = true;
    zeFala(t, mix(falando, POSES.aponta(t), seg(t, 0.5, 1.4)));
    const p = io(seg(t, 0, E.w_egito));
    return { mundo: K, cam: [lerp(0.3, 0.1, p), 1.9, lerp(12.6, 11.2, p)], olha: [0.0, 1.55, 0], fov: 36 };
  }
  if (t < E.w_agua) { // Egito
    poeira.forEach((d, i) => { const u = (t * 0.1 + hash(i)) % 1; d.position.set(-6 + u * 12, 0.4 + hash(i + 2) * 3, hash(i + 4) * 4 - 1); });
    sol3.position.y = 12; jarra.rotation.y = Math.sin(t * 0.5) * 0.15;
    const p = io(seg(t, E.w_egito, E.w_agua));
    return { mundo: EG, cam: [lerp(-2.4, 0.4, p), lerp(2.3, 2.0, p), lerp(13.5, 9.0, p)], olha: [0, 1.5, 0], fov: 36 };
  }
  if (t < E.w_acido) { // pouca água: bactérias secam
    const p = seg(t, E.w_agua, E.w_acido);
    bolhas.forEach((b, i) => { b.position.y += 0.002 * (1 + hash(i)); if (b.position.y > 5) b.position.y = -5; });
    gotas.forEach((d, i) => { d.scale.setScalar(0.8 + 0.1 * Math.sin(t * 3 + i)); });
    germes.forEach((q, i) => { const sec = seg(t, E.w_agua + 1.5 + i * 0.3, E.w_agua + 3.5 + i * 0.3); q.g.visible = true; q.g.rotation.z = Math.sin(t * 3 + i) * 0.2 * (1 - sec); q.g.scale.setScalar(1 - 0.35 * sec); q.g.children[0].material.color.set('#6ac04a').lerp(new T.Color('#8a8a70'), sec); q.x1.visible = q.x2.visible = sec > 0.8;
      q.g.position.set(q.x + 0.15 * Math.sin(t + i), q.y + 0.1 * Math.cos(t * 1.3 + i), 0.5); });
    bee.visible = false; gotaAb.visible = false; escudo.material.opacity = 0;
    return { mundo: MM, cam: [0, 0, lerp(12.5, 11, io(p))], olha: [0, 0, 0], fov: 40 };
  }
  if (t < E.w_dura) { // ácido + abelha
    const p = seg(t, E.w_acido, E.w_dura);
    bolhas.forEach((b, i) => { b.position.y += 0.002; if (b.position.y > 5) b.position.y = -5; });
    bee.visible = true; const bx = lerp(-1.6, 1.0, oc(seg(t, E.w_acido + 0.3, E.w_acido + 2.0))); bee.position.set(bx + 0.3 * Math.sin(t * 2), 3.2 + 0.2 * Math.sin(t * 6), 1.2);
    bee.userData.asas.forEach((a, i) => { a.rotation.x = (i ? 1 : -1) * (0.5 + 0.5 * Math.sin(t * 40)) ; });
    const caindo = seg(t, E.w_acido + 2.0, E.w_acido + 3.6); gotaAb.visible = caindo > 0; gotaAb.position.set(bee.position.x, lerp(2.9, 0.3, caindo * caindo), 1.0);
    const bateu = seg(t, E.w_acido + 3.6, E.w_acido + 4.8); escudo.material.opacity = 0.9 * Math.sin(Math.PI * bateu) * (bateu > 0 && bateu < 1 ? 1 : 0); escudo.position.set(bee.position.x, 0.5, 1); escudo.scale.setScalar(0.5 + 4.5 * bateu);
    gotaAb.visible = caindo > 0 && bateu === 0;
    germes.forEach((q, i) => { const pop = seg(t, E.w_acido + 3.8 + i * 0.15, E.w_acido + 4.4 + i * 0.15); q.g.visible = pop < 1; q.g.scale.setScalar(0.65 * (1 + 0.8 * pop)); q.g.children[0].material.color.set('#8a8a70').lerp(new T.Color('#ff5a5a'), pop); q.x1.visible = q.x2.visible = true; });
    return { mundo: MM, cam: [0, 0.8, lerp(11.5, 12.5, p)], olha: [0, 0.8, 0], fov: 40 };
  }
  if (t < E.x_bebe) { // pote fechado, o tempo passa
    const p = seg(t, E.w_dura, E.x_bebe);
    poteP.visible = true; poteK.visible = true; poteK.position.set(1.0, 0.97, -1.0);
    pont.rotation.z = -t * 3; pont.position.set(Math.sin(t * 3) * 0.35, Math.cos(t * 3) * 0.35, 0.12);
    ze.raiz.visible = true; zeFala(t, mix(falando, POSES.aponta(t), seg(t, E.w_dura + 0.6, E.w_dura + 1.3))); ze.raiz.position.set(-0.4, 0, 0.9);
    KK.sol.position.set(lerp(-6, 8, p), 9, 8);
    return { mundo: K, cam: [lerp(0.2, 0.4, p), 2.0, lerp(12.0, 10.8, io(p))], olha: [0.3, 1.9, 0], fov: 36 };
  }
  if (t < E.w_fim) { // bebê: não
    const p = seg(t, E.x_bebe, E.w_fim);
    bebe.raiz.visible = true; bebe.raiz.position.set(-1.1, 0, 1.4); bebe.raiz.rotation.set(0, 0.2, 0); bebe.pose(POSES.falando(t, 1)); bebe.rosto(t, { boca: 0 });
    proib.visible = true; proib.position.set(0.6, 2.0, 0.6); proib.scale.setScalar(oc(seg(t, E.x_bebe + 0.2, E.x_bebe + 0.8)) * 0.8 + 0.001);
    poteB.visible = true; poteB.scale.setScalar(0.9); poteB.position.set(0.6, 1.5, 0.5);
    ze.raiz.visible = false;
    poteK.visible = false;
    return { mundo: K, cam: [0.0, 1.9, lerp(9.8, 8.8, io(p))], olha: [0, 1.5, 0], fov: 36 };
  }
  ze.raiz.visible = true; zeFala(t, t > E.w_fim + 0.6 ? aceno : falando); ze.raiz.position.set(-1.0, 0, 0.9); poteK.visible = true;
  return { mundo: K, cam: [0.1, 1.9, 10.8], olha: [0.0, 1.7, 0], fov: 36 };
}
roda({
  quadro,
  destaque: /mel|estraga|egito|três|mil|anos|água|bactéria|ácido|abelhas|germes|bebê|um|segue|curte/i,
  textos: {
    titulo: [0.25, E.w_egito - 0.1, 'O MEL QUASE<br><i>NUNCA ESTRAGA</i><small>você sabia?</small>'],
    chips: [[E.w_egito + 0.05, E.d_tres - 0.1, '<b>🏺</b>MEL EM TUMBAS DO EGITO'], [E.d_tres + 0.05, E.w_agua - 0.1, '<b>⌛</b>MAIS DE 3 MIL ANOS'],
      [E.w_agua + 0.05, E.w_acido - 0.1, '<b>💧</b>POUQUÍSSIMA ÁGUA: BACTÉRIA NÃO VIVE'], [E.w_acido + 0.05, E.w_dura - 0.1, '<b>🐝</b>ÁCIDO + SUBSTÂNCIA DA ABELHA'],
      [E.w_dura + 0.05, E.x_bebe - 0.1, '<b>🍯</b>POTE BEM FECHADO'], [E.x_bebe + 0.05, E.w_fim - 0.1, '<b>🚫</b>BEBÊ DE MENOS DE 1 ANO NÃO']],
    grandes: [[E.d_tres - 0.3, E.w_agua - 0.1, () => `+ de 3 mil anos<small>de idade</small>`]],
    flash: [E.d_tres, E.x_bebe],
  },
});

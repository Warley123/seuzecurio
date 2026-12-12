// Por que a gente tem soluço (por dentro do corpo). Tomadas casadas com E.*.
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda, v3, texCanvas } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';

// ── mundo 1: sala ───────────────────────────────────────────────────────
const KS = mundo({ ceu: '#f2dca6', hemi: ['#fff6e4', '#8a7a60', 1.1], sol: ['#fff1d6', 1.8, [4, 9, 8]], sombra: 7 });
const S = KS.s;
const piso = texCanvas(512, 512, (c) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? '#e9dcc0' : '#c9ab80'; c.fillRect(i * 64, j * 64, 64, 64); } });
piso.wrapS = piso.wrapT = T.RepeatWrapping; piso.repeat.set(5, 3);
add(new T.PlaneGeometry(22, 12), M('#fff', { map: piso, roughness: 0.5 }), [0, 0, 2], [1, 1, 1], [-Math.PI / 2, 0, 0], S);
add(new T.BoxGeometry(22, 10, 0.2), M('#a9d9ea'), [0, 5, -1.6], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(22, 0.18, 0.24), M('#8a6440'), [0, 0.09, -1.45], [1, 1, 1], [0, 0, 0], S);
const ze = pessoa(S, { ze: true, camisa: '#3f6fb0', escala: 0.9 });
let pulo = 0;
function zeFala(t, pose, boca) { ze.raiz.position.set(0.3, pulo, 0.8); ze.raiz.rotation.set(0, -0.15, 0); ze.pose(pose); ze.rosto(t, { boca: boca ?? fala(t) }); }

// ── mundo 2: dentro do corpo ────────────────────────────────────────────
const KB = mundo({ ceu: '#12304a', hemi: ['#cfe8ff', '#203850', 1.1], sol: ['#ffffff', 1.6, [3, 6, 9]], sombra: 6 });
const B = KB.s;
const corpo = grupo(B, [0, 0, 0]); corpo.scale.setScalar(0.8);
const vidro = M('#f0b48c', { transparent: true, opacity: 0.2, roughness: 0.2, depthWrite: false });
const tor = new T.Mesh(new T.CapsuleGeometry(1.15, 2.2, 12, 28), vidro); tor.position.set(0, -0.2, 0); tor.scale.set(1, 1, 0.75); tor.castShadow = false; corpo.add(tor);
const pesc = new T.Mesh(new T.CylinderGeometry(0.4, 0.45, 1.0, 20), vidro); pesc.position.set(0, 2.2, 0); pesc.castShadow = false; corpo.add(pesc);
const cabeca = add(SPH(0.95, 32, 24), vidro, [0, 3.35, 0], [1, 1.05, 0.95], [0, 0, 0], corpo); cabeca.castShadow = false;
for (const s of [-1, 1]) add(SPH(0.09, 10, 8), M('#1a1410'), [0.33 * s, 3.5, 0.82], [1, 1, 0.6], [0, 0, 0], corpo);
add(new T.ConeGeometry(0.1, 0.25, 8), M('#e8a888'), [0, 3.3, 0.9], [1, 1, 1], [Math.PI / 2, 0, 0], corpo);
const boca = add(SPH(0.2, 14, 10), M('#7a1f2a'), [0, 2.85, 0.78], [1.2, 0.35, 0.5], [0, 0, 0], corpo);
// chapéu do Seu Zé
add(new T.CylinderGeometry(1.2, 1.2, 0.07, 28), M('#6a4426'), [0, 4.12, 0], [1, 1, 1], [0, 0, 0], corpo);
add(new T.CylinderGeometry(0.7, 0.85, 0.5, 24), M('#6a4426'), [0, 4.4, 0], [1, 1, 1], [0, 0, 0], corpo);
// pulmões
const pulm = [-1, 1].map((s) => add(SPH(1, 24, 18), M('#f08aa0', { roughness: 0.6, transparent: true, opacity: 0.92 }), [0.62 * s, 0.7, 0], [0.5, 0.95, 0.42], [0, 0, 0.1 * s], corpo));
// traqueia
add(new T.CylinderGeometry(0.15, 0.15, 2.0, 16), M('#e8eef4', { roughness: 0.5, transparent: true, opacity: 0.55 }), [0, 1.9, 0], [1, 1, 1], [0, 0, 0], corpo);
for (const s of [-1, 1]) add(new T.CylinderGeometry(0.09, 0.09, 0.9, 10), M('#e8eef4', { transparent: true, opacity: 0.6 }), [0.28 * s, 1.0, 0], [1, 1, 1], [0, 0, 0.7 * s], corpo);
// glote: duas abinhas
const glo = [-1, 1].map((s) => { const g = grupo(corpo, [0.15 * s, 2.35, 0]); add(new T.BoxGeometry(0.17, 0.05, 0.28), M('#ffcf4a', { emissive: '#aa7a00', emissiveIntensity: 0.5 }), [-0.085 * s, 0, 0], [1, 1, 1], [0, 0, 0], g); return g; });
// diafragma
const diaf = add(new T.SphereGeometry(1.1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), M('#c9453a', { roughness: 0.6, side: T.DoubleSide }), [0, -0.5, 0], [1, 0.5, 0.78], [0, 0, 0], corpo);
const diafBorda = add(new T.TorusGeometry(1.1, 0.07, 8, 32), M('#9a2f28'), [0, -0.5, 0], [1, 0.78, 1], [Math.PI / 2, 0, 0], corpo); diafBorda.rotation.x = Math.PI / 2; diafBorda.scale.set(1, 0.78, 1);
// bolinhas de ar
const ar = []; for (let i = 0; i < 16; i++) ar.push(add(SPH(0.07, 10, 8), new T.MeshBasicMaterial({ color: '#9fe4ff' }), [0, 0, 0], [1, 1, 1], [0, 0, 0], corpo));
const hic = add(SPH(0.001, 4, 4), M('#fff'), [0, 0, 0], [1, 1, 1], [0, 0, 0], corpo);

function dentro(t) {
  const tD = E.w_diaf, tT = E.w_tranco, tG = E.w_glote, tH = E.d_hic;
  let c = 0; // 0 = diafragma solto (sobe), 1 = contraído (desce)
  const resp = 0.5 + 0.5 * Math.sin(t * 2.2);                       // respiração calma
  c = resp * 0.35;
  let esp = 0;
  if (t >= tT) { const u = seg(t, tT + 0.2, tT + 0.45); c = Math.max(c, ob(u) * 1.0) * (1 - seg(t, tH + 0.5, tH + 1.2) * 0.6); esp = 1; }
  if (t >= tT && t < tH + 0.5) c = 0.35 + 0.65 * io(seg(t, tT + 0.2, tT + 0.5));
  if (t >= tH) { c = lerp(1, 0.2, seg(t, tH + 0.3, tH + 1.3)); }
  const choque = t >= tT && t < tG ? Math.sin(t * 40) * 0.015 * (1 - seg(t, tT + 0.5, tT + 1.2)) : 0;
  diaf.position.y = -0.5 - c * 0.5 + choque; diafBorda.position.y = diaf.position.y;
  diaf.scale.y = 0.5 * (1 - 0.45 * c);
  // pulmões inflam quando o diafragma desce
  const infla = 1 + 0.22 * c;
  pulm.forEach((p) => p.scale.set(0.5 * infla, 0.95 * infla, 0.42 * infla));
  // glote
  const fecha = t >= tG ? io(seg(t, tG + 0.9, tG + 1.4)) * (1 - seg(t, tH + 0.9, tH + 1.4)) : 0;
  glo.forEach((g, i) => { const s = i === 0 ? -1 : 1; g.position.x = 0.15 * s * (1 - 0.82 * fecha); });
  // ar
  ar.forEach((a, i) => {
    let p = null;
    if (t >= tT + 0.15 && t < tH) { const f = seg(t, tT + 0.15 + i * 0.05, tT + 0.9 + i * 0.05); // desce da boca até os pulmões
      const bloq = t >= tG + 0.9 && f > 0.35 ? 0 : 1; // com a glote fechada o ar fica preso acima
      const y = bloq ? lerp(2.9, 0.8, f) : lerp(2.9, 2.55 + (i % 3) * 0.06, 1);
      const yy = t >= tG + 1.2 ? 2.55 + (i % 4) * 0.08 + 0.02 * Math.sin(t * 20 + i) : y;
      p = [(hash(i) - 0.5) * 0.18 + (t >= tG + 1.2 ? (hash(i + 4) - 0.5) * 0.3 : 0), yy, 0.0]; }
    else if (t >= tH && t < tH + 0.8) { const f = seg(t, tH, tH + 0.8); p = [(hash(i) - 0.5) * 0.3, lerp(2.55, 3.4, f), 0.6 + f * 1.2]; }
    a.visible = !!p; if (p) a.position.set(...p);
  });
  // boca abre no hic
  const ab = t >= tH ? Math.max(0, 1 - (t - tH) * 2.2) : 0; boca.scale.set(1.2, 0.35 + ab * 1.1, 0.5);
  corpo.position.y = t >= tH && t < tH + 0.5 ? 0.1 * Math.sin((t - tH) * 20) * (1 - (t - tH) * 2) : 0;
  corpo.rotation.z = t >= tH && t < tH + 0.4 ? 0.05 * Math.sin((t - tH) * 26) : 0;
}

function quadro(t) {
  const falando = { ...POSES.falando(t) };
  const aceno = mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9));
  pulo = 0;
  if (t < E.w_diaf) { // abertura: Seu Zé com soluço
    const ph = (t * 0.9) % 1; pulo = ph < 0.12 ? 0.12 * Math.sin(ph / 0.12 * Math.PI) : 0;
    zeFala(t, mix(falando, POSES.aponta(t), seg(t, 0.5, 1.0)));
    const p = io(seg(t, 0, E.w_diaf));
    return { mundo: S, cam: [lerp(0.3, 0.2, p), 2.0, lerp(10.8, 9.6, p)], olha: [0.1, 1.7, 0], fov: 36 };
  }
  if (t < E.w_causas) {
    dentro(t);
    KB.sol.position.set(3, 6, 9);
    const p = io(seg(t, E.w_diaf, E.w_causas));
    // zoom: corpo todo → diafragma → garganta → corpo
    let y = 1.0, z = 11.5;
    if (t < E.w_tranco) { y = lerp(2.6, 1.0, io(seg(t, E.w_diaf, E.d_diaf + 0.6))); z = lerp(12.5, 9.0, io(seg(t, E.w_diaf, E.d_diaf + 0.6))); }
    else if (t < E.w_glote) { y = 1.0; z = 9.8; }
    else if (t < E.d_hic - 0.2) { y = lerp(0.9, 2.1, io(seg(t, E.w_glote, E.w_glote + 1.2))); z = lerp(9.5, 7.6, io(seg(t, E.w_glote, E.w_glote + 1.2))); }
    else { y = lerp(2.1, 1.7, io(seg(t, E.d_hic, E.w_causas))); z = lerp(7.6, 10.5, io(seg(t, E.d_hic, E.w_causas))); }
    return { mundo: B, cam: [0, y + 0.7, z], olha: [0, y - 0.1, 0], fov: 36 };
  }
  // causas e dica
  const ff = t < E.w_fim ? mix(falando, POSES.aponta(t), 0.4) : (t > E.w_fim + 0.6 ? aceno : falando);
  const seguro = t > E.w_causas + 4.1 && t < E.w_fim;
  zeFala(t, seguro ? mix(POSES.parado(t), falando, 0.2) : ff, seguro ? 0.02 : undefined);
  const p = io(seg(t, E.w_causas, E.w_fim));
  return { mundo: S, cam: [0.2, 2.0, lerp(9.6, 10.2, p)], olha: [0.1, 1.7, 0], fov: 36 };
}

const c0 = E.w_causas;
roda({
  quadro,
  destaque: /soluço|diafragma|músculo|espasmo|tranco|ar|glote|portinha|fecha|hic|gelado|rápido|rir|respiração|segue|curte/i,
  textos: {
    titulo: [0.25, E.w_diaf - 0.1, 'POR QUE A GENTE<br><i>TEM SOLUÇO?</i><small>por dentro do corpo</small>'],
    chips: [[E.w_diaf + 0.05, E.w_tranco, '<b>💪</b>O DIAFRAGMA'], [E.w_tranco + 0.05, E.w_glote, '<b>⚡</b>ELE DÁ UM TRANCO'],
      [E.w_glote + 0.05, E.d_hic - 0.3, '<b>🚪</b>A GLOTE SE FECHA'], [E.d_hic + 1.0, E.w_causas - 0.1, '<b>🫁</b>O AR BATE NA PORTINHA'],
      [c0 + 0.05, c0 + 1.5, '<b>🍔</b>COMER RÁPIDO'], [c0 + 1.5, c0 + 2.9, '<b>😂</b>RIR MUITO'], [c0 + 2.9, c0 + 4.2, '<b>🧊</b>ALGO GELADO'],
      [c0 + 4.2, E.w_fim - 0.1, '<b>🤐</b>SEGURE A RESPIRAÇÃO']],
    grandes: [[E.d_hic - 0.05, E.d_hic + 1.0, () => 'HIC!']],
    flash: [E.d_diaf, E.d_hic],
  },
});

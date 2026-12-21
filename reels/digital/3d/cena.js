// Você sabia: nem gêmeos idênticos têm a mesma impressão digital (forma na barriga: genes + movimento + líquido; volta a crescer).
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda, v3 } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';

const MB = (c, o = {}) => new T.MeshBasicMaterial({ color: c, ...o });

// ── impressão digital desenhada em canvas ────────────────────────────────
function digital(par, seed, tam = 2.6, cor = '#8a4a2a', fundo = '#f3c9a0') {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 640; const ctx = cv.getContext('2d');
  const tex = new T.CanvasTexture(cv); tex.anisotropy = 4;
  const mesh = add(new T.PlaneGeometry(tam * 0.8, tam), MB('#ffffff', { map: tex, transparent: true }), [0, 0, 0], [1, 1, 1], [0, 0, 0], par);
  const st = { seed, reveal: 1, risco: 0 };
  st.mesh = mesh;
  st.desenha = (reveal = 1, sd = seed, apagado = 0) => {
    ctx.clearRect(0, 0, 512, 640); ctx.save();
    ctx.beginPath(); ctx.ellipse(256, 320, 230, 296, 0, 0, Math.PI * 2); ctx.fillStyle = fundo; ctx.fill(); ctx.clip();
    ctx.strokeStyle = cor; ctx.lineWidth = 7; ctx.lineCap = 'round';
    const maxR = 300, passo = 15, nA = 90;
    for (let k = 1; k * passo < maxR * reveal; k++) { const r = k * passo; ctx.beginPath();
      for (let i = 0; i <= nA; i++) { const a = i / nA * Math.PI * 2, f = r / maxR;
        const w = 1 + 0.16 * f * Math.sin(3 * a + sd * 5.1) + 0.1 * f * Math.sin(5 * a + sd * 9.3 + k * 0.05) + 0.07 * Math.sin(2 * a + sd * 2.2);
        const x = 256 + r * w * Math.cos(a) * 0.82 + Math.sin(sd * 3.7) * k * 1.2, y = 330 + r * w * Math.sin(a) * 1.08 + (Math.cos(sd * 4.3) * 3 - 1) * k * 1.3 + (a > Math.PI ? -k * 1.0 : 0);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
      ctx.stroke(); }
    if (apagado > 0) { ctx.strokeStyle = 'rgba(214,40,40,' + Math.min(1, apagado * 2) + ')'; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(90, 180); ctx.lineTo(430, 470); ctx.stroke(); }
    ctx.restore(); ctx.beginPath(); ctx.ellipse(256, 320, 230, 296, 0, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(80,40,20,0.5)'; ctx.lineWidth = 6; ctx.stroke();
    tex.needsUpdate = true; };
  st.desenha(1); return st; }

// ── sala do Seu Zé ───────────────────────────────────────────────────────
const KS = mundo({ ceu: '#cfe9f2', hemi: ['#fff6e4', '#8a7a60', 1.1], sol: ['#fff1d6', 1.8, [4, 9, 8]], sombra: 7 });
const S = KS.s;
add(new T.PlaneGeometry(26, 14), M('#e4cf9f'), [0, 0, 2], [1, 1, 1], [-Math.PI / 2, 0, 0], S);
add(new T.BoxGeometry(26, 12, 0.2), M('#d6c8e8'), [0, 6, -1.6], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(26, 0.2, 0.26), M('#8a6440'), [0, 0.1, -1.45], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(1.9, 2.5, 0.12), M('#5a3a22'), [-1.0, 3.5, -1.42], [1, 1, 1], [0, 0, 0], S);
const quadroS = grupo(S, [-1.0, 3.5, -1.33]); const dS = digital(quadroS, 3, 2.2);
const ze = pessoa(S, { ze: true, camisa: '#6a8a4a', escala: 0.9 });
function zeFala(t, pose) { ze.raiz.visible = true; ze.raiz.position.set(0.7, 0, 0.8); ze.raiz.rotation.set(0, -0.3, 0); ze.pose(pose); ze.rosto(t, { boca: fala(t) }); }

// ── ultrassom: bebê na barriga com a impressão se formando ───────────────
const KU = mundo({ ceu: '#16283a', hemi: ['#cfe8ff', '#203040', 1.3], sol: ['#ffffff', 1.0, [2, 6, 10]], sombra: 6 });
const U = KU.s;
const UG = grupo(U, [0, 2.6, 0]); UG.scale.setScalar(0.64);
add(new T.CircleGeometry(3.3, 48), MB('#0f3a55'), [0, 4.6, -0.2], [1, 1, 1], [0, 0, 0], UG);
add(new T.RingGeometry(3.3, 3.5, 48), MB('#5ad0ff'), [0, 4.6, -0.15], [1, 1, 1], [0, 0, 0], UG);
const bebe = grupo(UG, [0, 4.6, 0]); const PELE = M('#f6d2b4', { roughness: 0.6 });
add(SPH(0.85, 24, 18), PELE, [-0.9, 0.7, 0], [1, 1, 1], [0, 0, 0], bebe);
add(SPH(1, 24, 18), PELE, [0.45, -0.05, 0], [1.1, 0.8, 0.8], [0, 0, 0], bebe);
add(CAP(0.28, 0.9), PELE, [1.5, -0.6, 0], [1, 1, 1], [0, 0, 1.0], bebe);
add(CAP(0.28, 0.9), PELE, [1.3, 0.6, 0.1], [1, 1, 1], [0, 0, -0.8], bebe);
const bracoB = grupo(bebe, [-0.5, 0.0, 0.6]); add(CAP(0.22, 0.8), PELE, [-0.5, 0.2, 0], [1, 1, 1], [0, 0, 1.3], bracoB);
add(SPH(0.26, 14, 12), PELE, [-1.0, 0.3, 0], [1, 1, 1], [0, 0, 0], bracoB);
add(SPH(0.09, 8, 6), MB('#3a2a2a'), [-1.15, 0.9, 0.75], [1, 1, 1], [0, 0, 0], bebe); add(SPH(0.09, 8, 6), MB('#3a2a2a'), [-0.7, 0.9, 0.78], [1, 1, 1], [0, 0, 0], bebe);
const bolhas = []; for (let i = 0; i < 14; i++) bolhas.push(add(SPH(0.12, 10, 8), MB('#9fe2ff', { transparent: true, opacity: 0.55 }), [0, 0, 0.3], [1, 1, 1], [0, 0, 0], U));
const zoomG = grupo(UG, [0, 0.55, 0]); add(new T.CircleGeometry(1.85, 40), MB('#ffe9c8'), [0, 0, -0.05], [1, 1, 1], [0, 0, 0], zoomG);
const dU = digital(zoomG, 1.7, 3.3);
const linhaZ = new T.Line(new T.BufferGeometry().setFromPoints([v3(-0.6, 3.9, 0.1), v3(-1.1, 2.3, 0.1)]), new T.LineBasicMaterial({ color: '#5ad0ff' })); UG.add(linhaZ);

// ── DNA ──────────────────────────────────────────────────────────────────
const dna = grupo(UG, [0, 4.6, 0.6]); const dnaP = [];
for (let i = 0; i < 16; i++) { const a = add(SPH(0.16, 12, 10), MB('#ff7a3a'), [0, 0, 0], [1, 1, 1], [0, 0, 0], dna), b = add(SPH(0.16, 12, 10), MB('#3ab0ff'), [0, 0, 0], [1, 1, 1], [0, 0, 0], dna);
  const bar = add(new T.CylinderGeometry(0.04, 0.04, 1, 6), MB('#ffffff'), [0, 0, 0], [1, 1, 1], [0, 0, Math.PI / 2], dna); dnaP.push({ a, b, bar }); }
function dnaPose(t, altura = 5.2) { dnaP.forEach((d, i) => { const y = (i - 7.5) * 0.33 * (altura / 5.2), ph = t * 1.6 + i * 0.5, R = 1.0;
  d.a.position.set(Math.cos(ph) * R, y, Math.sin(ph) * R); d.b.position.set(-Math.cos(ph) * R, y, -Math.sin(ph) * R);
  d.bar.position.set(0, y, 0); d.bar.scale.set(1, 2 * R * Math.abs(Math.cos(ph)) + 0.001, 1); d.bar.rotation.set(0, 0, Math.PI / 2); d.bar.rotation.y = -ph; }); }

// ── gêmeos ───────────────────────────────────────────────────────────────
const KT = mundo({ ceu: '#cfe3f5', hemi: ['#fff6e8', '#7a8a70', 1.4], sol: ['#fff4e0', 1.8, [-2, 8, 10]], sombra: 8 });
const TW = KT.s;
add(new T.PlaneGeometry(40, 30), M('#9fcf8a'), [0, 0, -4], [1, 1, 1], [-Math.PI / 2, 0, 0], TW);
const opt = { camisa: '#e8a02a', calca: '#3d4a63', cabelo: { estilo: 'curto', cor: '#3a2a1a' }, escala: 1.0 };
const g1 = pessoa(TW, opt), g2 = pessoa(TW, opt);
const dnaTw = grupo(TW, [0, 6.4, -0.5]); dnaTw.scale.setScalar(0.5);
const ptw1 = grupo(TW, [-1.5, 3.25, 0.3]), ptw2 = grupo(TW, [1.5, 3.25, 0.3]);
const dT1 = digital(ptw1, 2, 1.8), dT2 = digital(ptw2, 6, 1.8);
const dnaTwP = []; for (let i = 0; i < 14; i++) { const a = add(SPH(0.16, 12, 10), MB('#ff7a3a'), [0, 0, 0], [1, 1, 1], [0, 0, 0], dnaTw), b = add(SPH(0.16, 12, 10), MB('#3ab0ff'), [0, 0, 0], [1, 1, 1], [0, 0, 0], dnaTw); dnaTwP.push({ a, b }); }
const igual = add(new T.TorusGeometry(0.0001, 0.0001), MB('#fff'), [0, 0, 0], [1, 1, 1], [0, 0, 0], TW); igual.visible = false;

// ── dedo grande: machucado leve e a digital volta ────────────────────────
const KD = mundo({ ceu: '#f2e6da', hemi: ['#fff6e8', '#9a8a7a', 1.5], sol: ['#fff4e0', 1.6, [-2, 8, 10]], sombra: 6 });
const DD = KD.s;
const dedo = grupo(DD, [0, 0, 0]); const PD = M('#eab08a', { roughness: 0.6 });
add(CAP(1.05, 4.5), PD, [0, 2.0, 0], [1, 1, 0.9], [0, 0, 0], dedo);
const mDed = grupo(dedo, [0, 5.0, 0.95]); const dD = digital(mDed, 4.2, 2.7); mDed.rotation.x = -0.1;
add(new T.BoxGeometry(0.2, 0.2, 0.2), PD, [0, 0, 0], [0.001, 0.001, 0.001], [0, 0, 0], dedo);

const tG = E.d_gemeos - 0.7;
function quadro(t) {
  const falando = { ...POSES.falando(t) };
  const aceno = mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9));
  ze.raiz.visible = false; g1.raiz.visible = g2.raiz.visible = false;
  [bebe, zoomG, linhaZ, dna, dnaTw, ptw1, ptw2].forEach((o) => (o.visible = false)); bolhas.forEach((b) => (b.visible = false));

  if (t < E.w_barriga) { // gancho
    zeFala(t, mix(falando, POSES.aponta(t), seg(t, 0.5, 1.2))); const p = io(seg(t, 0, E.w_barriga));
    quadroS.rotation.z = 0.02 * Math.sin(t * 1.3);
    return { mundo: S, cam: [lerp(0.3, 0.2, p), 2.2, lerp(10.8, 9.6, p)], olha: [-0.1, 2.0, 0], fov: 36 };
  }
  if (t < E.w_genes) { // na barriga: a digital se forma
    bebe.visible = zoomG.visible = linhaZ.visible = true; const rv = seg(t, E.w_barriga + 0.5, E.w_genes - 0.4); dU.desenha(oc(rv), 1.7);
    bebe.position.y = 4.6 + 0.12 * Math.sin(t * 1.5); bebe.rotation.z = 0.06 * Math.sin(t * 1.2); bracoB.rotation.z = 0.5 * Math.sin(t * 3);
    bolhas.forEach((b, i) => { b.visible = true; const u = (t * 0.25 + hash(i)) % 1; b.position.set(-3 + 6 * hash(i + 4), lerp(1.8, 7.4, u), 0.3); b.scale.setScalar(0.6 + hash(i + 9)); });
    const p = io(seg(t, E.w_barriga, E.w_genes));
    return { mundo: U, cam: [0, 3.0, 15], olha: [0, 3.0, 0], fov: 44 };
  }
  if (t < tG) { // genes + movimento + líquido
    dna.visible = true; zoomG.visible = true; dnaPose(t, 4.6); dna.position.set(-2.0, 5.0, 0.6); dna.scale.setScalar(0.9);
    const m = (t - E.w_genes);
    dU.desenha(1, 1.7 + 0.5 * Math.sin(m * 0.9)); zoomG.position.set(0, 0.55, 0);
    bolhas.forEach((b, i) => { b.visible = true; const u = (t * 0.3 + hash(i)) % 1; b.position.set(1.1 + 2.2 * hash(i + 4) , lerp(2.2, 7.6, u), 0.3 + 0.3 * hash(i)); b.scale.setScalar(0.6 + hash(i + 9)); });
    bebe.visible = true; bebe.scale.setScalar(0.55); bebe.position.set(2.2, 6.2, 0.2); bracoB.rotation.z = 0.8 * Math.sin(t * 4); bebe.rotation.z = 0.15 * Math.sin(t * 3);
    const p = io(seg(t, E.w_genes, tG));
    return { mundo: U, cam: [0, 3.0, 15], olha: [0, 3.0, 0], fov: 44 };
  }
  bebe.scale.setScalar(1);
  if (t < E.w_volta) { // gêmeos
    g1.raiz.visible = g2.raiz.visible = dnaTw.visible = ptw1.visible = ptw2.visible = true;
    const a = oc(seg(t, tG, tG + 0.7)); g1.raiz.position.set(-1.5, 0, 0); g2.raiz.position.set(1.5, 0, 0); g1.raiz.rotation.set(0, 0.1, 0); g2.raiz.rotation.set(0, -0.1, 0);
    g1.pose(POSES.parado(t, 0)); g2.pose(POSES.parado(t, 1.3)); g1.rosto(t, { boca: 0 }); g2.rosto(t + 1, { boca: 0 });
    dnaTwP.forEach((d, i) => { const y = (i - 6.5) * 0.26, ph = t * 1.6 + i * 0.5; d.a.position.set(Math.cos(ph), y, Math.sin(ph)); d.b.position.set(-Math.cos(ph), y, -Math.sin(ph)); });
    dnaTw.scale.setScalar(0.42 + 0.05 * Math.sin(t * 2)); dnaTw.position.set(0, 6.6, -0.5);
    const sh = seg(t, E.d_gemeos, E.d_gemeos + 0.6); ptw1.scale.setScalar(Math.max(0.001, oc(seg(t, tG + 0.5, tG + 1.3)))); ptw2.scale.setScalar(Math.max(0.001, oc(seg(t, tG + 0.7, tG + 1.5))));
    ptw1.position.y = ptw2.position.y = 4.4 + 0.05 * Math.sin(t * 2);
    const p = io(seg(t, tG, E.w_volta));
    return { mundo: TW, cam: [0, 4.2, lerp(11.5, 10.5, p)], olha: [0, 4.2, 0], fov: 44 };
  }
  if (t < E.w_fim) { // machucado leve: a digital volta
    const mach = seg(t, E.w_volta + 0.4, E.w_volta + 1.4), cresce = seg(t, E.d_cresce - 0.5, E.w_fim - 0.2);
    dD.desenha(lerp(1, 0.0001, 0) * (cresce > 0 ? 0.25 + 0.75 * oc(cresce) : 1 - 0.75 * mach), 4.2, mach * (1 - cresce * 1.2));
    const p = io(seg(t, E.w_volta, E.w_fim));
    return { mundo: DD, cam: [0, lerp(5.4, 5.8, p), 12.5], olha: [0, 4.9, 0], fov: 40 };
  }
  zeFala(t, t > E.w_fim + 0.6 ? aceno : falando);
  return { mundo: S, cam: [0.2, 2.0, 10.0], olha: [0.1, 1.8, 0], fov: 36 };
}

roda({
  quadro,
  destaque: /gêmeos|impressão|digital|desenho|genes|barriga|líquido|mexe|pele|crescer|segue|curte|machucado/i,
  textos: {
    titulo: [0.25, E.w_barriga - 0.1, 'NEM GÊMEOS TÊM<br><i>A MESMA DIGITAL</i><small>você sabia?</small>'],
    chips: [[E.w_barriga + 0.05, E.w_genes - 0.1, '<b>🤰</b>FORMA NA BARRIGA DA MÃE'], [E.w_genes + 0.05, tG - 0.1, '<b>🧬</b>GENES + MOVIMENTO + LÍQUIDO'],
      [tG + 0.05, E.w_volta - 0.1, '<b>👯</b>GÊMEOS: DESENHOS DIFERENTES'], [E.w_volta + 0.05, E.w_fim - 0.1, '<b>🩹</b>MACHUCADO LEVE: O DESENHO VOLTA']],
    grandes: [],
    flash: [E.d_gemeos, E.d_cresce],
  },
});

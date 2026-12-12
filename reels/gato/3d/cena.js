// Por que o gato cai de pé. Tomadas casadas com E.*.
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda, v3, texCanvas } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';

// ── gato feito de peças ─────────────────────────────────────────────────
function gato(par, { cor = '#e8943a', claro = '#fff2dc' } = {}) {
  const raiz = grupo(par), PEL = M(cor, { roughness: 0.9 }), CL = M(claro, { roughness: 0.9 }), PRE = M('#1a1410', { roughness: 0.3 });
  const frente = grupo(raiz, [0.32, 0, 0]), tras = grupo(raiz, [-0.32, 0, 0]);
  add(CAP(0.2, 0.34), PEL, [0.0, 0, 0], [1, 1, 1], [0, 0, Math.PI / 2], frente);
  add(CAP(0.19, 0.3), PEL, [-0.02, 0, 0], [1, 1, 1], [0, 0, Math.PI / 2], tras);
  add(SPH(0.15, 16, 12), CL, [0.1, -0.1, 0], [1.3, 0.8, 1], [0, 0, 0], frente);
  const cab = grupo(frente, [0.4, 0.1, 0]);
  add(SPH(0.21, 24, 18), PEL, [0, 0, 0], [1, 0.9, 1.05], [0, 0, 0], cab);
  add(SPH(0.11, 14, 10), CL, [0.17, -0.06, 0], [1, 0.7, 1], [0, 0, 0], cab);
  add(SPH(0.04, 10, 8), M('#e87f8f'), [0.27, -0.01, 0], [1, 0.8, 1.2], [0, 0, 0], cab);
  for (const s of [-1, 1]) {
    add(new T.ConeGeometry(0.075, 0.17, 4), PEL, [0.0, 0.2, s * 0.13], [1, 1, 0.6], [s * -0.25, 0, s * 0.1], cab);
    add(SPH(0.045, 12, 10), M('#7dd24a', { roughness: 0.2 }), [0.16, 0.06, s * 0.1], [0.6, 1.1, 0.9], [0, 0, 0], cab);
    add(SPH(0.022, 8, 6), PRE, [0.195, 0.06, s * 0.1], [0.5, 1.4, 0.7], [0, 0, 0], cab);
    add(new T.CylinderGeometry(0.004, 0.004, 0.3, 4), M('#fff'), [0.23, -0.0, s * 0.19], [1, 1, 1], [0, 0, Math.PI / 2 + s * 0.2], cab);
  }
  const perna = (par2, x, z, comp = 0.34) => { const g = grupo(par2, [x, -0.1, z]);
    add(CAP(0.055, comp), PEL, [0, -comp / 2, 0], [1, 1, 1], [0, 0, 0], g);
    add(SPH(0.075, 10, 8), CL, [0.03, -comp - 0.05, 0], [1.4, 0.7, 1.1], [0, 0, 0], g); return g; };
  const pF = [perna(frente, 0.1, 0.13), perna(frente, 0.1, -0.13)], pT = [perna(tras, -0.08, 0.13), perna(tras, -0.08, -0.13)];
  const rabo = grupo(tras, [-0.3, 0.05, 0]);
  const seg1 = grupo(rabo), seg2 = grupo(seg1, [-0.3, 0, 0]);
  add(CAP(0.045, 0.28), PEL, [-0.15, 0, 0], [1, 1, 1], [0, 0, Math.PI / 2], seg1);
  add(CAP(0.04, 0.26), CL, [-0.13, 0, 0], [1, 1, 1], [0, 0, Math.PI / 2], seg2);
  return { raiz, frente, tras, cab, pF, pT, seg1, seg2,
    pernas(abre, dobra, bal = 0) { // abre: pernas para os lados; dobra: balanço frente/trás
      pF[0].rotation.set(-abre, 0, dobra); pF[1].rotation.set(abre, 0, dobra); pT[0].rotation.set(-abre, 0, -dobra); pT[1].rotation.set(abre, 0, -dobra); },
    rabo(t, k = 1) { seg1.rotation.set(0, 0.5 * Math.sin(t * 2.5) * k, 0.4 * k); seg2.rotation.set(0, 0.5 * Math.sin(t * 2.5 - 1) * k, 0.4 * k); } };
}

// ── mundo 1: sala do Seu Zé ──────────────────────────────────────────────
const KS = mundo({ ceu: '#f2dca6', hemi: ['#fff6e4', '#8a7a60', 1.1], sol: ['#fff1d6', 1.8, [4, 9, 8]], sombra: 7 });
const S = KS.s;
const piso = texCanvas(512, 512, (c) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? '#e9dcc0' : '#c9ab80'; c.fillRect(i * 64, j * 64, 64, 64); } });
piso.wrapS = piso.wrapT = T.RepeatWrapping; piso.repeat.set(5, 3);
add(new T.PlaneGeometry(22, 12), M('#fff', { map: piso, roughness: 0.5 }), [0, 0, 2], [1, 1, 1], [-Math.PI / 2, 0, 0], S);
add(new T.BoxGeometry(22, 10, 0.2), M('#a9d9ea'), [0, 5, -1.6], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(22, 0.18, 0.24), M('#8a6440'), [0, 0.09, -1.45], [1, 1, 1], [0, 0, 0], S);
// janela com parapeito (o gato senta nele no final)
const jan = grupo(S, [-1.1, 0, -1.4]);
add(new T.BoxGeometry(2.6, 2.4, 0.1), M('#cfeaf7', { roughness: 0.1 }), [0, 2.6, 0], [1, 1, 1], [0, 0, 0], jan);
for (const [w, h, x, y] of [[2.9, 0.14, 0, 3.85], [2.9, 0.14, 0, 1.4], [0.14, 2.6, -1.4, 2.6], [0.14, 2.6, 1.4, 2.6], [0.08, 2.5, 0, 2.6]])
  add(new T.BoxGeometry(w, h, 0.16), M('#fff'), [x, y, 0.03], [1, 1, 1], [0, 0, 0], jan);
add(new T.BoxGeometry(3.3, 0.14, 0.5), M('#8a6440'), [0, 1.3, 0.2], [1, 1, 1], [0, 0, 0], jan);
// tela de proteção (aparece no fim)
const tela = grupo(jan, [0, 0, 0.12]);
for (let i = -6; i <= 6; i++) add(new T.BoxGeometry(0.025, 2.4, 0.025), M('#4a5a68'), [i * 0.2, 2.6, 0], [1, 1, 1], [0, 0, 0], tela);
for (let j = 0; j < 12; j++) add(new T.BoxGeometry(2.6, 0.025, 0.025), M('#4a5a68'), [0, 1.5 + j * 0.2, 0], [1, 1, 1], [0, 0, 0], tela);
const ze = pessoa(S, { ze: true, camisa: '#3f6fb0', escala: 0.9 });
function zeFala(t, pose) { ze.raiz.position.set(1.15, 0, 0.8); ze.raiz.rotation.set(0, -0.35, 0); ze.pose(pose); ze.rosto(t, { boca: fala(t) }); }
const gS = gato(S); gS.raiz.scale.setScalar(1.15);

// ── mundo 2: céu (a queda) ───────────────────────────────────────────────
const KC = mundo({ ceu: '#8fd0f6', hemi: ['#ffffff', '#9ab4d0', 1.2], sol: ['#fff4dc', 2.2, [4, 12, 8]], sombra: 6 });
const C = KC.s;
const nuv = []; for (let i = 0; i < 16; i++) { const g = grupo(C); for (let k = 0; k < 4; k++) add(SPH(0.5 + hash(i + k) * 0.35, 12, 10), M('#fff', { roughness: 1 }), [(k - 1.5) * 0.55, hash(k + 3) * 0.2, 0], [1.2, 0.8, 0.8], [0, 0, 0], g); g.userData.x = (hash(i * 3) - 0.5) * 9; g.userData.z = -3 - hash(i + 5) * 4; g.userData.o = hash(i + 11) * 16; nuv.push(g); }
// prédios ao fundo (descem quando o chão se aproxima)
const solo = grupo(C);
add(new T.PlaneGeometry(60, 40), M('#7bbf55', { roughness: 1 }), [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0], solo);
add(new T.PlaneGeometry(60, 2), M('#6b6b70', { roughness: 0.9 }), [0, 0.01, 1.2], [1, 1, 1], [-Math.PI / 2, 0, 0], solo);
for (let i = 0; i < 6; i++) add(RB(1.3, 1.6 + hash(i) * 1.5, 1.3, 0.05), M(['#f2d6a0', '#f0b0a0', '#a8d0f0'][i % 3]), [-4.5 + i * 1.8, 0.9, -3], [1, 1, 1], [0, 0, 0], solo);
const gC = gato(C); gC.raiz.scale.setScalar(1.15);
const ventoL = []; for (let i = 0; i < 16; i++) ventoL.push(add(new T.BoxGeometry(0.03, 1.2, 0.03), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.7 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], C));

function quadro(t) {
  const falando = { ...POSES.falando(t) };
  const aceno = mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9));
  const sala = (t < E.w_reflexo) || (t >= E.w_perigo);
  if (sala) {
    gS.pernas(0, 0); gS.rabo(t);
    if (t < E.w_reflexo) { // abertura: Seu Zé apontando para o gato
      tela.visible = false;
      zeFala(t, mix(falando, POSES.aponta(t), seg(t, 0.5, 1.0)));
      gS.raiz.position.set(-0.6, 0.75, 1.0); gS.raiz.rotation.set(0, -0.6, 0);
      gS.frente.rotation.set(0, 0, 0); gS.tras.rotation.set(0, 0, 0); gS.cab.rotation.set(0, 0.3 * Math.sin(t * 1.3), 0); gS.pernas(0.05, 0);
      const p = io(seg(t, 0, E.w_reflexo));
      return { mundo: S, cam: [lerp(0.3, 0.2, p), 2.0, lerp(10.8, 9.6, p)], olha: [0.1, 1.7, 0], fov: 36 };
    }
    // lição final: gato na janela com a tela
    const p = io(seg(t, E.w_perigo, E.w_fim));
    tela.visible = t > E.w_perigo + 1.6;
    tela.scale.set(1, 1, 1);
    gS.raiz.position.set(-1.1, 1.65, -0.9); gS.raiz.rotation.set(0, -0.9, 0); gS.raiz.position.z = -0.7; gS.frente.rotation.set(0, 0, 0); gS.tras.rotation.set(0, 0, 0);
    gS.cab.rotation.set(0.1, 0.4 * Math.sin(t * 1.1), 0.2); gS.pernas(0.05, 0);
    const bate = t < E.w_perigo + 1.6 ? 0 : 1;
    zeFala(t, t < E.w_fim ? mix(falando, POSES.aponta(t), 0.5) : (t > E.w_fim + 0.6 ? aceno : falando));
    return { mundo: S, cam: [lerp(0.2, -0.1, p), 2.2, 9.8], olha: [0.0, 2.0, 0], fov: 36 };
  }
  // ── a queda ──
  KC.sol.position.set(4, 12, 8); KC.sol.target.position.set(0, 2, 0);
  const T0 = E.w_reflexo, Tc = E.w_cabeca, Tco = E.d_coluna, Tch = E.w_chao;
  // altura do chão relativa ao gato: fica longe, depois sobe
  const dist = lerp(60, 0, Math.pow(seg(t, T0, E.w_perigo - 0.4), 2.4));
  const gy = 3.0;
  solo.position.set(0, gy - 1.0 - dist, 0); solo.visible = dist < 40;
  nuv.forEach((g) => { const f = (((t - T0) * 0.35 + g.userData.o) % 16); g.position.set(g.userData.x, gy - 8 + f, g.userData.z); g.visible = dist > 5; });
  ventoL.forEach((m, i) => { const f = (((t - T0) * 1.6 + hash(i) * 5) % 1); m.position.set((hash(i + 3) - 0.5) * 4, gy - 3 + f * 6, 0.5 + hash(i + 7)); m.material.opacity = 0.6; });
  // giros: cabeça primeiro, depois a frente, depois a traseira
  const rc = 1 - io(seg(t, Tc + 0.2, Tc + 1.6)), rf = 1 - io(seg(t, Tc + 1.2, Tco + 0.5)), rt = 1 - io(seg(t, Tco + 0.4, Tch + 0.6));
  const virado = Math.PI; // de barriga para cima
  gC.raiz.position.set(0, gy, 0); gC.raiz.rotation.set(0, 0.0, 0);
  // girando: antes da cabeça, o gato está de barriga para cima, se debatendo
  const base = t < Tc ? virado : 0;
  gC.frente.rotation.set(virado * rf + (t < Tc ? 0.15 * Math.sin(t * 6) : 0), 0, 0);
  gC.tras.rotation.set(virado * rt, 0, (t < Tc ? 0.12 * Math.sin(t * 5) : 0));
  gC.cab.rotation.set(virado * rc - virado * rf, 0, 0);
  const abre = 0.15 + 1.1 * io(seg(t, Tch, Tch + 1.0)) * (1 - io(seg(t, E.w_perigo - 1.8, E.w_perigo - 0.5)));
  const dobra = 0.15 + 0.25 * Math.sin(t * 4) * (1 - seg(t, Tch, Tch + 1)) + 0.5 * seg(t, E.w_perigo - 1.8, E.w_perigo - 0.7);
  gC.pernas(abre, dobra);
  gC.rabo(t, 1.6);
  const poS = seg(t, E.w_perigo - 1.3, E.w_perigo - 0.4);
  gC.raiz.position.y = gy - poS * 0.35;
  const tilt = 0.15 * Math.sin(t * 2);
  gC.raiz.rotation.z = tilt;
  const zoom = lerp(9.5, 8.0, io(seg(t, T0, E.w_perigo)));
  return { mundo: C, cam: [0.0, gy - 1.0, zoom], olha: [0.0, gy - 1.0, 0], fov: 36 };
}

roda({
  quadro,
  destaque: /gato|cai|pé|reflexo|endireitar|cabeça|olhos|coluna|flexível|torcer|pernas|joelhos|cuidado|machuca|janela|tela|perigo|segue|curte/i,
  textos: {
    titulo: [0.25, E.w_reflexo - 0.1, 'O GATO<br><i>CAI DE PÉ</i><small>por quê?</small>'],
    chips: [[E.w_reflexo + 0.05, E.w_cabeca, '<b>🐱</b>REFLEXO DE ENDIREITAR'], [E.w_cabeca + 0.05, E.d_coluna - 0.5, '<b>👀</b>CABEÇA PRIMEIRO'],
      [E.d_coluna - 0.5, E.w_chao, '<b>🌀</b>COLUNA FLEXÍVEL'], [E.w_chao + 0.05, E.w_perigo - 0.1, '<b>🪂</b>PERNAS ABERTAS E JOELHOS DOBRADOS'],
      [E.w_perigo + 0.05, E.w_fim - 0.1, '<b>⚠️</b>JANELA TEM QUE TER TELA']],
    flash: [E.d_coluna],
  },
});

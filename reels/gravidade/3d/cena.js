// E se: a gravidade ficasse pela metade (peso metade, pulo dobro, queda mais lenta, ossos/músculos enfraquecem, astronautas se exercitam).
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda, texCanvas } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';

const MB = (c, o = {}) => new T.MeshBasicMaterial({ color: c, ...o });
const rotulo = (par, txt, cor, p) => { const tx = texCanvas(512, 128, (c, w, h) => { c.fillStyle = cor; c.beginPath(); c.roundRect(8, 8, w - 16, h - 16, 40); c.fill(); c.fillStyle = '#fff'; c.font = 'bold 66px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, w / 2, h / 2 + 4); });
  const m = add(new T.PlaneGeometry(2.2, 0.55), MB('#fff', { map: tx, transparent: true }), p, [1, 1, 1], [-Math.PI / 2 + 0.0, 0, 0], par); m.castShadow = false; return m; };

// ── sala do Seu Zé ───────────────────────────────────────────────────────
const KS = mundo({ ceu: '#cfe9f2', hemi: ['#fff6e4', '#8a7a60', 1.1], sol: ['#fff1d6', 1.8, [4, 9, 8]], sombra: 7 });
const S = KS.s;
add(new T.PlaneGeometry(26, 14), M('#e4cf9f'), [0, 0, 2], [1, 1, 1], [-Math.PI / 2, 0, 0], S);
add(new T.BoxGeometry(26, 12, 0.2), M('#dcc7e8'), [0, 6, -1.6], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(26, 0.2, 0.26), M('#8a6440'), [0, 0.1, -1.45], [1, 1, 1], [0, 0, 0], S);
const ze = pessoa(S, { ze: true, camisa: '#2f6a8a', escala: 0.9 });
function zeFala(t, pose) { ze.raiz.visible = true; ze.raiz.position.set(0.6, 0, 0.8); ze.raiz.rotation.set(0, -0.3, 0); ze.pose(pose); ze.rosto(t, { boca: fala(t) }); }
const terraTx = texCanvas(512, 256, (c, w, h) => { c.fillStyle = '#2f7ad0'; c.fillRect(0, 0, w, h); for (let i = 0; i < 22; i++) { c.fillStyle = i % 3 ? '#4aa04a' : '#7ab04a'; c.beginPath(); c.ellipse(hash(i) * w, 30 + hash(i + 50) * (h - 60), 18 + hash(i + 9) * 40, 10 + hash(i + 3) * 22, hash(i + 7) * 3, 0, 7); c.fill(); } });
const globo = grupo(S, [-1.8, 3.3, 0.2]);
add(SPH(1.1, 32, 24), M('#fff', { map: terraTx, roughness: 0.6 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], globo);
add(new T.TorusGeometry(1.3, 0.05, 8, 40), M('#c8a04a', { metalness: 0.6 }), [0, 0, 0], [1, 1, 1], [0, 0.0, 0], globo);
add(new T.CylinderGeometry(0.1, 0.1, 2.2, 10), M('#6a4a30'), [0, -1.9, 0], [1, 1, 1], [0, 0, 0], globo);

// ── balança ──────────────────────────────────────────────────────────────
const KB = mundo({ ceu: '#bfe3f0', hemi: ['#fff6e4', '#8a7a60', 1.15], sol: ['#fff1d6', 1.9, [4, 9, 8]], sombra: 7 });
const B = KB.s;
add(new T.PlaneGeometry(30, 20), M('#e8d6a8'), [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0], B);
add(new T.BoxGeometry(30, 14, 0.2), M('#f3e3b8'), [0, 7, -2.6], [1, 1, 1], [0, 0, 0], B);
add(RB(2.4, 0.22, 1.7, 0.08), M('#7a8794', { metalness: 0.5, roughness: 0.4 }), [0, 0.11, 0], [1, 1, 1], [0, 0, 0], B);
add(RB(0.3, 4.1, 0.3, 0.06), M('#7a8794', { metalness: 0.5, roughness: 0.4 }), [0, 2.15, -0.7], [1, 1, 1], [0, 0, 0], B);
const mostr = texCanvas(512, 512, (c, w, h) => { c.fillStyle = '#fbfbf4'; c.beginPath(); c.arc(w / 2, h / 2, 250, 0, 7); c.fill(); c.translate(w / 2, h / 2); c.strokeStyle = '#333'; c.fillStyle = '#222'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 40px Arial';
  for (let k = 0; k <= 100; k += 10) { const a = ((-135 + 2.7 * k) * Math.PI) / 180; c.save(); c.rotate(a); c.lineWidth = 5; c.beginPath(); c.moveTo(0, -250); c.lineTo(0, -215); c.stroke(); c.translate(0, -180); c.rotate(-a); c.fillText(String(k), 0, 0); c.restore(); } });
const dial = grupo(B, [0, 4.3, -0.45]);
add(new T.CylinderGeometry(0.95, 0.95, 0.2, 40), M('#c4452f'), [0, 0, -0.1], [1, 1, 1], [Math.PI / 2, 0, 0], dial);
const face = add(new T.CircleGeometry(0.85, 40), MB('#fff', { map: mostr }), [0, 0, 0.02], [1, 1, 1], [0, 0, 0], dial); face.castShadow = false;
const agulhaB = grupo(dial, [0, 0, 0.05]);
add(new T.BoxGeometry(0.05, 0.62, 0.02), MB('#d01a1a'), [0, 0.31, 0], [1, 1, 1], [0, 0, 0], agulhaB);
add(SPH(0.07, 12, 8), MB('#222'), [0, 0, 0], [1, 1, 1], [0, 0, 0], agulhaB);
const pessB = pessoa(B, { camisa: '#e07a1f', calca: '#2f3a63', escala: 1.0 }); pessB.raiz.position.set(0, 0.22, 0);

// ── pulo e bola (campo aberto) ───────────────────────────────────────────
const KJ = mundo({ ceu: '#8fcdf0', hemi: ['#fff6e4', '#6a8a4a', 1.15], sol: ['#fff1d6', 2.0, [4, 12, 8]], nevoa: ['#cfe8f6', 25, 70], sombra: 9 });
const J = KJ.s;
add(new T.PlaneGeometry(80, 60), M('#6aa84a'), [0, 0, -5], [1, 1, 1], [-Math.PI / 2, 0, 0], J);
const pL = pessoa(J, { camisa: '#3a7ae0', calca: '#2f3a63', escala: 1.0 }), pR = pessoa(J, { camisa: '#e07a1f', calca: '#2f3a63', escala: 1.0 });
pL.raiz.position.set(-1.3, 0, 0); pR.raiz.position.set(1.3, 0, 0);
function regua(x, h, cor) { const g = grupo(J, [x, 0, -0.5]); add(new T.CylinderGeometry(0.05, 0.05, h + 0.4, 8), M('#fff'), [0, (h + 0.4) / 2, 0], [1, 1, 1], [0, 0, 0], g);
  for (let y = 0.5; y <= h + 0.01; y += 0.5) add(new T.BoxGeometry(y % 1 === 0 ? 0.5 : 0.3, 0.04, 0.04), MB(cor), [0.15, y, 0], [1, 1, 1], [0, 0, 0], g); return g; }
const reguaL = regua(-2.2, 4.4, '#3a7ae0'), reguaR = regua(2.2, 4.4, '#e07a1f');
const marcaL = add(new T.BoxGeometry(1.0, 0.06, 0.06), MB('#ff3a3a'), [-1.3, 0, 0.5], [1, 1, 1], [0, 0, 0], J), marcaR = add(new T.BoxGeometry(1.0, 0.06, 0.06), MB('#ff3a3a'), [1.3, 0, 0.5], [1, 1, 1], [0, 0, 0], J);
const rotL = rotulo(J, 'TERRA HOJE', '#3a7ae0', [-1.3, 0.02, 1.0]), rotR = rotulo(J, 'METADE', '#e07a1f', [1.3, 0.02, 1.0]);
const bolaL = add(SPH(0.3, 24, 18), M('#d02a2a', { roughness: 0.4 }), [-1.3, 5, 0], [1, 1, 1], [0, 0, 0], J), bolaR = add(SPH(0.3, 24, 18), M('#d02a2a', { roughness: 0.4 }), [1.3, 5, 0], [1, 1, 1], [0, 0, 0], J);

// ── osso e músculo ───────────────────────────────────────────────────────
const KO = mundo({ ceu: '#1d2a55', hemi: ['#dfe8ff', '#30406a', 1.2], sol: ['#fff3d0', 2.0, [3, 8, 8]], sombra: 6 });
const O = KO.s;
const osso = grupo(O, [0, 0, 0]); osso.rotation.z = 0.5;
const matOsso = M('#f2ead2', { roughness: 0.6 }), matMus = M('#c4403a', { roughness: 0.5 });
add(CAP(0.3, 3.0), matOsso, [0, 0, 0], [1, 1, 1], [0, 0, 0], osso);
for (const y of [1.85, -1.85]) for (const x of [-0.28, 0.28]) add(SPH(0.4, 18, 14), matOsso, [x, y, 0], [1, 1, 1], [0, 0, 0], osso);
const musc = add(SPH(1, 24, 18), matMus, [0, 0, 0], [1.0, 1.9, 1.0], [0, 0, 0], osso);
const aneis = grupo(O);

// ── estação: esteira ─────────────────────────────────────────────────────
const KA = mundo({ ceu: '#0a1230', hemi: ['#e6eeff', '#4a5a7a', 1.15], sol: ['#fff3d0', 1.8, [3, 8, 8]], sombra: 7 });
const A = KA.s;
add(new T.PlaneGeometry(30, 20), M('#aab4c4'), [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0], A);
add(new T.BoxGeometry(30, 14, 0.2), M('#c9d2e0'), [0, 7, -2.6], [1, 1, 1], [0, 0, 0], A);
const jan = texCanvas(512, 512, (c, w, h) => { c.fillStyle = '#04081c'; c.fillRect(0, 0, w, h); for (let i = 0; i < 80; i++) { c.fillStyle = '#fff'; c.fillRect(hash(i) * w, hash(i + 5) * h, 3, 3); }
  c.fillStyle = '#2f78d0'; c.beginPath(); c.arc(w / 2, h + 120, 330, 0, 7); c.fill(); c.fillStyle = '#4a9a3c'; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(120 + i * 60, 470 - (i % 2) * 20, 28, 14, 0.3, 0, 7); c.fill(); } });
add(new T.CylinderGeometry(1.5, 1.5, 0.15, 40), M('#3a4660', { metalness: 0.5 }), [0, 4.5, -2.4], [1, 1, 1], [Math.PI / 2, 0, 0], A);
add(new T.CircleGeometry(1.3, 40), MB('#fff', { map: jan }), [0, 4.5, -2.3], [1, 1, 1], [0, 0, 0], A).castShadow = false;
const bTx = texCanvas(256, 64, (c, w, h) => { c.fillStyle = '#2a2f3a'; c.fillRect(0, 0, w, h); c.fillStyle = '#4a5160'; for (let i = 0; i < 8; i++) c.fillRect(i * 32, 0, 14, h); }); bTx.wrapS = T.RepeatWrapping; bTx.repeat.set(2, 1);
add(RB(3.6, 0.3, 1.5, 0.08), M('#6a7280'), [0, 0.15, 0], [1, 1, 1], [0, 0, 0], A);
const correia = add(new T.BoxGeometry(3.2, 0.06, 1.2), M('#fff', { map: bTx }), [0, 0.33, 0], [1, 1, 1], [0, 0, 0], A);
add(RB(0.14, 1.3, 0.14, 0.04), M('#c8ccd4', { metalness: 0.6 }), [1.7, 0.95, 0.65], [1, 1, 1], [0, 0, 0], A); add(RB(0.14, 1.3, 0.14, 0.04), M('#c8ccd4', { metalness: 0.6 }), [1.7, 0.95, -0.65], [1, 1, 1], [0, 0, 0], A);
add(RB(0.14, 0.14, 1.44, 0.04), M('#c8ccd4', { metalness: 0.6 }), [1.7, 1.6, 0], [1, 1, 1], [0, 0, 0], A);
const astro = pessoa(A, { camisa: '#f4f4f4', calca: '#f4f4f4', sapato: '#8a96a8', capacete: '#f4f4f4', escala: 1.0 }); astro.raiz.position.set(0, 0.36, 0); astro.raiz.rotation.y = Math.PI / 2;

function quadro(t) {
  const falando = { ...POSES.falando(t) };
  ze.raiz.visible = false; pessB.raiz.visible = false; pL.raiz.visible = false; pR.raiz.visible = false; bolaL.visible = bolaR.visible = false;
  reguaL.visible = reguaR.visible = marcaL.visible = marcaR.visible = false; rotL.visible = rotR.visible = false;
  if (t < E.w_peso) {
    zeFala(t, mix(falando, POSES.aponta(t), seg(t, 0.6, 1.2)));
    globo.rotation.y = t * 0.6;
    const p = io(seg(t, 0, E.w_peso));
    return { mundo: S, cam: [lerp(0.3, 0.0, p), 2.0, lerp(10.8, 9.6, p)], olha: [-0.1, 1.7, 0], fov: 36 };
  }
  if (t < E.w_pulo) {
    pessB.raiz.visible = true; pessB.pose(POSES.parado(t)); pessB.rosto(t, { boca: fala(t) });
    const q = io(seg(t, E.d_metade - 0.6, E.d_metade + 0.7)), kg = lerp(60, 30, q);
    agulhaB.rotation.z = -((-135 + 2.7 * kg) * Math.PI) / 180 + 0.02 * Math.sin(t * 9) * (1 - q);
    pessB.raiz.position.y = 0.22 + 0.03 * Math.sin(t * 3) * q;
    const p = io(seg(t, E.w_peso, E.w_pulo));
    return { mundo: B, cam: [lerp(0.4, 0, p), lerp(2.6, 2.4, p), lerp(11.5, 10.5, p)], olha: [0, 2.6, 0], fov: 40 };
  }
  if (t < E.w_bola) {
    const u = t - E.w_pulo; pL.raiz.visible = pR.raiz.visible = true; reguaL.visible = reguaR.visible = true; rotL.visible = rotR.visible = true; 
    const salto = (tt, per, h) => { const c = (tt % per) / per; return 4 * h * c * (1 - c); };
    const yL = salto(u, 1.0, 0.9), yR = salto(u, 1.42, 1.8);
    pL.raiz.position.y = yL; pR.raiz.position.y = yR;
    pL.pose(mix(POSES.parado(t), POSES.bracos_cima(t), yL > 0.05 ? 1 : 0)); pR.pose(mix(POSES.parado(t), POSES.bracos_cima(t), yR > 0.05 ? 1 : 0));
    pL.rosto(t, {}); pR.rosto(t, {});
    
    const p = io(seg(t, E.w_pulo, E.w_bola));
    return { mundo: J, cam: [0, lerp(3.3, 3.1, p), lerp(12.5, 13.5, p)], olha: [0, 2.2, 0], fov: 40 };
  }
  if (t < E.w_ossos) {
    const u = (t - E.w_bola) % 3.6; rotL.visible = rotR.visible = true; reguaL.visible = reguaR.visible = true; bolaL.visible = bolaR.visible = true;
    const q = (a) => Math.min(1, u / a);
    bolaL.position.set(-1.3, Math.max(0.3, 4.4 - 4.1 * q(1.3) * q(1.3)), 0); bolaR.position.set(1.3, Math.max(0.3, 4.4 - 4.1 * q(1.84) * q(1.84)), 0);
    const p = io(seg(t, E.w_bola, E.w_ossos));
    return { mundo: J, cam: [0, lerp(3.0, 2.8, p), lerp(12.5, 13.0, p)], olha: [0, 2.3, 0], fov: 40 };
  }
  if (t < E.w_astro) {
    const u = t - E.w_ossos, f = io(seg(u, 1.0, 3.2));
    osso.scale.set(lerp(1, 0.55, f), 1, lerp(1, 0.55, f)); musc.scale.set(lerp(1.0, 0.45, f), 1.9, lerp(1.0, 0.45, f)); matOsso.color.set('#f2ead2').lerp(new T.Color('#c9bfa0'), f); matMus.color.set('#c4403a').lerp(new T.Color('#8a5a58'), f);
    osso.rotation.z = 0.5 + 0.25 * Math.sin(t * 0.9); osso.rotation.y = t * 0.6;
    const p = io(seg(t, E.w_ossos, E.w_astro));
    return { mundo: O, cam: [0, 0.2, lerp(11.0, 9.5, p)], olha: [0, 0, 0], fov: 40 };
  }
  if (t < E.w_fim) {
    astro.raiz.visible = true; astro.pose(POSES.andando(t, 0, 1.6)); astro.rosto(t, { boca: fala(t) }); bTx.offset.x = -t * 1.4; astro.raiz.position.y = 0.36 + 0.03 * Math.abs(Math.sin(t * 10.4));
    const p = io(seg(t, E.w_astro, E.w_fim));
    return { mundo: A, cam: [lerp(-1.5, 0.5, p), 2.6, lerp(11.5, 10.5, p)], olha: [0, 2.0, 0], fov: 40 };
  }
  zeFala(t, t > E.w_fim + 0.6 ? mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9)) : falando); globo.rotation.y = t * 0.6;
  return { mundo: S, cam: [0.2, 2.0, 9.8], olha: [0.0, 1.7, 0], fov: 36 };
}

roda({
  quadro,
  destaque: /gravidade|metade|dobro|pesaria|pularia|bola|devagar|ossos|músculos|astronautas|exercício|segue|curte|pular/i,
  textos: {
    titulo: [0.25, E.w_peso - 0.1, 'E SE A GRAVIDADE<br><i>FICASSE PELA METADE?</i><small>e se...?</small>'],
    chips: [[E.w_peso + 0.05, E.w_pulo - 0.1, '<b>⚖️</b>PESO NA BALANÇA: METADE'], [E.w_pulo + 0.05, E.w_bola - 0.1, '<b>🦘</b>PULA O DOBRO DA ALTURA'],
      [E.w_bola + 0.05, E.w_ossos - 0.1, '<b>⚽</b>TUDO CAI MAIS DEVAGAR'], [E.w_ossos + 0.05, E.w_astro - 0.1, '<b>🦴</b>OSSOS E MÚSCULOS ENFRAQUECEM'],
      [E.w_astro + 0.05, E.w_fim - 0.1, '<b>🧑‍🚀</b>ASTRONAUTAS SE EXERCITAM TODO DIA']],
    grandes: [], flash: [E.d_metade, E.d_dobro],
  },
});

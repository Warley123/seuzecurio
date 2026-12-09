// Relato 3D: os 33 mineiros do Chile (2010). Tomadas casadas com os eventos de roteiro.yaml (E.*).
import { T, E, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, texCanvas, mundo, fala, roda } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';
import * as O from '/motor3d/objetos.js';

const poe = (obj, pai) => { if (obj.parent !== pai) pai.add(obj); };
const vis = (o, v) => { o.visible = v; };
const chacoalha = (t, k) => [k * (hash(Math.floor(t * 30)) - 0.5), k * (hash(Math.floor(t * 30) + 7) - 0.5), 0];
const dummy = new T.Group();

// ── personagens ──────────────────────────────────────────────────────────
const ze = pessoa(dummy, { ze: true, camisa: '#c0503a' });
const CORES = ['#e8742a', '#2f6fb0', '#e8742a', '#3a8a5a', '#e8742a', '#7a5a9a', '#e8742a', '#2f6fb0'];
const PELES = ['#d8a07a', '#c08a64', '#e8b48e', '#b07850', '#d8a07a', '#a06a44', '#e0b088', '#c89270'];
const mineiros = CORES.map((c, i) => pessoa(dummy, { camisa: c, pele: PELES[i], calca: '#3a4458', sapato: '#2a2018', capacete: i === 0 ? '#f4f4f0' : '#f0b020',
  cabelo: { estilo: 'curto', cor: '#1a1410' }, bigode: i % 3 === 1 ? '#1a1410' : null, barriga: [0.4, 0.2, 0.5, 0.3, 0.25, 0.45, 0.15, 0.35][i], escala: 0.92, manga: i % 2 ? 'curta' : null }));
const lider = mineiros[0];
const operario = pessoa(dummy, { camisa: '#f0e040', pele: '#d8a07a', calca: '#3a4458', capacete: '#f4f4f0', cabelo: { estilo: 'curto', cor: '#1a1410' }, barriga: 0.3 });
const familia = [pessoa(dummy, { vestido: '#d04a6a', pele: '#c89270', cabelo: { estilo: 'longo', cor: '#1a1410' }, barriga: 0.2 }),
  pessoa(dummy, { camisa: '#2f8a5a', pele: '#b07850', cabelo: { estilo: 'curto', cor: '#2a1a10' }, bigode: '#2a1a10', barriga: 0.45 }),
  pessoa(dummy, { vestido: '#f0c030', pele: '#d8a07a', cabelo: { estilo: 'rabo', cor: '#2a1a10' }, escala: 0.62, barriga: 0 }),
  pessoa(dummy, { vestido: '#6a7ac8', pele: '#e0b088', cabelo: { estilo: 'coque', cor: '#8a8a8a' }, barriga: 0.5, escala: 0.95 })];

// ── mundo 1: deserto do Atacama (Seu Zé, acampamento, broca, resgate) ────
const DE = mundo({ ceu: '#7fbce8', nevoa: ['#e8d4b4', 30, 110], hemi: ['#fff2dc', '#c09060', 1.05], sol: ['#fff0d8', 2.6, [6, 12, 8]], sombra: 14 });
O.areia(DE.s);
O.morros(DE.s, [[-30, -45, 22, 9, '#c58650'], [10, -55, 26, 12, '#b97a48'], [40, -40, 18, 7, '#cf9460'], [-55, -20, 20, 8, '#c98a52'], [55, 0, 18, 6, '#c58650'], [-50, 25, 20, 7, '#cf9460'], [30, 45, 24, 8, '#c08050']]);
const boca = O.bocaMina(DE.s, [4.5, 0, -15], 1.5);
const pedras = O.espalha(40, { semente: 61, x: [-25, 25], z: [-25, 25], livre: (x, z) => Math.hypot(x, z) < 4 || Math.hypot(x + 7, z + 5) < 7 || Math.hypot(x - 7, z + 5) < 3 || (z > 6 && Math.abs(x) < 12) });
for (const [x, z, s] of pedras) add(new T.DodecahedronGeometry(0.35 * s), M('#9a7a5a', { roughness: 1 }), [x, 0.15 * s, z], [1, 0.6, 1], [0, x, 0], DE.s);
// acampamento das famílias (lado +z, longe do Seu Zé)
const TC = ['#e04a3a', '#2f6fd0', '#f0c030', '#3aa860', '#e07a2a', '#8a4ad0', '#2fb0c0', '#d03a7a'];
const barracas = []; for (let i = 0; i < 12; i++) { const x = -10 + (i % 6) * 4 + (hash(i) - 0.5), z = 12 + Math.floor(i / 6) * 4 + hash(i + 3);
  barracas.push(O.barraca(DE.s, [x, 0, z], TC[i % TC.length], 1.2 + hash(i + 7) * 0.4, hash(i + 9) * 0.6 - 0.3)); }
const bands = [O.bandeiraChile(DE.s, [-3, 0, 10.5], 1), O.bandeiraChile(DE.s, [6, 0, 10], 1.1), O.bandeiraChile(DE.s, [-10.5, 0, -2.5], 1), O.bandeiraChile(DE.s, [-5.2, 0, -10], 1)];
// povo de verdade (bonecos completos), com distância mínima entre eles: devolve { g, pula(t, forca) }
function multidao(par, n, { semente, x, z, livre, olha = [0, 0] }) {
  const pts = []; let k = 0;
  while (pts.length < n && k++ < 4000) { const px = lerp(x[0], x[1], hash(semente + k * 1.7)), pz = lerp(z[0], z[1], hash(semente + k * 2.3 + 9));
    if (livre(px, pz) || pts.some(([qx, qz]) => Math.hypot(qx - px, qz - pz) < 1.35)) continue; pts.push([px, pz]); }
  const g = grupo(par), CAM = ['#e04a3a', '#2f6fd0', '#f0c030', '#3aa860', '#e07a2a', '#f4f4f0', '#8a4ad0', '#d03a7a'], PEL = ['#f0c4a0', '#c08a64', '#a06a44', '#e8b48e', '#d8a07a'];
  const gente = pts.map(([px, pz], i) => { const h = (j) => hash(semente * 3 + i * 7 + j), mulher = h(1) > 0.5;
    const o = { pele: PEL[Math.floor(h(2) * PEL.length)], barriga: h(3) * 0.6, escala: 0.85 + h(4) * 0.15, sapato: '#2a2018', calca: ['#3a4458', '#5a4a3a', '#2a3a5a'][Math.floor(h(5) * 3)],
      cabelo: { estilo: mulher ? ['longo', 'coque', 'rabo'][Math.floor(h(6) * 3)] : 'curto', cor: ['#1a1410', '#3a2a1a', '#6a4a2a', '#8a8a8a'][Math.floor(h(7) * 4)] } };
    if (mulher) o.vestido = CAM[Math.floor(h(8) * CAM.length)]; else { o.camisa = CAM[Math.floor(h(8) * CAM.length)]; if (h(9) > 0.6) o.bone = CAM[Math.floor(h(10) * CAM.length)]; else if (h(9) > 0.4) o.bigode = '#1a1410'; }
    const p = pessoa(g, o); p.raiz.position.set(px, 0, pz); p.raiz.rotation.y = Math.atan2(olha[0] - px, olha[1] - pz) + (h(11) - 0.5) * 0.5; p.f = h(12) * 6; return p; });
  const pula = (t, forca = 1) => gente.forEach((p, i) => { const y = forca * Math.max(0, Math.sin(t * 7 + p.f)) * 0.28;
    p.raiz.position.y = y; p.pose(mix(POSES.parado(t, p.f), POSES.bracos_cima(t + p.f), forca)); p.rosto(t, { semente: i, boca: 0.6 * forca }); });
  pula(0, 0); return { g, pula };
}
const povoCamp = multidao(DE.s, 12, { semente: 71, x: [-11, 11], z: [7.5, 20], olha: [0, -14], livre: (x, z) => barracas.some((b) => Math.hypot(b.position.x - x, b.position.z - z) < 1.8) || (Math.abs(x + 0.2) < 2.6 && Math.abs(z - 9.1) < 1.2) || bands.some((b) => Math.hypot(b.g.position.x - x, b.g.position.z - z) < 1.5) });
// sonda de perfuração (azul) e torre de resgate (amarela) com o buraco
const sonda = O.torre(DE.s, [7, 0, -5], 6, '#3a7ad0');
const cano = add(new T.CylinderGeometry(0.12, 0.12, 6.2, 12), M('#8a8a8a', { metalness: 0.6, roughness: 0.3 }), [0, 3.1, 0], [1, 1, 1], [0, 0, 0], sonda.g);
for (let k = 0; k < 6; k++) add(RB(0.3, 0.06, 0.06, 0.02), M('#c0c0c0', { metalness: 0.5 }), [0, 0.6 + k, 0], [1, 1, 1], [0, k, 0], cano.parent).userData.gira = true;
const BX = -7, BZ = -5;
const resgate = O.torre(DE.s, [BX, 0, BZ], 7.5, '#e8b030');
add(new T.CircleGeometry(0.75, 32), new T.MeshBasicMaterial({ color: '#0e0a08' }), [BX, 0.02, BZ], [1, 1, 1], [-Math.PI / 2, 0, 0], DE.s);
add(new T.TorusGeometry(0.78, 0.1, 10, 40), M('#777', { metalness: 0.5 }), [BX, 0.05, BZ], [1, 1, 1], [Math.PI / 2, 0, 0], DE.s);
const cabo = add(new T.CylinderGeometry(0.02, 0.02, 1, 6), M('#333'), [BX, 0, BZ], [1, 1, 1], [0, 0, 0], DE.s);
const caps = O.fenix(DE.s); caps.position.set(BX, -3, BZ);
const povoFesta = multidao(DE.s, 16, { semente: 81, x: [-15, 1], z: [-12, 1], olha: [BX, BZ], livre: (x, z) => Math.hypot(x - BX, z - BZ) < 2.6 || Math.hypot(x, z) < 3.2 || (x > -4.6 && z > -3.6) || Math.hypot(x - BX - 1.6, z - BZ - 1.6) < 1.5 || (z > -1.8 && x > -9) || bands.some((b) => Math.hypot(b.g.position.x - x, b.g.position.z - z) < 1.5) });
const confete = O.confete(DE.s, { n: 380, area: 12, alt: 9 });
// buraco da lição 3 (ao lado do Seu Zé), com as "pombas" (tubos de mantimento)
const furo = grupo(DE.s, [1.15, 0, 0.6]);
add(new T.CircleGeometry(0.32, 24), new T.MeshBasicMaterial({ color: '#0e0a08' }), [0, 0.02, 0], [1, 1, 1], [-Math.PI / 2, 0, 0], furo);
add(new T.TorusGeometry(0.34, 0.06, 8, 30), M('#888', { metalness: 0.5 }), [0, 0.04, 0], [1, 1, 1], [Math.PI / 2, 0, 0], furo);
const pombas = [0, 1, 2].map((k) => { const g = grupo(furo); add(CAP(0.13, 0.9), M(['#e8742a', '#2f8cff', '#f0f0f0'][k], { roughness: 0.4 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], g);
  add(new T.PlaneGeometry(0.16, 0.22), new T.MeshBasicMaterial({ color: '#fffbe8', side: T.DoubleSide }), [0, 0.1, 0.135], [1, 1, 1], [0, 0, 0], g); return g; });
const icones = []; // comida, água, carta voando acima das pombas
const ICO = [['#c8823a', 0], ['#3aa0ff', 1], ['#fff8e0', 2]].map(([c, k]) => { const g = grupo(furo); if (k === 0) add(new T.CylinderGeometry(0.18, 0.18, 0.08, 20), M(c), [0, 0, 0], [1, 1, 1], [0.3, 0, 0], g);
  if (k === 1) add(CAP(0.1, 0.22), M(c, { transparent: true, opacity: 0.85, roughness: 0.1 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], g);
  if (k === 2) add(RB(0.36, 0.24, 0.02, 0.01), M(c), [0, 0, 0], [1, 1, 1], [0, 0, 0.1], g); icones.push(g); return g; });
// mesa da lição 2: caixote com biscoitos
const caixote = grupo(DE.s, [1.25, 0, 0.9]);
add(RB(1.0, 0.7, 0.7, 0.04), M('#9a6a3a', { roughness: 0.9 }), [0, 0.35, 0], [1, 1, 1], [0, 0, 0], caixote);
const lata = add(new T.CylinderGeometry(0.14, 0.14, 0.16, 24), M('#c0c8d0', { metalness: 0.7, roughness: 0.3 }), [-0.3, 0.78, 0.05], [1, 1, 1], [0, 0, 0], caixote);
const biscoitos = []; for (let i = 0; i < 6; i++) biscoitos.push(add(new T.CylinderGeometry(0.075, 0.075, 0.025, 16), M('#d8a050', { roughness: 0.9 }), [0.02 + (i % 3) * 0.17, 0.715, -0.12 + Math.floor(i / 3) * 0.22], [1, 1, 1], [0, 0, 0], caixote));
// bilhete
const bilheteTx = texCanvas(512, 340, (c, w, h) => { c.fillStyle = '#fbf6e6'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c8d8f0'; c.lineWidth = 3;
  for (let y = 60; y < h; y += 52) { c.beginPath(); c.moveTo(20, y); c.lineTo(w - 20, y); c.stroke(); }
  c.fillStyle = '#d0201a'; c.font = 'bold 54px sans-serif'; c.textAlign = 'center'; c.fillText('ESTAMOS BIEN', w / 2, 110); c.fillText('EN EL REFUGIO', w / 2, 180); c.fillText('LOS 33', w / 2, 255); });
const bilhete = new T.Mesh(new T.PlaneGeometry(0.62, 0.42), new T.MeshStandardMaterial({ map: bilheteTx, side: T.DoubleSide, roughness: 0.9 }));

// ── mundo 2: corte da montanha (a mina por dentro) ───────────────────────
const CO = mundo({ ceu: '#7fbce8', hemi: ['#fff2dc', '#806040', 1.15], sol: ['#fff0d8', 2.0, [4, 10, 12]], sombra: 10 });
const CW = 6.4, CH = 22;
const rochaTx = texCanvas(512, 1200, (c, w, h) => { const cs = ['#c98a52', '#b47444', '#9a6038', '#a86a3e', '#8a5432', '#7a4a2e', '#6a3e28'];
  let y = 0, k = 0; while (y < h) { const hh = 60 + hash(k) * 140; c.fillStyle = cs[k % cs.length]; c.beginPath(); c.moveTo(0, y);
    for (let x = 0; x <= w; x += 32) c.lineTo(x, y + 12 * Math.sin(x * 0.02 + k)); c.lineTo(w, y + hh + 20); c.lineTo(0, y + hh + 20); c.fill(); y += hh; k++; }
  for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(40,20,10,${0.15 + hash(i) * 0.2})`; c.beginPath(); c.arc(hash(i + 1) * w, hash(i + 2) * h, 2 + hash(i + 3) * 6, 0, 7); c.fill(); } });
add(new T.BoxGeometry(CW, CH, 4), [M('#7a4a2e'), M('#7a4a2e'), M('#d9a86a'), M('#5a3a22'), M('#fff', { map: rochaTx, roughness: 1 }), M('#7a4a2e')], [0, -CH / 2, 0], [1, 1, 1], [0, 0, 0], CO.s);
add(new T.PlaneGeometry(80, 80), M('#d9a86a', { roughness: 1 }), [0, 0.001, -22], [1, 1, 1], [-Math.PI / 2, 0, 0], CO.s);
O.morros(CO.s, [[-12, -20, 10, 5], [10, -25, 12, 6]]);
const bocaP = O.bocaMina(CO.s, [-2.2, 0, 0.6], 0.22);
const TUN = [[-2.2, -0.2], [1.8, -2.2], [-1.8, -4.4], [2.0, -6.6], [-1.8, -8.8], [1.6, -11], [-1.2, -12.6], [1.6, -13.6]];
const tunel = add(new T.TubeGeometry(new T.CatmullRomCurve3(TUN.map(([x, y]) => new T.Vector3(x, y, 2))), 200, 0.16, 8), new T.MeshBasicMaterial({ color: '#1c120c' }), [0, 0, 0], [1, 1, 1], [0, 0, 0], CO.s);
const refugio = add(RB(1.0, 0.55, 0.1, 0.05), new T.MeshBasicMaterial({ color: '#ffb048' }), [1.7, -13.65, 2.03], [1, 1, 1], [0, 0, 0], CO.s);
const pontinhos = []; for (let k = 0; k < 6; k++) pontinhos.push(add(SPH(0.05, 8, 6), new T.MeshBasicMaterial({ color: '#3a2010' }), [1.35 + k * 0.14, -13.75, 2.1], [1, 1.6, 1], [0, 0, 0], CO.s));
const tampa = add(new T.DodecahedronGeometry(0.5), M('#5a3a22', { roughness: 1 }), [-1.8, -8.8, 2.1], [1.3, 0.8, 0.5], [0, 0, 0], CO.s);
const brocaC = add(new T.CylinderGeometry(0.05, 0.05, 1, 8), new T.MeshBasicMaterial({ color: '#d8d8d8' }), [0.5, 0, 2.15], [1, 1, 1], [0, 0, 0], CO.s);
const tuboC = add(new T.CylinderGeometry(0.07, 0.07, 1, 8), new T.MeshBasicMaterial({ color: '#ffd23a' }), [0.5, 0, 2.18], [1, 1, 1], [0, 0, 0], CO.s);

// ── mundo 3: o túnel desabando ───────────────────────────────────────────
const TU = mundo({ ceu: '#000000', hemi: ['#ffe8c8', '#3a2a1a', 0.35], sol: ['#ffd8a0', 0.5, [0, 6, 4]], sombra: 6 });
const rochaT = texCanvas(512, 512, (c, w, h) => { c.fillStyle = '#6a4a32'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { c.fillStyle = ['#5a3e28', '#7a5a3e', '#4a3220', '#8a6a48'][i % 4]; c.beginPath(); c.arc(hash(i) * w, hash(i + 5) * h, 3 + hash(i + 9) * 12, 0, 7); c.fill(); } });
rochaT.wrapS = rochaT.wrapT = T.RepeatWrapping; rochaT.repeat.set(4, 6);
add(new T.CylinderGeometry(2.2, 2.2, 30, 24, 1, true), M('#fff', { map: rochaT, side: T.BackSide, roughness: 1 }), [0, 1.2, -10], [1, 1, 1], [Math.PI / 2, 0, 0], TU.s).castShadow = false;
add(new T.PlaneGeometry(3.8, 30), M('#4a3624', { roughness: 1 }), [0, 0, -10], [1, 1, 1], [-Math.PI / 2, 0, 0], TU.s);
const lampadas = []; for (let z = 2; z > -22; z -= 4) { const l = new T.PointLight('#ffcf80', 4, 7, 1.6); l.position.set(0, 2.9, z); TU.s.add(l); lampadas.push(l);
  add(SPH(0.09, 10, 8), new T.MeshBasicMaterial({ color: '#fff0c0' }), [0, 3.05, z], [1, 1, 1], [0, 0, 0], TU.s).castShadow = false; }
const laje = add(new T.DodecahedronGeometry(1), M('#5a3e28', { roughness: 1 }), [0, 6, -6], [2.4, 1.8, 1.2], [0.3, 0.5, 0.2], TU.s);
const cascalho = []; for (let i = 0; i < 30; i++) cascalho.push(add(new T.DodecahedronGeometry(0.12 + hash(i) * 0.25), M('#6a4a32', { roughness: 1 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], TU.s));
const poeira = []; for (let i = 0; i < 18; i++) { const m = add(SPH(1, 12, 8), new T.MeshBasicMaterial({ color: '#b09070', transparent: true, opacity: 0.25, depthWrite: false }), [0, 0, 0], [1, 1, 1], [0, 0, 0], TU.s); m.castShadow = false; poeira.push(m); }

// ── mundo 4: o refúgio ───────────────────────────────────────────────────
const RF = mundo({ ceu: '#000000', hemi: ['#ffe0b0', '#3a2a1a', 0.75], sol: ['#ffc880', 0.4, [2, 6, 4]], sombra: 6 });
const rochaR = rochaT.clone(); rochaR.repeat.set(3, 1.5); rochaR.needsUpdate = true;
add(new T.BoxGeometry(8, 3.4, 7.5), M('#fff', { map: rochaR, side: T.BackSide, roughness: 1 }), [0, 1.7, 0], [1, 1, 1], [0, 0, 0], RF.s).castShadow = false;
add(new T.PlaneGeometry(8, 7.5), M('#5a4430', { roughness: 1 }), [0, 0.005, 0], [1, 1, 1], [-Math.PI / 2, 0, 0], RF.s);
const lampR = new T.PointLight('#ffb860', 9, 9, 1.4); lampR.position.set(0, 2.8, 0); RF.s.add(lampR);
const bulbo = add(SPH(0.12, 12, 8), new T.MeshBasicMaterial({ color: '#ffe0a0' }), [0, 2.95, 0], [1, 1, 1], [0, 0, 0], RF.s); bulbo.castShadow = false;
add(new T.CylinderGeometry(0.01, 0.01, 0.5, 4), M('#222'), [0, 3.2, 0], [1, 1, 1], [0, 0, 0], RF.s);
// bancos em U e mineiros sentados (de frente para o centro)
const LUG = [[-1.75, -1.5, 0.75], [-2.0, 0.0, 1.4], [-1.9, 1.4, 1.9], [-1.05, -2.6, 0.12], [1.05, -2.6, -0.12], [1.75, -1.5, -0.75], [2.0, 0.0, -1.4], [1.9, 1.4, -1.9]];
for (const [x, z, ry] of LUG) { const b = grupo(RF.s, [x, 0, z]); b.rotation.y = ry; add(RB(1.0, 0.45, 0.5, 0.04), M('#7a5434', { roughness: 0.9 }), [0, 0.225, -0.12], [1, 1, 1], [0, 0, 0], b); }
add(RB(0.6, 0.5, 0.4, 0.03), M('#3a5a8a'), [3.2, 0.25, -3.2], [1, 1, 1], [0, 0.4, 0], RF.s);
add(new T.CylinderGeometry(0.25, 0.25, 0.7, 16), M('#3a6aa0', { roughness: 0.4 }), [-3.3, 0.35, -3.1], [1, 1, 1], [0, 0, 0], RF.s);

// ── tomadas ──────────────────────────────────────────────────────────────
const todos = [ze, ...mineiros, operario, ...familia];
function limpa() {
  for (const x of todos) vis(x.raiz, false);
  for (const o of [caps, cabo, furo, caixote, bilhete, povoFesta.g, povoCamp.g, ...barracas]) vis(o, false);
  confete(0, [0, -99, 0], 0);
}
const zeFala = (t, x = 0, z = 0, ry = 0, pose) => { poe(ze.raiz, DE.s); vis(ze.raiz, true); ze.raiz.position.set(x, 0, z); ze.raiz.rotation.set(0, ry, 0);
  ze.pose(pose || POSES.falando(t)); ze.rosto(t, { boca: fala(t) }); };
const sentaMineiros = (t, poseFn) => mineiros.forEach((m, i) => { const [x, z, ry] = LUG[i]; poe(m.raiz, RF.s); vis(m.raiz, true);
  m.raiz.position.set(x, -0.33, z); m.raiz.rotation.set(0, ry, 0); m.pose(poseFn(i)); m.rosto(t, { semente: i + 1, respira: 1.4 }); });
const aquece = (t) => { bands.forEach((b, i) => b.tremula(t + i)); sonda.g.children.forEach(() => {}); };
function quadro(t) {
  limpa(); aquece(t); resgate.roda.rotation.z = 0;
  // 0) GANCHO: Seu Zé na porta da mina
  if (t < E.w_chile) {
    zeFala(t, 0, 0, 0, mix(POSES.aceno(t), POSES.falando(t), io(seg(t, 1.9, 2.6))));
    const k = oc(seg(t, 0, 7.2));
    return { mundo: DE.s, cam: [lerp(1.5, -0.4, k), lerp(2.3, 1.8, k), lerp(10, 6.6, k)], olha: [0, 1.7, 0], fov: 36 };
  }
  // 1) a mina por dentro: 700 metros de túnel
  if (t < E.x_desabou) {
    vis(tampa, false); vis(brocaC, false); vis(tuboC, false); refugio.material.color.set('#ffb048');
    const k = io(seg(t, E.w_chile + 0.2, E.x_desabou - 0.2));
    return { mundo: CO.s, cam: [lerp(0.2, 0.6, k), lerp(3.2, -12.0, k), lerp(14, 11, k)], olha: [lerp(-0.8, 0.6, k), lerp(-1.2, -12.4, k), 2], fov: 42 };
  }
  // 2) desabou!
  if (t < E.w_abrigo) {
    const p = seg(t, E.x_desabou - 0.15, E.x_desabou + 0.5);
    laje.position.set(0, lerp(5.5, 1.6, oc(p)), -6); laje.rotation.set(0.3 + p * 0.4, 0.5, 0.2);
    cascalho.forEach((c, i) => { const q = seg(t, E.x_desabou - 0.3 + hash(i) * 0.6, E.x_desabou + 0.3 + hash(i) * 0.6);
      c.position.set((hash(i + 1) - 0.5) * 3.2, Math.max(0.12, lerp(3.4, 0.1, q * q)), -5 + (hash(i + 2) - 0.5) * 4); c.rotation.set(t * 3 + i, i, 0); });
    poeira.forEach((m, i) => { const q = seg(t, E.x_desabou + hash(i) * 0.3, E.w_abrigo); m.position.set((hash(i + 3) - 0.5) * 3, 0.5 + hash(i + 4) * 2, -5 + q * (2 + hash(i) * 3));
      m.scale.setScalar(0.2 + q * 0.8); m.material.opacity = 0.22 * Math.sin(Math.PI * Math.min(1, q * 1.3)); });
    lampadas.forEach((l, i) => (l.intensity = t > E.x_desabou ? 4 * (0.5 + 0.5 * Math.abs(Math.sin(t * 17 + i))) : 4));
    const ch = chacoalha(t, 0.25 * seg(t, E.x_desabou - 0.1, E.x_desabou + 0.1) * (1 - seg(t, E.x_desabou + 0.8, E.w_abrigo)));
    return { mundo: TU.s, cam: [0.3 + ch[0], 1.5 + ch[1], 2.5], olha: [0, 1.3, -6], fov: 52 };
  }
  // 3) o abrigo: pequeno, quente e escuro
  if (t < E.w_l1) {
    const escuro = seg(t, E.t_escuro - 0.3, E.t_escuro + 0.3);
    lampR.intensity = lerp(9, 3.5, escuro) * (1 - 0.15 * Math.abs(Math.sin(t * 13))); bulbo.material.color.set(escuro > 0.5 ? '#a07040' : '#ffe0a0');
    sentaMineiros(t, (i) => ({ ...POSES.sentado(), oL: [-0.3, -0.9], oR: [0.3, -0.9], cL: -1.4, cR: -1.4, tr: 0.25, cab: [0.25 + 0.05 * Math.sin(t + i), 0.2 * Math.sin(t * 0.5 + i), 0] }));
    const k = io(seg(t, E.w_abrigo, E.w_l1));
    return { mundo: RF.s, cam: [lerp(0.4, 0.1, k), lerp(2.1, 1.85, k), lerp(3.5, 3.3, k)], olha: [0, 0.8, -0.8], fov: 66 };
  }
  // 4) LIÇÃO 1: um líder calmo
  if (t < E.w_voto) {
    if (t < E.d_calmo) { zeFala(t, 0, 0, 0); return { mundo: DE.s, cam: [0.3, 1.75, 6.2], olha: [0, 1.65, 0], fov: 36 }; }
    lampR.intensity = 6; bulbo.material.color.set('#ffe0a0');
    sentaMineiros(t, (i) => ({ ...POSES.sentado(), oL: [-0.2, -0.6], oR: [0.2, -0.6], cL: -1.2, cR: -1.2, cab: [0.05, 0, 0] }));
    lider.raiz.position.set(0, 0, -0.3); lider.raiz.rotation.set(0, 0, 0); lider.pose(POSES.falando(t)); lider.rosto(t, { boca: 0.5 * Math.max(0, Math.sin(t * 11)) * (Math.sin(t * 2) > -0.3 ? 1 : 0), semente: 1 });
    const k = io(seg(t, E.d_calmo, E.w_voto));
    return { mundo: RF.s, cam: [lerp(-0.4, 0.4, k), 1.75, lerp(3.5, 3.3, k)], olha: [0, 1.2, -0.6], fov: 64 };
  }
  // 5) tudo no voto
  if (t < E.w_l2) {
    lampR.intensity = 6;
    const sobe = seg(t, E.d_voto - 0.4, E.d_voto + 0.2);
    sentaMineiros(t, (i) => mix({ ...POSES.sentado(), oL: [-0.2, -0.6], oR: [0.2, -0.6], cL: -1.2, cR: -1.2 }, { ...POSES.sentado(), oL: [-0.2, -0.6], cL: -1.2, oR: [0.25, -2.9 + 0.1 * Math.sin(t * 5 + i)], cR: -0.15, pR: -1.2 }, seg(sobe, i * 0.05, 0.6 + i * 0.05)));
    lider.raiz.position.set(0, -0.33, -2.55); lider.raiz.rotation.set(0, 0, 0);
    const k = io(seg(t, E.w_voto, E.w_l2));
    return { mundo: RF.s, cam: [lerp(0.6, -0.5, k), lerp(2.5, 2.3, k), 3.5], olha: [0, 0.9, -0.6], fov: 66 };
  }
  // 6) LIÇÃO 2: dividir a comida (Seu Zé e o caixote)
  if (t < E.w_familias) {
    zeFala(t, -0.35, 0, 0.3, t > E.d_comida - 0.3 ? mix(POSES.falando(t), { ...POSES.aponta(t), oR: [0.35, -1.0], cR: -0.4, cab: [0.1, -0.4, 0] }, 0.85) : POSES.falando(t));
    vis(caixote, true);
    const p = seg(t, E.d_comida, E.d_comida + 1.2);
    biscoitos.forEach((b, i) => { const k = 1 - 0.55 * ob(seg(p, i * 0.1, 0.5 + i * 0.1)); b.scale.set(k, 1, k); b.position.y = 0.715 + 0.08 * Math.sin(Math.PI * seg(p, i * 0.1, 0.5 + i * 0.1)); });
    const k = io(seg(t, E.w_l2, E.w_familias));
    return { mundo: DE.s, cam: [lerp(0.5, 0.7, k), lerp(1.9, 2.1, k), lerp(8.2, 7.6, k)], olha: [0.45, 1.35, 0.4], fov: 38 };
  }
  // 7) lá em cima, as famílias acampadas
  if (t < E.w_broca) {
    vis(povoCamp.g, true); povoCamp.pula(t, 0.12);
    barracas.forEach((b, i) => { vis(b, true); const s = ob(seg(t, E.t_barracas - 0.6 + i * 0.07, E.t_barracas - 0.2 + i * 0.07)); b.scale.setScalar(Math.max(0.001, s) * (1.2 + hash(i + 7) * 0.4)); });
    familia.forEach((f, i) => { poe(f.raiz, DE.s); vis(f.raiz, true); f.raiz.position.set(-1.6 + i * 1.1, 0, 9.0 + (i % 2) * 0.3); f.raiz.rotation.set(0, Math.PI - 0.5 + i * 0.3, 0);
      f.pose(i === 2 ? { ...POSES.parado(t, i), oR: [0.6, -0.3] } : { ...POSES.parado(t, i), oL: [-0.35, -0.5], cL: -1.6, oR: [0.35, -0.5], cR: -1.6 }); f.rosto(t, { semente: i }); });
    const k = io(seg(t, E.w_familias, E.w_broca));
    return { mundo: DE.s, cam: [lerp(-3, 2, k), lerp(4.2, 3.6, k), lerp(34, 31, k)], olha: [0, 1.2, lerp(12, 9, k)], fov: 40 };
  }
  // 8) máquinas furando a rocha: ninguém sabia se estavam vivos
  if (t < E.w_bilhete) {
    const tcorte = E.x_ninguem - 0.4;
    if (t < tcorte) { cano.rotation.y = t * 9; cano.parent.children.forEach((c) => { if (c.userData.gira) c.rotation.y = t * 9; });
      return { mundo: DE.s, cam: [lerp(13.5, 12.5, seg(t, E.w_broca, tcorte)), 2.4, 4.5], olha: [7, 3.2, -5], fov: 44 }; }
    vis(tampa, true); vis(brocaC, true); vis(tuboC, false); refugio.material.color.set('#7a4a20');
    const d = lerp(0.2, 12.9, io(seg(t, tcorte, E.w_bilhete + 0.4))); brocaC.scale.y = d; brocaC.position.y = -d / 2;
    return { mundo: CO.s, cam: [0.6, lerp(-6, -10, seg(t, tcorte, E.w_bilhete)), 12], olha: [0.6, lerp(-6.5, -10.5, seg(t, tcorte, E.w_bilhete)), 2], fov: 46 };
  }
  // 9) dezessete dias depois: o bilhete
  if (t < E.w_l3) {
    cano.rotation.y = 0;
    poe(operario.raiz, DE.s); vis(operario.raiz, true); operario.raiz.position.set(5.2, 0, -2.8); operario.raiz.rotation.set(0, -0.35, 0);
    poe(bilhete, operario.J.punhoR); vis(bilhete, true); bilhete.position.set(0, -0.28, 0.12); bilhete.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
    const ergue = seg(t, E.d_bilhete - 0.9, E.d_bilhete);
    operario.pose(mix({ ...POSES.parado(t), oR: [0.3, -0.9], cR: -0.8, pR: 0 }, { oL: [-2.5, -0.2 + 0.2 * Math.sin(t * 9)], cL: -0.3, oR: [0.15, -1.45], cR: -0.35, pR: 0, cab: [-0.1, 0, 0] }, ergue));
    operario.rosto(t, { boca: ergue * 0.7, medo: 0.3 * ergue, semente: 3 });
    vis(povoFesta.g, t > E.d_bilhete + 0.4); povoFesta.pula(t, seg(t, E.d_bilhete + 0.4, E.d_bilhete + 1.2));
    const k = io(seg(t, E.d_bilhete - 1.0, E.d_bilhete + 0.2)), kk = io(seg(t, E.d_bilhete + 1.4, E.w_l3));
    const cp = [lerp(lerp(10, 7.2, k), 3.0, kk), lerp(lerp(2.6, 2.1, k), 3.4, kk), lerp(lerp(4.0, 1.6, k), 7.5, kk)];
    operario.raiz.updateMatrixWorld(true); const alvo = new T.Vector3(...cp); bilhete.lookAt(alvo);
    return { mundo: DE.s, cam: cp, olha: [lerp(5.1, -2.5, kk), lerp(lerp(1.7, 2.1, k), 1.4, kk), lerp(-2.7, -4.5, kk)], fov: lerp(40, 46, kk) };
  }
  // 10) LIÇÃO 3: não perder a esperança (pelo furo desceram comida, água e cartas)
  if (t < E.w_fenix) {
    zeFala(t, -0.5, 0, 0.25, t > E.d_esperanca - 0.3 ? mix(POSES.falando(t), { ...POSES.aponta(t), oR: [0.45, -0.9], cR: -0.3, cab: [0.25, -0.45, 0] }, 0.85) : POSES.falando(t));
    vis(furo, true);
    pombas.forEach((g, k) => { const q = seg(t, E.d_esperanca - 0.6 + k * 0.9, E.d_esperanca + 0.6 + k * 0.9); g.position.set(0, lerp(1.6, -1.2, io(q)), 0); g.visible = q > 0 && q < 1; });
    icones.forEach((g, k) => { const q = seg(t, E.d_esperanca - 0.9 + k * 0.9, E.d_esperanca + 0.1 + k * 0.9); g.position.set(0.0, 1.9 + 0.1 * Math.sin(t * 3), 0); g.scale.setScalar(ob(Math.min(1, q * 2)) * (1 - seg(q, 0.7, 1)) + 0.0001); g.rotation.y = t * 2; });
    const k = io(seg(t, E.w_l3, E.w_fenix));
    return { mundo: DE.s, cam: [lerp(0.6, 0.4, k), lerp(2.1, 2.3, k), lerp(8.2, 7.6, k)], olha: [0.35, 1.35, 0.3], fov: 38 };
  }
  // 11) a cápsula Fênix sobe, um por um
  if (t < E.w_festa) {
    const sob = io(seg(t, E.w_fenix + 0.3, E.d_fenix + 0.6)), y = lerp(-3.2, 0.35, sob);
    vis(caps, true); caps.position.set(BX, y, BZ); caps.rotation.y = t * 0.3; resgate.roda.rotation.z = -t * 3 * (sob < 1 ? 1 : 0);
    vis(cabo, true); cabo.position.set(BX, (y + 2.9 + 7.8) / 2, BZ); cabo.scale.y = Math.max(0.01, 7.8 - y - 2.9);
    const m = mineiros[3]; poe(m.raiz, caps); vis(m.raiz, true); m.raiz.position.set(0, 0.12, 0); m.raiz.rotation.set(0, -t * 0.3 + 0.4, 0);
    m.pose({ ...POSES.parado(t), oL: [-0.15, -0.3], oR: [0.15, -0.3], cL: -0.9, cR: -0.9 }); m.rosto(t, { semente: 4, boca: t > E.d_fenix + 0.5 ? 0.6 : 0 });
    vis(povoFesta.g, true); povoFesta.pula(t, 0.15 + 0.85 * seg(t, E.d_fenix + 0.3, E.d_fenix + 1));
    const k = io(seg(t, E.w_fenix, E.w_festa));
    return { mundo: DE.s, cam: [lerp(BX + 4.5, BX + 5.0, k), lerp(1.8, 2.8, k), lerp(BZ + 8.5, BZ + 10, k)], olha: [BX, lerp(0.8, 1.7, k), BZ], fov: 40 };
  }
  // 12) o Chile inteiro comemorou
  if (t < E.w_fim) {
    vis(caps, true); caps.position.set(BX, 0.35, BZ); vis(cabo, true); cabo.position.set(BX, (0.35 + 2.9 + 7.8) / 2, BZ); cabo.scale.y = 7.8 - 0.35 - 2.9;
    const m = mineiros[3]; poe(m.raiz, DE.s); vis(m.raiz, true); m.raiz.position.set(BX + 1.6, 0, BZ + 1.6); m.raiz.rotation.set(0, 0.5, 0);
    m.pose(POSES.bracos_cima(t)); m.rosto(t, { semente: 4, boca: 0.6 });
    familia.slice(0, 2).forEach((f, i) => { poe(f.raiz, DE.s); vis(f.raiz, true); f.raiz.position.set(BX + 3.3 + i * 1.5, 0, BZ + 2.0 + i * 0.6); f.raiz.rotation.set(0, -0.9, 0); f.pose(POSES.bracos_cima(t + i)); f.rosto(t, { semente: i, boca: 0.5 }); });
    vis(povoFesta.g, true); povoFesta.pula(t, 1); confete(t, [BX + 2, 0, BZ + 2], 1);
    const k = io(seg(t, E.w_festa, E.w_fim));
    return { mundo: DE.s, cam: [lerp(BX + 6, BX + 5, k), lerp(2.0, 2.4, k), lerp(BZ + 9, BZ + 8.2, k)], olha: [BX + 2.0, 1.5, BZ + 1.0], fov: 42 };
  }
  // 13) FECHO: Seu Zé acenando, com o povo em festa atrás
  vis(povoFesta.g, true); povoFesta.pula(t, 0.8); confete(t, [0, 0, -1], 1);
  zeFala(t, 0, 0, 0, t > E.w_fim + 0.6 ? mix(POSES.falando(t), POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9)) : POSES.falando(t));
  const k = io(seg(t, E.w_fim, E.w_fim + 0.6));
  return { mundo: DE.s, cam: [0, lerp(1.8, 2.5, k), lerp(6.2, 5.3, k)], olha: [0, lerp(1.6, 3.95, k), 0], fov: 36 };
}

const prof = (t) => seg(t, E.w_chile + 0.2, E.x_desabou - 0.2);
roda({
  quadro,
  destaque: /\d|mil|trinta|setecentos|vivos|desabou|líder|calm|voto|comida|esperança|fênix|bilhete|dezessete|sessenta|chile|segue|curte|lição/i,
  textos: {
    titulo: [0.25, E.d_vivos - 0.05, 'PRESOS A<br><i>700 METROS</i><small>e todos saíram vivos</small>'],
    chips: [[E.d_vivos - 0.05, E.w_chile, '<b>33</b>TODOS VIVOS'], [E.w_chile + 0.1, E.x_desabou - 0.1, '<b>!</b>ATACAMA, CHILE · 2010'], [E.x_desabou - 0.05, E.w_abrigo, '<b>!</b>DESABOU!'],
      [E.w_abrigo + 0.1, E.w_l1, '<b>!</b>ABRIGO QUENTE E ESCURO'], [E.w_l1 + 0.05, E.w_voto, '<b>1</b>LIÇÃO: UM LÍDER CALMO'], [E.w_voto + 0.05, E.w_l2, '<b>✓</b>TUDO NO VOTO'],
      [E.w_l2 + 0.05, E.w_familias, '<b>2</b>LIÇÃO: DIVIDIR A COMIDA'], [E.w_familias + 0.05, E.w_broca, '<b>♥</b>FAMÍLIAS NA PORTA DA MINA'], [E.w_broca + 0.05, E.w_bilhete, '<b>?</b>ESTÃO VIVOS?'],
      [E.d_bilhete - 0.05, E.w_l3, '<b>17</b>"ESTAMOS BEM NO REFÚGIO, OS 33"'], [E.w_l3 + 0.05, E.w_fenix, '<b>3</b>LIÇÃO: NÃO PERDER A ESPERANÇA'], [E.d_fenix - 0.1, E.w_festa, '<b>69</b>CÁPSULA FÊNIX']],
    medidores: [[E.w_chile + 0.2, E.x_desabou, 'PROFUNDIDADE', prof, (t) => Math.round(700 * prof(t)) + ' m'],
      [E.d_fenix + 0.2, E.w_festa, 'RESGATADOS', (t) => (1 + Math.floor(32 * seg(t, E.d_fenix + 0.4, E.w_festa - 0.2))) / 33, (t) => (1 + Math.floor(32 * seg(t, E.d_fenix + 0.4, E.w_festa - 0.2))) + ' de 33']],
    grandes: [[E.d_festa - 0.6, E.w_fim, () => '33<small>todos vivos!</small>']],
    baloes: [[E.d_calmo + 0.3, E.w_voto - 0.1, 'Calma, pessoal!', () => lider.cab]],
    flash: [E.x_desabou],
  },
});

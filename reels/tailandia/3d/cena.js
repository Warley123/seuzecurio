// Relato 3D: os meninos da caverna Tham Luang (Tailândia, 2018).
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda, v3, texCanvas } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';
import * as O from '/motor3d/objetos.js';

const vis = (o, v) => { o.visible = v; };
const poe = (obj, pai) => { if (obj.parent !== pai) pai.add(obj); };
const MB = (c, o = {}) => new T.MeshBasicMaterial({ color: c, ...o });
const dummy = new T.Group();
const PEL = ['#e8b48e', '#d8a07a', '#f0c4a0', '#c98a64', '#e0a882'], CABS = ['#15100c', '#2a1c12', '#3a2a1a', '#15100c', '#241812'];

// ── personagens ──────────────────────────────────────────────────────────
const CAM = ['#e8c23a', '#d83a3a', '#e8c23a', '#d83a3a'];
const menino = (i) => pessoa(dummy, { pele: PEL[i % 5], camisa: CAM[i % 4], calca: '#2a3a7a', sapato: '#f2f2ee', barriga: 0.15 + 0.1 * (i % 3), escala: 0.62 + 0.03 * (i % 3),
  cabelo: { estilo: 'curto', cor: CABS[i % 5] } });
const meninos = []; for (let i = 0; i < 12; i++) meninos.push(menino(i));
const treinador = pessoa(dummy, { pele: '#d8a07a', camisa: '#e8892a', calca: '#2a2a30', sapato: '#2a2018', barriga: 0.2, escala: 0.85, cabelo: { estilo: 'curto', cor: '#15100c' } });
const todosGrupo = [...meninos, treinador]; // os treze
const mergulhador = (i) => { const p = pessoa(dummy, { pele: PEL[(i + 2) % 5], camisa: '#1f2630', calca: '#1f2630', sapato: '#1a1a1a', barriga: 0.3, escala: 0.85, cabelo: { estilo: 'curto', cor: i ? '#8a6a3a' : '#5a4a3a' }, capacete: '#e8c23a' });
  const cil = add(new T.CylinderGeometry(0.16, 0.16, 0.8, 16), M('#c8d0d6', { metalness: 0.5, roughness: 0.3 }), [0, 0.45, -0.42], [1, 1, 1], [0, 0, 0], p.J.tronco);
  add(new T.CylinderGeometry(0.17, 0.17, 0.12, 16), M('#e8c23a'), [0, 0.88, -0.42], [1, 1, 1], [0, 0, 0], p.J.tronco);
  const mask = add(RB(0.5, 0.2, 0.12, 0.05), M('#9ad0e8', { roughness: 0.1, transparent: true, opacity: 0.8 }), [0, 0.02, 0.36], [1, 1, 1], [0, 0, 0], p.cab); return p; };
const mergs = [mergulhador(0), mergulhador(1), mergulhador(0), mergulhador(1)];
const maskMenino = (p) => { const m = add(RB(0.34, 0.15, 0.1, 0.04), M('#9ad0e8', { roughness: 0.1, transparent: true, opacity: 0.85 }), [0, 0.03, 0.33], [1, 1, 1], [0, 0, 0], p.cab); m.visible = false; return m; };
const maskM = [maskMenino(meninos[3]), maskMenino(meninos[5]), maskMenino(meninos[8]), maskMenino(meninos[1])];
const COR = ['#2e7d32', '#1f77b4', '#e8892a', '#8e44ad', '#c0392b', '#f1c40f', '#16a085', '#2c3e50', '#d35400', '#7f8c8d'];
const equipe = []; for (let i = 0; i < 9; i++) equipe.push(pessoa(dummy, { pele: PEL[i % 5], camisa: i % 3 === 0 ? '#5a6a3a' : COR[i], calca: i % 3 === 0 ? '#4a5a30' : '#3a3a40', sapato: '#2a2018', barriga: 0.2 + 0.1 * (i % 3), escala: 0.85,
  cabelo: { estilo: 'curto', cor: CABS[i % 5] }, bone: i % 3 === 0 ? '#4a5a30' : (i % 3 === 1 ? '#2a2f3a' : undefined) }));
const ze = pessoa(dummy, { ze: true, camisa: '#b4562a', escala: 0.9 });
const todos = [...todosGrupo, ...mergs, ...equipe, ze];

// ── mundo 1: sala do Seu Zé ──────────────────────────────────────────────
const KS = mundo({ ceu: '#d8c8a6', hemi: ['#fff6e4', '#8a7a60', 1.1], sol: ['#fff1d6', 1.8, [4, 9, 8]], sombra: 7 });
const S = KS.s;
add(new T.PlaneGeometry(26, 14), M('#d6b98a'), [0, 0, 2], [1, 1, 1], [-Math.PI / 2, 0, 0], S);
add(new T.BoxGeometry(26, 12, 0.2), M('#b9d4c8'), [0, 6, -1.6], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(26, 0.2, 0.26), M('#8a6440'), [0, 0.1, -1.45], [1, 1, 1], [0, 0, 0], S);
const lanterna = grupo(S, [-2.3, 0, -0.6]); add(new T.CylinderGeometry(0.4, 0.45, 0.2, 20), M('#444'), [0, 0.1, 0], [1, 1, 1], [0, 0, 0], lanterna);
add(new T.CylinderGeometry(0.34, 0.34, 0.9, 20), M('#ffe9a0', { emissive: '#ffcc50', emissiveIntensity: 0.6, transparent: true, opacity: 0.9 }), [0, 0.65, 0], [1, 1, 1], [0, 0, 0], lanterna);
add(new T.CylinderGeometry(0.4, 0.34, 0.14, 20), M('#444'), [0, 1.17, 0], [1, 1, 1], [0, 0, 0], lanterna);
add(new T.TorusGeometry(0.22, 0.03, 8, 20, Math.PI), M('#444'), [0, 1.24, 0], [1, 1, 1], [0, 0, 0], lanterna);
const bola = add(SPH(0.32, 20, 14), M('#f4f4f0'), [2.7, 0.32, 0.3], [1, 1, 1], [0, 0, 0], S);

// ── mundo 2: lá fora (morro, entrada da caverna, acampamento) ────────────
const KO = mundo({ ceu: '#8aa8bf', nevoa: ['#9fb8c8', 24, 80], hemi: ['#eaf2f8', '#4a6a3a', 1.0], sol: ['#fff4e0', 1.5, [5, 9, 7]], sombra: 12 });
const OU = KO.s;
const grama = add(new T.PlaneGeometry(120, 90), M('#4f8a3a', { roughness: 1 }), [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0], OU);
const morro = add(SPH(1, 40, 20), M('#5f7f4a', { roughness: 1 }), [0, 0, -12], [13, 7, 8], [0, 0, 0], OU);
const rochaB = add(SPH(1, 32, 16), M('#8a8478', { roughness: 1 }), [0, 0, -5.5], [3.4, 2.6, 2.6], [0, 0, 0], OU);
const bocaEnt = add(new T.CircleGeometry(1, 32, 0, Math.PI), MB('#0c0a08'), [0, 0.02, -3.0], [1.5, 1.9, 1], [0, 0, 0], OU);
for (let i = 0; i < 26; i++) { const x = (hash(i) - 0.5) * 44, z = -6 - hash(i + 3) * 16; if (Math.abs(x) < 4.5) continue; const h = 2.5 + hash(i + 7) * 3;
  add(new T.CylinderGeometry(0.15, 0.2, h * 0.5, 8), M('#5a3a22'), [x, h * 0.25, z], [1, 1, 1], [0, 0, 0], OU); add(new T.ConeGeometry(1.1 + hash(i) * 0.5, h, 10), M('#2f6a2a', { roughness: 1 }), [x, h * 0.9, z], [1, 1, 1], [0, 0, 0], OU); }
const chuvaO = []; for (let i = 0; i < 140; i++) chuvaO.push(add(new T.BoxGeometry(0.02, 0.7, 0.02), MB('#d8e8f4', { transparent: true, opacity: 0.7 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], OU));
const enchente = add(new T.PlaneGeometry(14, 14), M('#6a8a98', { roughness: 0.2, transparent: true, opacity: 0.88 }), [0, 0.05, 2], [1, 1, 1], [-Math.PI / 2, 0, 0], OU);
const tendasO = [O.barraca(OU, [-5.2, 0, 0.5], '#e0a83a', 1.6, 0.3), O.barraca(OU, [5.4, 0, -0.5], '#3a7ad0', 1.6, -0.3), O.barraca(OU, [-6.5, 0, -3.5], '#c0503a', 1.5, 0.5)];
const bomba = grupo(OU, [-3.2, 0, 2.0]); add(RB(1.3, 0.8, 0.9, 0.08), M('#e8c23a'), [0, 0.4, 0], [1, 1, 1], [0, 0, 0], bomba); add(new T.CylinderGeometry(0.12, 0.12, 1.2, 12), M('#222'), [0.2, 1.3, 0], [1, 1, 1], [0, 0, 0], bomba);
const mangueira = add(new T.TubeGeometry(new T.CatmullRomCurve3([v3(-3.2, 0.6, 2.0), v3(-2.2, 0.9, 1.0), v3(-1.0, 0.1, -0.5), v3(-0.3, 0.1, -2.6)]), 24, 0.09, 8), M('#e08a1a'), [0, 0, 0], [1, 1, 1], [0, 0, 0], OU);
const jato = []; for (let i = 0; i < 24; i++) jato.push(add(SPH(0.07, 6, 5), MB('#a8d8f0', { transparent: true, opacity: 0.85 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], OU));
// bandeiras de vários países (listras)
function bandeira(par, x, z, c1, c2, c3) { const g = grupo(par, [x, 0, z]); add(new T.CylinderGeometry(0.04, 0.04, 3.2, 8), M('#ddd'), [0, 1.6, 0], [1, 1, 1], [0, 0, 0], g);
  const tx = texCanvas(120, 80, (c, w, h) => { c.fillStyle = c1; c.fillRect(0, 0, w, h / 3); c.fillStyle = c2; c.fillRect(0, h / 3, w, h / 3 + 1); c.fillStyle = c3; c.fillRect(0, 2 * h / 3, w, h / 3 + 1); });
  const f = add(new T.PlaneGeometry(1.2, 0.8), new T.MeshBasicMaterial({ map: tx, side: T.DoubleSide }), [0.64, 2.8, 0], [1, 1, 1], [0, 0, 0], g); return { g, f }; }
const bandeiras = [bandeira(OU, -4.4, -2.0, '#c8102e', '#ffffff', '#c8102e'), bandeira(OU, -2.6, -4.0, '#1f4aa8', '#ffffff', '#d52b1e'), bandeira(OU, 2.6, -4.0, '#2e8b3a', '#ffffff', '#d52b1e'), bandeira(OU, 4.4, -2.0, '#e8c23a', '#1f4aa8', '#e8c23a'),
  bandeira(OU, 0, -6.4, '#d52b1e', '#ffffff', '#2a3a8a')];
const confete = O.confete(OU, { n: 300, area: 9, alt: 7 });
const luzSol = new T.DirectionalLight('#fff4d0', 0); OU.add(luzSol);

// ── mundo 3: dentro da caverna ───────────────────────────────────────────
const KC = mundo({ ceu: '#0a0806', nevoa: ['#0a0806', 8, 30], hemi: ['#b8a48c', '#4a3c30', 1.7], sol: ['#ffe0b0', 0.0, [2, 6, 8]], sombra: 8 });
const CV = KC.s;
const ROCHA = M('#5a4e44', { roughness: 1 }), ROCHA2 = M('#403630', { roughness: 1 });
add(new T.PlaneGeometry(14, 44), ROCHA2, [0, 0, 6], [1, 1, 1], [-Math.PI / 2, 0, 0], CV);
add(new T.PlaneGeometry(14, 44), ROCHA2, [0, 6.5, 6], [1, 1, 1], [Math.PI / 2, 0, 0], CV);
for (const s of [-1, 1]) { for (let i = 0; i < 10; i++) add(new T.DodecahedronGeometry(2.4 + hash(i + s) * 1.3), ROCHA, [s * (4.6 + hash(i + 4) * 0.8), 1.5 + hash(i + 9) * 2.8, -8 + i * 3.4], [1, 1.4, 1.2], [hash(i), hash(i + 5), 0], CV); }
add(new T.PlaneGeometry(14, 14), ROCHA, [0, 3, -9.5], [1, 1, 1], [0, 0, 0], CV);
for (let i = 0; i < 16; i++) { const x = (hash(i) - 0.5) * 8, z = -7 + hash(i + 3) * 18, h = 0.7 + hash(i + 6) * 1.3; add(new T.ConeGeometry(0.18 + hash(i + 2) * 0.12, h, 8), ROCHA, [x, 6.3 - h / 2, z], [1, 1, 1], [Math.PI, 0, 0], CV); }
const ledge = RB(7.2, 0.6, 3.6, 0.15); const saliencia = add(ledge, M('#6a5c50', { roughness: 1 }), [0, 0.3, -3.6], [1, 1, 1], [0, 0, 0], CV);
const agC = add(new T.PlaneGeometry(14, 40, 20, 20), M('#2a4a5a', { roughness: 0.6, metalness: 0.0, transparent: true, opacity: 0.9 }), [0, 0.1, 8], [1, 1, 1], [-Math.PI / 2, 0, 0], CV);
const agBase = Float32Array.from(agC.geometry.attributes.position.array);
function ondulaAg(t) { const p = agC.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.04 * Math.sin(agBase[i * 3] * 1.3 + t * 1.6) * Math.sin(agBase[i * 3 + 1] * 0.9 + t * 1.2)); p.needsUpdate = true; agC.geometry.computeVertexNormals(); }
const luzC = new T.PointLight('#ffc070', 30, 22, 1.2); luzC.position.set(0, 3.0, -1.0); CV.add(luzC);
const luzC2 = new T.PointLight('#8ab0d0', 8, 20, 1.2); luzC2.position.set(0, 4, 6); CV.add(luzC2);
const lampLamp = add(SPH(0.12, 10, 8), MB('#fff0b0'), [0, 0, 0], [1, 1, 1], [0, 0, 0], CV);
const entrada = add(new T.CircleGeometry(3.4, 40), MB('#d8e4ec'), [0, 2.6, 18], [1, 1.1, 1], [0, Math.PI, 0], CV);
const chuvaC = []; for (let i = 0; i < 110; i++) chuvaC.push(add(new T.BoxGeometry(0.025, 0.9, 0.025), MB('#9fb4c4', { transparent: true, opacity: 0.75 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], CV));
const gotas = []; for (let i = 0; i < 3; i++) gotas.push(add(SPH(0.07, 8, 6), MB('#a8d8f0'), [0, 0, 0], [0.8, 1.3, 0.8], [0, 0, 0], CV));
const aneis = []; for (let i = 0; i < 3; i++) aneis.push(add(new T.RingGeometry(0.9, 1.0, 32), MB('#a8d8f0', { transparent: true, opacity: 0.6, side: T.DoubleSide }), [0, 0.3, 0], [1, 1, 1], [-Math.PI / 2, 0, 0], CV));
const estal = add(new T.ConeGeometry(0.35, 1.6, 10), ROCHA, [0, 5.4, -2.2], [1, 1, 1], [Math.PI, 0, 0], CV);
const pedras = []; for (let i = 0; i < 14; i++) pedras.push(add(new T.CylinderGeometry(0.2, 0.24, 0.3, 10), M('#6a5c50', { roughness: 1 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], CV));
const bolhaA = []; for (let i = 0; i < 12; i++) bolhaA.push(add(SPH(0.06, 6, 5), MB('#cfe8f4', { transparent: true, opacity: 0.6 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], CV));
const xRed = grupo(CV, [0, 1.9, 3.2]); add(new T.BoxGeometry(2.0, 0.3, 0.1), MB('#e83a3a'), [0, 0, 0], [1, 1, 1], [0, 0, Math.PI / 4], xRed); add(new T.BoxGeometry(2.0, 0.3, 0.1), MB('#e83a3a'), [0, 0, 0], [1, 1, 1], [0, 0, -Math.PI / 4], xRed);
const auras = []; for (let i = 0; i < 3; i++) auras.push(add(new T.RingGeometry(0.9, 0.96, 40), MB('#8ad8e8', { transparent: true, opacity: 0.5, side: T.DoubleSide }), [0, 2.2, -2.8], [1, 1, 1], [0, 0, 0], CV));

// ── mundo 4: debaixo d'água ──────────────────────────────────────────────
const KU = mundo({ ceu: '#10303a', nevoa: ['#10303a', 6, 22], hemi: ['#9acae0', '#30505a', 1.8], sol: ['#cfe8f4', 0.6, [0, 6, 6]], sombra: 6 });
const UN = KU.s;
add(new T.PlaneGeometry(40, 14), ROCHA2, [0, -2.4, -1], [1, 1, 1], [-Math.PI / 2 + 0.05, 0, 0], UN);
add(new T.PlaneGeometry(40, 14), ROCHA2, [0, 3.2, -1], [1, 1, 1], [Math.PI / 2 - 0.1, 0, 0], UN);
add(new T.PlaneGeometry(40, 10), M('#34504a', { roughness: 1 }), [0, 0.4, -4.2], [1, 1, 1], [0, 0, 0], UN);
for (let i = 0; i < 12; i++) add(new T.DodecahedronGeometry(0.5 + hash(i) * 0.6), ROCHA, [-14 + i * 2.6 + hash(i + 3), -2.0 + hash(i + 5) * 0.4, -2.5 - hash(i) * 1.5], [1, 0.8, 1], [hash(i), hash(i + 2), 0], UN);
const corda = add(new T.CylinderGeometry(0.035, 0.035, 40, 6), M('#e8a020'), [0, -0.2, 0.5], [1, 1, 1], [0, 0, Math.PI / 2], UN);
const luzU = new T.PointLight('#e8f4ff', 40, 18, 1.2); UN.add(luzU);
const bolhaU = []; for (let i = 0; i < 40; i++) bolhaU.push(add(SPH(0.06, 6, 5), MB('#cfe8f4', { transparent: true, opacity: 0.6 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], UN));

// ── ajudantes ────────────────────────────────────────────────────────────
const em = (p, par, x, y, z, ry, pose, t, i, o = {}) => { poe(p.raiz, par); vis(p.raiz, true); p.raiz.position.set(x, y, z); p.raiz.rotation.set(0, ry, 0); p.pose(pose); p.rosto(t, { semente: i, boca: 0, ...o }); };
const senta = (p, par, x, y, z, ry, pose, t, i, o = {}) => { const e = p.raiz.scale.x; const ped = pedras[i % pedras.length]; ped.visible = true; poe(ped, par); ped.scale.set(e * 1.3, e * 1.4, e * 1.3); ped.position.set(x, y + 0.15 * e * 1.4, z);
  em(p, par, x, y + 0.45 * e - 0.95 * e + 0.02, z - 0.04, ry, pose, t, i, o); };
const zeFala = (t, pose) => { poe(ze.raiz, S); vis(ze.raiz, true); ze.raiz.position.set(0.9, 0, 0.8); ze.raiz.rotation.set(0, -0.3, 0); ze.pose(pose); ze.rosto(t, { boca: fala(t) }); };
const sac = (t, k) => k * Math.sin(t * 40);
// posições do grupo sentado na saliência (2 fileiras)
const ledgePos = (i) => { const f = i < 7 ? 0 : 1, k = f ? i - 7 : i, n = f ? 6 : 7; return [(k - (n - 1) / 2) * 0.72 + (f ? 0 : 0), f ? -4.5 : -3.2]; };
const camera = (a, b, p) => lerp(a, b, p);

function quadro(t) {
  const falando = { ...POSES.falando(t) };
  const aceno = mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9));
  todos.forEach((p) => vis(p.raiz, false));
  pedras.forEach((p) => vis(p, false)); maskM.forEach((m) => vis(m, false));
  [...chuvaO, ...chuvaC, ...jato, ...bolhaA, ...bolhaU, ...gotas, ...aneis, ...auras, enchente, ...tendasO, bomba, mangueira, xRed, estal, luzSol].forEach((o) => vis(o, false));
  bandeiras.forEach((b) => vis(b.g, false)); confete(0, [0, -99, 0], 0);
  [rochaB, morro, bocaEnt].forEach((o) => vis(o, false)); vis(entrada, false); vis(saliencia, true); vis(lampLamp, false); luzC.intensity = 0;
  vis(bola, true); lanterna.visible = true;
  const saiu = (p, pai, ...a) => em(p, pai, ...a);
  // ───── gancho
  if (t < E.w_caverna) {
    zeFala(t, mix(falando, POSES.aponta(t), seg(t, 0.5, 1.2)));
    const p = io(seg(t, 0, E.w_caverna));
    return { mundo: S, cam: [lerp(0.3, 0.2, p), 2.0, lerp(10.8, 9.6, p)], olha: [0.1, 1.7, 0], fov: 36 };
  }
  // ───── lá fora: os meninos entram na caverna
  if (t < E.x_chuva) {
    [rochaB, morro, bocaEnt].forEach((o) => vis(o, true)); vis(bola, false);
    luzSol.intensity = 0;
    const u = seg(t, E.w_caverna, E.x_chuva);
    todosGrupo.forEach((p, i) => { const z0 = 8 - i * 0.85 - (i % 2) * 0.4, x = (i % 2 ? 0.7 : -0.7) * (1 - 0.6 * u) * (i === 12 ? 0 : 1); const z = z0 - u * 7.5;
      if (z > -4.2) em(p, OU, x, 0, z, Math.PI, POSES.andando(t, i * 0.9, 0.75), t, i, { boca: 0 }); });
    const bolaO = meninos[0]; // bola de futebol na mão do primeiro
    return { mundo: OU, cam: [lerp(5.5, 3.2, u), 2.4, 12.5], olha: [0, 1.4, -2], fov: 48 };
  }
  // ───── a chuva enche a entrada, vista de dentro
  if (t < E.w_alto) {
    vis(entrada, true); vis(saliencia, false); luzC.intensity = 4; luzC.position.set(0, 3, 1);
    const u = seg(t, E.x_chuva, E.w_alto); ondulaAg(t);
    agC.position.y = 0.1 + 0.55 * u; agC.visible = true;
    chuvaC.forEach((m, i) => { vis(m, true); const k = ((t * 1.6 + hash(i) * 3) % 1); m.position.set((hash(i + 1) - 0.5) * 5.5, 5.2 - k * 5, 14 + hash(i + 2) * 2.5); });
    todosGrupo.forEach((p, i) => { const f = i < 7 ? 0 : 1, k = f ? i - 7 : i, n = f ? 6 : 7; em(p, CV, (k - (n - 1) / 2) * 0.62, 0 - 0.0, 6.6 - f * 1.1 + 0.4 * u, 0, mix(POSES.parado(t, i), { oL: [-0.4, -0.7], oR: [0.4, -0.7], cL: -1.3, cR: -1.3, tr: 0.05 }, 0.7), t, i, { medo: 0.6 }); p.raiz.position.z -= 0.5 * u * 0 + 0; p.raiz.position.x += sac(t, 0.01); });
    return { mundo: CV, cam: [0, 2.0, lerp(-2.0, -1.2, u)], olha: [0, 1.8, 10], fov: 56 };
  }
  // ───── cantinho alto e seco no fundo
  const noCV = (extra) => { ondulaAg(t); agC.position.y = 0.1; agC.visible = true; luzC.intensity = 24 + 4 * Math.sin(t * 17) * Math.sin(t * 5); luzC.position.set(0, 3.2, -1.0); vis(lampLamp, true); lampLamp.position.set(0.0, 1.9, -2.2); };
  if (t < E.w_l1) {
    noCV(); const u = seg(t, E.w_alto, E.w_l1);
    todosGrupo.forEach((p, i) => { const [x, z] = ledgePos(i); const pr = oc(seg(t, E.w_alto + i * 0.08, E.w_alto + 2.2 + i * 0.1)); const zz = lerp(3.6, z, pr);
      const andando = pr < 1 && pr > 0; em(p, CV, x, 0.6 * pr, zz, Math.PI, andando ? POSES.andando(t, i, 0.7) : mix(POSES.parado(t, i), FRIO_(t), 0.8), t, i, { medo: 0.3 }); });
    return { mundo: CV, cam: [0, lerp(2.8, 2.6, io(u)), lerp(7.4, 6.6, io(u))], olha: [0, 1.3, -3.4], fov: 52 };
  }
  // ───── lição 1: ficar parado e esperar
  if (t < E.w_med) {
    noCV(); const u = seg(t, E.w_l1, E.w_med);
    todosGrupo.forEach((p, i) => { const [x, z] = ledgePos(i); if (i === 12) em(p, CV, 0, 0.6, -2.4, 0, mix(POSES.aponta(t), POSES.parado(t, 3), 0.2), t, 12, { boca: 0.3 });
      else senta(p, CV, x, 0.6, z, 0, mix(POSES.sentado(), { cab: [0.03 * Math.sin(t * 1.1 + i), 0.08 * Math.sin(t * 0.7 + i), 0] }, 0.5), t, i); });
    treinador.raiz.rotation.y = 0.5;
    xRed.visible = true; const s = ob(seg(t, E.w_l1 + 3.2, E.w_l1 + 4.0)); xRed.scale.setScalar(Math.max(0.001, s)); xRed.position.set(1.8, 1.6, 2.6);
    return { mundo: CV, cam: [lerp(-0.5, 0.5, io(u)), 2.5, 6.8], olha: [0, 1.2, -2.5], fov: 52 };
  }
  // ───── treinador ensina a meditar
  if (t < E.w_agua) {
    noCV(); const u = seg(t, E.w_med, E.w_agua);
    todosGrupo.forEach((p, i) => { const [x, z] = ledgePos(i); const calm = seg(t, E.w_med + 1.4, E.w_med + 3.2);
      if (i === 12) senta(p, CV, 0, 0.6, -2.5, 0, { ...POSES.sentado(), oL: [-0.55, -0.25], oR: [0.55, -0.25], cL: -0.7, cR: -0.7 }, t, 7, { fecha: 0.9 * calm, respira: 3 });
      else senta(p, CV, x, 0.6, z, 0, { ...POSES.sentado(), oL: [-0.35, -0.3], oR: [0.35, -0.3], cL: -0.8, cR: -0.8 }, t, i, { fecha: 0.9 * calm, respira: 3 }); });
    auras.forEach((a, i) => { a.visible = true; const k = ((t * 0.35 + i / 3) % 1); a.position.set(0, 2.4, -2.8); a.scale.setScalar(0.4 + 1.8 * k); a.material.opacity = 0.55 * (1 - k); });
    return { mundo: CV, cam: [0, 2.6, lerp(7.2, 6.2, io(u))], olha: [0, 1.3, -2.8], fov: 52 };
  }
  // ───── gotas das pedras; depois, lá fora, gente de vários países
  if (t < E.w_achados) {
    if (t < E.w_agua + 3.1) {
      noCV(); estal.visible = true; estal.position.set(0.4, 5.4, -2.0);
      todosGrupo.forEach((p, i) => { const [x, z] = ledgePos(i); senta(p, CV, x, 0.6, z, 0, { ...POSES.sentado(), oL: [-0.2, -0.4], oR: [0.2, -0.4], cL: -1.2, cR: -1.2 }, t, i, { boca: 0 }); });
      gotas.forEach((g, i) => { g.visible = true; const k = ((t * 0.7 + i / 3) % 1); g.position.set(0.4, lerp(4.5, 0.7, k * k), -2.0); g.visible = k < 0.97; });
      aneis.forEach((a, i) => { const k = ((t * 0.7 + i / 3) % 1); a.visible = k > 0.9 || k < 0.35; a.position.set(0.4, 0.62, -2.0); const q = k > 0.9 ? 0 : k / 0.35; a.scale.setScalar(0.1 + 0.6 * q); a.material.opacity = 0.7 * (1 - q); });
      return { mundo: CV, cam: [lerp(0.0, 0.2, io(seg(t, E.w_agua, E.w_agua + 3))), 2.3, 6.3], olha: [0.2, 1.5, -2.8], fov: 52 };
    }
    // fora
    luzSol.intensity = 0; [morro, rochaB, bocaEnt].forEach((o) => vis(o, true)); vis(bola, false); tendasO.forEach((o) => vis(o, true)); bandeiras.forEach((b) => vis(b.g, true));
    const u = seg(t, E.w_agua + 3.1, E.w_achados);
    equipe.forEach((p, i) => { const k = i / 8, xx = lerp(-4.4, 4.4, (k + u * 0.35 + (i % 2) * 0.2) % 1), zz = 3 - (i % 3) * 1.3; const dir = ((k + u * 0.35 + (i % 2) * 0.2) % 1) < 2 ? 1 : 1; em(p, OU, xx, 0, zz, Math.PI / 2, POSES.andando(t, i, 1.2), t, i); });
    bandeiras.forEach((b, i) => { b.f.rotation.y = 0.15 * Math.sin(t * 3 + i); b.f.scale.x = 1 + 0.06 * Math.sin(t * 5 + i); });
    return { mundo: OU, cam: [0, 2.8, 12.5], olha: [0, 1.5, -2], fov: 50 };
  }
  // ───── dois mergulhadores chegam; os treze estão vivos
  if (t < E.w_l2) {
    noCV(); const u = seg(t, E.w_achados, E.d_achados);
    todosGrupo.forEach((p, i) => { const [x, z] = ledgePos(i); const cheer = seg(t, E.d_achados - 0.1, E.d_achados + 0.4);
      if (i === 12) em(p, CV, 0, 0.6, -2.4, 0, mix(POSES.parado(t, 3), POSES.bracos_cima(t), cheer), t, 12, { boca: 0.5 * cheer });
      else if (i % 2 === 0) senta(p, CV, x, 0.6, z, 0, mix(POSES.sentado(), POSES.sentado(), 0), t, i, { boca: 0.4 * cheer });
      else em(p, CV, x, 0.6, z, 0, mix(POSES.parado(t, i), POSES.bracos_cima(t + i), cheer), t, i, { boca: 0.6 * cheer }); });
    const e1 = oc(seg(t, E.w_achados + 0.2, E.w_achados + 2.4)), e2 = oc(seg(t, E.w_achados + 0.9, E.w_achados + 3.0));
    [[mergs[0], -1.5, e1], [mergs[1], 1.5, e2]].forEach(([p, x, e], k) => { em(p, CV, x, lerp(-1.6, 0.05, e), 1.2 - k * 0.2, Math.PI + (k ? -0.2 : 0.2), mix(POSES.parado(t, k), POSES.aponta(t), 0), t, 20 + k); p.raiz.visible = e > 0.01; });
    bolhaA.forEach((b, i) => { b.visible = e1 < 1; const k = ((t * 0.9 + hash(i)) % 1); b.position.set(-1.5 + (hash(i + 2) - 0.5) * 0.8, 0.12 + k * 1.2, 1.2); b.scale.setScalar(1 - k * 0.5); });
    return { mundo: CV, cam: [lerp(0.0, 0.4, io(u)), 2.5, lerp(7.4, 6.6, io(u))], olha: [0, 1.2, -1.2], fov: 52 };
  }
  // ───── lição 2: confiar em quem sabe, máscara de mergulho
  if (t < E.w_l3) {
    noCV(); const u = seg(t, E.w_l2, E.w_l3);
    todosGrupo.forEach((p, i) => { const [x, z] = ledgePos(i); if (i === 12) em(p, CV, -2.6, 0.6, -2.6, 0.5, POSES.parado(t, 3), t, 12);
      else if ([1, 3, 5, 8].includes(i)) return; else senta(p, CV, x, 0.6, z, 0, mix(POSES.sentado(), POSES.parado(t, i), 0.2), t, i); });
    [1, 3, 5, 8].forEach((i, k) => { const p = meninos[i]; const on = seg(t, E.w_l2 + 1.2 + k * 1.1, E.w_l2 + 1.7 + k * 1.1); const x = -2.6 + k * 1.3;
      senta(p, CV, x, 0.6, -1.3, 0.1, { ...POSES.sentado(), oL: [-0.2, -0.4], oR: [0.2, -0.4] }, t, i, { boca: 0 }); maskM[k === 0 ? 3 : k === 1 ? 0 : k === 2 ? 1 : 2].visible = on > 0.5; });
    em(mergs[0], CV, 0.6, 0.05, 1.8, Math.PI + 0.5, mix(POSES.falando(t), POSES.aponta(t), 0.5 + 0.5 * Math.sin(t * 1.5)), t, 20, { boca: 0.4 });
    return { mundo: CV, cam: [lerp(-0.4, 0.4, io(u)), 2.3, 6.4], olha: [-0.5, 1.0, -2.0], fov: 52 };
  }
  // ───── lição 3: equipe lá fora (bombas, soldados, mergulhadores, voluntários)
  if (t < E.w_saida) {
    luzSol.intensity = 0; [morro, rochaB, bocaEnt].forEach((o) => vis(o, true)); vis(bola, false); tendasO.forEach((o) => vis(o, true)); vis(bomba, true); vis(mangueira, true); bandeiras.forEach((b) => vis(b.g, true));
    const u = seg(t, E.w_l3, E.w_saida);
    jato.forEach((m, i) => { m.visible = true; const k = ((t * 1.2 + i / 24) % 1); m.position.set(lerp(-0.3, 1.8, k), 0.12 + 1.4 * Math.sin(Math.PI * k) * (0.8 + 0.3 * hash(i)), lerp(-2.6, 1.0, k)); m.scale.setScalar(1.1 - 0.5 * k); });
    // cadeia de pessoas passando coisas
    const pos = [[-4.2, 1.6], [-2.8, 2.6], [-1.2, 3.0], [0.4, 3.2], [2.0, 3.0], [3.5, 2.4], [4.6, 1.2], [-4.5, 0.2], [4.8, -0.4]];
    equipe.forEach((p, i) => { const [x, z] = pos[i]; const aj = i % 3; const pose = aj === 0 ? mix(POSES.parado(t, i), POSES.bracos_cima(t + i), 0.5 + 0.5 * Math.sin(t * 3 + i)) : aj === 1 ? POSES.aponta(t + i) : mix(POSES.falando(t, i), POSES.aponta(t), 0.3);
      em(p, OU, x, 0, z, Math.atan2(-x * 0.3, 3 - z) * 0.4 + (x < 0 ? 0.3 : -0.3), pose, t, i, { boca: 0.3 }); });
    return { mundo: OU, cam: [lerp(-1.0, 1.0, io(u)), 2.9, 13.0], olha: [0, 1.4, -0.5], fov: 50 };
  }
  // ───── debaixo d'água: um por um
  if (t < E.w_livres) {
    const u = seg(t, E.w_saida, E.w_livres);
    luzU.position.set(0, 1.5, 4);
    const nb = 4, per = (E.w_livres - E.w_saida) / nb;
    for (let k = 0; k < 2; k++) { const q = ((u * nb - k * 0.9) % 2); } // (reservado)
    const grupo1 = (k, tt) => { const f = ((tt - E.w_saida) / per - k * 1.0); const x = lerp(-8, 8, (f % 2) / 2 * 1.0);
      return x; };
    for (let k = 0; k < 2; k++) { const f = (t - E.w_saida) / (per * 1.6) + k * 0.5; const ff = f - Math.floor(f); const x = lerp(-7, 7, ff);
      const d = mergs[k], m = meninos[k * 4 + 1]; poe(d.raiz, UN); poe(m.raiz, UN); vis(d.raiz, true); vis(m.raiz, true);
      d.raiz.position.set(x + 1.7, -0.5 + 0.1 * Math.sin(t * 3 + k), 0.5); d.raiz.rotation.set(0, 0, -Math.PI / 2); d.pose({ ...POSES.deitado(), cL: -0.3, cR: -0.3, oL: [-0.2, 0.4 * Math.sin(t * 4)], oR: [0.2, -0.4 * Math.sin(t * 4)], cxL: 0.4 * Math.sin(t * 6), cxR: -0.4 * Math.sin(t * 6) }); d.rosto(t, { semente: k });
      m.raiz.position.set(x - 0.2, -0.45 + 0.08 * Math.sin(t * 3 + k + 1), 0.6); m.raiz.rotation.set(0, 0, -Math.PI / 2); m.pose({ ...POSES.deitado(), oL: [-0.5, 0.2], oR: [0.5, 0.2] }); m.rosto(t, { semente: k + 3, medo: 0.2 });
      maskM[k === 0 ? 3 : 0].visible = true; }
    bolhaU.forEach((b, i) => { b.visible = true; const kk = ((t * 0.5 + hash(i)) % 1); b.position.set(-4 + hash(i + 3) * 8, -1.5 + kk * 4.2, 0.2 + hash(i + 5)); });
    return { mundo: UN, cam: [0, 0.2, 7.5], olha: [0, -0.2, 0], fov: 50 };
  }
  // ───── todos livres: festa
  if (t < E.w_fim) {
    luzSol.intensity = 0.0; [morro, rochaB, bocaEnt].forEach((o) => vis(o, true)); vis(bola, false); tendasO.forEach((o) => vis(o, true)); bandeiras.forEach((b) => vis(b.g, true));
    bandeiras.forEach((b, i) => { b.f.rotation.y = 0.15 * Math.sin(t * 3 + i); });
    todosGrupo.forEach((p, i) => { const f = i < 7 ? 0 : 1, k = f ? i - 7 : i, n = f ? 6 : 7; const x = (k - (n - 1) / 2) * 0.75, z = 4.4 - f * 1.4; const y = Math.max(0, Math.sin(t * 7 + hash(i) * 6)) * 0.28;
      em(p, OU, x, y, z, 0, POSES.bracos_cima(t + i), t, i, { boca: 0.6 }); });
    equipe.forEach((p, i) => { const x = (i - 4) * 1.1, z = 1.8 - (i % 2) * 0.8; const y = Math.max(0, Math.sin(t * 6 + hash(i + 8) * 6)) * 0.18; em(p, OU, x * 1.15, y, z, 0, POSES.bracos_cima(t + i * 0.7), t, i + 20, { boca: 0.5 }); });
    confete(t, [0, 0.4, 2.0], t > E.d_livres - 0.8 ? 1 : 0);
    const u = seg(t, E.w_livres, E.w_fim);
    return { mundo: OU, cam: [lerp(1.0, -0.6, io(u)), 2.5, 13.5], olha: [0, 1.5, 2.0], fov: 50 };
  }
  zeFala(t, t > E.w_fim + 0.6 ? aceno : falando);
  return { mundo: S, cam: [0.2, 2.0, 10.0], olha: [0.1, 1.8, 0], fov: 36 };
}
function FRIO_(t) { return { oL: [-0.45, -0.9], oR: [0.45, -0.9], cL: -1.9, cR: -1.9, tr: 0.1 }; }

roda({
  quadro,
  destaque: /vivos|meninos|treinador|caverna|chuva|lição|parado|esperar|medit|calmos|água|nove|mergulhadores|máscara|equipe|soldados|voluntários|julho|livres|comemorou|calma|paciência|segue|curte|dois|mil|dezoito|doze|treze/i,
  textos: {
    titulo: [0.25, E.w_caverna - 0.1, 'CAVERNA<br><i>TODOS SAÍRAM VIVOS</i><small>história real · 2018</small>'],
    chips: [[E.w_caverna + 0.05, E.x_chuva - 0.1, '<b>⚽</b>TREINO, DEPOIS A CAVERNA'], [E.x_chuva + 0.05, E.w_alto - 0.1, '<b>🌧️</b>A CHUVA FECHOU A SAÍDA'],
      [E.w_alto + 0.05, E.w_l1 - 0.1, '<b>⛰️</b>UM CANTO ALTO E SECO'], [E.w_l1 + 0.05, E.w_med - 0.1, '<b>1</b>LIÇÃO 1 · FICAR PARADO'],
      [E.w_med + 0.05, E.w_agua - 0.1, '<b>🧘</b>MEDITAR: CALMA E POUCA ENERGIA'], [E.w_agua + 0.05, E.w_achados - 0.1, '<b>💧</b>ÁGUA DAS PEDRAS · AJUDA DE VÁRIOS PAÍSES'],
      [E.w_achados + 0.05, E.w_l2 - 0.1, '<b>🤿</b>9 DIAS DEPOIS: ACHADOS!'], [E.w_l2 + 0.05, E.w_l3 - 0.1, '<b>2</b>LIÇÃO 2 · CONFIAR EM QUEM SABE'],
      [E.w_l3 + 0.05, E.w_saida - 0.1, '<b>3</b>LIÇÃO 3 · TRABALHAR EM EQUIPE'], [E.w_saida + 0.05, E.w_livres - 0.1, '<b>🌊</b>UM POR UM, PELA ÁGUA ESCURA'],
      [E.w_livres + 0.05, E.w_fim - 0.1, '<b>🎉</b>OS 13 ESTÃO LIVRES']],
    grandes: [[1.4, E.w_caverna - 0.3, () => `13 presos<small>12 meninos + treinador</small>`], [E.d_achados - 0.3, E.w_l2 - 0.1, () => `13 vivos<small>nove dias depois</small>`]],
    flash: [E.d_vivos, E.x_chuva, E.d_achados, E.d_livres],
  },
});

// Você sabia? Quantas estrelas a gente vê a olho nu (~3 mil numa noite escura; Via Láctea: centenas de bilhões).
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda, v3, texCanvas } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';
const preto = (c) => new T.MeshBasicMaterial({ color: c });
function pontos(par, pos, cor, tam, op = 1) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  if (cor) g.setAttribute('color', new T.Float32BufferAttribute(cor, 3));
  const p = new T.Points(g, new T.PointsMaterial({ size: tam, vertexColors: !!cor, color: '#ffffff', transparent: true, opacity: op, sizeAttenuation: true, depthWrite: false })); p.frustumCulled = false; par.add(p); return p; }
const C = (h, s, l) => new T.Color().setHSL(h, s, l);

// ── 1) campo à noite, Seu Zé olhando o céu ──────────────────────────────
const KS = mundo({ ceu: '#030617', hemi: ['#8fa8ff', '#101a22', 1.0], sol: ['#a9bbff', 0.9, [-4, 8, 6]], sombra: 8 });
const S = KS.s;
add(new T.PlaneGeometry(80, 60), M('#16261c'), [0, 0, -10], [1, 1, 1], [-Math.PI / 2, 0, 0], S);
for (let i = 0; i < 9; i++) { const x = -14 + i * 3.6 + hash(i) * 2, z = -10 - hash(i + 3) * 10;
  add(new T.CylinderGeometry(0.12, 0.16, 1.2, 8), M('#3a2a1e'), [x, 0.6, z], [1, 1, 1], [0, 0, 0], S); add(new T.ConeGeometry(1.0 + hash(i) * 0.5, 3.2, 10), M('#0f2a1c'), [x, 2.6, z], [1, 1, 1], [0, 0, 0], S); }
add(SPH(1, 24, 16), preto('#f4f1dc'), [-9, 16, -45], [2, 2, 2], [0, 0, 0], S).castShadow = false; // lua
const NE = 3000, pe = [], pc = [];
for (let i = 0; i < NE; i++) { const az = hash(i) * Math.PI * 2, el = 0.12 + Math.acos(1 - hash(i + 7) * 0.93) * 0.9, R = 70;
  pe.push(Math.cos(az) * Math.sin(el) * R * 1.2, Math.cos(el) * R * 0.75 + 2, -Math.abs(Math.sin(az) * Math.sin(el)) * R - 12 + 0); const c = C(0.6 + hash(i + 3) * 0.1, 0.4, 0.8 + hash(i + 5) * 0.2); pc.push(c.r, c.g, c.b); }
const estS = pontos(S, pe, pc, 0.55);
const ze = pessoa(S, { ze: true, camisa: '#3f6fb0', escala: 0.9 });

// ── 2) a galáxia (espiral) vista de cima ─────────────────────────────────
const KG = mundo({ ceu: '#02030a', hemi: ['#ffffff', '#000000', 0.2], sol: ['#ffffff', 0.1, [0, 5, 5]], sombra: 6 });
const G = KG.s, gal = grupo(G, [0, 0, 0]);
function espiral(n, R, braços, semente) { const p = [], c = [];
  for (let i = 0; i < n; i++) { const u = Math.pow(hash(i + semente), 0.6), r = u * R, b = (i % braços) / braços * Math.PI * 2, a = b + u * 4.2 + (hash(i * 3 + semente) - 0.5) * (0.5 + 0.3 * (1 - u));
    const y = (hash(i * 5 + semente) - 0.5) * R * 0.08 * (1 - u * 0.6);
    p.push(Math.cos(a) * r, y, Math.sin(a) * r); const k = C(0.08 + 0.55 * u, 0.5, 0.65 + 0.3 * (1 - u)); c.push(k.r, k.g, k.b); }
  return [p, c]; }
{ const [p, c] = espiral(9000, 7, 2, 0); pontos(gal, p, c, 0.075); const [p2, c2] = espiral(2500, 1.4, 1, 900); pontos(gal, p2.map((v) => v * 1), c2.map(() => 1), 0.1); }
const solMarca = grupo(gal, [3.6 * Math.cos(2.2), 0, 3.6 * Math.sin(2.2)]);
const anel = add(new T.TorusGeometry(1.15, 0.045, 8, 48), preto('#ffd84a'), [0, 0, 0], [1, 1, 1], [Math.PI / 2, 0, 0], solMarca);
add(SPH(0.09, 10, 8), preto('#ffe27a'), [0, 0, 0], [1, 1, 1], [0, 0, 0], solMarca); solMarca.visible = false;

// ── 3) muitas galáxias ───────────────────────────────────────────────────
const KM = mundo({ ceu: '#01020a', hemi: ['#ffffff', '#000000', 0.2], sol: ['#ffffff', 0.1, [0, 5, 5]], sombra: 6 });
const MG = KM.s; const mp = [], mc = [];
for (let g = 0; g < 110; g++) { const cx = (hash(g) - 0.5) * 34, cy = (hash(g + 1000) - 0.5) * 20, cz = -hash(g + 2000) * 90, R = 0.7 + hash(g + 3000) * 1.1, tx = hash(g + 4000) * 3, tz = hash(g + 5000) * 3;
  const eul = new T.Euler(tx, 0, tz), hue = hash(g + 6000);
  for (let i = 0; i < 90; i++) { const u = Math.pow(hash(i + g * 91), 0.6), a = (i % 2) * Math.PI + u * 4 + (hash(i * 3 + g) - 0.5) * 0.5, r = u * R; const v = new T.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r).applyEuler(eul);
    mp.push(cx + v.x, cy + v.y, cz + v.z); const k = C(0.08 + hue * 0.55 * u, 0.5, 0.7 + 0.25 * (1 - u)); mc.push(k.r, k.g, k.b); } }
pontos(MG, mp, mc, 0.16);
const fundoE = []; for (let i = 0; i < 400; i++) fundoE.push((hash(i + 7000) - 0.5) * 70, (hash(i + 8000) - 0.5) * 40, -hash(i + 9000) * 100); pontos(MG, fundoE, null, 0.1, 0.8);

// ── 4) cidade: muita luz, poucas estrelas ────────────────────────────────
const KC = mundo({ ceu: '#2a1b30', hemi: ['#ffb070', '#2a1a14', 0.9], sol: ['#ffc890', 0.8, [-4, 8, 6]], sombra: 7 });
const CI = KC.s;
const glow = texCanvas(32, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0a0a1a'); g.addColorStop(0.5, '#3a2540'); g.addColorStop(0.85, '#c8683a'); g.addColorStop(1, '#ffb060'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
add(new T.PlaneGeometry(120, 70), new T.MeshBasicMaterial({ map: glow, toneMapped: false }), [0, 18, -50], [1, 1, 1], [0, 0, 0], CI).castShadow = false;
add(new T.PlaneGeometry(80, 60), M('#1a1612'), [0, 0, -10], [1, 1, 1], [-Math.PI / 2, 0, 0], CI);
const jan = []; 
for (let i = 0; i < 26; i++) { const x = -22 + i * 1.7 + hash(i) * 0.6, h = 3 + hash(i + 2) * 9, z = -14 - hash(i + 5) * 8, w = 1.5 + hash(i + 8) * 1.1;
  add(RB(w, h, 1.6, 0.05), M(['#3a3340', '#2e2b38', '#443a45'][i % 3]), [x, h / 2, z], [1, 1, 1], [0, 0, 0], CI);
  for (let a = 0; a < Math.floor(h / 1.2); a++) for (let b = 0; b < 2; b++) if (hash(i * 31 + a * 7 + b) > 0.35) add(new T.BoxGeometry(0.4, 0.5, 0.05), preto('#ffd98a'), [x + (b - 0.5) * 0.7, 0.9 + a * 1.2, z + 0.83], [1, 1, 1], [0, 0, 0], CI).castShadow = false; }
const pcid = []; for (let i = 0; i < 90; i++) pcid.push((hash(i + 100) - 0.5) * 60, 14 + hash(i + 200) * 22, -40 - hash(i + 300) * 8);
const estC = pontos(CI, pcid, null, 0.5);
for (let i = 0; i < 8; i++) { const x = -9 + i * 2.6; add(new T.CylinderGeometry(0.05, 0.05, 3.2, 6), M('#555'), [x, 1.6, -4 - (i % 2) * 2], [1, 1, 1], [0, 0, 0], CI); add(SPH(0.22, 10, 8), preto('#ffe0a0'), [x, 3.3, -4 - (i % 2) * 2], [1, 1, 1], [0, 0, 0], CI).castShadow = false; }

function quadro(t) {
  const falando = { ...POSES.falando(t) };
  const aceno = mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9));
  const noZe = (pose, cam) => { ze.raiz.visible = true; ze.raiz.position.set(0.3, 0, 0.8); ze.raiz.rotation.set(0, -0.15, 0); ze.pose(pose); ze.rosto(t, { boca: fala(t) }); return cam; };
  estS.material.opacity = 0.75 + 0.25 * Math.sin(t * 3);
  if (t < E.w_via) {
    const n = Math.floor(NE * oc(seg(t, 0.4, 3.6))); estS.geometry.setDrawRange(0, n);
    return noZe(mix(falando, POSES.aponta(t), seg(t, 0.8, 1.6)), { mundo: S, cam: [0.2, 2.0, lerp(12, 10.4, io(seg(t, 0, E.w_via)))], olha: [0.5, 5.2, 0], fov: 46 });
  }
  if (t >= E.w_fim) { const n = NE; estS.geometry.setDrawRange(0, n);
    return noZe(t > E.w_fim + 0.6 ? aceno : falando, { mundo: S, cam: [0.2, 2.0, 10.4], olha: [0.5, 4.6, 0], fov: 44 }); }
  ze.raiz.visible = false;
  if (t < E.w_univ) { gal.rotation.y = t * 0.12; solMarca.visible = false;
    const p = io(seg(t, E.w_via, E.w_univ)); return { mundo: G, cam: [0, lerp(34, 26, p), lerp(16, 22, p)], olha: [0, 0, 0], fov: 40 }; }
  if (t < E.w_viz) { const p = seg(t, E.w_univ, E.w_viz);
    return { mundo: MG, cam: [lerp(-2, 2, p), lerp(1, -1, p), lerp(8, -34, io(p))], olha: [0, 0, -50], fov: 55 }; }
  if (t < E.w_cidade) { gal.rotation.y = 0.5 + t * 0.06; solMarca.visible = true; const p = seg(t, E.w_viz, E.w_cidade); solMarca.scale.setScalar(1 + 0.08 * Math.sin(t * 5)); anel.rotation.z = t;
    solMarca.position.set(3.6 * Math.cos(2.2 + gal.rotation.y * 0), 0, 3.6 * Math.sin(2.2));
    return { mundo: G, cam: [lerp(0, 3, io(p)), lerp(30, 8, io(p)), lerp(20, 9, io(p))], olha: [lerp(0, 3 * 0.9, io(p)), 0, lerp(0, 3 * 0.9, io(p))], fov: 40 }; }
  const p = seg(t, E.w_cidade, E.w_fim); estC.geometry.setDrawRange(0, 90);
  return { mundo: CI, cam: [lerp(-2, 2, p), 2.2, 8], olha: [0, 5.5, -14], fov: 50 };
}

roda({
  quadro,
  destaque: /três|mil|estrelas|Via|Láctea|centenas|bilhões|galáxia|universo|vizinhança|cidade|luz|segue|curte/i,
  textos: {
    titulo: [0.25, E.w_via - 0.1, 'QUANTAS ESTRELAS<br><i>DÁ PRA VER?</i><small>você sabia?</small>'],
    chips: [[E.w_via + 0.05, E.w_univ - 0.1, '<b>🌌</b>VIA LÁCTEA'], [E.w_univ + 0.05, E.w_viz - 0.1, '<b>✨</b>GALÁXIAS SEM FIM'],
      [E.w_viz + 0.05, E.w_cidade - 0.1, '<b>🔭</b>TUDO NA NOSSA VIZINHANÇA'], [E.w_cidade + 0.05, E.w_fim - 0.1, '<b>🏙️</b>NA CIDADE VEM BEM MENOS']],
    grandes: [[3.4, E.w_via - 0.1, () => '≈ 3 000<small>estrelas a olho nu</small>'], [E.d_bilhoes, E.w_univ - 0.1, () => 'CENTENAS<br>DE BILHÕES<small>só na Via Láctea</small>']],
    flash: [E.d_bilhoes],
  },
});

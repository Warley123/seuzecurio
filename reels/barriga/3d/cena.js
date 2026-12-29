// Você sabia: frio na barriga. Adrenalina manda o sangue para pernas e braços; o intestino tem uma rede enorme de nervos.
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';

const MB = (c, o = {}) => new T.MeshBasicMaterial({ color: c, ...o });
const vis = (o, v) => { o.visible = v; };
const poe = (obj, pai) => { if (obj.parent !== pai) pai.add(obj); };

// ── personagens ──────────────────────────────────────────────────────────
const dummy = new T.Group();
const ze = pessoa(dummy, { ze: true, camisa: '#4a8a5a', escala: 0.85 });
const moca = pessoa(dummy, { pele: '#c8946a', camisa: '#e0508a', calca: '#2a3a5a', cabelo: { estilo: 'rabo', cor: '#1a1008' }, escala: 0.85, barriga: 0.1 });

// ── sala do Seu Zé ───────────────────────────────────────────────────────
const KS = mundo({ ceu: '#cfe9f2', hemi: ['#fff6e4', '#8a7a60', 1.1], sol: ['#fff1d6', 1.8, [4, 9, 8]], sombra: 7 });
const S = KS.s;
add(new T.PlaneGeometry(26, 14), M('#e4cf9f'), [0, 0, 2], [1, 1, 1], [-Math.PI / 2, 0, 0], S);
add(new T.BoxGeometry(26, 12, 0.2), M('#e6c4d0'), [0, 6, -1.6], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(26, 0.2, 0.26), M('#8a6440'), [0, 0.1, -1.45], [1, 1, 1], [0, 0, 0], S);
S.add(ze.raiz);
const zeFala = (t, pose) => { poe(ze.raiz, S); vis(ze.raiz, true); ze.raiz.scale.setScalar(0.9); ze.raiz.position.set(0.9, 0, 0.8); ze.raiz.rotation.set(0, -0.3, 0); ze.pose(pose); ze.rosto(t, { boca: fala(t) }); };
const mesa = grupo(S, [-0.95, 0, 1.0]);
add(new T.CylinderGeometry(0.62, 0.62, 0.08, 28), M('#8a6440'), [0, 0.95, 0], [1, 1, 1], [0, 0, 0], mesa);
add(new T.CylinderGeometry(0.07, 0.07, 0.95, 10), M('#6a4a30'), [0, 0.47, 0], [1, 1, 1], [0, 0, 0], mesa);
add(new T.CylinderGeometry(0.38, 0.38, 0.06, 20), M('#6a4a30'), [0, 0.03, 0], [1, 1, 1], [0, 0, 0], mesa);
// mini montanha-russa na mesa
const miniPista = grupo(mesa, [0, 1.0, 0]);
{ const pts = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2; pts.push(new T.Vector3(Math.cos(a) * 0.42, 0.1 + 0.16 * (0.5 + 0.5 * Math.sin(a * 2)) , Math.sin(a) * 0.42)); }
  add(new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), 60, 0.018, 6, true), M('#d8402a'), [0, 0, 0], [1, 1, 1], [0, 0, 0], miniPista); }
const miniCart = add(RB(0.12, 0.06, 0.08, 0.02), M('#2f6aa8'), [0, 0, 0], [1, 1, 1], [0, 0, 0], miniPista);

// ── parque: montanha-russa ───────────────────────────────────────────────
const KP = mundo({ ceu: '#8fd0f5', nevoa: ['#bfe3f5', 40, 120], hemi: ['#fff6e4', '#5a8a3a', 1.2], sol: ['#fff1d6', 2.0, [-6, 14, 10]], sombra: 16 });
const P = KP.s; KP.sol.shadow.camera.far = 80;
add(new T.PlaneGeometry(160, 120), M('#62a845'), [0, 0, -20], [1, 1, 1], [-Math.PI / 2, 0, 0], P).castShadow = false;
const pontos = [[-12, 0.8], [-8, 1.0], [-5.2, 2.6], [-2.6, 5.4], [-0.4, 7.0], [1.4, 6.2], [2.7, 3.4], [3.8, 1.3], [5.2, 0.8], [7.2, 1.4], [9.2, 3.0], [11, 4.4]];
const curva = new T.CatmullRomCurve3(pontos.map(([x, y]) => new T.Vector3(x, y, 0)), false, 'centripetal');
const amostras = []; for (let i = 0; i <= 600; i++) amostras.push(curva.getPointAt(i / 600));
let iPico = 0; amostras.forEach((p, i) => { if (p.y > amostras[iPico].y) iPico = i; });
const uPico = iPico / 600;
let iFundo = iPico; for (let i = iPico; i < 600; i++) { if (amostras[i].y < amostras[iFundo].y) iFundo = i; } const uFundo = iFundo / 600;
for (const z of [-0.5, 0.5]) { const c2 = new T.CatmullRomCurve3(amostras.filter((_, i) => i % 6 === 0).map((p) => new T.Vector3(p.x, p.y, z)));
  add(new T.TubeGeometry(c2, 300, 0.09, 8), M('#d8402a', { roughness: 0.5 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], P); }
for (let i = 0; i <= 600; i += 12) { const p = amostras[i];
  add(new T.BoxGeometry(0.1, 0.1, 1.1), M('#8a2a1e'), [p.x, p.y - 0.12, 0], [1, 1, 1], [0, 0, 0], P);
  if (i % 24 === 0 && p.y > 0.5) add(new T.BoxGeometry(0.16, p.y - 0.2, 0.16), M('#eae4d8'), [p.x, (p.y - 0.2) / 2, 0], [1, 1, 1], [0, 0, 0], P); }
const nuvens = []; for (let i = 0; i < 7; i++) { const g = grupo(P, [-18 + i * 6.5, 9 + hash(i) * 3, -12 - hash(i + 3) * 6]); for (let k = 0; k < 4; k++) add(SPH(1.0 + hash(i + k) * 0.7, 12, 8), MB('#ffffff'), [k * 1.1 - 1.6, hash(k) * 0.4, 0], [1.3, 0.8, 1], [0, 0, 0], g).castShadow = false; nuvens.push(g); }
for (let i = 0; i < 14; i++) { const x = -20 + i * 3.4 + hash(i) * 2, z = -6 - hash(i + 9) * 8; const a = grupo(P, [x, 0, z]);
  add(new T.CylinderGeometry(0.15, 0.2, 1.2, 8), M('#6a4a30'), [0, 0.6, 0], [1, 1, 1], [0, 0, 0], a); add(SPH(0.9 + hash(i) * 0.4, 12, 9), M('#3f8f3a'), [0, 1.8, 0], [1, 1, 1], [0, 0, 0], a); }
const carrinho = grupo(P);
add(RB(2.6, 0.3, 1.25, 0.08), M('#2f6aa8', { roughness: 0.4 }), [0, 0.1, 0], [1, 1, 1], [0, 0, 0], carrinho);
add(RB(0.25, 0.9, 1.25, 0.08), M('#2f6aa8', { roughness: 0.4 }), [-1.2, 0.5, 0], [1, 1, 1], [0, 0, 0], carrinho);
add(RB(0.5, 0.5, 1.1, 0.12), M('#f2d23a'), [1.15, 0.3, 0], [1, 1, 1], [0, 0, 0], carrinho);
add(new T.CylinderGeometry(0.04, 0.04, 1.1, 8), M('#cfd4da', { metalness: 0.7 }), [0.4, 0.78, 0], [1, 1, 1], [Math.PI / 2, 0, 0], carrinho);
for (const x of [-0.8, 0.8]) for (const z of [-0.5, 0.5]) add(new T.CylinderGeometry(0.2, 0.2, 0.12, 14), M('#2a2a2e'), [x, -0.12, z * 1.1], [1, 1, 1], [Math.PI / 2, 0, 0], carrinho);
const rider = grupo(carrinho, [-0.55, 0.22, 0]);
const frioBolas = []; for (let i = 0; i < 10; i++) frioBolas.push(add(SPH(0.07, 8, 6), MB('#9fe0ff'), [0, 0, 0], [1, 1, 1], [0, 0, 0], carrinho));
const onda = add(new T.TorusGeometry(0.42, 0.04, 8, 28), MB('#7fd0ff', { transparent: true, opacity: 0.8 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], carrinho); onda.castShadow = false;
const velocidade = []; for (let i = 0; i < 18; i++) velocidade.push(add(new T.CylinderGeometry(0.012, 0.012, 1.6, 4), MB('#ffffff', { transparent: true, opacity: 0.6 }), [0, 0, 0], [1, 1, 1], [0, 0, Math.PI / 2], P));
function posCarrinho(tl, tp) { // tl: segundos desde o começo da subida; tp: instante em que o carrinho chega no topo
  const subida = seg(tl, 0, tp), u0 = 0.025;
  let u; if (tl < tp) u = lerp(u0, uPico - 0.004, subida * (2 - subida) * 0.35 + subida * 0.65);
  else { const d = Math.max(0, tl - tp); u = uPico - 0.004 + (1 - uPico + 0.004) * Math.min(1, Math.pow(d / 2.3, 1.55)); }
  u = Math.min(0.995, Math.max(0.01, u));
  const p = curva.getPointAt(u), q = curva.getPointAt(Math.min(1, u + 0.004)), a = Math.atan2(q.y - p.y, q.x - p.x);
  return { p, a, u, queda: tl >= tp && u < uFundo + 0.04 };
}
function cena(t, tl, tp, modo) { // modo: 'longe' (gancho) ou 'perto' (friozinho)
  const { p, a, u, queda } = posCarrinho(tl, tp);
  carrinho.position.set(p.x, p.y + 0.3, 0); carrinho.rotation.set(0, 0, a);
  const emQueda = tl >= tp - 0.1 && u < 0.78;
  if (modo === 'longe') { poe(ze.raiz, rider); vis(ze.raiz, true); ze.raiz.scale.setScalar(0.85); ze.raiz.position.set(0, -0.55, 0); ze.raiz.rotation.set(0, Math.PI / 2, 0);
    const gr = seg(tl, tp - 0.5, tp + 0.2); ze.pose(mix(mix(POSES.sentado(), { oL: [-0.15, -1.0], oR: [0.15, -1.0], cL: -0.5, cR: -0.5 }, 0.6), POSES.bracos_cima(t * 1.3), gr));
    ze.rosto(t, { boca: Math.max(fala(t), emQueda ? 0.9 : 0), medo: emQueda ? 1 : seg(tl, tp - 1.2, tp) * 0.8, fecha: emQueda && u > uPico + 0.03 ? 0.7 : 0 }); }
  else { poe(moca.raiz, rider); vis(moca.raiz, true); moca.raiz.scale.setScalar(0.85); moca.raiz.position.set(0, -0.55, 0); moca.raiz.rotation.set(0, Math.PI / 2, 0);
    moca.pose(mix(POSES.sentado_medo(t), POSES.bracos_cima(t * 1.3), seg(tl, tp - 0.3, tp + 0.2))); moca.rosto(t, { boca: emQueda ? 1 : 0.2, medo: emQueda ? 1 : 0.3, fecha: emQueda ? 0.6 : 0 }); }
  const k = (modo === 'perto' ? 1 : 0) * seg(tl, tp, tp + 0.4) * (1 - seg(tl, tp + 2.6, tp + 3.0));
  frioBolas.forEach((b, i) => { vis(b, k > 0.01); const th = t * 3 + i * 0.63, rr = 0.2 + 0.15 * hash(i); b.position.set(0.1 + Math.cos(th) * rr, 0.75 + Math.sin(th * 1.3) * 0.18, Math.sin(th) * rr * 0.9 + 0.5); b.scale.setScalar(k * (0.8 + 0.6 * hash(i + 4))); });
  vis(onda, k > 0.01); onda.position.set(0.1, 0.75, 0.62); onda.scale.setScalar(k * (1 + 0.25 * Math.sin(t * 9))); onda.rotation.set(0, 0, 0);
  velocidade.forEach((v, i) => { const sp = emQueda ? 1 : 0; vis(v, sp > 0); const c = (t * 5 + hash(i) * 3) % 1; v.position.set(p.x + (hash(i + 1) - 0.5) * 8 + 3 * (0.5 - c), p.y + 2.5 + (hash(i + 3) - 0.5) * 7, (hash(i + 5) - 0.2) * 4 + 1.5); });
  return { p, a, u };
}

// ── corpo por dentro (raio-x) ────────────────────────────────────────────
const KC = mundo({ ceu: '#14243a', hemi: ['#cfe4ff', '#243a5a', 1.3], sol: ['#ffffff', 1.4, [3, 8, 12]], sombra: 8 });
const C = KC.s;
add(new T.PlaneGeometry(40, 30), MB('#1a3350'), [0, 3.5, -3], [1, 1, 1], [0, 0, 0], C).castShadow = false;
const vidro = () => new T.MeshStandardMaterial({ color: '#8fcfff', transparent: true, opacity: 0.22, roughness: 0.1, depthWrite: false, side: T.DoubleSide });
const corpo = grupo(C);
add(CAP(1.0, 2.0), vidro(), [0, 3.6, 0], [1, 1, 0.65], [0, 0, 0], corpo).castShadow = false;
add(SPH(0.62, 32, 24), vidro(), [0, 5.9, 0], [1, 1.05, 1], [0, 0, 0], corpo).castShadow = false;
for (const s of [-1, 1]) {
  add(CAP(0.4, 2.2), vidro(), [0.55 * s, 1.35, 0], [1, 1, 1], [0, 0, 0], corpo).castShadow = false;
  const braco = grupo(corpo, [1.15 * s, 4.55, 0]); braco.rotation.z = 0.28 * s; add(CAP(0.3, 2.3), vidro(), [0, -1.35, 0], [1, 1, 1], [0, 0, 0], braco).castShadow = false; }
const coracao = grupo(corpo, [0.32, 4.35, 0.1]);
add(SPH(0.42, 24, 18), M('#e8283a', { roughness: 0.35 }), [0, 0, 0], [1, 1.05, 0.9], [0, 0, 0], coracao);
add(SPH(0.26, 16, 12), M('#e8283a', { roughness: 0.35 }), [0.2, 0.28, 0], [1, 1, 0.9], [0, 0, 0], coracao);
const matTripa = M('#f09aa8', { roughness: 0.45 });
const tripa = (() => { const pts = []; for (let i = 0; i <= 80; i++) { const a = i / 80 * Math.PI * 2 * 3.5, r = 0.2 + 0.5 * (1 - i / 80) * 0.0 + 0.0; const row = Math.floor(i / 27); pts.push(new T.Vector3(Math.sin(a) * 0.62 * (1 - 0.1 * row) , 2.55 + (row - 1) * 0.28 + 0.12 * Math.sin(a * 2), 0.2 + 0.05 * Math.cos(a))); }
  return add(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 220, 0.15, 10), matTripa, [0, 0, 0], [1, 1, 1], [0, 0, 0], corpo); })();
const estomago = add(SPH(0.4, 20, 14), M('#e87a8a', { roughness: 0.5 }), [-0.4, 3.35, 0.15], [1, 0.8, 0.8], [0, 0, 0.5], corpo);
const glandR = add(SPH(0.14, 12, 8), M('#ffd23a', { emissive: '#aa7a00', emissiveIntensity: 0.6 }), [0.55, 3.55, -0.05], [1, 0.7, 1], [0, 0, 0.3], corpo);
const glandL = add(SPH(0.14, 12, 8), M('#ffd23a', { emissive: '#aa7a00', emissiveIntensity: 0.6 }), [-0.55, 3.55, -0.05], [1, 0.7, 1], [0, 0, -0.3], corpo);
const med = add(CAP(0.07, 2.2), M('#ffe8a0', { emissive: '#886600', emissiveIntensity: 0.5 }), [0, 4.3, -0.15], [1, 1, 1], [0, 0, 0], corpo); // medula
const sangue = []; for (let i = 0; i < 70; i++) sangue.push(add(SPH(0.075, 8, 6), MB('#ff3a4a'), [0, 0, 0], [1, 1, 1], [0, 0, 0], corpo));
const adren = []; for (let i = 0; i < 26; i++) adren.push(add(SPH(0.1, 10, 8), MB('#ffe23a'), [0, 0, 0], [1, 1, 1], [0, 0, 0], corpo));
const caminhos = [ // do coração para pernas e braços
  [[0.32, 4.1], [0.5, 3.0], [0.55, 1.9], [0.55, 0.4]], [[0.32, 4.1], [-0.3, 3.0], [-0.55, 1.9], [-0.55, 0.4]],
  [[0.4, 4.5], [1.0, 4.4], [1.45, 3.4], [1.85, 2.2]], [[0.2, 4.5], [-1.0, 4.4], [-1.45, 3.4], [-1.85, 2.2]]];
const alonga = (pts, u) => { const n = pts.length - 1, f = Math.min(n - 1e-6, u * n), i = Math.floor(f), k = f - i; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; };
const nervos = grupo(corpo); const faisca = [];
for (let i = 0; i < 14; i++) { const a = i / 13 * Math.PI * 2 * 1.5, x0 = Math.sin(a) * 0.62 * 0.95, y0 = 2.55 + (Math.floor(i / 5) - 1) * 0.28; const x1 = (hash(i) - 0.5) * 0.5, curve = new T.CatmullRomCurve3([new T.Vector3(x0, y0, 0.2), new T.Vector3(x0 * 0.5 + x1, y0 + 0.5 + hash(i + 3) * 0.3, 0.1), new T.Vector3(x1 * 0.4, 4.6 + hash(i) * 0.5, -0.1), new T.Vector3(0, 5.7, 0)]);
  add(new T.TubeGeometry(curve, 40, 0.018, 5), MB('#ffe23a'), [0, 0, 0], [1, 1, 1], [0, 0, 0], nervos); faisca.push({ curve, m: add(SPH(0.065, 8, 6), MB('#ffffff'), [0, 0, 0], [1, 1, 1], [0, 0, 0], nervos), i }); }
const ramos = grupo(corpo); for (let i = 0; i < 40; i++) { const a = hash(i) * Math.PI * 2, b = i / 40 * Math.PI * 2 * 3.5, cx = Math.sin(b) * 0.62, cy = 2.55 + (Math.floor(i / 14) - 1) * 0.28;
  add(new T.CylinderGeometry(0.009, 0.009, 0.4, 4), MB('#ffe23a'), [cx + Math.cos(a) * 0.2, cy + Math.sin(a) * 0.2, 0.28], [1, 1, 1], [0, 0, a + Math.PI / 2], ramos); }

function corpoCena(t, f) { // f: 0 = adrenalina; 1 = sangue; 2 = nervos
  const bate = 1 + 0.06 * Math.sin(t * (f >= 1 ? 13 : 7)) ** 2 * 2; coracao.scale.setScalar(bate);
  vis(med, false); const aloca = f >= 1 ? seg(t, E.w_sangue, E.w_sangue + 2) : 0;
  matTripa.color.set(new T.Color('#f09aa8').lerp(new T.Color('#c8b0b8'), io(seg(t, E.w_sangue + 2.0, E.w_nervos - 0.4)) * (f === 1 ? 1 : 0)));
  vis(nervos, f >= 2); vis(ramos, f >= 2);
  if (f === 2) matTripa.color.set('#f09aa8');
  [glandR, glandL].forEach((g) => (g.scale.setScalar(1 + 0.2 * Math.sin(t * 6) * (f === 0 ? 1 : 0.3))));
  adren.forEach((a, i) => { const ativo = f === 0 ? seg(t, E.w_adr + 1.2, E.d_adren + 0.4) : f === 1 ? 1 : 0; vis(a, ativo > 0.01 && f < 2);
    const c = (t * 0.7 + hash(i) * 3) % 1, lado = i % 2 ? 1 : -1; if (f === 0) { const g = lado > 0 ? glandR.position : glandL.position;
      a.position.set(g.x + (hash(i + 1) - 0.5) * 0.3 + (0.32 - g.x) * c, g.y + (4.1 - g.y) * c * c + 0.0, 0.1 + (hash(i + 2) - 0.5) * 0.3); a.scale.setScalar(Math.min(1, ativo * 1.5) * (1 - 0.3 * c)); }
    else { const g = lado > 0 ? glandR.position : glandL.position; a.position.set(g.x + (hash(i + 1) - 0.5) * 0.3 + (0.32 - g.x) * c, g.y + (4.1 - g.y) * c, 0.1); a.scale.setScalar(0.7); } });
  sangue.forEach((s, i) => { const grupoI = i % 4, c = (t * (f >= 1 ? 0.9 : 0.25) + hash(i) * 3) % 1; const q = alonga(caminhos[grupoI], c);
    vis(s, f >= 1 && f < 2 || f === 0); const ativ = f === 0 ? 0.35 : seg(t, E.w_sangue + 0.3, E.w_sangue + 1.6);
    s.position.set(q[0] + (hash(i + 7) - 0.5) * 0.28, q[1], 0.12 + (hash(i + 9) - 0.5) * 0.3); s.scale.setScalar(ativ * (f === 0 ? 0.0 : 1)); });
  // gotas de sangue indo para a barriga diminuem
  corpo.rotation.y = 0.0;
}
corpoCena(0, 0);

function quadro(t) {
  const falando = { ...POSES.falando(t) }, aceno = mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9));
  ze.raiz.visible = false; moca.raiz.visible = false; vis(miniCart, true);
  // gancho: Seu Zé na montanha-russa
  if (t < E.w_adr) {
    const tp = 2.75, { p } = cena(t, t - 0.0, tp, 'longe');
    const camx = t < tp ? lerp(p.x + 1.0, p.x + 0.4, io(seg(t, 0, tp))) : p.x + 0.4;
    return { mundo: P, cam: [camx + 3.2, p.y + 0.6, 10.5], olha: [camx - 0.2, p.y + 1.7, 0], fov: 45 };
  }
  // corpo por dentro: adrenalina
  if (t < E.w_sangue) { corpoCena(t, 0); const p = io(seg(t, E.w_adr, E.w_sangue)); corpo.rotation.y = 0.18 * Math.sin(t * 0.5);
    return { mundo: C, cam: [lerp(0.2, 0.0, p), lerp(3.8, 3.2, p), lerp(13, 11.5, p)], olha: [0, 3.2, 0], fov: 40 }; }
  if (t < E.w_nervos) { corpoCena(t, 1); corpo.rotation.y = 0.12 * Math.sin(t * 0.5);
    return { mundo: C, cam: [0, 3.0, 11.5], olha: [0, 2.9, 0], fov: 40 }; }
  if (t < E.w_frio) { corpoCena(t, 2); const p = io(seg(t, E.w_nervos, E.w_nervos + 1.2)), c = 0;
    faisca.forEach((f) => { const u = (t * 0.55 + hash(f.i) * 2) % 1; f.m.position.copy(f.curve.getPointAt(u)); f.m.scale.setScalar(0.8 + 0.5 * Math.sin(t * 12 + f.i)); });
    corpo.rotation.y = 0.1 * Math.sin(t * 0.5);
    return { mundo: C, cam: [lerp(0, 0.0, p), lerp(3.0, 3.4, p) + c * 0.7, lerp(11.5, 9.0, p)], olha: [0, lerp(2.9, 3.0, p) + c * 0.8, 0], fov: 40 }; }
  if (t < E.w_fim) { const tl = t - E.w_frio, tp = 1.0, { p } = cena(t, tl, tp, 'perto');
    const camx = lerp(p.x - 3.0, p.x - 0.3, 0.6), camy = p.y + 1.8;
    return { mundo: P, cam: [p.x - 2.2 + 4.6, p.y + 1.3, 10.5], olha: [p.x - 0.4, p.y + 0.8, 0], fov: 45 }; }
  zeFala(t, t > E.w_fim + 0.6 ? aceno : falando);
  miniCart.position.set(Math.cos(t * 1.8) * 0.42, 0.1 + 0.16 * (0.5 + 0.5 * Math.sin(t * 3.6)) + 0.04, Math.sin(t * 1.8) * 0.42);
  return { mundo: S, cam: [0.2, 2.0, 10.0], olha: [0.1, 1.8, 0], fov: 36 };
}
roda({
  quadro,
  destaque: /frio|barriga|adrenalina|sangue|pernas|braços|intestino|nervos|friozinho|segue|curte|montanha/i,
  textos: {
    titulo: [0.25, E.w_adr - 0.1, 'FRIO NA BARRIGA<br><i>POR QUÊ?</i><small>você sabia?</small>'],
    chips: [[E.w_adr + 0.05, E.w_sangue - 0.1, '<b>⚡</b>SUSTO SOLTA ADRENALINA'], [E.w_sangue + 0.05, E.w_nervos - 0.1, '<b>🩸</b>SANGUE VAI PARA PERNAS E BRAÇOS'],
      [E.w_nervos + 0.05, E.w_frio - 0.1, '<b>🧠</b>INTESTINO TEM MUITOS NERVOS'], [E.w_frio + 0.05, E.w_fim - 0.1, '<b>🥶</b>FRIOZINHO NA BARRIGA!']],
    grandes: [[E.d_adren - 0.1, E.w_sangue - 0.1, () => 'ADRENALINA']],
    flash: [E.d_adren],
  },
});

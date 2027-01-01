// Por dentro: como o pão cresce (fermento come açúcar, gás, rede de glúten, forno, miolo)
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';
const MB = (c, o = {}) => new T.MeshBasicMaterial({ color: c, ...o });

const K = mundo({ ceu: '#f3e3c4', hemi: ['#fff6e4', '#8a7a60', 1.15], sol: ['#fff1d6', 1.8, [4, 9, 8]], sombra: 7 });
const S = K.s;
add(new T.PlaneGeometry(26, 14), M('#c9a06a'), [0, 0, 2], [1, 1, 1], [-Math.PI / 2, 0, 0], S);
add(new T.BoxGeometry(26, 12, 0.2), M('#f0dcb0'), [0, 6, -1.6], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(26, 0.2, 0.26), M('#8a6440'), [0, 0.1, -1.45], [1, 1, 1], [0, 0, 0], S);
// janela com céu
add(new T.BoxGeometry(2.4, 2.4, 0.1), M('#7a5230'), [2.3, 3.6, -1.48], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(2.0, 2.0, 0.08), MB('#bfe4ff'), [2.3, 3.6, -1.42], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(0.06, 2.0, 0.1), M('#7a5230'), [2.3, 3.6, -1.38], [1, 1, 1], [0, 0, 0], S);
// mesa com pão pronto
const mesa = grupo(S, [-1.3, 0, 0.2]);
add(RB(2.0, 0.14, 1.1, 0.05), M('#8a5a30'), [0, 1.0, 0], [1, 1, 1], [0, 0, 0], mesa);
for (const [x, z] of [[-0.85, -0.4], [0.85, -0.4], [-0.85, 0.4], [0.85, 0.4]]) add(CAP(0.06, 0.85), M('#6a4524'), [x, 0.5, z], [1, 1, 1], [0, 0, 0], mesa);
const PAO = M('#c98a3e', { roughness: 0.85 });
const pao0 = add(SPH(0.5, 24, 16), PAO, [0, 1.35, 0], [1.5, 0.9, 0.9], [0, 0, 0], mesa);
for (const x of [-0.35, 0, 0.35]) add(RB(0.07, 0.03, 0.5, 0.01), M('#e8c88a'), [x, 1.78, 0], [1, 1, 1], [0, 0, -0.5], mesa);
const ze = pessoa(S, { ze: true, camisa: '#c8503a', escala: 0.9 });
const zeCena = (t, pose, o = {}) => { ze.raiz.visible = true; ze.raiz.position.set(o.x ?? 1.1, 0, 0.8); ze.raiz.rotation.set(0, o.ry ?? -0.3, 0); ze.pose(pose); ze.rosto(t, { boca: o.boca ?? fala(t) }); };

// ── o fungo (fermento): bolinha simpática ────────────────────────────────
function levedo(par, cor = '#ecd9a0') {
  const g = grupo(par); add(SPH(0.5, 28, 20), M(cor, { roughness: 0.6 }), [0, 0, 0], [1, 1.08, 1], [0, 0, 0], g);
  for (const s of [-1, 1]) { add(SPH(0.14, 14, 10), M('#ffffff'), [0.19 * s, 0.14, 0.42], [1, 1.1, 0.6], [0, 0, 0], g); add(SPH(0.07, 10, 8), M('#1a1410'), [0.19 * s, 0.13, 0.5], [1, 1, 0.6], [0, 0, 0], g);
    add(SPH(0.08, 10, 8), M('#ffb0a0', { roughness: 0.9 }), [0.34 * s, -0.08, 0.36], [1, 0.7, 0.4], [0, 0, 0], g); }
  const boca = add(SPH(1, 16, 12), M('#6a1f1f'), [0, -0.12, 0.47], [0.13, 0.04, 0.05], [0, 0, 0], g);
  g.boca = (a) => { boca.scale.set(0.12 + 0.05 * a, 0.03 + 0.14 * a, 0.05); };
  return g;
}
const AC = M('#ffffff', { roughness: 0.4 });
const bolhaMat = () => M('#cfeaff', { transparent: true, opacity: 0.55, roughness: 0.1, emissive: '#3a5a7a', emissiveIntensity: 0.3 });

// tomada 2: fungo come açúcar
const c1 = levedo(S); const c2 = levedo(S, '#e6cf90'), c3 = levedo(S, '#f0e0b0');
const acucar = []; for (let i = 0; i < 14; i++) acucar.push(add(RB(0.16, 0.16, 0.16, 0.03), AC, [0, 0, 0], [1, 1, 1], [0, 0, 0], S));
// tomada 3: pote de vidro com bolhas
const pote = grupo(S, [0, 1.2, 0.2]); pote.scale.setScalar(0.8);
add(new T.CylinderGeometry(1.35, 1.35, 2.6, 40, 1, true), new T.MeshStandardMaterial({ color: '#dff4ff', transparent: true, opacity: 0.22, side: T.DoubleSide, roughness: 0.05 }), [0, 1.3, 0], [1, 1, 1], [0, 0, 0], pote);
add(new T.CylinderGeometry(1.32, 1.32, 0.9, 40), M('#e9c98a', { roughness: 0.9 }), [0, 0.45, 0], [1, 1, 1], [0, 0, 0], pote);
const bolhas = []; for (let i = 0; i < 18; i++) bolhas.push(add(SPH(0.12, 12, 8), bolhaMat(), [0, 0, 0], [1, 1, 1], [0, 0, 0], pote));
const gotas = []; for (let i = 0; i < 5; i++) { const g = levedo(pote); g.scale.setScalar(0.3); g.position.set(-0.9 + i * 0.45, 0.78, 0.95); gotas.push(g); }
// tomada 4: massa inchando com rede
const massa = grupo(S, [0, 2.3, 0.2]);
const massaMat = M('#f1dcae', { transparent: true, opacity: 0.6, roughness: 0.8 });
add(SPH(1, 40, 30), massaMat, [0, 0, 0], [1, 0.85, 0.9], [0, 0, 0], massa);
const bol4 = []; for (let i = 0; i < 16; i++) { const g = grupo(massa, [(hash(i) - 0.5) * 1.3, (hash(i + 5) - 0.5) * 0.9, (hash(i + 9) - 0.5) * 0.8]);
  add(SPH(1, 12, 9), bolhaMat(), [0, 0, 0], [1, 1, 1], [0, 0, 0], g); add(SPH(1.08, 10, 8), MB('#ffffff', { wireframe: true, transparent: true, opacity: 0.85 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], g); bol4.push(g); }
// tomada 5: forno
const forno = grupo(S, [0, 0, 0.2]);
add(RB(3.3, 3.2, 1.6, 0.12), M('#8e949c', { roughness: 0.4, metalness: 0.4 }), [0, 1.7, 0], [1, 1, 1], [0, 0, 0], forno);
add(RB(2.4, 1.7, 0.1, 0.05), M('#222'), [0, 1.55, 0.78], [1, 1, 1], [0, 0, 0], forno);
const brasa = add(RB(2.2, 1.5, 0.06, 0.04), MB('#ff9a3a'), [0, 1.55, 0.84], [1, 1, 1], [0, 0, 0], forno);
for (const x of [-1.0, -0.3, 0.4, 1.1]) add(new T.SphereGeometry(0.1, 10, 8), M('#444'), [x, 2.95, 0.82], [1, 1, 0.5], [0, 0, 0], forno);
const pao5 = grupo(forno, [0, 1.15, 0.95]); const paoMat = M('#f1dcae', { roughness: 0.85 });
add(SPH(0.5, 24, 16), paoMat, [0, 0.35, 0], [1.4, 1.0, 0.8], [0, 0, 0], pao5); add(RB(1.8, 0.05, 0.6, 0.02), M('#555'), [0, -0.0, 0], [1, 1, 1], [0, 0, 0], pao5);
const calor = []; for (let i = 0; i < 10; i++) calor.push(add(SPH(0.08, 8, 6), MB('#ffd080', { transparent: true, opacity: 0.7 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], forno));
// tomada 6: miolo
const fatia = grupo(S, [0, 2.4, 0.6]);
add(SPH(1, 36, 28), M('#b87a34', { roughness: 0.85 }), [0, 0, 0], [1.55, 1.15, 0.7], [0, 0, 0], fatia);
add(SPH(1, 36, 28), M('#f3e3b8', { roughness: 0.9 }), [0, 0, 0.12], [1.42, 1.02, 0.62], [0, 0, 0], fatia);
for (let i = 0; i < 26; i++) { const a = hash(i) * 6.28, rr = Math.sqrt(hash(i + 3)) * 0.8; const x = Math.cos(a) * rr * 1.45, y = Math.sin(a) * rr * 1.0; const s = 0.05 + 0.1 * hash(i + 7);
  add(SPH(1, 12, 8), M('#b89660', { roughness: 1 }), [x, y, 0.745], [s * 1.2, s, 0.05], [0, 0, 0], fatia); }
const pao7 = add(SPH(0.5, 24, 16), PAO, [1.0, 1.35, 0.2], [1.4, 0.9, 0.9], [0, 0, 0], S); // pão no fecho (na mesa)

const wv = new T.Vector3();
function quadro(t) {
  const falando = { ...POSES.falando(t) };
  [c1, c2, c3, pote, massa, forno, fatia, ze.raiz, mesa, pao7].forEach((o) => (o.visible = false)); acucar.forEach((a) => (a.visible = false));
  // ───── gancho
  if (t < E.w_come) {
    mesa.visible = true; mesa.position.set(-1.3, 0, 0.2); pao0.scale.set(1.5, 0.9 + 0.02 * Math.sin(t * 3), 0.9);
    zeCena(t, mix(falando, POSES.aponta(t), seg(t, 1.6, 2.2) * (1 - seg(t, 3.3, 3.9))), { x: 1.0, ry: -0.5 });
    // fungo aparece na hora da palavra "fungo"
    const a = ob(seg(t, E.d_fungo - 0.1, E.d_fungo + 0.4)); c1.visible = a > 0.01; c1.position.set(-1.3, 2.3 + 0.08 * Math.sin(t * 3), 0.6); c1.scale.setScalar(0.9 * Math.max(0.01, a)); c1.rotation.y = 0.25 * Math.sin(t * 2); c1.boca(0.3 + 0.3 * Math.sin(t * 4));
    const p = io(seg(t, 0, E.w_come)); return { mundo: S, cam: [lerp(0, 0.1, p), 2.0, lerp(11.2, 10.4, p)], olha: [0, 1.8, 0], fov: 36 };
  }
  // ───── fungo come açúcar
  if (t < E.w_gas) {
    const u = t - E.w_come;
    [c1, c2, c3].forEach((c) => (c.visible = true));
    c1.position.set(0, 2.2, 0.6); c1.scale.setScalar(1.15); c1.rotation.y = 0.2 * Math.sin(t * 1.6);
    c2.position.set(-1.25, 3.5, 0.2); c2.scale.setScalar(0.6); c2.rotation.y = 0.4; c3.position.set(1.2, 3.4, 0.2); c3.scale.setScalar(0.6); c3.rotation.y = -0.4;
    const mo = 0.5 + 0.5 * Math.sin(u * 9); c1.boca(mo); c2.boca(0.5 + 0.5 * Math.sin(u * 8 + 1)); c3.boca(0.5 + 0.5 * Math.sin(u * 7 + 2));
    acucar.forEach((a, i) => { const c = (u * 0.42 + i / acucar.length) % 1; a.visible = u > 0.3; const ang = i * 2.4 + 0.5; const R = 2.2 * (1 - c * c);
      a.position.set(Math.cos(ang) * R * 0.9, 2.2 + Math.sin(ang) * R * 0.7 - 0.2, 0.9); a.rotation.set(c * 6, c * 5, 0); a.scale.setScalar(Math.min(1, (1 - c) * 2.5) * (0.7 + 0.6 * hash(i))); });
    c1.scale.setScalar(1.15 * (1 + 0.04 * Math.sin(u * 9)));
    const p = io(seg(t, E.w_come, E.w_gas)); return { mundo: S, cam: [0, 2.6, lerp(10.4, 9.4, p)], olha: [0, 2.5, 0], fov: 36 };
  }
  // ───── gás: bolhas no pote
  if (t < E.w_rede) {
    const u = t - E.w_gas; pote.visible = true;
    bolhas.forEach((b, i) => { const c = (u * 0.3 + i / bolhas.length) % 1; b.position.set((hash(i) - 0.5) * 1.6 + 0.08 * Math.sin(u * 3 + i), 0.6 + 1.9 * c, (hash(i + 2) - 0.5) * 1.0); b.scale.setScalar((0.6 + 1.2 * hash(i + 6)) * (0.5 + 0.7 * c)); });
    gotas.forEach((g, i) => { g.position.y = 0.95 + 0.04 * Math.sin(u * 5 + i); g.boca(0.5 + 0.5 * Math.sin(u * 7 + i)); g.rotation.y = 0.1 * Math.sin(u * 2 + i); });
    const p = io(seg(t, E.w_gas, E.w_rede)); return { mundo: S, cam: [0, 2.6, lerp(10.0, 9.0, p)], olha: [0, 2.2, 0], fov: 36 };
  }
  // ───── rede de glúten, massa inchando
  if (t < E.w_forno) {
    const u = t - E.w_rede; massa.visible = true; const q = io(seg(t, E.w_rede + 2.2, E.w_forno - 0.4));
    const k = lerp(0.8, 1.1, q) * (1 + 0.025 * Math.sin(u * 4)); massa.scale.setScalar(k); massa.rotation.y = 0.3 * Math.sin(u * 0.8);
    bol4.forEach((g, i) => { g.scale.setScalar((0.16 + 0.1 * hash(i + 1)) * lerp(1, 1.9, q)); });
    const p = io(seg(t, E.w_rede, E.w_forno)); return { mundo: S, cam: [0, 2.4, lerp(10.0, 9.2, p)], olha: [0, 2.3, 0], fov: 36 };
  }
  // ───── forno
  if (t < E.w_miolo) {
    const u = t - E.w_forno; forno.visible = true; const q = io(seg(t, E.w_forno + 1.0, E.w_miolo - 0.6));
    pao5.scale.set(lerp(1, 1.35, q), lerp(1, 1.5, q), lerp(1, 1.3, q)); paoMat.color.set('#f1dcae').lerp(new T.Color('#c98a3e'), io(seg(t, E.w_forno + 2.2, E.w_miolo - 0.3)));
    brasa.material.color.set('#ff8a2a').lerp(new T.Color('#ffb84a'), 0.5 + 0.5 * Math.sin(u * 5));
    calor.forEach((c, i) => { const f = (u * 0.5 + i / 10) % 1; c.position.set(-1.0 + 2.0 * hash(i) + 0.1 * Math.sin(u * 5 + i), 0.9 + 1.4 * f, 1.0); c.scale.setScalar(Math.sin(f * Math.PI) * 1.2); });
    const p = io(seg(t, E.w_forno, E.w_miolo)); return { mundo: S, cam: [0, 2.2, lerp(11.2, 10.6, p)], olha: [0, 1.9, 0], fov: 36 };
  }
  // ───── miolo
  if (t < E.w_fim) {
    const u = t - E.w_miolo; fatia.visible = true; fatia.rotation.y = 0.18 * Math.sin(u * 0.9); fatia.scale.setScalar(0.82 + 0.015 * Math.sin(u * 2));
    const p = io(seg(t, E.w_miolo, E.w_fim)); return { mundo: S, cam: [0, 2.4, lerp(9.6, 8.6, p)], olha: [0, 2.3, 0], fov: 36 };
  }
  // ───── fecho
  mesa.visible = true; mesa.position.set(-1.3, 0, 0.2);
  zeCena(t, t > E.w_fim + 1.3 ? mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9)) : falando, { x: 1.0, ry: -0.5 });
  return { mundo: S, cam: [0.1, 2.0, 10.0], olha: [0.1, 1.8, 0], fov: 36 };
}

roda({
  quadro,
  destaque: /fungo|fermento|açúcar|gás|carbônico|bolhas|bolhinhas|rede|balão|forno|calor|miolo|buraquinhos|segue|curte|pão/i,
  textos: {
    titulo: [0.25, E.w_come - 0.1, 'COMO O PÃO<br><i>CRESCE?</i><small>por dentro</small>'],
    chips: [[E.w_come + 0.05, E.w_gas - 0.1, '<b>🍬</b>O FUNGO COME AÇÚCAR'], [E.w_gas + 0.05, E.w_rede - 0.1, '<b>🫧</b>E SOLTA GÁS'],
      [E.w_rede + 0.05, E.w_forno - 0.1, '<b>🎈</b>A REDE PRENDE O GÁS'], [E.w_forno + 0.05, E.w_miolo - 0.1, '<b>🔥</b>NO FORNO O GÁS ESTICA'], [E.w_miolo + 0.05, E.w_fim - 0.1, '<b>🍞</b>BURAQUINHOS = BOLHAS']],
    grandes: [], flash: [E.d_fungo],
  },
});

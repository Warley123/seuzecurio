// Por dentro: como o sabão tira a gordura (molécula com duas pontas, bolinha de sujeira, água leva pro ralo).
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda, texCanvas } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';
const MB = (c, o = {}) => new T.MeshBasicMaterial({ color: c, ...o });

// sala do Seu Zé
const KS = mundo({ ceu: '#cfe9f2', hemi: ['#fff6e4', '#8a7a60', 1.1], sol: ['#fff1d6', 1.8, [4, 9, 8]], sombra: 7 });
const S = KS.s;
add(new T.PlaneGeometry(26, 14), M('#e4cf9f'), [0, 0, 2], [1, 1, 1], [-Math.PI / 2, 0, 0], S);
add(new T.BoxGeometry(26, 12, 0.2), M('#dcc7e8'), [0, 6, -1.6], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(26, 0.2, 0.26), M('#8a6440'), [0, 0.1, -1.45], [1, 1, 1], [0, 0, 0], S);
const ze = pessoa(S, { ze: true, camisa: '#3a8a5a', escala: 0.9 });
function zeFala(t, pose) { ze.raiz.visible = true; ze.raiz.position.set(0.6, 0, 0.8); ze.raiz.rotation.set(0, -0.3, 0); ze.pose(pose); ze.rosto(t, { boca: fala(t) }); }
// bancada com sabonete e bolhas atrás do Seu Zé
const sabonete = add(RB(0.9, 0.45, 0.6, 0.15), M('#f4a8c8', { roughness: 0.3 }), [-1.9, 0.62, 0.2], [1, 1, 1], [0, 0.4, 0], S);
add(RB(1.6, 0.4, 1.0, 0.06), M('#8a6440'), [-1.9, 0.2, 0.2], [1, 1, 1], [0, 0, 0], S);
const bolhasS = []; for (let i = 0; i < 9; i++) { const b = add(SPH(0.16 + 0.1 * hash(i), 16, 12), M('#ffffff', { roughness: 0.1, transparent: true, opacity: 0.7 }), [-1.9, 1, 0.2], [1, 1, 1], [0, 0, 0], S); bolhasS.push(b); }

// bacia com água e gordura
const KA = mundo({ ceu: '#bfe3f0', hemi: ['#fff6e4', '#8a7a60', 1.15], sol: ['#fff1d6', 1.9, [4, 9, 8]], sombra: 7 });
const A = KA.s;
add(new T.PlaneGeometry(30, 20), M('#e8d6a8'), [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0], A);
add(new T.BoxGeometry(30, 14, 0.2), M('#f3e3b8'), [0, 7, -2.6], [1, 1, 1], [0, 0, 0], A);
add(new T.BoxGeometry(3.6, 3.0, 2.0), M('#8fd0ff', { transparent: true, opacity: 0.8 }), [0, 1.7, 0], [1, 1, 1], [0, 0, 0], A);
add(new T.BoxGeometry(3.6, 1.0, 2.0), M('#e8b830', { transparent: true, opacity: 0.85, roughness: 0.3 }), [0, 3.7, 0], [1, 1, 1], [0, 0, 0], A);
add(RB(3.9, 0.15, 2.3, 0.05), M('#cfd8e0'), [0, 0.1, 0], [1, 1, 1], [0, 0, 0], A);
add(RB(0.12, 4.4, 2.3, 0.04), M('#cfd8e0'), [-1.9, 2.3, 0], [1, 1, 1], [0, 0, 0], A);
add(RB(0.12, 4.4, 2.3, 0.04), M('#cfd8e0'), [1.9, 2.3, 0], [1, 1, 1], [0, 0, 0], A);
const gotas = []; for (let i = 0; i < 8; i++) gotas.push(add(SPH(0.22 + 0.12 * hash(i + 3), 16, 12), M('#e8b830', { roughness: 0.2 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], A));
const mão = null;

// molécula grande
const KM = mundo({ ceu: '#1d2a55', hemi: ['#dfe8ff', '#30406a', 1.25], sol: ['#fff3d0', 2.0, [3, 8, 8]], sombra: 6 });
const Mo = KM.s;
function molecula(par, esc = 1) { const g = grupo(par); add(SPH(0.5 * esc, 24, 18), M('#3a8aff', { roughness: 0.3 }), [0, 0.9 * esc, 0], [1, 1, 1], [0, 0, 0], g);
  add(CAP(0.14 * esc, 1.3 * esc), M('#f0b020', { roughness: 0.4 }), [0, -0.35 * esc, 0], [1, 1, 1], [0, 0, 0], g); return g; }
const molG = molecula(Mo, 1.05); molG.position.set(0, 0, 0);
add(new T.PlaneGeometry(30, 30), MB('#1d2a55'), [0, 0, -4], [1, 1, 1], [0, 0, 0], Mo);

// bolinha de sujeira cercada
const KB = mundo({ ceu: '#2a4a8a', hemi: ['#dfe8ff', '#30406a', 1.25], sol: ['#fff3d0', 2.0, [3, 8, 8]], sombra: 6 });
const Bo = KB.s;
const micela = grupo(Bo, [0, 2.4, 0]);
add(SPH(0.9, 28, 20), M('#6a4a2a', { roughness: 0.9 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], micela);
const NM = 26, mols = [];
for (let i = 0; i < NM; i++) { const y = 1 - 2 * (i + 0.5) / NM, rr = Math.sqrt(1 - y * y), ph = i * 2.39996; const d = new T.Vector3(Math.cos(ph) * rr, y, Math.sin(ph) * rr);
  const g = grupo(micela); const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d); g.quaternion.copy(q);
  add(SPH(0.2, 12, 10), M('#3a8aff', { roughness: 0.3 }), [0, 1, 0], [1, 1, 1], [0, 0, 0], g); add(CAP(0.07, 0.4), M('#f0b020'), [0, 0.45, 0], [1, 1, 1], [0, 0, 0], g);
  const lon = new T.Vector3(hash(i) - 0.5, hash(i + 9) - 0.5, hash(i + 4) - 0.5).normalize().multiplyScalar(7); mols.push({ g, d, lon, at: i / NM * 0.55 }); }
add(new T.PlaneGeometry(30, 30), MB('#2a4a8a'), [0, 0, -4], [1, 1, 1], [0, 0, 0], Bo);

// ralo
const KR = mundo({ ceu: '#bfe3f0', hemi: ['#fff6e4', '#8a7a60', 1.15], sol: ['#fff1d6', 1.9, [4, 9, 8]], sombra: 7 });
const R = KR.s;
add(new T.PlaneGeometry(30, 20), M('#e8e8ee'), [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0], R);
add(new T.BoxGeometry(30, 14, 0.2), M('#cfe0ec'), [0, 7, -2.6], [1, 1, 1], [0, 0, 0], R);
add(new T.CylinderGeometry(1.1, 1.1, 0.05, 32), M('#2a2f3a', { metalness: 0.5 }), [0, 0.05, 0.4], [1, 1, 1], [0, 0, 0], R);
for (let k = -2; k <= 2; k++) add(new T.BoxGeometry(1.6, 0.04, 0.08), M('#8a96a8'), [0, 0.09, 0.4 + k * 0.28], [1, 1, 1], [0, 0, 0], R);
const rio = add(new T.PlaneGeometry(2.6, 6), M('#7fc4f0', { transparent: true, opacity: 0.75 }), [0, 0.04, -3], [1, 1, 1], [-Math.PI / 2, 0, 0], R);
const rioTx = texCanvas(128, 256, (c, w, h) => { c.fillStyle = '#7fc4f0'; c.fillRect(0, 0, w, h); c.fillStyle = '#c8e8ff'; for (let i = 0; i < 12; i++) c.fillRect(hash(i) * w, hash(i + 4) * h, 6, 40); }); rioTx.wrapS = rioTx.wrapT = T.RepeatWrapping;
rio.material = new T.MeshBasicMaterial({ map: rioTx, transparent: true, opacity: 0.8 });
const bolR = grupo(R, [0, 0.55, -3]); add(SPH(0.5, 24, 18), M('#6a4a2a'), [0, 0, 0], [1, 1, 1], [0, 0, 0], bolR);
for (let i = 0; i < 14; i++) { const y = 1 - 2 * (i + 0.5) / 14, rr = Math.sqrt(1 - y * y), ph = i * 2.4; const g = grupo(bolR); g.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(Math.cos(ph) * rr, y, Math.sin(ph) * rr));
  add(SPH(0.11, 10, 8), M('#3a8aff'), [0, 0.6, 0], [1, 1, 1], [0, 0, 0], g); add(CAP(0.04, 0.2), M('#f0b020'), [0, 0.3, 0], [1, 1, 1], [0, 0, 0], g); }

// pia e pessoa lavando a mão
const KP = mundo({ ceu: '#bfe3f0', hemi: ['#fff6e4', '#8a7a60', 1.15], sol: ['#fff1d6', 1.9, [4, 9, 8]], sombra: 7 });
const P = KP.s;
add(new T.PlaneGeometry(30, 20), M('#e8d6a8'), [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0], P);
add(new T.BoxGeometry(30, 14, 0.2), M('#cfe8f0'), [0, 7, -2.6], [1, 1, 1], [0, 0, 0], P);
add(RB(2.6, 0.2, 1.1, 0.06), M('#f4f4f4'), [0, 1.0, 0.7], [1, 1, 1], [0, 0, 0], P);
add(RB(2.4, 0.9, 1.0, 0.05), M('#8a6440'), [0, 0.45, 0.7], [1, 1, 1], [0, 0, 0], P);
add(new T.CylinderGeometry(0.06, 0.06, 0.6, 10), M('#c8ccd4', { metalness: 0.7 }), [-1.0, 1.4, 0.8], [1, 1, 1], [0, 0, 0], P);
add(new T.CylinderGeometry(0.05, 0.05, 0.4, 10), M('#c8ccd4', { metalness: 0.7 }), [-1.0, 1.7, 0.95], [1, 1, 1], [Math.PI / 2, 0, 0], P);
const fio = add(new T.CylinderGeometry(0.04, 0.04, 0.5, 8), MB('#8fd0ff'), [-1.0, 1.35, 1.1], [1, 1, 1], [0, 0, 0], P);
const lav = pessoa(P, { camisa: '#e07a1f', calca: '#2f3a63', escala: 1.0 }); lav.raiz.position.set(0, 0, -0.2); lav.raiz.rotation.y = 0;
const bolhasP = []; for (let i = 0; i < 16; i++) bolhasP.push(add(SPH(0.07 + 0.06 * hash(i + 20), 12, 8), M('#fff', { roughness: 0.1, transparent: true, opacity: 0.8 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], P));

function quadro(t) {
  const falando = { ...POSES.falando(t) };
  ze.raiz.visible = false; lav.raiz.visible = false; bolhasS.forEach((b) => (b.visible = false));
  const bolhaZe = (v) => bolhasS.forEach((b, i) => { b.visible = v; const u = (t * 0.5 + hash(i)) % 1; b.position.set(-1.9 + 0.5 * Math.sin(t * 2 + i) + (hash(i + 2) - 0.5) * 0.8, 1.0 + u * 3.2, 0.2); b.scale.setScalar(1 - 0.4 * u); });
  if (t < E.w_agua) {
    zeFala(t, mix(falando, POSES.aponta(t), seg(t, 0.8, 1.4))); bolhaZe(true); sabonete.rotation.y = 0.4 + 0.1 * Math.sin(t);
    const p = io(seg(t, 0, E.w_agua));
    return { mundo: S, cam: [lerp(0.3, 0.0, p), 2.0, lerp(10.8, 9.6, p)], olha: [-0.1, 1.7, 0], fov: 36 };
  }
  if (t < E.w_mol) {
    gotas.forEach((g, i) => { const u = t * 0.3 + i * 0.37; g.position.set(-1.3 + 2.6 * hash(i + 8), 3.55 + 0.18 * Math.sin(u * 3 + i) + 0.1 * hash(i), -0.5 + hash(i + 1) * 1.0); g.scale.set(1.3, 0.8, 1.3); g.visible = true; });
    const p = io(seg(t, E.w_agua, E.w_mol));
    return { mundo: A, cam: [lerp(-0.6, 0.6, p), 3.0, lerp(12, 11, p)], olha: [0, 2.7, 0], fov: 40 };
  }
  if (t < E.w_bola) {
    const u = t - E.w_mol; molG.rotation.y = t * 0.8; molG.position.y = 0.6 + 0.1 * Math.sin(t * 2); const s = 1 + 0.06 * Math.sin(t * 5);
    molG.scale.setScalar(s * ob(seg(u, 0, 0.6)));
    const p = io(seg(t, E.w_mol, E.w_bola));
    return { mundo: Mo, cam: [0, 0.7, lerp(9.5, 8.6, p)], olha: [0, 0.6, 0], fov: 40 };
  }
  if (t < E.w_ralo) {
    const u = t - E.w_bola; micela.rotation.y = t * 0.5; micela.rotation.x = 0.3 * Math.sin(t * 0.7);
    mols.forEach((m) => { const q = io(seg(u, m.at * 2.2, m.at * 2.2 + 1.3)); m.g.visible = true; m.g.scale.setScalar(1); m.g.position.copy(m.lon).multiplyScalar(0); const r0 = 1 - q; m.g.children.forEach((c) => c.position.addScaledVector(new T.Vector3(0, 0, 0), 0)); m.g.position.copy(m.d).multiplyScalar(0); m.g.position.copy(m.d).multiplyScalar(r0 * 5); m.g.scale.setScalar(0.4 + 0.6 * q); });
    micela.position.y = 2.4 + 0.08 * Math.sin(t * 2);
    const p = io(seg(t, E.w_bola, E.w_ralo));
    return { mundo: Bo, cam: [0, 2.4, lerp(10, 8.6, p)], olha: [0, 2.4, 0], fov: 40 };
  }
  if (t < E.w_mao) {
    const u = seg(t, E.w_ralo, E.w_mao - 0.8); rioTx.offset.y = -t * 1.2;
    bolR.position.set(0, 0.55 + (u > 0.85 ? 0 : 0.05 * Math.sin(t * 6)), lerp(-3, 0.4, io(u))); bolR.rotation.y = t; bolR.scale.setScalar(1 - 0.8 * seg(u, 0.85, 1));
    const p = io(seg(t, E.w_ralo, E.w_mao));
    return { mundo: R, cam: [lerp(-2, 2, p), 5.5, lerp(10, 9, p)], olha: [0, 0.6, -0.8], fov: 40 };
  }
  if (t < E.w_fim) {
    lav.raiz.visible = true; const pr = POSES.falando(t); lav.pose(mix(pr, { oL: [-0.45, -1.35 + 0.25 * Math.sin(t * 9)], oR: [0.45, -1.35 - 0.25 * Math.sin(t * 9)], cL: -1.3, cR: -1.3 }, 1)); lav.rosto(t, { boca: fala(t) });
    bolhasP.forEach((b, i) => { const k = (t * 0.7 + hash(i)) % 1; b.position.set(-0.45 + 0.9 * hash(i + 3) + 0.15 * Math.sin(t * 3 + i), 1.3 + k * 0.8, 0.5 + 0.3 * hash(i + 6)); b.scale.setScalar(1 - 0.5 * k); });
    fio.scale.y = 1 + 0.1 * Math.sin(t * 20);
    const p = io(seg(t, E.w_mao, E.w_fim));
    return { mundo: P, cam: [lerp(-0.8, 0.5, p), 2.2, lerp(8.5, 7.5, p)], olha: [0, 1.6, 0.4], fov: 40 };
  }
  zeFala(t, t > E.w_fim + 0.6 ? mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9)) : falando); bolhaZe(true);
  return { mundo: S, cam: [0.2, 2.0, 9.8], olha: [0.0, 1.7, 0], fov: 36 };
}

roda({
  quadro,
  destaque: /sabão|gordura|água|pontas|molécula|bolinha|ralo|vinte|segue|curte|limpinho/i,
  textos: {
    titulo: [0.25, E.w_agua - 0.1, 'COMO O SABÃO<br><i>TIRA A GORDURA?</i><small>por dentro</small>'],
    chips: [[E.w_agua + 0.05, E.w_mol - 0.1, '<b>💧</b>ÁGUA E GORDURA NÃO SE MISTURAM'], [E.w_mol + 0.05, E.w_bola - 0.1, '<b>🧼</b>SABÃO: UMA PONTA PRA ÁGUA, OUTRA PRA GORDURA'],
      [E.w_bola + 0.05, E.w_ralo - 0.1, '<b>🫧</b>A GORDURA FICA PRESA NA BOLINHA'], [E.w_ralo + 0.05, E.w_mao - 0.1, '<b>🚰</b>A ÁGUA LEVA TUDO PRO RALO'],
      [E.w_mao + 0.05, E.w_fim - 0.1, '<b>🙌</b>LAVE POR UNS 20 SEGUNDOS']],
    grandes: [], flash: [E.d_duas, E.d_vinte],
  },
});

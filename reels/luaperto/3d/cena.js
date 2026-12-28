// E se: a Lua ficasse na metade da distância (dobro da largura no céu, marés 8x, chão sobe e desce mais).
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda, texCanvas } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';
import { casinha } from '/motor3d/objetos.js';
const MB = (c, o = {}) => new T.MeshBasicMaterial({ color: c, ...o });

const KS = mundo({ ceu: '#cfe9f2', hemi: ['#fff6e4', '#8a7a60', 1.1], sol: ['#fff1d6', 1.8, [4, 9, 8]], sombra: 7 });
const S = KS.s;
add(new T.PlaneGeometry(26, 14), M('#e4cf9f'), [0, 0, 2], [1, 1, 1], [-Math.PI / 2, 0, 0], S);
add(new T.BoxGeometry(26, 12, 0.2), M('#dcc7e8'), [0, 6, -1.6], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(26, 0.2, 0.26), M('#8a6440'), [0, 0.1, -1.45], [1, 1, 1], [0, 0, 0], S);
const ze = pessoa(S, { ze: true, camisa: '#8a3a3a', escala: 0.9 });
function zeFala(t, pose) { ze.raiz.visible = true; ze.raiz.position.set(0.6, 0, 0.8); ze.raiz.rotation.set(0, -0.3, 0); ze.pose(pose); ze.rosto(t, { boca: fala(t) }); }
const luaTx = texCanvas(512, 256, (c, w, h) => { c.fillStyle = '#c9c6bd'; c.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { c.fillStyle = hash(i) > 0.5 ? '#a8a59c' : '#dedbd2'; c.beginPath(); c.arc(hash(i + 1) * w, hash(i + 2) * h, 6 + hash(i + 3) * 26, 0, 7); c.fill(); } });
const terraTx = texCanvas(512, 256, (c, w, h) => { c.fillStyle = '#2f7ad0'; c.fillRect(0, 0, w, h); for (let i = 0; i < 22; i++) { c.fillStyle = i % 3 ? '#4aa04a' : '#7ab04a'; c.beginPath(); c.ellipse(hash(i) * w, 30 + hash(i + 50) * (h - 60), 18 + hash(i + 9) * 40, 10 + hash(i + 3) * 22, hash(i + 7) * 3, 0, 7); c.fill(); } });
const globo = grupo(S, [-1.8, 3.3, 0.2]);
add(SPH(1.1, 32, 24), M('#fff', { map: terraTx, roughness: 0.6 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], globo);
add(new T.TorusGeometry(1.3, 0.05, 8, 40), M('#c8a04a', { metalness: 0.6 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], globo);
add(new T.CylinderGeometry(0.1, 0.1, 2.2, 10), M('#6a4a30'), [0, -1.9, 0], [1, 1, 1], [0, 0, 0], globo);

// espaço: Terra e Lua lado a lado
const KE = mundo({ ceu: '#05081c', hemi: ['#e6eeff', '#2a3a5a', 1.0], sol: ['#fff3d0', 2.2, [-6, 4, 10]], sombra: 6 });
const E3 = KE.s;
for (let i = 0; i < 120; i++) add(SPH(0.05, 6, 4), MB('#fff'), [(hash(i) - 0.5) * 40, (hash(i + 5) - 0.5) * 24, -10], [1, 1, 1], [0, 0, 0], E3);
const terraE = add(SPH(2.2, 40, 30), M('#fff', { map: terraTx, roughness: 0.6 }), [0, -5.5, 0], [1, 1, 1], [0, 0, 0], E3);
const luaE = add(SPH(0.6, 32, 24), M('#fff', { map: luaTx, roughness: 1 }), [0, 6.5, 0], [1, 1, 1], [0, 0, 0], E3);
const fita = add(new T.BoxGeometry(0.1, 1, 0.1), MB('#ffd23a'), [3.0, 0, 0], [1, 1, 1], [0, 0, 0], E3);
const pontaA = add(new T.BoxGeometry(0.6, 0.1, 0.1), MB('#ffd23a'), [3.0, -3.3, 0], [1, 1, 1], [0, 0, 0], E3), pontaB = add(new T.BoxGeometry(0.6, 0.1, 0.1), MB('#ffd23a'), [3.0, 5.9, 0], [1, 1, 1], [0, 0, 0], E3);

// céu noturno com a pessoa olhando para a Lua
const KC = mundo({ ceu: '#0b1238', hemi: ['#a8b8ff', '#1a2038', 0.9], sol: ['#cfd8ff', 1.2, [3, 6, 8]], sombra: 7 });
const C = KC.s;
add(new T.PlaneGeometry(80, 60), M('#2f4a3a'), [0, 0, -10], [1, 1, 1], [-Math.PI / 2, 0, 0], C);
for (let i = 0; i < 160; i++) add(SPH(0.07, 6, 4), MB('#fff'), [(hash(i) - 0.5) * 60, 1 + hash(i + 5) * 22, -28], [1, 1, 1], [0, 0, 0], C);
const luaC = add(SPH(1, 40, 30), M('#fff', { map: luaTx, roughness: 1, emissive: '#bdbab0', emissiveMap: luaTx, emissiveIntensity: 0.7 }), [0, 7, -18], [1, 1, 1], [0, 0, 0], C);
const luaVelha = add(new T.RingGeometry(1.0, 1.06, 60), MB('#ffd23a'), [0, 7, -17.5], [1, 1, 1], [0, 0, 0], C);
const olha = pessoa(C, { camisa: '#e07a1f', calca: '#2f3a63', escala: 1.0 }); olha.raiz.position.set(0, 0, 0); olha.raiz.rotation.y = 0.5;

// praia
const KP = mundo({ ceu: '#8fcdf0', hemi: ['#fff6e4', '#7a8a5a', 1.15], sol: ['#fff1d6', 2.0, [4, 12, 8]], nevoa: ['#cfe8f6', 30, 80], sombra: 9 });
const P = KP.s;
add(new T.PlaneGeometry(80, 60), M('#e6cc8a'), [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0], P);
const mar = add(new T.BoxGeometry(80, 3, 40), M('#2f8fd0', { transparent: true, opacity: 0.88, roughness: 0.2 }), [0, -1.3, -25], [1, 1, 1], [0, 0, 0], P);
const espuma = add(new T.BoxGeometry(80, 0.06, 0.6), MB('#ffffff'), [0, 0.2, -5], [1, 1, 1], [0, 0, 0], P);
const casas = []; for (const [x, z, c] of [[-7, -3, '#f2d6a0'], [1.4, -0.2, '#e8a0a0'], [7, -3, '#a0d0e8']]) casas.push(casinha(P, [x, 0, z], 1.1, c));
add(new T.CylinderGeometry(0.12, 0.16, 3.2, 8), M('#7a5a3a'), [-6, 1.6, 1.8], [1, 1, 1], [0, 0, 0], P); add(SPH(0.9, 12, 8), M('#2f8a3a'), [-6, 3.4, 1.8], [1.6, 0.5, 1.6], [0, 0, 0], P);
const luaP = add(SPH(1, 32, 24), M('#fff', { map: luaTx, roughness: 1, emissive: '#bdbab0', emissiveMap: luaTx, emissiveIntensity: 0.6 }), [4, 11, -30], [1, 1, 1], [0, 0, 0], P);
const turista = pessoa(P, { camisa: '#e0453a', calca: '#2f3a63', escala: 1.0 }); turista.raiz.position.set(-0.9, 0, 2.2);

// chão que sobe e desce
const KG = mundo({ ceu: '#8fcdf0', hemi: ['#fff6e4', '#6a8a4a', 1.15], sol: ['#fff1d6', 2.0, [4, 12, 8]], nevoa: ['#cfe8f6', 25, 70], sombra: 9 });
const G = KG.s;
add(new T.PlaneGeometry(80, 60), M('#6aa84a'), [0, -0.01, -5], [1, 1, 1], [-Math.PI / 2, 0, 0], G);
const solo = grupo(G, [0, 0, 0]); add(new T.CylinderGeometry(3.4, 3.4, 0.5, 40), M('#8a6a4a'), [0, -0.25, 0], [1, 1, 1], [0, 0, 0], solo); add(new T.CylinderGeometry(3.4, 3.4, 0.08, 40), M('#6aa84a'), [0, 0.0, 0], [1, 1, 1], [0, 0, 0], solo);
const parado = pessoa(solo, { camisa: '#3a7ae0', calca: '#2f3a63', escala: 1.0 }); parado.raiz.position.set(0, 0.04, 0.4);
const mastro = grupo(G, [1.7, 0, 0.8]); mastro.scale.setScalar(0.6); add(new T.CylinderGeometry(0.06, 0.06, 4.6, 8), M('#fff'), [0, 2.3, 0], [1, 1, 1], [0, 0, 0], mastro);
for (let y = 0.5; y <= 4.01; y += 0.5) add(new T.BoxGeometry(0.5, 0.05, 0.05), MB('#e07a1f'), [-0.25, y, 0], [1, 1, 1], [0, 0, 0], mastro);
const linha = { position: { y: 0 } };

function quadro(t) {
  const falando = { ...POSES.falando(t) };
  ze.raiz.visible = false; olha.raiz.visible = false; turista.raiz.visible = false;
  if (t < E.w_dist) {
    zeFala(t, mix(falando, POSES.aponta(t), seg(t, 0.8, 1.4))); globo.rotation.y = t * 0.6;
    const p = io(seg(t, 0, E.w_dist));
    return { mundo: S, cam: [lerp(0.3, 0.0, p), 2.0, lerp(10.8, 9.6, p)], olha: [-0.1, 1.7, 0], fov: 36 };
  }
  if (t < E.w_grande) {
    terraE.rotation.y = t * 0.15; luaE.rotation.y = t * 0.1;
    const u = oc(seg(t, E.w_dist + 0.4, E.d_mil + 0.2)); fita.scale.y = 0.001 + 9.2 * u; fita.position.y = -3.3 + 0.5 * 9.2 * u; pontaB.visible = u > 0.98; pontaA.visible = true;
    const p = io(seg(t, E.w_dist, E.w_grande));
    return { mundo: E3, cam: [0, -0.9, lerp(24, 22, p)], olha: [0.8, -0.9, 0], fov: 46 };
  }
  if (t < E.w_mare) {
    olha.raiz.visible = true; olha.pose(mix(POSES.parado(t), POSES.aponta(t), 0.8)); olha.rosto(t, {});
    const q = io(seg(t, E.w_grande + 0.3, E.d_dobro + 0.3)); luaC.scale.setScalar(lerp(1.0, 2.0, q)); luaC.position.y = lerp(7, 6.6, q); luaC.rotation.y = t * 0.05; luaVelha.position.y = 7; luaVelha.visible = true; luaVelha.scale.setScalar(1);
    const p = io(seg(t, E.w_grande, E.w_mare));
    return { mundo: C, cam: [lerp(-1.2, -0.6, p), 2.2, lerp(9, 8.2, p)], olha: [0, 3.6, -3], fov: 46 };
  }
  if (t < E.w_chao) {
    turista.raiz.visible = true; turista.pose(mix(POSES.parado(t), POSES.socorro(t), seg(t, E.d_oito, E.d_oito + 1.2))); turista.rosto(t, {});
    luaP.scale.setScalar(5); luaP.position.set(4, 12, -30);
    const q = io(seg(t, E.w_mare + 0.3, E.d_oito + 2.2)); const h = lerp(-0.1, 1.5, q) + 0.1 * Math.sin(t * 2.2);
    mar.position.set(0, h - 1.5, lerp(-30, -19.2, q)); espuma.visible = false;
    const p = io(seg(t, E.w_mare, E.w_chao));
    return { mundo: P, cam: [lerp(-0.4, 0.3, p), 2.2, lerp(13, 12, p)], olha: [0.2, 1.5, 0], fov: 42 };
  }
  if (t < E.w_longe) {
    parado.raiz.visible = true; parado.pose(POSES.parado(t)); parado.rosto(t, {});
    const amp = 0.28; const y = amp * Math.sin((t - E.w_chao) * 2.4); solo.position.y = y; linha.position.y = 0.04;
    const p = io(seg(t, E.w_chao, E.w_longe));
    return { mundo: G, cam: [lerp(0.6, 0.9, p), 1.9, lerp(10.5, 9.6, p)], olha: [0.9, 1.6, 0], fov: 44 };
  }
  if (t < E.w_fim) {
    turista.raiz.visible = true; turista.pose(mix(POSES.parado(t), POSES.aceno(t), 0.7)); turista.rosto(t, { boca: fala(t) });
    luaP.scale.setScalar(1.2); luaP.position.set(4, 11, -30); mar.position.set(0, -1.6, -30); espuma.visible = false;
    const p = io(seg(t, E.w_longe, E.w_fim));
    return { mundo: P, cam: [lerp(-0.4, 0.3, p), 2.2, lerp(13, 12, p)], olha: [0.2, 1.5, 0], fov: 42 };
  }
  zeFala(t, t > E.w_fim + 0.6 ? mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9)) : falando); globo.rotation.y = t * 0.6;
  return { mundo: S, cam: [0.2, 2.0, 9.8], olha: [0.0, 1.7, 0], fov: 36 };
}

roda({
  quadro,
  destaque: /lua|distância|mil|maior|dobro|marés|oito|mar|chão|longe|segue|curte|praias/i,
  textos: {
    titulo: [0.25, E.w_dist - 0.1, 'E SE A LUA<br><i>CHEGASSE MAIS PERTO?</i><small>e se...?</small>'],
    chips: [[E.w_dist + 0.05, E.w_grande - 0.1, '<b>🌕</b>HOJE: 384 MIL KM DA TERRA'], [E.w_grande + 0.05, E.w_mare - 0.1, '<b>🔭</b>NA METADE: O DOBRO DA LARGURA'],
      [E.w_mare + 0.05, E.w_chao - 0.1, '<b>🌊</b>MARÉS 8 VEZES MAIORES'], [E.w_chao + 0.05, E.w_longe - 0.1, '<b>🌍</b>ATÉ O CHÃO SOBE E DESCE MAIS'],
      [E.w_longe + 0.05, E.w_fim - 0.1, '<b>😌</b>AINDA BEM QUE ELA FICA LONGE']],
    grandes: [], flash: [E.d_mil, E.d_dobro, E.d_oito],
  },
});

// Por dentro: como a vela queima (cera derrete, sobe pelo pavio, vira vapor, vapor queima; cera esfria o pavio).
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';
const MB = (c, o = {}) => new T.MeshBasicMaterial({ color: c, ...o });

// sala do Seu Zé
const KS = mundo({ ceu: '#cfe9f2', hemi: ['#fff6e4', '#8a7a60', 1.1], sol: ['#fff1d6', 1.8, [4, 9, 8]], sombra: 7 });
const S = KS.s;
add(new T.PlaneGeometry(26, 14), M('#e4cf9f'), [0, 0, 2], [1, 1, 1], [-Math.PI / 2, 0, 0], S);
add(new T.BoxGeometry(26, 12, 0.2), M('#dcc7e8'), [0, 6, -1.6], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(26, 0.2, 0.26), M('#8a6440'), [0, 0.1, -1.45], [1, 1, 1], [0, 0, 0], S);
const ze = pessoa(S, { ze: true, camisa: '#b04a2a', escala: 0.9 });
function zeFala(t, pose) { ze.raiz.visible = true; ze.raiz.position.set(0.6, 0, 0.8); ze.raiz.rotation.set(0, -0.3, 0); ze.pose(pose); ze.rosto(t, { boca: fala(t) }); }
// vela pequena na mesinha, atrás do Seu Zé
add(RB(1.6, 0.4, 1.0, 0.06), M('#8a6440'), [-1.3, 0.2, 0.2], [1, 1, 1], [0, 0, 0], S);
add(new T.CylinderGeometry(0.22, 0.22, 0.9, 24), M('#f6ecd0', { roughness: 0.6 }), [-1.3, 0.85, 0.2], [1, 1, 1], [0, 0, 0], S);
add(new T.CylinderGeometry(0.015, 0.015, 0.12, 6), M('#222'), [-1.3, 1.35, 0.2], [1, 1, 1], [0, 0, 0], S);
const chamaZ = add(SPH(0.1, 16, 12), MB('#ffcf40'), [-1.3, 1.5, 0.2], [0.8, 1.7, 0.8], [0, 0, 0], S);

// vela grande, fundo escuro
const KV = mundo({ ceu: '#1a1830', hemi: ['#ffe9c0', '#2a2440', 0.9], sol: ['#ffd9a0', 1.1, [3, 8, 8]], sombra: 6 });
const V = KV.s;
add(new T.PlaneGeometry(30, 30), MB('#1a1830'), [0, 0, -4], [1, 1, 1], [0, 0, 0], V);
add(RB(5.0, 0.4, 3.0, 0.08), M('#6a4a30'), [0, -0.2, 0], [1, 1, 1], [0, 0, 0], V);
const BASE = 0.0, H0 = 4.0, R = 0.9;
const corpo = add(new T.CylinderGeometry(R, R, 1, 40), M('#f6ecd0', { roughness: 0.6 }), [0, 2, 0], [1, H0, 1], [0, 0, 0], V);
const poca = add(new T.CylinderGeometry(R * 0.82, R * 0.82, 0.12, 40), M('#ffd98a', { roughness: 0.15, transparent: true, opacity: 0.9, emissive: '#6a4010' }), [0, H0, 0], [1, 1, 1], [0, 0, 0], V);
const pavio = add(new T.CylinderGeometry(0.045, 0.045, 1, 8), M('#2a2420'), [0, H0 + 0.5, 0], [1, 1.0, 1], [0, 0, 0], V);
const ponta = add(SPH(0.05, 8, 6), MB('#ff7a20'), [0, H0 + 1.0, 0], [1, 1, 1], [0, 0, 0], V);
const chama = add(SPH(0.32, 24, 18), MB('#ff9a30'), [0, H0 + 1.5, 0], [1, 1.7, 1], [0, 0, 0], V);
const nucleo = add(SPH(0.2, 16, 12), MB('#fff0a0'), [0, H0 + 1.3, 0], [1, 1.6, 1], [0, 0, 0], V);
const halo = add(SPH(0.62, 20, 14), MB('#ffb030', { transparent: true, opacity: 0.18 }), [0, H0 + 1.5, 0], [1, 1.5, 1], [0, 0, 0], V);
const luz = new T.PointLight('#ffb050', 25, 14); luz.position.set(0, H0 + 1.6, 1.0); V.add(luz);
const NP = 12, sobem = [], vapores = [];
for (let i = 0; i < NP; i++) sobem.push(add(SPH(0.07, 10, 8), M('#ffd060', { emissive: '#8a5a10' }), [0, 0, 0], [1, 1, 1], [0, 0, 0], V));
for (let i = 0; i < NP; i++) vapores.push(add(SPH(0.13, 10, 8), MB('#e8f0ff', { transparent: true, opacity: 0.6 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], V));
const gotasC = []; for (let i = 0; i < 3; i++) gotasC.push(add(SPH(0.12, 10, 8), M('#ffd98a', { roughness: 0.2 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], V));

function vela(t, hAlt, f) {
  const h = hAlt; corpo.scale.y = h; corpo.position.y = h / 2; poca.position.y = h + 0.01;
  pavio.scale.y = 0.9; pavio.position.y = h + 0.45; const topo = h + 0.9;
  ponta.position.set(0, topo, 0); const k = 1 + 0.08 * Math.sin(t * 17) + 0.05 * Math.sin(t * 29 + 1);
  chama.position.set(0.02 * Math.sin(t * 9), topo + 0.5, 0); chama.scale.set(1 + 0.05 * Math.sin(t * 13), 1.7 * k, 1); nucleo.position.set(0, topo + 0.3, 0.2); nucleo.scale.set(1, 1.6 * k, 1);
  halo.position.set(0, topo + 0.5, 0); halo.scale.set(1, 1.5 * k, 1); luz.position.y = topo + 0.6; luz.intensity = 22 + 4 * Math.sin(t * 17);
  chama.visible = nucleo.visible = f.chama; halo.visible = false;
  sobem.forEach((s, i) => { if (!f.sobe) { s.visible = false; return; } const u = (t * 0.45 + i / NP) % 1; s.visible = true; const a = i * 2.4; s.position.set(R * 0.82 * (1 - u) * Math.cos(a) * (u < 0.35 ? 1 : 0) + 0.06 * Math.cos(a) * (u >= 0.35 ? 1 : 0), u < 0.35 ? h + 0.08 : h + 0.1 + (u - 0.35) / 0.65 * 0.75, R * 0.82 * (1 - u) * Math.sin(a) * (u < 0.35 ? 1 : 0) + 0.06 * Math.sin(a) * (u >= 0.35 ? 1 : 0)); s.scale.setScalar(0.9 + 0.2 * hash(i)); });
  vapores.forEach((s, i) => { if (!f.vapor) { s.visible = false; return; } const u = (t * 0.6 + i / NP) % 1; s.visible = true; s.position.set(0.12 * Math.sin(i * 3 + t * 3) * (1 - u * 0.5), topo + 0.1 + u * 0.55, 0.1 * Math.cos(i * 2 + t * 2)); s.scale.setScalar(1.2 - 0.7 * u); s.material.opacity = 0.55 * (1 - u); });
  gotasC.forEach((g, i) => { if (!f.escorre) { g.visible = false; return; } const u = (t * 0.2 + i / 3) % 1; g.visible = true; const a = 1 + i * 2.1; g.position.set(Math.cos(a) * (R + 0.02), h - u * 1.6, Math.sin(a) * (R + 0.02)); g.scale.set(0.8, 1.4 - 0.4 * u, 0.8); });
}

function quadro(t) {
  const falando = { ...POSES.falando(t) };
  ze.raiz.visible = false;
  const vz = (u) => lerp(3.0, 0.3, u);
  if (t < E.w_cera) {
    zeFala(t, mix(falando, POSES.aponta(t), seg(t, 0.8, 1.4))); chamaZ.scale.set(0.8, 1.7 + 0.2 * Math.sin(t * 15), 0.8);
    const p = io(seg(t, 0, E.w_cera));
    return { mundo: S, cam: [lerp(0.3, 0.0, p), 2.0, lerp(10.8, 9.6, p)], olha: [-0.1, 1.7, 0], fov: 36 };
  }
  if (t < E.w_sobe) { // chama derrete a cera perto do pavio
    vela(t, H0, { chama: true, sobe: false, vapor: false, escorre: true });
    const p = io(seg(t, E.w_cera, E.w_sobe));
    return { mundo: V, cam: [lerp(-1, 1, p), lerp(6.4, 5.6, p), lerp(11, 8.6, p)], olha: [0, 4.3, 0], fov: 40 };
  }
  if (t < E.w_vapor) { // cera sobe pelo pavio
    vela(t, H0, { chama: true, sobe: true, vapor: false, escorre: false });
    const p = io(seg(t, E.w_sobe, E.w_vapor));
    return { mundo: V, cam: [lerp(0.5, -0.3, p), lerp(5.4, 5.3, p), lerp(7.6, 5.4, p)], olha: [0, 4.5, 0], fov: 38 };
  }
  if (t < E.w_pavio) { // vira vapor e queima
    vela(t, H0, { chama: true, sobe: true, vapor: true, escorre: false });
    const p = io(seg(t, E.w_vapor, E.w_pavio));
    return { mundo: V, cam: [lerp(-0.6, 0.6, p), lerp(5.7, 5.9, p), lerp(5.2, 4.2, p)], olha: [0, 5.1, 0], fov: 38 };
  }
  if (t < E.w_dura) { // cera líquida esfria o pavio
    vela(t, H0, { chama: true, sobe: true, vapor: false, escorre: false });
    const p = io(seg(t, E.w_pavio, E.w_dura));
    return { mundo: V, cam: [lerp(0.7, -0.4, p), lerp(5.4, 5.2, p), lerp(5.2, 6.4, p)], olha: [0, 4.6, 0], fov: 38 };
  }
  if (t < E.w_fim) { // vela gasta devagar (tempo passando)
    const u = io(seg(t, E.w_dura, E.w_fim - 0.4));
    vela(t, lerp(H0, 2.3, u), { chama: true, sobe: true, vapor: false, escorre: true });
    return { mundo: V, cam: [lerp(-1, 1, io(seg(t, E.w_dura, E.w_fim))), 4.2, lerp(11, 10, io(seg(t, E.w_dura, E.w_fim)))], olha: [0, 3.2, 0], fov: 40 };
  }
  zeFala(t, t > E.w_fim + 0.6 ? mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9)) : falando); chamaZ.scale.set(0.8, 1.7 + 0.2 * Math.sin(t * 15), 0.8);
  return { mundo: S, cam: [0.2, 2.0, 9.8], olha: [0.0, 1.7, 0], fov: 36 };
}

roda({
  quadro,
  destaque: /vela|pavio|cera|chama|vapor|fogo|derrete|sobe|horas|segue|curte/i,
  textos: {
    titulo: [0.25, E.w_cera - 0.1, 'COMO A VELA<br><i>QUEIMA?</i><small>por dentro</small>'],
    chips: [[E.w_cera + 0.05, E.w_sobe - 0.1, '<b>🔥</b>A CHAMA DERRETE A CERA'], [E.w_sobe + 0.05, E.w_vapor - 0.1, '<b>🧵</b>A CERA SOBE PELO PAVIO'],
      [E.w_vapor + 0.05, E.w_pavio - 0.1, '<b>💨</b>VIRA VAPOR E PEGA FOGO'], [E.w_pavio + 0.05, E.w_dura - 0.1, '<b>💧</b>A CERA LÍQUIDA ESFRIA O PAVIO'],
      [E.w_dura + 0.05, E.w_fim - 0.1, '<b>⏳</b>GASTA UM POUQUINHO POR VEZ']],
    grandes: [], flash: [E.d_vapor],
  },
});

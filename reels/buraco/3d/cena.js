// E se a gente cavasse um buraco até o outro lado da Terra? Tomadas casadas com E.*.
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda, v3, texCanvas } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';

const poe = (obj, pai) => { if (obj.parent !== pai) pai.add(obj); };
const dummy = new T.Group();

// mundo 1: sala do Seu Zé
const KS = mundo({ ceu: '#f2dca6', hemi: ['#fff6e4', '#8a7a60', 1.1], sol: ['#fff1d6', 1.8, [4, 9, 8]], sombra: 7 });
const S = KS.s;
const piso = texCanvas(512, 512, (c) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? '#e9dcc0' : '#c9ab80'; c.fillRect(i * 64, j * 64, 64, 64); } });
piso.wrapS = piso.wrapT = T.RepeatWrapping; piso.repeat.set(5, 3);
add(new T.PlaneGeometry(22, 12), M('#fff', { map: piso, roughness: 0.5 }), [0, 0, 2], [1, 1, 1], [-Math.PI / 2, 0, 0], S);
add(new T.BoxGeometry(22, 10, 0.2), M('#a9d9ea'), [0, 5, -1.6], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(22, 0.18, 0.24), M('#8a6440'), [0, 0.09, -1.45], [1, 1, 1], [0, 0, 0], S);
// globo de enfeite na parede
const globo = add(SPH(0.8, 40, 28), M('#2a73c4'), [-0.9, 2.6, 0.2], [1, 1, 1], [0, 0, 0.4], S);
for (const [x, y, z, s] of [[-1.3, 2.8, 0.85, 0.3], [-0.5, 2.3, 0.88, 0.26], [-0.8, 3.1, 0.55, 0.2]]) add(SPH(s, 12, 9), M('#4ea23c'), [x, y, z], [1, 0.8, 0.5], [0, 0, 0], S);
add(new T.CylinderGeometry(0.06, 0.06, 1.0, 10), M('#8a6440'), [-0.9, 1.7, 0.2], [1, 1, 1], [0, 0, 0], S);
const ze = pessoa(S, { ze: true, camisa: '#4f8a5a', escala: 0.9 });
function zeFala(t, pose) { ze.raiz.position.set(1.0, 0, 0.8); ze.raiz.rotation.set(0, -0.35, 0); ze.pose(pose); ze.rosto(t, { boca: fala(t) }); }

// mundo 2: corte da Terra no espaço
const KP = mundo({ ceu: '#070c24', hemi: ['#9aaad0', '#1a2038', 0.9], sol: ['#ffffff', 1.0, [3, 6, 12]], sombra: 6 });
const P = KP.s;
for (let i = 0; i < 160; i++) add(SPH(0.03 + hash(i + 9) * 0.05, 6, 5), new T.MeshBasicMaterial({ color: '#fff' }), [(hash(i) - 0.5) * 22, (hash(i + 7) - 0.5) * 30, -6 - hash(i + 4) * 6], [1, 1, 1], [0, 0, 0], P);
const R = 3.0;
const disco = (r, cor, z) => add(new T.CylinderGeometry(r, r, 0.6, 72), new T.MeshBasicMaterial({ color: cor }), [0, 0, z], [1, 1, 1], [Math.PI / 2, 0, 0], P);
disco(R, '#2a73c4', 0); disco(R - 0.12, '#7a5a3a', 0.01); disco(R - 0.7, '#d9602a', 0.02); disco(1.75, '#f0902a', 0.03); disco(0.95, '#ffd23a', 0.04);
for (let i = 0; i < 26; i++) { const a = hash(i) * 6.283; if (Math.abs(Math.sin(a)) < 0.2) continue; add(SPH(0.12 + hash(i + 2) * 0.1, 10, 8), new T.MeshBasicMaterial({ color: '#4ea23c' }), [Math.cos(a) * (R - 0.02), Math.sin(a) * (R - 0.02), 0.31], [1.3, 0.8, 0.3], [0, 0, a], P); }
// túnel
const tunB = add(new T.BoxGeometry(0.8, 2 * R + 0.3, 0.05), new T.MeshBasicMaterial({ color: '#ffe9a0' }), [0, 0, 0.33], [1, 1, 1], [0, 0, 0], P);
const tun = add(new T.BoxGeometry(0.68, 2 * R + 0.2, 0.08), new T.MeshBasicMaterial({ color: '#150d08' }), [0, 0, 0.36], [1, 1, 1], [0, 0, 0], P);
// furo de 12 km (bem pequeno) no topo
const notch = add(new T.BoxGeometry(0.6, 0.2, 0.08), new T.MeshBasicMaterial({ color: '#150d08' }), [0, R - 0.1, 0.4], [1, 1, 1], [0, 0, 0], P);
const marca = add(SPH(0.16, 14, 10), new T.MeshBasicMaterial({ color: '#ff3a3a' }), [0, R + 0.5, 0.5], [1, 1, 1], [0, 0, 0], P);
const rastro = []; for (let i = 0; i < 10; i++) rastro.push(add(SPH(0.06, 6, 5), new T.MeshBasicMaterial({ color: '#fff7b0', transparent: true, opacity: 0.5 }), [0, 0, 0.5], [1, 1, 1], [0, 0, 0], P));
const viajante = pessoa(dummy, { pele: '#e8b48e', camisa: '#e04a3a', calca: '#2d3a55', cabelo: { estilo: 'curto', cor: '#3a2a1a' }, barriga: 0.2, escala: 0.55 });
viajante.raiz.visible = false;

const TQ = E.d_centro + 0.2 - E.w_cai; // um quarto do ciclo
const omega = Math.PI / 2 / TQ;
const Y = (t) => R * Math.cos(omega * (t - E.w_cai));

function quadro(t) {
  const falando = { ...POSES.falando(t) };
  const aceno = mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9));
  viajante.raiz.visible = false; ze.raiz.visible = false; marca.visible = false; notch.visible = false; rastro.forEach((m) => (m.visible = false));
  tun.visible = tunB.visible = false;
  globo.rotation.y = t * 0.6;
  if (t < E.w_fundo) {
    ze.raiz.visible = true; zeFala(t, mix(falando, POSES.aponta(t), seg(t, 0.4, 1.0)));
    const p = io(seg(t, 0, E.w_fundo));
    return { mundo: S, cam: [lerp(0.3, 0.2, p), 2.0, lerp(10.8, 9.6, p)], olha: [0.1, 1.7, 0], fov: 36 };
  }
  if (t < E.w_imagine) { // furo de 12 km é minúsculo perto da Terra
    notch.visible = true; marca.visible = true; marca.position.y = R + 0.55 + 0.1 * Math.sin(t * 5); marca.scale.setScalar(1 + 0.15 * Math.sin(t * 8));
    const p = io(seg(t, E.w_fundo, E.w_imagine));
    return { mundo: P, cam: [lerp(0, 0.3, p), lerp(0.6, 1.0, p), lerp(22, 20.5, p)], olha: [0, lerp(0.8, 0.6, p), 0], fov: 36 };
  }
  if (t < E.w_cai) { // o buraco aparece de ponta a ponta
    tun.visible = tunB.visible = true;
    const g = oc(seg(t, E.w_imagine + 0.2, E.w_imagine + 2.2));
    tun.scale.y = tunB.scale.y = Math.max(0.001, g); tun.position.y = tunB.position.y = (R + 0.1) * (1 - g);
    viajante.raiz.visible = true; poe(viajante.raiz, P);
    const vv = ob(seg(t, E.w_imagine + 1.2, E.w_imagine + 2.4));
    viajante.raiz.position.set(lerp(-2.2, 0.0, vv), R - 0.05, 0.7); viajante.raiz.rotation.set(0, 0, 0);
    viajante.pose(mix(POSES.parado(t), POSES.bracos_cima(t), seg(t, E.w_cai - 1.5, E.w_cai))); viajante.rosto(t, { boca: 0 });
    const p = io(seg(t, E.w_imagine, E.w_cai));
    return { mundo: P, cam: [0, lerp(1.0, 1.4, p), lerp(20.5, 19, p)], olha: [0, lerp(0.6, 1.8, p), 0], fov: 36 };
  }
  // cai, passa pelo centro, sobe e vai e volta (movimento de balanço)
  tun.visible = tunB.visible = true; tun.scale.y = tunB.scale.y = 1; tun.position.y = tunB.position.y = 0;
  const y = Y(t);
  viajante.raiz.visible = true; poe(viajante.raiz, P);
  viajante.raiz.position.set(0, y - 0.5, 0.7); viajante.raiz.rotation.set(0, 0, 0);
  viajante.pose(POSES.queda(t)); viajante.rosto(t, { boca: 0.5, medo: 0.2 });
  rastro.forEach((m, i) => { const tt = t - 0.1 * (i + 1); m.visible = tt > E.w_cai; m.position.set(0, Y(tt), 0.5); m.material.opacity = 0.5 * (1 - i / 10); m.scale.setScalar(1 - i * 0.07); });
  const p = io(seg(t, E.w_cai, E.w_fim));
  return { mundo: P, cam: [0, lerp(1.2, 0.2, p), lerp(19, 21, p)], olha: [0, lerp(1.0, 0.2, p), 0], fov: 36 };
}
function quadroFecho(t) {
  const falando = { ...POSES.falando(t) };
  const aceno = mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9));
  ze.raiz.visible = true; zeFala(t, t > E.w_fim + 0.6 ? aceno : falando);
  return { mundo: S, cam: [0.2, 2.0, 10.0], olha: [0.1, 1.8, 0], fov: 36 };
}
roda({
  quadro: (t) => (t >= E.w_fim ? quadroFecho(t) : quadro(t)),
  destaque: /buraco|terra|doze|quilômetros|ar|centro|rápido|devagar|quarenta|minutos|balanço|segue|curte/i,
  textos: {
    titulo: [0.25, E.w_fundo - 0.1, 'BURACO ATÉ<br><i>O OUTRO LADO</i><small>da Terra</small>'],
    chips: [[E.w_fundo + 0.05, E.w_imagine - 0.1, '<b>⛏️</b>NA VIDA REAL, NINGUÉM CONSEGUE'], [E.w_imagine + 0.05, E.w_cai - 0.1, '<b>💭</b>IMAGINE UM BURACO SEM AR'],
      [E.w_cai + 0.05, E.w_sobe - 0.1, '<b>⬇️</b>CAI CADA VEZ MAIS RÁPIDO'], [E.w_sobe + 0.05, E.w_balanco - 0.1, '<b>⬆️</b>SOBE CADA VEZ MAIS DEVAGAR'],
      [E.w_balanco + 0.05, E.w_fim - 0.1, '<b>↕️</b>VAI E VOLTA COMO BALANÇO']],
    grandes: [[E.d_doze - 0.3, E.w_imagine - 0.1, () => `12 km<small>o buraco mais fundo</small>`], [E.d_quarenta - 0.3, E.w_fim - 0.1, () => `40 min<small>até o outro lado</small>`]],
    flash: [E.d_doze, E.d_centro, E.d_quarenta],
  },
});

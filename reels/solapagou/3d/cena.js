// E se o Sol apagasse de repente? Tomadas casadas com E.*.
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda, v3, texCanvas } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';
import { casinha } from '/motor3d/objetos.js';

const tex = texCanvas(1024, 512, (c, w, h) => {
  c.fillStyle = '#2a73c4'; c.fillRect(0, 0, w, h); c.fillStyle = '#4ea23c';
  const bl = [[200, 150, 110, 70], [260, 330, 60, 90], [520, 140, 70, 60], [560, 280, 70, 100], [720, 150, 140, 70], [830, 360, 50, 35], [330, 90, 60, 30]];
  for (const [x, y, rx, ry] of bl) for (let k = 0; k < 14; k++) { c.beginPath(); c.ellipse(x + (hash(k + x) - 0.5) * rx, y + (hash(k + y) - 0.5) * ry, rx * 0.5 * (0.5 + hash(k)), ry * 0.5 * (0.5 + hash(k + 3)), 0, 0, 6.3); c.fill(); }
  c.fillStyle = '#f4f8ff'; c.fillRect(0, 0, w, 22); c.fillRect(0, h - 22, w, 22);
});
const terraMat = () => M('#ffffff', { map: tex, roughness: 0.8 });

// mundo 1: sala do Seu Zé
const KS = mundo({ ceu: '#f2dca6', hemi: ['#fff6e4', '#8a7a60', 1.1], sol: ['#fff1d6', 1.8, [4, 9, 8]], sombra: 7 });
const S = KS.s;
const piso = texCanvas(512, 512, (c) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? '#e9dcc0' : '#c9ab80'; c.fillRect(i * 64, j * 64, 64, 64); } });
piso.wrapS = piso.wrapT = T.RepeatWrapping; piso.repeat.set(5, 3);
add(new T.PlaneGeometry(22, 12), M('#fff', { map: piso, roughness: 0.5 }), [0, 0, 2], [1, 1, 1], [-Math.PI / 2, 0, 0], S);
add(new T.BoxGeometry(22, 10, 0.2), M('#a9d9ea'), [0, 5, -1.6], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(22, 0.18, 0.24), M('#8a6440'), [0, 0.09, -1.45], [1, 1, 1], [0, 0, 0], S);
// sol enfeitando a parede (apaga em "apagasse")
const solSala = add(SPH(0.7, 36, 26), new T.MeshBasicMaterial({ color: '#ffd23a' }), [-0.7, 2.5, 0.2], [1, 1, 1], [0, 0, 0], S);
const raiosSala = []; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283;
  raiosSala.push(add(new T.BoxGeometry(0.16, 0.5, 0.05), new T.MeshBasicMaterial({ color: '#ffb020' }), [-0.7 + Math.cos(a) * 1.05, 2.5 + Math.sin(a) * 1.05, 0.2], [1, 1, 1], [0, 0, a - Math.PI / 2], S)); }
const ze = pessoa(S, { ze: true, camisa: '#c05a3a', escala: 0.9 });
function zeFala(t, pose) { ze.raiz.position.set(1.0, 0, 0.8); ze.raiz.rotation.set(0, -0.35, 0); ze.pose(pose); ze.rosto(t, { boca: fala(t) }); }

// mundo 2: espaço
const KP = mundo({ ceu: '#030614', hemi: ['#6a7a9a', '#101828', 0.35], sol: ['#fff4dc', 3.0, [-6, 2.2, 0]], sombra: 6 });
const SP = KP.s;
for (let i = 0; i < 200; i++) { const a = hash(i) * 6.28, b = (hash(i + 7) - 0.5) * 2.6, rr = 14 + hash(i + 3) * 8;
  add(SPH(0.03 + hash(i + 9) * 0.04, 6, 5), new T.MeshBasicMaterial({ color: '#fff' }), [Math.cos(a) * rr * 0.9, 2.2 + b * 7, -10 - hash(i + 4) * 8], [1, 1, 1], [0, 0, 0], SP); }
const terra = add(SPH(1.0, 56, 40), terraMat(), [0, 2.3, 0], [1, 1, 1], [0, 0, 0.41], SP);
const solM = add(SPH(1.0, 36, 26), new T.MeshBasicMaterial({ color: "#ffd23a" }), [-2.6, 2.3, 0], [1, 1, 1], [0, 0, 0], SP);
const halo = add(SPH(1.35, 30, 22), new T.MeshBasicMaterial({ color: '#ffb020', transparent: true, opacity: 0.25 }), [-5, 2.3, 0], [1, 1, 1], [0, 0, 0], SP);
const pulso = add(SPH(0.28, 16, 12), new T.MeshBasicMaterial({ color: '#fff7b0' }), [-5, 2.3, 0.2], [1, 1, 1], [0, 0, 0], SP);
const pulsoH = add(SPH(0.5, 16, 12), new T.MeshBasicMaterial({ color: '#ffe060', transparent: true, opacity: 0.35 }), [-5, 2.3, 0.2], [1, 1, 1], [0, 0, 0], SP);
const elo = add(new T.BoxGeometry(1, 0.05, 0.05), new T.MeshBasicMaterial({ color: '#8fb0ff', transparent: true, opacity: 0.7 }), [0, 2.3, 0], [1, 1, 1], [0, 0, 0], SP);
const rastro = []; for (let i = 0; i < 14; i++) rastro.push(add(SPH(0.05, 6, 5), new T.MeshBasicMaterial({ color: '#9fc0ff', transparent: true, opacity: 0.6 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], SP));

// mundo 3: planeta congelado
const KG = mundo({ ceu: '#16223e', nevoa: ['#1c2a48', 12, 40], hemi: ['#8fa8d8', '#a8b8d0', 0.75], sol: ['#a8c0ff', 0.9, [-4, 8, 6]], sombra: 9 });
const G = KG.s;
add(new T.PlaneGeometry(60, 40), M('#e9f1fa', { roughness: 0.9 }), [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0], G);
function pinheiro(x, z, s) { const g = grupo(G, [x, 0, z]); g.scale.setScalar(s);
  add(new T.CylinderGeometry(0.1, 0.13, 0.8, 10), M('#5a4028'), [0, 0.4, 0], [1, 1, 1], [0, 0, 0], g);
  add(new T.ConeGeometry(0.6, 1.2, 12), M('#3a6a5a'), [0, 1.3, 0], [1, 1, 1], [0, 0, 0], g); add(new T.ConeGeometry(0.46, 0.9, 12), M('#4a7a68'), [0, 1.85, 0], [1, 1, 1], [0, 0, 0], g);
  add(new T.ConeGeometry(0.5, 0.5, 12), M('#f4f8ff'), [0, 1.6, 0], [1, 1, 1], [0, 0, 0], g); add(new T.ConeGeometry(0.34, 0.4, 12), M('#f4f8ff'), [0, 2.15, 0], [1, 1, 1], [0, 0, 0], g); return g; }
for (const [x, z, s] of [[-3.2, -0.6, 1.1], [-1.5, -1.6, 0.9], [2.8, -0.9, 1.2], [3.6, 0.2, 0.9], [-4.2, 0.6, 0.8], [0.3, -2.2, 1.0]]) pinheiro(x, z, s);
const cs = casinha(G, [0.2, 0, -0.5], 1.2, '#d9c8a8');
const gelos = []; for (let i = 0; i < 18; i++) gelos.push(add(new T.ConeGeometry(0.05, 0.35 + hash(i) * 0.2, 6), M('#bfe6ff', { transparent: true, opacity: 0.9, roughness: 0.1 }), [-0.5 + i * 0.1, 1.45, 0.2], [1, 1, 1], [Math.PI, 0, 0], G));
const neve = []; for (let i = 0; i < 160; i++) neve.push(add(SPH(0.035, 6, 5), new T.MeshBasicMaterial({ color: '#fff' }), [0, 0, 0], [1, 1, 1], [0, 0, 0], G));
add(SPH(0.5, 24, 18), new T.MeshBasicMaterial({ color: '#cfd8ea' }), [-4, 5.5, -6], [1, 1, 1], [0, 0, 0], G);

function quadro(t) {
  const falando = { ...POSES.falando(t) };
  const aceno = mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9));
  const acesoSala = t < 1.4 ? 1 : t < 1.9 ? 1 - seg(t, 1.4, 1.9) : 0;
  const volta = t > E.w_bem ? seg(t, E.w_bem + 1.6, E.w_bem + 2.0) : 0;
  const luz = Math.max(acesoSala, volta);
  solSala.visible = luz > 0.5; raiosSala.forEach((r, i) => { r.visible = luz > 0.5; r.scale.y = 1 + 0.3 * Math.sin(t * 4 + i); });
  KS.sol.intensity = lerp(0.5, 1.8, luz); KS.hemi.intensity = lerp(0.5, 1.1, luz);
  if (t < E.w_oito) {
    zeFala(t, mix(falando, POSES.aponta(t), seg(t, 0.4, 1.0)));
    const p = io(seg(t, 0, E.w_oito));
    return { mundo: S, cam: [lerp(0.3, 0.2, p), 2.0, lerp(10.8, 9.6, p)], olha: [0.1, 1.7, 0], fov: 36 };
  }
  if (t < E.w_escuro) { // a luz viaja do Sol até a Terra
    terra.position.set(2.6, 2.3, 0); terra.rotation.y = t * 0.3; elo.visible = false; rastro.forEach((m) => (m.visible = false));
    solM.visible = halo.visible = true; solM.material.color.set('#ffd23a'); solM.position.set(-2.6, 2.3, 0); halo.position.copy(solM.position); halo.scale.setScalar(1 + 0.06 * Math.sin(t * 6));
    KP.sol.position.set(-6, 2.6, 4); KP.sol.target.position.set(4, 2.3, 0); KP.sol.intensity = 3;
    const f = seg(t, E.w_oito + 0.2, E.w_escuro - 0.3); const x = lerp(-1.4, 1.7, f);
    pulso.visible = pulsoH.visible = true; pulso.position.set(x, 2.3, 0.4); pulsoH.position.copy(pulso.position);
    return { mundo: SP, cam: [0, 2.3, 26], olha: [0, 2.3, 0], fov: 36 };
  }
  if (t < E.w_reta) { // escuro de uma vez; a força (linha) some
    pulso.visible = pulsoH.visible = false;
    const apaga = oc(seg(t, E.w_escuro, E.w_escuro + 0.4));
    solM.material.color.set(new T.Color('#ffd23a').lerp(new T.Color('#2a1a14'), apaga)); halo.visible = apaga < 0.5; KP.sol.intensity = lerp(3, 0.0, apaga); KP.hemi.intensity = lerp(0.35, 0.3, apaga);
    solM.visible = true; solM.position.set(-2.6, 2.3, 0);
    const forca = 1 - seg(t, E.w_reta - 2.2, E.w_reta - 1.6);
    terra.position.set(2.6, 2.3, 0); terra.rotation.y = t * 0.3; terra.scale.setScalar(1);
    elo.visible = forca > 0.01; elo.position.set(0, 2.3, 0); elo.scale.set(3.0, 1, 1); elo.material.opacity = 0.7 * forca * (0.6 + 0.4 * Math.sin(t * 8));
    return { mundo: SP, cam: [0, 2.3, 26], olha: [0, 2.3, 0], fov: 36 };
  }
  if (t < E.w_frio) { // a Terra sai em linha reta
    elo.visible = false; solM.visible = true; halo.visible = false; solM.material.color.set('#2a1a14');
    KP.sol.intensity = 0; KP.hemi.intensity = 0.35;
    const f = seg(t, E.w_reta, E.w_frio); const px = lerp(2.6, 9.5, f * f), pz = -f * 6;
    terra.position.set(px, 2.3 + f * 1.4, pz); terra.rotation.y = t * 0.5; terra.scale.setScalar(1 - 0.3 * f);
    rastro.forEach((m, i) => { m.visible = true; const g = Math.max(0, f - i * 0.03); m.position.set(lerp(2.6, 9.5, g * g), 2.3 + g * 1.4, -g * 6); m.material.opacity = 0.6 * (1 - i / 14); });
    return { mundo: SP, cam: [lerp(0.0, 3.0, f), 2.3, lerp(26, 24, f)], olha: [lerp(0, 3, f), 2.6, 0], fov: 36 };
  }
  if (t < E.w_bem) { // frio: planeta congelado
    neve.forEach((m, i) => { const f = ((t * 0.6 + hash(i) * 3) % 1); m.position.set((hash(i + 1) - 0.5) * 9 + 0.4 * Math.sin(t * 2 + i), lerp(6, 0, f), -1.5 + hash(i + 2) * 5); });
    gelos.forEach((g, i) => { g.scale.y = 0.4 + 0.6 * seg(t, E.w_frio + 0.3 + i * 0.03, E.w_frio + 2.4); });
    const p = io(seg(t, E.w_frio, E.w_bem));
    return { mundo: G, cam: [lerp(-0.6, 0.6, p), 2.1, lerp(11.5, 10.3, p)], olha: [0.2, 1.4, -0.4], fov: 36 };
  }
  if (t < E.w_fim) {
    zeFala(t, mix(falando, POSES.aponta(t), 0.5));
    const p = io(seg(t, E.w_bem, E.w_fim));
    return { mundo: S, cam: [lerp(0.3, 0.2, p), 2.0, lerp(9.6, 10.4, p)], olha: [0.1, 1.7, 0], fov: 36 };
  }
  zeFala(t, t > E.w_fim + 0.6 ? aceno : falando);
  return { mundo: S, cam: [0.2, 2.0, 10.0], olha: [0.1, 1.8, 0], fov: 36 };
}

roda({
  quadro,
  destaque: /sol|apagasse|oito|minutos|segundos|luz|escuro|terra|frio|congelaria|plantas|bilhões|anos|segue|curte/i,
  textos: {
    titulo: [0.25, E.w_oito - 0.1, 'E SE O SOL<br><i>APAGASSE?</i><small>de repente</small>'],
    chips: [[E.w_oito + 0.05, E.w_escuro, '<b>💡</b>A LUZ AINDA ESTÁ A CAMINHO'], [E.w_escuro + 0.05, E.w_reta, '<b>🌑</b>CÉU ESCURO DE UMA VEZ'],
      [E.w_reta + 0.05, E.w_frio, '<b>🚀</b>A TERRA SAI EM LINHA RETA'], [E.w_frio + 0.05, E.w_bem - 0.1, '<b>🥶</b>O PLANETA CONGELARIA'],
      [E.w_bem + 0.05, E.w_fim - 0.1, '<b>☀️</b>5 BILHÕES DE ANOS DE SOL']],
    grandes: [[E.d_oito - 0.3, E.w_escuro - 0.1, () => `8 min 20 s<small>pra luz chegar</small>`]],
    flash: [E.d_oito, E.w_escuro],
  },
});

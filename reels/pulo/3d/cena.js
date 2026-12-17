// E se todo mundo pulasse ao mesmo tempo? Tomadas casadas com E.*.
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


// mundo 2: gente pulando num gramado
const KC = mundo({ ceu: '#8fcdf4', hemi: ['#fff4e0', '#4a6a3a', 1.1], sol: ['#fff1d6', 2.0, [5, 9, 8]], sombra: 9 });
const C = KC.s;
add(new T.PlaneGeometry(40, 30), M('#5aa23c', { roughness: 0.9 }), [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0], C);
const CORES = ['#e04a3a', '#3a7ad0', '#e8b030', '#4ea23c', '#a04ac0', '#e8672c', '#2aa0a8', '#d04a8a'];
const PELES = ['#e8b48e', '#c98a64', '#8a5a3a', '#f0c8a8', '#6a4028'];
const CABS = ['#3a2a1a', '#15100c', '#8a5a2a', '#c8a050', '#8a8a86'];
const mkP = (i, esc) => pessoa(dummy, { pele: PELES[i % 5], camisa: CORES[i % 8], calca: ['#2d3a55', '#3a3a40', '#5a4028'][i % 3], cabelo: { estilo: ['curto', 'longo', 'coque', 'rabo', 'curto'][i % 5], cor: CABS[(i * 3) % 5] }, barriga: 0.15 + 0.1 * (i % 3), escala: esc, bone: i % 7 === 3 ? '#e04a3a' : undefined });
const gente = []; const COL = 4, LIN = 4;
for (let i = 0; i < COL * LIN; i++) { const g = mkP(i, 0.6); const cx = i % COL, cz = Math.floor(i / COL); gente.push({ g, x: (cx - (COL - 1) / 2) * 0.85 + (hash(i) - 0.5) * 0.12, z: -1.8 + cz * 1.15 + (hash(i + 5) - 0.5) * 0.15, fase: hash(i + 2) * 0.12 }); }
const T_PULO = 1.3;
function pula(t, g, x, z, fase, ativo, ry = 0, pai = C, amp = 0.95) {
  poe(g.raiz, pai); g.raiz.visible = true;
  const ph = ((t - fase) / T_PULO) % 1, up = ph < 0.62;
  const y = up ? amp * Math.sin(Math.PI * ph / 0.62) : 0;
  g.raiz.position.set(x, ativo ? y : 0, z); g.raiz.rotation.set(0, ry, 0);
  g.pose(!ativo ? POSES.falando(t, x) : up ? POSES.bracos_cima(t) : mix(POSES.agachado(), POSES.bracos_cima(t), 0.2)); g.rosto(t, { semente: x * 3 + z, boca: up ? 0.6 : 0.1 });
}

// mundo 3: a Terra no espaço, com gente pequenininha em cima
const KP = mundo({ ceu: '#070c24', hemi: ['#9aaad0', '#1a2038', 0.9], sol: ['#ffffff', 1.4, [3, 6, 12]], sombra: 6 });
const P = KP.s;
for (let i = 0; i < 160; i++) add(SPH(0.03 + hash(i + 9) * 0.05, 6, 5), new T.MeshBasicMaterial({ color: '#fff' }), [(hash(i) - 0.5) * 24, (hash(i + 7) - 0.5) * 34, -6 - hash(i + 4) * 6], [1, 1, 1], [0, 0, 0], P);
const tex = texCanvas(1024, 512, (c, w, h) => {
  c.fillStyle = '#2a73c4'; c.fillRect(0, 0, w, h); c.fillStyle = '#4ea23c';
  for (const [x, y, rx, ry] of [[200, 150, 110, 70], [260, 330, 60, 90], [520, 140, 70, 60], [560, 280, 70, 100], [720, 150, 140, 70], [830, 360, 50, 35]])
    for (let k = 0; k < 14; k++) { c.beginPath(); c.ellipse(x + (hash(k + x) - 0.5) * rx, y + (hash(k + y) - 0.5) * ry, rx * 0.5 * (0.5 + hash(k)), ry * 0.5 * (0.5 + hash(k + 3)), 0, 0, 6.3); c.fill(); }
});
const RT = 2.6;
const terra = add(SPH(RT, 64, 48), M('#ffffff', { map: tex, roughness: 0.8 }), [0, -RT, 0], [1, 1, 1], [0.5, 0.4, 0.1], P);
const mini = []; for (let i = 0; i < 12; i++) mini.push({ g: mkP(i, 0.07), x: (i % 4 - 1.5) * 0.14, z: (Math.floor(i / 4) - 1) * 0.14 + 0.12, fase: hash(i + 30) * 0.1 });
const okA = add(new T.BoxGeometry(0.9, 0.22, 0.1), new T.MeshBasicMaterial({ color: '#3ae86a' }), [0.25, 1.7, 1.0], [1, 1, 1], [0, 0, -0.7], P), okB = add(new T.BoxGeometry(0.45, 0.22, 0.1), new T.MeshBasicMaterial({ color: '#3ae86a' }), [-0.25, 1.4, 1.0], [1, 1, 1], [0, 0, 0.8], P);
const halo = add(new T.RingGeometry(0.0, 0.5, 40), new T.MeshBasicMaterial({ color: '#ffe9a0', transparent: true, opacity: 0.0, side: T.DoubleSide, depthWrite: false }), [0, 0.02, 0.2], [1, 1, 1], [-Math.PI / 2, 0, 0], P);

function quadro(t) {
  const falando = { ...POSES.falando(t) };
  const aceno = mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9));
  ze.raiz.visible = false; gente.forEach((o) => (o.g.raiz.visible = false)); mini.forEach((o) => (o.g.raiz.visible = false));
  okA.visible = okB.visible = false; halo.material.opacity = 0;
  globo.rotation.y = t * 0.6;
  if (t < E.w_juntas) {
    ze.raiz.visible = true; zeFala(t, mix(falando, POSES.aponta(t), seg(t, 0.4, 1.0)));
    const p = io(seg(t, 0, E.w_juntas));
    return { mundo: S, cam: [lerp(0.3, 0.2, p), 2.0, lerp(10.8, 9.6, p)], olha: [0.1, 1.7, 0], fov: 36 };
  }
  if (t < E.w_terra) { // oito bilhões, todos juntos: pulam no mesmo segundo
    const ativo = t > E.w_juntas + 1.2;
    gente.forEach((o) => pula(t, o.g, o.x, o.z, ativo ? o.fase : 0, ativo, 0));
    const p = io(seg(t, E.w_juntas, E.w_terra));
    return { mundo: C, cam: [lerp(0, 0.4, p), lerp(3.4, 4.2, p), lerp(12.5, 13.8, p)], olha: [0, 1.9, -0.3], fov: 36 };
  }
  // a Terra é enorme perto da gente
  terra.rotation.y = 0.4 + t * 0.03;
  const pulando = t < E.w_volta;
  mini.forEach((o) => { if (pulando) pula(t, o.g, o.x, o.z, o.fase, true, 0, P, 0.1); else { poe(o.g.raiz, P); o.g.raiz.visible = true; o.g.raiz.position.set(o.x, 0, o.z); o.g.raiz.rotation.set(0, 0, 0); o.g.pose(POSES.falando(t, o.x)); o.g.rosto(t, { boca: 0 }); } });
  if (t < E.w_atomo) { // terra inteira
    const p = io(seg(t, E.w_terra, E.w_atomo));
    return { mundo: P, cam: [0, lerp(-1.2, -0.4, p), lerp(21, 17, p)], olha: [0, lerp(-1.6, -1.2, p), 0], fov: 36 };
  }
  if (t < E.w_volta) { // perto: o povo pula e a Terra nem se mexe
    const p = io(seg(t, E.w_atomo, E.w_volta));
    return { mundo: P, cam: [lerp(0.1, 0.0, p), lerp(0.55, 0.38, p), lerp(4.6, 3.0, p)], olha: [0, 0.12, 0], fov: 36 };
  }
  if (t < E.w_fim) { // caem de volta; tudo igual
    const u = seg(t, E.w_volta, E.w_volta + 2.4);
    okA.visible = okB.visible = u > 0.5;
    halo.material.opacity = 0.5 * Math.max(0, 1 - Math.abs(t - E.w_volta - 0.7) * 1.4);
    halo.scale.setScalar(0.3 + 3.0 * seg(t, E.w_volta + 0.5, E.w_volta + 2));
    const p = io(seg(t, E.w_volta, E.w_fim));
    return { mundo: P, cam: [0, lerp(0.4, -0.6, p), lerp(3.2, 17, oc(p))], olha: [0, lerp(0.12, -1.2, p), 0], fov: 36 };
  }
  ze.raiz.visible = true; zeFala(t, t > E.w_fim + 0.6 ? aceno : falando);
  return { mundo: S, cam: [0.2, 2.0, 10.0], olha: [0.1, 1.8, 0], fov: 36 };
}
roda({
  quadro,
  destaque: /pulasse|pulo|pessoas|oito|bilhões|quinhentos|toneladas|terra|dez|trilhões|átomo|ninguém|sente|empurrão|igualzinho|segue|curte/i,
  textos: {
    titulo: [0.25, E.w_juntas - 0.1, 'TODO MUNDO<br><i>PULANDO JUNTO</i><small>e se...?</small>'],
    chips: [[E.w_juntas + 0.05, E.w_peso - 0.1, '<b>🧍</b>OITO BILHÕES, NO MESMO SEGUNDO'], [E.w_peso + 0.05, E.w_terra - 0.1, '<b>⚖️</b>TODOS JUNTOS: MUITO PESO'],
      [E.w_terra + 0.05, E.w_atomo - 0.1, '<b>🌍</b>A TERRA É ENORME PERTO DISSO'], [E.w_atomo + 0.05, E.w_volta - 0.1, '<b>🔬</b>ELA SE MEXE MENOS QUE UM ÁTOMO'],
      [E.w_volta + 0.05, E.w_fim - 0.1, '<b>✅</b>TUDO IGUALZINHO']],
    grandes: [[E.d_oito - 0.3, E.w_peso - 0.1, () => `8 bilhões<small>de pessoas</small>`], [E.d_quinhentos - 0.3, E.w_terra - 0.1, () => `500 milhões<small>de toneladas de gente</small>`],
      [E.d_dez - 0.3, E.w_atomo - 0.1, () => `10 trilhões<small>de vezes mais pesada</small>`]],
    flash: [E.d_oito, E.d_quinhentos, E.d_dez],
  },
});

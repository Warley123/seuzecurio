// E se a Terra girasse duas vezes mais rápido? (dia de 12 h, 6 h de dia e 6 de noite, mais leve no Equador, mar e achatamento, ainda grudado)
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda, texCanvas } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';
const MB = (c, o = {}) => new T.MeshBasicMaterial({ color: c, ...o });

// ── espaço ───────────────────────────────────────────────────────────────
const KE = mundo({ ceu: '#070b1e', hemi: ['#6a7aa0', '#0a0a18', 0.55], sol: ['#fff3d8', 2.6, [6, 2, 6]], sombra: 6 });
const SP = KE.s;
for (let i = 0; i < 160; i++) add(SPH(0.02 + 0.02 * hash(i + 3), 5, 4), MB('#ffffff'), [(hash(i) - 0.5) * 16, -1 + hash(i + 50) * 9, -5 - hash(i + 9) * 4], [1, 1, 1], [0, 0, 0], SP);
const texTerra = texCanvas(1024, 512, (c, w, h) => {
  c.fillStyle = '#2a6fc4'; c.fillRect(0, 0, w, h); c.fillStyle = '#4aa84a';
  const blob = (x, y, rx, ry, a) => { c.beginPath(); c.ellipse(x * w, y * h, rx * w, ry * h, a, 0, 6.3); c.fill(); };
  blob(0.22, 0.32, 0.09, 0.16, 0.4); blob(0.3, 0.68, 0.05, 0.17, -0.3); blob(0.52, 0.3, 0.06, 0.1, 0); blob(0.56, 0.55, 0.06, 0.15, 0.1); blob(0.7, 0.3, 0.12, 0.1, 0.2); blob(0.84, 0.72, 0.05, 0.05, 0);
  c.fillStyle = '#f4fbff'; c.fillRect(0, 0, w, h * 0.06); c.fillRect(0, h * 0.94, w, h * 0.06);
});
const terra = grupo(SP, [0, 2.6, 0]); const malha = add(SPH(1.5, 64, 48), M('#ffffff', { map: texTerra, roughness: 0.7 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], terra);
const eixo = add(CAP(0.02, 3.6), MB('#ffd84a'), [0, 0, 0], [1, 1, 1], [0, 0, 0], terra); eixo.castShadow = false;
// ── relógio de 24 h / 12 h ───────────────────────────────────────────────
function mostrador(nomes, dia) {
  return texCanvas(512, 512, (c, w, h) => {
    c.translate(w / 2, h / 2); c.fillStyle = '#fff6e0'; c.beginPath(); c.arc(0, 0, 250, 0, 6.3); c.fill();
    if (dia) { c.fillStyle = '#ffd84a'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 240, -Math.PI / 2, Math.PI / 2); c.fill(); c.fillStyle = '#2a3a7a'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 240, Math.PI / 2, Math.PI * 1.5); c.fill(); }
    c.strokeStyle = '#3a2a1a'; c.lineWidth = 10; c.beginPath(); c.arc(0, 0, 250, 0, 6.3); c.stroke();
    c.fillStyle = dia ? '#3a2a1a' : '#3a2a1a'; c.font = 'bold 54px Inter, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    nomes.forEach((n, i) => { const a = (i / nomes.length) * 6.283 - Math.PI / 2; c.fillStyle = dia ? '#ffffff' : '#3a2a1a'; c.fillText(n, Math.cos(a) * 200, Math.sin(a) * 200); });
  });
}
function relogio(par, tex) {
  const g = grupo(par); add(new T.CircleGeometry(1, 48), MB('#ffffff', { map: tex }), [0, 0, 0], [1, 1, 1], [0, 0, 0], g).castShadow = false;
  const mao = grupo(g, [0, 0, 0.02]); add(RB(0.06, 0.78, 0.03, 0.02), MB('#e0302a'), [0, 0.39, 0], [1, 1, 1], [0, 0, 0], mao); add(SPH(0.07, 12, 8), MB('#e0302a'), [0, 0, 0], [1, 1, 1], [0, 0, 0], mao);
  g.mao = mao; return g;
}
const rel24 = relogio(SP, mostrador(['24', '6', '12', '18'], false));
const rel12 = relogio(SP, mostrador(['12', '3', '6', '9'], false));
const relDN = relogio(SP, mostrador(['', '', '', ''], true));
const sol = add(SPH(0.32, 20, 14), MB('#ffd84a'), [0, 0, 0], [1, 1, 1], [0, 0, 0], SP), lua = add(SPH(0.28, 20, 14), MB('#e8e8f4'), [0, 0, 0], [1, 1, 1], [0, 0, 0], SP);
// ── balança ──────────────────────────────────────────────────────────────
const KB = mundo({ ceu: '#cfe9f2', hemi: ['#fff6e4', '#8a7a60', 1.1], sol: ['#fff1d6', 1.8, [4, 9, 8]], sombra: 7 });
const B = KB.s;
add(new T.PlaneGeometry(26, 14), M('#e4cf9f'), [0, 0, 2], [1, 1, 1], [-Math.PI / 2, 0, 0], B);
add(new T.BoxGeometry(26, 12, 0.2), M('#cfd9ec'), [0, 6, -1.6], [1, 1, 1], [0, 0, 0], B);
add(new T.BoxGeometry(26, 0.2, 0.26), M('#8a6440'), [0, 0.1, -1.45], [1, 1, 1], [0, 0, 0], B);
const bal = grupo(B, [0, 0, 0.6]); add(RB(1.6, 0.14, 1.2, 0.05), M('#d0d4da', { roughness: 0.3 }), [0, 0.07, 0], [1, 1, 1], [0, 0, 0], bal);
const vis = add(new T.CircleGeometry(0.34, 32), MB('#ffffff', { map: mostrador(['', '', '', ''], false) }), [0, 0.15, 0.48], [1, 1, 1], [-1.2, 0, 0], bal);
const agulha = grupo(bal, [0, 0.16, 0.48]); agulha.rotation.x = -1.2; add(RB(0.03, 0.3, 0.02, 0.01), MB('#e0302a'), [0, 0.15, 0.01], [1, 1, 1], [0, 0, 0], agulha);
const homem = pessoa(B, { pele: '#e2b48e', camisa: '#4f7fb8', calca: '#3d4a63', cabelo: { estilo: 'curto', cor: '#2a1a10' }, escala: 0.95, barriga: 0.3 });
const setas = []; for (let i = 0; i < 5; i++) setas.push(add(new T.ConeGeometry(0.14, 0.4, 12), MB('#6ac0ff', { transparent: true, opacity: 0.85 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], B));
// ── planeta e gente no chão ──────────────────────────────────────────────
const KG = mundo({ ceu: '#9fd0ff', hemi: ['#fff6e4', '#6a7a60', 1.15], sol: ['#fff1d6', 1.9, [4, 9, 8]], sombra: 8 });
const G = KG.s;
const chaoP = grupo(G, [0, -10, 0]); add(SPH(10, 64, 48), M('#ffffff', { map: texTerra, roughness: 0.8 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], chaoP);
const povo = []; for (const [x, cor] of [[-1.05, '#c8503a'], [0, '#e0a02a'], [1.05, '#3f9a4a']]) povo.push([x, pessoa(G, { pele: '#e2b48e', camisa: cor, calca: '#3a4a63', cabelo: { estilo: 'curto', cor: '#3a2412' }, escala: 0.72, barriga: 0.2 })]);
const ze = pessoa(G, { ze: true, camisa: '#4a7ab8', escala: 0.9 });
const zeCena = (t, pose, o = {}) => { ze.raiz.visible = true; ze.raiz.position.set(o.x ?? 0.9, 0, 0.8); ze.raiz.rotation.set(0, o.ry ?? -0.3, 0); ze.pose(pose); ze.rosto(t, { boca: o.boca ?? fala(t) }); };
const tt = (g) => g.forEach((o) => (o.visible = false));

let rot = 0, ultimo = 0; // ângulo da Terra acumulado (acelera no gancho)
const ang = (t) => t < 2.2 ? 0.6 * t : 0.6 * 2.2 + 1.2 * (t - 2.2);
function quadro(t) {
  const falando = { ...POSES.falando(t) };
  [terra, rel24, rel12, relDN, sol, lua, bal, homem.raiz, ze.raiz, chaoP].forEach((o) => (o.visible = false)); setas.forEach((a) => (a.visible = false)); povo.forEach(([, p]) => (p.raiz.visible = false));
  const camE = (p0, p1, y = 2.6, z0 = 9.8, z1 = 9.0, p) => ({ mundo: SP, cam: [0, y, lerp(z0, z1, p)], olha: [0, y, 0], fov: 36 });
  // ───── gancho: a Terra gira e acelera
  if (t < E.w_hoje) {
    terra.visible = true; terra.rotation.set(0.35, ang(t), 0); terra.scale.setScalar(1);
    const p = io(seg(t, 0, E.w_hoje)); return camE(0, 0, 2.6, 10.4, 9.4, p);
  }
  // ───── 24 horas = uma volta
  if (t < E.w_seis) {
    const u = seg(t, E.w_hoje + 0.2, E.w_seis - 0.4);
    terra.visible = true; terra.position.set(0, 3.9, 0); terra.scale.setScalar(0.62); terra.rotation.set(0.35, u * Math.PI * 2, 0);
    rel24.visible = true; rel24.position.set(0, 1.7, 0); rel24.scale.setScalar(1.15); rel24.mao.rotation.z = -u * Math.PI * 2;
    const p = io(seg(t, E.w_hoje, E.w_seis)); return { mundo: SP, cam: [0, 2.8, lerp(10.4, 9.8, p)], olha: [0, 2.8, 0], fov: 36 };
  }
  terra.position.set(0, 2.6, 0);
  // ───── dia e noite de seis horas
  if (t < E.w_leve) {
    const u = seg(t, E.w_seis + 0.3, E.w_leve - 0.3);
    relDN.visible = true; relDN.position.set(0, 2.3, 0); relDN.scale.setScalar(1.35); relDN.mao.rotation.z = -u * Math.PI * 2 * 1;
    sol.visible = lua.visible = true; sol.position.set(0.95, 4.35, 0.3); lua.position.set(-0.95, 4.35, 0.3);
    sol.scale.setScalar(1 + 0.08 * Math.sin(t * 5)); lua.scale.setScalar(1 - 0.05 * Math.sin(t * 5));
    const p = io(seg(t, E.w_seis, E.w_leve)); return { mundo: SP, cam: [0, 2.8, lerp(10.2, 9.6, p)], olha: [0, 2.8, 0], fov: 36 };
  }
  // ───── mais leve no Equador
  if (t < E.w_mar) {
    const u = t - E.w_leve, q = io(seg(t, E.w_leve + 1.2, E.w_leve + 3.2)); bal.visible = true; homem.raiz.visible = true;
    homem.raiz.position.set(0, 0.14 + 0.05 * q, 0.6); homem.raiz.rotation.set(0, 0, 0); homem.pose(mix(POSES.parado(t), POSES.falando(t), 0.6)); homem.rosto(t, { boca: 0.0, fecha: 0 });
    agulha.rotation.x = -1.2 + 0.12 * q;
    setas.forEach((a, i) => { const c = (u * 0.5 + i / 5) % 1; a.visible = q > 0.3; a.position.set(-1.3 + 0.65 * i, 0.6 + 1.6 * c, 1.0); a.scale.setScalar(Math.sin(c * Math.PI) * q); });
    const p = io(seg(t, E.w_leve, E.w_mar)); return { mundo: B, cam: [0, 1.9, lerp(10.0, 9.0, p)], olha: [0, 1.6, 0], fov: 36 };
  }
  // ───── mar no Equador, Terra achatada
  if (t < E.w_chao) {
    const u = t - E.w_mar, q = io(seg(t, E.w_mar + 1.0, E.w_mar + 4.0)); terra.visible = true; terra.rotation.set(0.25, u * 2.4, 0);
    terra.scale.set(lerp(1, 1.1, q), lerp(1, 0.84, q), lerp(1, 1.1, q));
    setas.forEach((a, i) => { const s = i < 2 ? 1 : -1; a.visible = q > 0.2 && i < 2; a.position.set(0, 2.6 + s * (2.0 - 0.15 * Math.sin(u * 6)), 0.2); a.rotation.z = s > 0 ? Math.PI : 0; a.scale.setScalar(q); });
    const p = io(seg(t, E.w_mar, E.w_chao)); return { mundo: SP, cam: [0, 2.6, lerp(11.0, 10.4, p)], olha: [0, 2.6, 0], fov: 36 };
  }
  // ───── grudado no chão
  if (t < E.w_fim) {
    const u = t - E.w_chao; chaoP.visible = true; chaoP.rotation.z = u * 0.35;
    povo.forEach(([x, p], i) => { p.raiz.visible = true; p.raiz.position.set(x, 0, 0.4); p.raiz.rotation.set(0, -0.3 * x, 0); p.pose(mix(POSES.parado(t, i), POSES.falando(t, i), 0.7)); p.rosto(t, { boca: 0, fecha: 0 }); });
    const p = io(seg(t, E.w_chao, E.w_fim)); return { mundo: G, cam: [0, 1.7, lerp(10.4, 9.4, p)], olha: [0, 1.5, 0], fov: 36 };
  }
  // ───── fecho
  chaoP.visible = true; chaoP.rotation.z = (t - E.w_chao) * 0.35;
  zeCena(t, t > E.w_fim + 1.3 ? mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9)) : falando, { x: 0.3, ry: -0.2 });
  return { mundo: G, cam: [0, 1.8, 10.0], olha: [0, 1.7, 0], fov: 36 };
}

roda({
  quadro,
  destaque: /doze|vinte|quatro|seis|horas|volta|dia|noite|Equador|leve|mar|achatada|polos|grudado|chão|segue|curte|rápido|dobrado/i,
  textos: {
    titulo: [0.25, E.w_hoje - 0.1, 'E SE A TERRA<br><i>GIRASSE RÁPIDO?</i><small>e se...?</small>'],
    chips: [[E.w_hoje + 0.05, E.w_seis - 0.1, '<b>🕐</b>HOJE: UMA VOLTA = 24 HORAS'], [E.w_seis + 0.05, E.w_leve - 0.1, '<b>🌗</b>DIA E NOITE: 6 HORAS CADA'],
      [E.w_leve + 0.05, E.w_mar - 0.1, '<b>⚖️</b>UM POUQUINHO MAIS LEVE'], [E.w_mar + 0.05, E.w_chao - 0.1, '<b>🌊</b>TERRA MAIS ACHATADA'], [E.w_chao + 0.05, E.w_fim - 0.1, '<b>🦶</b>NINGUÉM SAI VOANDO']],
    grandes: [], flash: [E.d_doze],
  },
});

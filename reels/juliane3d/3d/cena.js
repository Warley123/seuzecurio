// Relato 3D: Juliane Koepcke, 1971. Tomadas casadas com os eventos de roteiro.yaml (E.*).
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, RB, mundo, fala, roda } from '/motor3d/base.js';
import { pessoa, POSES, mix, BASE } from '/motor3d/pessoa.js';
import * as O from '/motor3d/objetos.js';

const poe = (obj, pai) => { if (obj.parent !== pai) pai.add(obj); };
const vis = (o, v) => { o.visible = v; };
const chacoalha = (t, k) => [k * (hash(Math.floor(t * 30)) - 0.5), k * (hash(Math.floor(t * 30) + 7) - 0.5), 0];

// ── personagens ──────────────────────────────────────────────────────────
const ZE = { ze: true, camisa: '#5f8f4e' };
const JUL = { pele: '#f3c9a6', vestido: '#e8609a', cabelo: { estilo: 'longo', cor: '#e6c26a' }, sapato: '#f4efe4', olho: '#3a6aa8', barriga: 0, escala: 0.95 };
const dummy = new T.Group();
const ze = pessoa(dummy, ZE);
const jul = pessoa(dummy, JUL);
const mae = pessoa(dummy, { pele: '#f0c4a0', vestido: '#5d7fc0', cabelo: { estilo: 'coque', cor: '#7a5434' }, sapato: '#3a2a20', barriga: 0.25 });
const pai = pessoa(dummy, { pele: '#eab894', camisa: '#c9b48a', calca: '#7d6e50', sapato: '#4a3624', cabelo: { estilo: 'curto', cor: '#8a7660' }, barba: '#8a7660', chapeu: '#c8b080', barriga: 0.35 });
const menina = pessoa(dummy, { ...JUL, escala: 0.68, cabelo: { estilo: 'rabo', cor: '#efd27a' }, vestido: '#f0a040' });
const mad1 = pessoa(dummy, { pele: '#b07850', camisa: '#e0ddd0', calca: '#3d4a63', manga: 'curta', bone: '#2a5a8a', cabelo: { estilo: 'curto', cor: '#1a1410' }, barriga: 0.4 });
const mad2 = pessoa(dummy, { pele: '#c08660', camisa: '#c05a3a', calca: '#4a4a3a', manga: 'curta', cabelo: { estilo: 'curto', cor: '#1a1410' }, bigode: '#1a1410', barriga: 0.2 });
const genteCasa = [pessoa(dummy, { escala: 0.32, camisa: '#d04a3a', manga: 'curta', pele: '#b07850' }), pessoa(dummy, { escala: 0.3, vestido: '#f0c030', pele: '#a06a44', cabelo: { estilo: 'longo', cor: '#1a1410' } })];

// ── mundo 1: clareira (Seu Zé, lições, lembrança dos pais) ───────────────
const CL = mundo({ ceu: '#9cc9e0', nevoa: ['#a9c9b4', 14, 55], hemi: ['#fff4dc', '#4a5a2a', 1.15], sol: ['#fff0d0', 2.3, [5, 10, 7]], sombra: 10 });
O.chao(CL.s, { tam: 70, cor: '#5e6e36' });
const RIBEIRO = [[-1.6, 1.8], [-2.6, -1.5], [-5, -5.5], [-3.5, -10], [0.5, -14], [2.5, -19], [3, -25]];
const pertoRib = (x, z) => { for (let k = 0; k < RIBEIRO.length - 1; k++) { const [ax, az] = RIBEIRO[k], [bx, bz] = RIBEIRO[k + 1];
  for (let p = 0; p <= 1; p += 0.1) if (Math.hypot(x - lerp(ax, bx, p), z - lerp(az, bz, p)) < 3.2) return true; } return false; };
O.floresta(CL.s, O.espalha(70, { semente: 4, x: [-34, 34], z: [-40, 14], livre: (x, z) => Math.hypot(x, z * 0.8) < 9.5 || pertoRib(x, z) || (z < 10 && z > -26 && Math.abs(x - lerp(1.5, 5.5, (8 - z) / 30)) < 4.5) }), { semente: 4 });
O.moitas(CL.s, O.espalha(40, { semente: 8, x: [-12, 12], z: [-14, 3], livre: (x, z) => Math.hypot(x, z) < 3.2 || pertoRib(x, z) }), { semente: 8 });
O.fachos(CL.s, [[-4, -6, 1.6, 16, 0.2], [5, -9, 2, 18, 0.25], [-9, -3, 1.4, 14, 0.2]]);
const rib = O.faixaRio(CL.s, RIBEIRO, (p) => lerp(0.45, 3.6, p * p));
const casa = O.casinha(CL.s, [6.2, 0, -24], 1.4);
genteCasa.forEach((g, i) => { poe(g.raiz, CL.s); g.raiz.position.set(4.6 + i * 0.6, 0, -22.6); });
const maquete = O.poltronas(grupo(CL.s), 3); maquete.g.scale.setScalar(0.5);
const mjul = pessoa(maquete.g, { ...JUL, escala: 0.95 }); mjul.raiz.position.set(maquete.lugares[2], -0.24, 0.02); mjul.pose(POSES.sentado());
const pegadas = []; for (let k = 0; k < 16; k++) { const m = add(SPH(1, 12, 8), M('#3e3220', { roughness: 1 }), [0, 0.012, 0], [0.09, 0.01, 0.15], [0, 0, 0], CL.s); m.castShadow = false; pegadas.push(m); }

// ── mundo 2: céu (avião, tempestade, queda) ──────────────────────────────
const CE = mundo({ ceu: '#86bce6', nevoa: ['#b4d2ea', 30, 170], hemi: ['#ffffff', '#6a8a6a', 1.2], sol: ['#fff4e0', 2.4, [10, 20, 12]], sombra: 12 });
const ceuDia = new T.Color('#86bce6'), ceuTemp = new T.Color('#262e3a'), nevDia = new T.Color('#b4d2ea'), nevTemp = new T.Color('#323a46');
const fundo = grupo(CE.s); O.copa(fundo, { tam: 420, n: 1500 }); fundo.position.y = -60;
const nuvA = grupo(CE.s);
const nvA = []; for (let i = 0; i < 40; i++) nvA.push([(hash(i) - 0.3) * 260, -14 + hash(i + 50) * 22, (hash(i + 90) - 0.5) * 120, 3 + hash(i + 3) * 5]);
O.nuvens(nuvA, nvA.filter((c) => Math.abs(c[2]) > 7 || c[1] < -6));
const av = O.aviao(CE.s); av.g.position.set(0, 0, 0);
const choveu = O.chuva(CE.s);
const relampago = O.raio(CE.s, [6, 16, -4], [1.2, -0.2, 3.0]);
const cacos = []; for (let i = 0; i < 26; i++) cacos.push(add(RB(0.3 + hash(i) * 0.4, 0.05, 0.2 + hash(i + 4) * 0.3, 0.02), M(i % 3 ? '#e8e8e2' : '#2f5fa8', { metalness: 0.3, roughness: 0.4 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], CE.s));
// queda (bem longe do avião, em x = 80)
const QX = 80, queda = grupo(CE.s, [QX, 0, 0]);
const fil = O.poltronas(queda, 3, { cor: '#3f6aa8' });
const nvQ = []; for (let i = 0; i < 34; i++) { const an = hash(i + 200) * 6.3, d = 10 + hash(i + 300) * 20; nvQ.push([QX + Math.cos(an) * d, -4 - hash(i + 400) * 46, Math.sin(an) * d, 3 + hash(i + 5) * 4]); }
const nuvQ = O.nuvens(CE.s, nvQ, { cor: '#dfe6ee', emis: 0.12 });

// ── mundo 3: cabine do avião ─────────────────────────────────────────────
const CA = mundo({ ceu: '#151a22', hemi: ['#fff6e6', '#5a5040', 0.9], sol: ['#dfefff', 1.4, [6, 3, 2]], sombra: 4 });
const luzCab = new T.PointLight('#ffe7c4', 6, 9, 1.5); luzCab.position.set(0, 2.4, 1.2); CA.s.add(luzCab);
add(new T.CylinderGeometry(2.15, 2.15, 14, 40, 1, true), M('#e8e2d4', { side: T.BackSide, roughness: 0.9 }), [0, 1.2, -3], [1, 1, 1], [Math.PI / 2, 0, 0], CA.s).castShadow = false;
add(new T.PlaneGeometry(4.2, 14), M('#5a4a3e'), [0, 0.01, -3], [1, 1, 1], [-Math.PI / 2, 0, 0], CA.s);
add(new T.PlaneGeometry(0.8, 14), M('#8a2a2a', { roughness: 1 }), [-0.0, 0.015, -3], [1, 1, 1], [-Math.PI / 2, 0, 0], CA.s);
const janelas = []; for (let z = -8; z <= 3; z += 1.05) for (const sx of [-1, 1]) {
  const j = add(RB(0.06, 0.42, 0.3, 0.1), new T.MeshBasicMaterial({ color: '#9cd0ff' }), [2.1 * sx, 1.45, z], [1, 1, 1], [0, 0, 0.12 * sx], CA.s); j.castShadow = false; janelas.push(j); }
const filas = []; for (const z of [0, -1.15, -2.3, -3.45, -4.6]) { const f = O.poltronas(CA.s, 3, { cor: '#3f6aa8', cinto: z === 0 }); f.g.position.set(0.45, 0, z); filas.push(f); }
for (const z of [0, -1.15, -2.3, -3.45, -4.6]) { const f = O.poltronas(CA.s, 2, { cor: '#3f6aa8', cinto: false }); f.g.position.set(-1.25, 0, z); }
const passag = [[0.45 - 0.95, -1.15, '#a85a3a'], [0.45 + 0.95, -2.3, '#3a6a5a'], [-1.25 + 0.47, -2.3, '#6a5aa8'], [-1.72, -1.15, '#c0a040'], [0.45, -3.45, '#7a7a7a']].map(([x, z, c], i) => {
  const p = pessoa(CA.s, { camisa: c, pele: ['#e8b48e', '#c08a64', '#f0c4a0'][i % 3], cabelo: { estilo: i % 2 ? 'curto' : 'coque', cor: ['#3a2a1a', '#6a4a2a', '#1a1410'][i % 3] }, barriga: 0.3 });
  p.raiz.position.set(x, -0.27, z + 0.02); p.pose(POSES.sentado()); return p; });

// ── mundo 4: chão da selva ───────────────────────────────────────────────
const SE = mundo({ ceu: '#3c5a3a', nevoa: ['#3e5a40', 6, 30], hemi: ['#e8f0c8', '#2a3a1a', 0.75], sol: ['#fff0c0', 2.6, [3, 12, 2]], sombra: 6 });
O.chao(SE.s, { tam: 50, cor: '#4e5a2c', rep: 10 });
O.floresta(SE.s, O.espalha(60, { semente: 21, x: [-22, 22], z: [-26, 10], livre: (x, z) => Math.hypot(x, z) < 4.5, esc: [0.9, 1.6] }), { semente: 21, alta: 1.3 });
O.moitas(SE.s, O.espalha(45, { semente: 22, x: [-9, 9], z: [-9, 5], livre: (x, z) => Math.hypot(x - 0.3, z + 0.8) < 2.3 }), { semente: 22 });
O.fachos(SE.s, [[0.4, -0.8, 1.3, 14, 0.12], [-3, -4, 1.1, 14, 0.25], [3.5, -5, 1.4, 16, 0.18]]);
const filChao = O.poltronas(SE.s, 3, { cor: '#3f6aa8' }); filChao.g.position.set(2.0, 0.2, -1.6); filChao.g.rotation.set(0.15, -0.6, 1.35);
const galhos = []; for (let i = 0; i < 14; i++) galhos.push(add(new T.CylinderGeometry(0.04, 0.06, 0.6 + hash(i) * 0.8, 6), M('#5a3e28'), [(hash(i + 1) - 0.5) * 5, 0.05, (hash(i + 2) - 0.5) * 4 - 1], [1, 1, 1], [Math.PI / 2, hash(i + 3) * 6, 0], SE.s));

// ── mundo 5: o rio ───────────────────────────────────────────────────────
const RI = mundo({ ceu: '#a8d4e8', nevoa: ['#a8c8b8', 18, 70], hemi: ['#fff2d8', '#4a5a2a', 1.1], sol: ['#fff0d0', 2.4, [8, 14, 6]], sombra: 10 });
const ag = O.agua({ cor: '#5a8a6a', op: 0.86, rep: [2, 40] });
add(new T.PlaneGeometry(9, 260), ag.m, [0, 0, -100], [1, 1, 1], [-Math.PI / 2, 0, 0], RI.s).castShadow = false;
add(new T.PlaneGeometry(9, 260), M('#4a4028'), [0, -1.4, -100], [1, 1, 1], [-Math.PI / 2, 0, 0], RI.s);
for (const sx of [-1, 1]) { add(RB(30, 1.9, 260, 0.3), M('#6a5a30', { roughness: 1 }), [sx * (4.5 + 15), -0.7, -100], [1, 1, 1], [0, 0, 0], RI.s);
  const tp = add(new T.PlaneGeometry(30, 260), M('#56702e', { roughness: 1 }), [sx * (4.5 + 15.6), 0.26, -100], [1, 1, 1], [-Math.PI / 2, 0, 0], RI.s); tp.castShadow = false; }
const beira = []; for (let z = 20; z > -220; z -= 3.2) for (const sx of [-1, 1]) beira.push([sx * (6.5 + hash(z * sx) * 9), z + hash(z + sx) * 2, 0.9 + hash(z * 3 + sx) * 0.6]);
const flRio = O.floresta(grupo(RI.s, [0, 0.25, 0]), beira.filter(([x, z]) => !(x < 0 && z < -52 && z > -68)), { semente: 31 });
O.moitas(grupo(RI.s, [0, 0.25, 0]), beira.map(([x, z]) => [Math.sign(x) * 5.3, z + 1.3, 0.9]), { semente: 32 });
const HZ = -60; const cab = O.cabana(RI.s, [-8.2, 0.25, HZ], 1);
const can = O.canoa(RI.s, [-2.5, -0.12, HZ - 30]);
const remos = [O.remo(can), O.remo(can)];
const balaMao = O.bala(dummy, [0, -0.2, 0.06]); poe(balaMao, jul.J.punhoR); balaMao.visible = false;

// ── tomadas ──────────────────────────────────────────────────────────────
const zeFala = (t, par, x = 0, z = 0, ry = 0, pose) => { poe(ze.raiz, par); vis(ze.raiz, true); ze.raiz.position.set(x, 0, z); ze.raiz.rotation.set(0, ry, 0);
  ze.pose(pose || POSES.falando(t)); ze.rosto(t, { boca: fala(t) }); };
function limpa() {
  for (const x of [ze, jul, mae, pai, menina, mad1, mad2, ...genteCasa]) vis(x.raiz, false);
  for (const o of [rib.mesh, rib.margem, maquete.g, casa.g, balaMao, relampago, queda, nuvQ, ...pegadas, ...cacos]) vis(o, false);
}
function quadro(t) {
  limpa();
  // 0) GANCHO: Seu Zé na clareira
  if (t < E.w_voo) {
    const p = seg(t, 0.2, 2.4); zeFala(t, CL.s, 0, 0, 0, mix(POSES.aceno(t), POSES.falando(t), io(seg(t, 1.9, 2.6))));
    vis(rib.mesh, false); vis(rib.margem, false); vis(maquete.g, false); pegadas.forEach((m) => vis(m, false)); vis(casa.g, false); genteCasa.forEach((g) => vis(g.raiz, false));
    for (const x of [pai, mae, menina]) vis(x.raiz, false);
    const k = oc(seg(t, 0, 7.4));
    return { mundo: CL.s, cam: [lerp(1.2, -0.3, k), lerp(2.2, 1.75, k), lerp(9.5, 6.4, k)], olha: [0, 1.62, 0], fov: 36 };
  }
  // 1) avião voando sobre a selva
  const tc = E.w_voo + 2.75, tTemp = E.w_raio + 1.4;
  if (t < tc) {
    av.gira(t); nuvA.position.x = -(t - E.w_voo) * 14 + 60; fundo.position.x = -(t - E.w_voo) * 6;
    CE.s.background.copy(ceuDia); CE.s.fog.color.copy(nevDia); CE.hemi.intensity = 1.2; CE.sol.intensity = 2.4; CE.s.fog.near = 30; CE.s.fog.far = 170; CE.sol.target.position.set(0, 0, 0); CE.sol.position.set(10, 20, 12); vis(relampago, false); vis(queda, false); vis(nuvQ, false); cacos.forEach((c) => vis(c, false));
    av.frente.position.set(0, 0, 0); av.frente.rotation.set(0, 0, 0); av.tras.position.set(0, 0, 0); av.tras.rotation.set(0, 0, 0);
    av.g.rotation.set(0.04 * Math.sin(t), 0, 0.03 * Math.sin(t * 0.7)); av.g.position.set(0, 0.2 * Math.sin(t * 0.9), 0); choveu(1e4, [0, -999, 0]);
    const k = io(seg(t, E.w_voo, tc));
    return { mundo: CE.s, cam: [lerp(11, 4, k), lerp(5.5, 2.2, k), lerp(14, 15, k)], olha: [lerp(1, -0.5, k), -0.2, 0], fov: 38 };
  }
  // 2) dentro do avião: Juliane na janela, a mãe do lado
  if (t < tTemp) {
    const f = filas[0], tem = seg(t, E.w_raio, E.w_raio + 0.4);
    poe(jul.raiz, f.g); jul.raiz.position.set(f.lugares[2], -0.24, 0.02); jul.raiz.rotation.set(0, 0, 0);
    poe(mae.raiz, f.g); mae.raiz.position.set(f.lugares[1], -0.27, 0.02); mae.raiz.rotation.set(0, 0, 0);
    vis(jul.raiz, true); vis(mae.raiz, true); vis(CA.s, true);
    const olhaJan = 1 - tem;
    jul.pose(mix({ ...POSES.sentado(), oL: [-0.2, -0.5], oR: [0.25, -0.6], cab: [0.05, 0.75 * olhaJan + 0.1 * Math.sin(t * 2), 0.05] }, POSES.sentado_medo(t), tem));
    jul.rosto(t, { medo: tem, semente: 1 });
    mae.pose(mix({ ...POSES.sentado(), cab: [0.05, 0.35 + 0.1 * Math.sin(t * 1.3), -0.05] }, { ...POSES.sentado_medo(t + 0.5), cab: [0.1, 0.5, 0] }, tem));
    mae.rosto(t, { boca: tem ? 0 : 0.25 * Math.max(0, Math.sin(t * 9)), medo: tem * 0.7, semente: 2 });
    passag.forEach((p, i) => { p.rosto(t, { semente: i + 3, medo: tem }); p.pose(tem ? POSES.sentado_medo(t + i) : POSES.sentado()); });
    const flash = Math.max(0, 1 - Math.abs(t - (E.w_raio + 0.7)) * 6) + Math.max(0, 1 - Math.abs(t - (E.w_raio + 1.15)) * 8);
    for (const j of janelas) j.material.color.set(tem ? new T.Color('#2a3444').lerp(new T.Color('#ffffff'), flash) : new T.Color('#9cd0ff'));
    luzCab.intensity = tem ? 3 + 3 * Math.abs(Math.sin(t * 23)) : 6;
    const ch = chacoalha(t, 0.12 * tem), k = io(seg(t, tc, E.w_raio));
    return { mundo: CA.s, cam: [lerp(-0.6, -0.3, k) + ch[0], 1.8 + ch[1], lerp(3.9, 3.5, k)], olha: [1.0, 1.0, -0.2], fov: 62, rolar: 0.05 * tem * Math.sin(t * 7) };
  }
  // 3) a tempestade e o raio: o avião se desfaz
  if (t < E.w_queda) {
    av.gira(t); nuvA.position.x = -(t - E.w_voo) * 14 + 60; vis(queda, false); vis(nuvQ, false);
    const esc = seg(t, tTemp - 0.6, tTemp + 0.4);
    CE.s.background.copy(ceuDia).lerp(ceuTemp, 1); CE.s.fog.color.copy(nevTemp); CE.s.fog.near = 12; CE.s.fog.far = 90;
    const fl = Math.max(0, 1 - Math.abs(t - E.x_raio) * 5);
    CE.hemi.intensity = 0.45 + 2.5 * fl; CE.sol.intensity = 0.5 + 3 * fl; vis(relampago, t > E.x_raio - 0.08 && t < E.x_raio + 0.3);
    choveu(t, [0, 0, 6]);
    const qb = seg(t, E.x_raio + 0.35, E.w_queda), qq = qb * qb;
    av.g.position.set(0, -qq * 6, 0); av.g.rotation.set(0.1 * Math.sin(t * 9) * (1 - qb), 0, -0.15 * qb + 0.05 * Math.sin(t * 13));
    av.frente.position.set(qq * 3, -qq * 2, qq * 1.5); av.frente.rotation.set(qq * 1.2, 0, -qq * 1.0);
    av.tras.position.set(-qq * 4, -qq * 5, -qq * 1); av.tras.rotation.set(-qq * 0.8, qq * 0.5, qq * 1.6);
    cacos.forEach((c, i) => { vis(c, qb > 0); const a = hash(i) * 6.3, v = 2 + hash(i + 9) * 5;
      c.position.set(Math.cos(a) * v * qb - 0.3, Math.sin(a) * v * qb - qq * 6, (hash(i + 20) - 0.5) * 6 * qb); c.rotation.set(t * 3 + i, t * 2 + i, 0); });
    const ch = chacoalha(t, 0.18), k = io(seg(t, tTemp, E.w_queda));
    return { mundo: CE.s, cam: [lerp(4, 9, k) + ch[0], lerp(1.2, 3, k) + ch[1], lerp(10, 16, k)], olha: [0, lerp(0, -3, k), 0], fov: 40 };
  }
  // 4) a queda: a fileira de poltronas gira feito hélice
  if (t < E.w_l1) {
    vis(queda, true); vis(nuvQ, true); vis(relampago, false); choveu(1e4, [0, -999, 0]); cacos.forEach((c) => vis(c, false)); av.g.position.y = 400;
    const p = seg(t, E.w_queda, E.w_l1), y = lerp(-2, -54, p);
    const claro = seg(p, 0.35, 0.8);
    CE.s.background.copy(ceuTemp).lerp(new T.Color('#7a9ab0'), claro); CE.s.fog.color.copy(nevTemp).lerp(new T.Color('#9ab8c0'), claro); CE.s.fog.near = 10; CE.s.fog.far = 120;
    CE.hemi.intensity = lerp(0.7, 1.2, claro); CE.sol.intensity = lerp(0.8, 2.2, claro);
    CE.sol.target.position.set(QX, y, 0); CE.sol.position.set(QX + 10, y + 20, 12);
    queda.position.set(QX, y, 0); fil.g.position.set(0, -0.7, 0); queda.rotation.set(0.35 * Math.sin(t * 1.7), (t - E.w_queda) * 4.5, 0.3 * Math.sin(t * 1.3));
    poe(jul.raiz, fil.g); vis(jul.raiz, true); jul.raiz.position.set(fil.lugares[2], -0.24, 0.02); jul.raiz.rotation.set(0, 0, 0);
    jul.pose({ ...POSES.sentado(), oL: [-0.35, -1.3 + 0.35 * Math.sin(t * 9)], oR: [0.35, -1.3 + 0.35 * Math.sin(t * 9 + 2)], cL: -0.5, cR: -0.5, jL: 1.25 + 0.15 * Math.sin(t * 8), cab: [-0.25, 0, 0] }); jul.rosto(t, { medo: 1 - seg(t, 19.3, 19.8), fecha: seg(t, 19.3, 19.8) });
    const a = (t - E.w_queda) * 0.6;
    return { mundo: CE.s, cam: [QX + Math.cos(a) * 4.2, y + 1.3 - 1.4 * Math.sin(t * 0.8), Math.sin(a) * 4.2 + 1.5], olha: [QX, y + 0.4, 0], fov: 44 };
  }
  // 5) LIÇÃO 1: o cinto (Seu Zé com a maquete)
  if (t < E.w_acorda) {
    zeFala(t, CL.s, -0.5, 0, 0.25, t > E.d_cinto ? mix(POSES.falando(t), { ...POSES.aponta(t), oR: [1.2, -0.9], cR: -0.35, cab: [-0.15, -0.3, 0] }, 0.85) : POSES.falando(t));
    vis(maquete.g, true); vis(jul.raiz, false);
    const gi = t > E.d_helice ? Math.pow(seg(t, E.d_helice, E.d_helice + 0.6), 2) * 0 + (t - E.d_helice) * 11 * (1 - 0.5 * seg(t, E.d_helice + 0.8, E.w_acorda)) : 0;
    maquete.g.parent.position.set(1.05, 2.15 + 0.06 * Math.sin(t * 2), -0.7); maquete.g.parent.rotation.set(0.1, -0.5 + 0.15 * Math.sin(t * 0.8) + gi, 0);
    const brilho = t > E.d_cinto ? 0.5 + 0.5 * Math.sin(t * 10) : 0; maquete.cintos.forEach((c) => { c.material.emissive = new T.Color('#ffd23a'); c.material.emissiveIntensity = brilho; });
    mjul.rosto(t, { fecha: 0.2, semente: 3 });
    const k = io(seg(t, E.w_l1, E.w_acorda));
    return { mundo: CL.s, cam: [lerp(0.5, 0.35, k), 1.8, lerp(7.4, 6.8, k)], olha: [0.3, 1.7, 0], fov: 38 };
  }
  // 6) ela acorda no chão da mata
  if (t < E.w_pais) {
    poe(jul.raiz, SE.s); vis(jul.raiz, true); vis(mae.raiz, false);
    const tsent = E.x_clav + 1.5;
    if (t < tsent) {
      jul.raiz.position.set(0.3, 0.3, 0.4); jul.raiz.rotation.set(-Math.PI / 2, 0, 0.1);
      jul.pose({ ...POSES.deitado(), cab: [-0.15, 0.4 * seg(t, E.w_acorda + 1.2, E.w_acorda + 2.2) * Math.sin(t * 1.5), 0], oL: [-0.5, 0.1], cL: -0.6 });
      jul.rosto(t, { fecha: 1 - seg(t, E.w_acorda + 0.9, E.w_acorda + 1.3), semente: 1, respira: 2 });
      const k = io(seg(t, E.w_acorda, tsent));
      return { mundo: SE.s, cam: [lerp(2.4, 1.9, k), lerp(3.2, 2.0, k), lerp(1.6, 0.9, k)], olha: [0.15, 0.25, -0.5], fov: 40 };
    }
    jul.raiz.position.set(0.3, -0.62, -0.4); jul.raiz.rotation.set(0, 0.2, 0);
    jul.pose({ ...POSES.sentado(), cxL: -1.4, cxR: -1.5, jL: 1.0, jR: 1.3, oL: [-0.1, -1.1], cL: -2.1, oR: [0.2, -0.4], cR: -0.6, tr: 0.15, cab: [0.05, 0.6 * Math.sin((t - tsent) * 1.2), 0] });
    jul.rosto(t, { medo: 0.4, semente: 1, respira: 1.6 });
    const k = io(seg(t, tsent, E.w_pais));
    return { mundo: SE.s, cam: [lerp(1.2, 0.6, k), lerp(1.4, 1.5, k), lerp(3.6, 4.3, k)], olha: [0.3, 1.8, -0.4], fov: 40 };
  }
  // 7) lembrança: os pais biólogos ensinando (cor de foto antiga)
  if (t < E.w_l2) {
    vis(ze.raiz, false); vis(maquete.g, false); vis(rib.mesh, true); vis(rib.margem, true); rib.mesh.geometry.setDrawRange(0, Infinity); rib.margem.geometry.setDrawRange(0, Infinity); rib.corre(t, 0.4);
    for (const [x, px] of [[pai, 0.9], [mae, -1.0], [menina, -0.1]]) { poe(x.raiz, CL.s); vis(x.raiz, true); x.raiz.position.set(px, 0, 0.6); }
    pai.raiz.rotation.set(0, -0.5, 0); mae.raiz.rotation.set(0, 0.35, 0); menina.raiz.rotation.set(0, 0.2, 0);
    pai.pose(t > E.d_pais - 1.4 ? { ...POSES.aponta(t), oR: [0.25, -2.5], cR: -0.1, cab: [-0.15, -0.3, 0] } : POSES.falando(t)); pai.rosto(t, { boca: fala(t), semente: 4 });
    mae.pose({ ...POSES.parado(t, 1), oR: [0.5, -0.4], cR: -0.6 }); mae.rosto(t, { semente: 2 });
    menina.pose({ ...POSES.parado(t, 2), cab: [-0.15, -0.35, 0] }); menina.rosto(t, { semente: 5 });
    const k = io(seg(t, E.w_pais, E.w_l2));
    return { mundo: CL.s, cam: [lerp(2.6, 1.8, k), 1.75, lerp(7.6, 7.0, k)], olha: [-0.3, 1.25, -0.5], fov: 38 };
  }
  // 8) LIÇÃO 2: siga a água (riacho vira rio, e no rio mora gente)
  if (t < E.w_rio) {
    vis(rib.mesh, true); vis(rib.margem, true);
    zeFala(t, CL.s, 1.7, 1.6, -0.7, t > E.d_agua ? mix(POSES.falando(t), { ...POSES.aponta(t), cab: [0.1, 0.4, 0] }, 0.85) : POSES.falando(t));
    const cresce = io(seg(t, E.d_agua - 0.8, E.d_gente - 0.3)), n = Math.floor(cresce * 120) * 6;
    rib.mesh.geometry.setDrawRange(0, n); rib.margem.geometry.setDrawRange(0, n); rib.corre(t, 0.5);
    vis(casa.g, true); casa.jan.material.emissiveIntensity = t > E.d_gente ? 1.5 : 0.2;
    genteCasa.forEach((g, i) => { vis(g.raiz, t > E.d_gente - 0.2); g.raiz.rotation.y = -0.3; g.pose(POSES.aceno(t + i)); g.rosto(t, { semente: i }); });
    const k = io(seg(t, E.w_l2, E.w_rio)), kk = io(seg(t, E.d_gente - 0.6, E.d_gente + 0.6));
    return { mundo: CL.s, cam: [lerp(3.8, 1.5, kk), lerp(4.6, 13, kk), lerp(8.5, -2, kk)], olha: [lerp(-0.6, 3.5, kk), lerp(0.9, 0.4, kk), lerp(-4, -21, kk)], fov: lerp(42, 40, k) };
  }
  // 9) rio abaixo, dia após dia
  if (t < E.w_l3) {
    vis(ze.raiz, false); poe(jul.raiz, RI.s); vis(jul.raiz, true); ag.corre(t, 0.12);
    const z = -(t - E.w_rio) * 1.3; jul.raiz.position.set(0.6, -0.78, z); jul.raiz.rotation.set(0, Math.PI, 0);
    jul.pose({ ...POSES.andando(t, 0, 0.55), oL: [-0.7, -0.2 + 0.25 * Math.sin(t * 3.6)], oR: [0.6, -0.4], cR: -1.3 });
    jul.rosto(t, { semente: 1, respira: 1.5 }); balaMao.visible = t > E.t_balas;
    if (t > E.t_balas) jul.pose({ ...POSES.andando(t, 0, 0.55), oL: [-0.7, -0.2], oR: [0.3, -1.1], cR: -1.6, pR: 0.4 });
    const dia = seg(t, E.w_rio, E.w_l3), cor = new T.Color('#a8d4e8').lerp(new T.Color('#e8b080'), 0.6 * Math.max(0, Math.sin(dia * Math.PI * 3)));
    RI.s.background.copy(cor); RI.s.fog.color.copy(cor); RI.sol.target.position.set(0, 0, z); RI.sol.position.set(8, 14, z + 6);
    return { mundo: RI.s, cam: [2.3, 1.9, z - 5.6], olha: [0.4, 0.85, z], fov: 40 };
  }
  // 10) LIÇÃO 3: não parar (Seu Zé andando, deixando pegadas)
  if (t < E.w_abrigo) {
    vis(jul.raiz, false); balaMao.visible = false; vis(rib.mesh, false); vis(rib.margem, false); vis(casa.g, false); genteCasa.forEach((g) => vis(g.raiz, false));
    const p = seg(t, E.w_l3, E.w_abrigo), x = lerp(-2.6, 2.2, p);
    zeFala(t, CL.s, x, 0.3, Math.PI / 2 - 0.5, { ...POSES.andando(t, 0, 0.8), oL: [-0.55, 0.4 * Math.sin(t * 5.2)], oR: [0.55, -0.4 * Math.sin(t * 5.2)], cL: -0.35, cR: -0.35, cab: [0.03, -0.6, 0] });
    pegadas.forEach((m, i) => { const px = -3.2 + i * 0.36; vis(m, px < x - 0.4); m.position.set(px, 0.012, 0.3 + (i % 2 ? 0.14 : -0.14)); });
    return { mundo: CL.s, cam: [x * 0.7, 1.75, 6.2], olha: [x * 0.85, 1.4, 0], fov: 36 };
  }
  // 11) o abrigo dos madeireiros e a canoa
  if (t < E.w_fim) {
    poe(jul.raiz, RI.s); vis(jul.raiz, true); vis(ze.raiz, false); ag.corre(t, 0.12);
    for (const m of [mad1, mad2]) { poe(m.raiz, can); vis(m.raiz, true); }
    RI.s.background.set('#e8c49a'); RI.s.fog.color.set('#d8c0a0'); RI.sol.target.position.set(-5, 0, HZ); RI.sol.position.set(4, 12, HZ + 8);
    const tv = E.d_canoa + 1.2; // depois disso: na canoa, indo embora
    if (t < tv) {
      const chega = seg(t, E.w_abrigo, E.d_abrigo);
      jul.raiz.rotation.set(0, -Math.PI / 2 - 0.3, 0);
      if (t < E.d_abrigo) { jul.raiz.position.set(lerp(-4.8, -6.6, chega), 0.25, HZ + 1.6); jul.pose(POSES.andando(t, 0, 0.6)); }
      else { jul.raiz.position.set(-6.4, 0.25 + 0.79 - 0.9 * 0.95 + 0.05, HZ + 1.55); jul.raiz.rotation.set(0, 0.5, 0); jul.pose({ ...POSES.sentado(), jL: 1.2, jR: 1.3 });
        if (t > E.d_canoa - 0.4) { jul.raiz.rotation.set(0, 0.5, 0); jul.pose({ ...POSES.sentado(), ...POSES.socorro(t), cxL: -1.55, cxR: -1.55, jL: 1.45, jR: 1.45 }); } }
      jul.rosto(t, { semente: 1, medo: t > E.d_canoa - 0.4 ? 0.3 : 0 });
      const cz = lerp(HZ - 16, HZ + 0.5, oc(seg(t, E.d_abrigo + 1.2, E.d_canoa)));
      can.position.set(-2.6, -0.12, cz); can.rotation.set(0, 0, 0.03 * Math.sin(t * 2));
      mad1.raiz.position.set(0, -0.55, -0.9); mad2.raiz.position.set(0, -0.55, 0.9); mad1.raiz.rotation.set(0, 0, 0); mad2.raiz.rotation.set(0, 0, 0);
      const parado = t > E.d_canoa - 0.2;
      mad1.pose(parado ? { ...POSES.sentado(), ...POSES.aceno(t), cxL: -1.55, cxR: -1.55, jL: 1.45, jR: 1.45 } : POSES.remando(t)); mad2.pose(POSES.remando(t + 0.3));
      mad1.rosto(t, { semente: 6, boca: parado ? 0.5 : 0 }); mad2.rosto(t, { semente: 7 });
      remos.forEach((r, i) => { r.position.set(0.55, 0.6, i ? 0.9 : -0.9); r.rotation.set(0.6 * Math.sin(t * 4 + i * 0.3) * (parado ? 0 : 1) - 0.3, 0, 0.5); });
      const k = io(seg(t, E.w_abrigo, tv));
      return { mundo: RI.s, cam: [lerp(3.5, 2.2, k), lerp(3.2, 2.4, k), lerp(HZ + 10, HZ + 8, k)], olha: [-5.5, 1.1, HZ - 1], fov: 40 };
    }
    // na canoa, rio abaixo
    const p = seg(t, tv, E.w_fim), cz = HZ - 3 - p * 9;
    can.position.set(-1.5, -0.12, cz); can.rotation.set(0, Math.PI, 0.03 * Math.sin(t * 2));
    mad1.raiz.position.set(0, -0.55, -1.25); mad2.raiz.position.set(0, -0.55, 1.6); mad1.raiz.rotation.set(0, 0, 0); mad2.raiz.rotation.set(0, 0, 0);
    poe(jul.raiz, can); jul.raiz.position.set(0, -0.5, -0.1); jul.raiz.rotation.set(0, 0, 0); jul.pose({ ...POSES.sentado(), oL: [-0.3, -0.7], oR: [0.3, -0.7], cL: -1.4, cR: -1.4 });
    jul.rosto(t, { semente: 1, fecha: 0.25 });
    mad1.pose(POSES.remando(t)); mad2.pose(POSES.remando(t + 0.3)); mad1.rosto(t, { semente: 6 }); mad2.rosto(t, { semente: 7 });
    remos.forEach((r, i) => { r.position.set(0.55, 0.6, i ? 1.6 : -1.25); r.rotation.set(0.6 * Math.sin(t * 4 + i * 0.3) - 0.3, 0, 0.5); });
    return { mundo: RI.s, cam: [3.2, 2.0, cz - 5.5], olha: [-1.5, 0.7, cz], fov: 40 };
  }
  // 12) FECHO: Seu Zé acenando, segue o canal
  vis(jul.raiz, false); pegadas.forEach((m) => vis(m, false)); vis(maquete.g, false);
  zeFala(t, CL.s, 0, 0, 0, t > E.w_fim + 0.6 ? mix(POSES.falando(t), POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9)) : POSES.falando(t));
  const k = io(seg(t, E.w_fim, E.w_fim + 0.6));
  return { mundo: CL.s, cam: [0, lerp(1.8, 2.5, k), lerp(6.2, 5.3, k)], olha: [0, lerp(1.6, 3.95, k), 0], fov: 36 };
}

const n3 = (t) => { const v = Math.round(3000 * (1 - seg(t, E.d_3mil, E.w_l1 - 0.2))); return v.toLocaleString('pt-BR') + ' m'; };
roda({
  quadro,
  textos: {
    titulo: [0.25, E.d_sozinha - 0.05, 'ELA CAIU<br>DO <i>CÉU</i><small>e sobreviveu na selva</small>'],
    chips: [[E.d_sozinha - 0.05, E.w_voo, '<b>!</b>SOZINHA'], [E.t_natal - 0.1, E.w_raio - 0.05, '<b>24</b>VÉSPERA DE NATAL · 1971'],
      [E.w_raio + 0.1, E.w_queda, '<b>!</b>TEMPESTADE'], [E.w_l1 + 0.05, E.w_acorda, '<b>1</b>LIÇÃO: O CINTO'], [E.x_clav - 0.05, E.d_so - 0.1, '<b>!</b>CLAVÍCULA QUEBRADA'],
      [E.w_pais + 0.05, E.w_l2, '<b>♥</b>PAIS BIÓLOGOS'], [E.w_l2 + 0.05, E.w_rio, '<b>2</b>LIÇÃO: SIGA A ÁGUA'], [E.t_balas - 0.1, E.w_l3, '<b>!</b>SÓ UMAS BALAS'],
      [E.w_l3 + 0.05, E.w_abrigo, '<b>3</b>LIÇÃO: NÃO PARAR'], [E.d_abrigo - 0.1, E.d_canoa - 0.1, '<b>9</b>NONO DIA: UM ABRIGO'], [E.d_canoa - 0.1, E.d_11 - 0.1, '<b>✓</b>RESGATE DE CANOA']],
    medidores: [[E.d_3mil - 0.1, E.w_l1, 'ALTURA', (t) => 1 - seg(t, E.d_3mil, E.w_l1 - 0.2), n3],
      [E.w_rio + 0.2, E.t_balas - 0.1, 'DIAS NA SELVA', (t) => (1 + Math.floor(seg(t, E.w_rio + 0.3, E.w_l3) * 8)) / 11, (t) => 'DIA ' + (1 + Math.floor(seg(t, E.w_rio + 0.3, E.w_l3) * 8))]],
    grandes: [[E.d_so - 0.05, E.w_pais, () => '1<small>de 92 sobreviveu</small>'], [E.d_11 - 0.05, E.w_fim, () => '11<small>dias na selva</small>']],
    baloes: [[E.d_pais - 0.1, E.w_l2, 'Na mata, siga a água!', () => pai.cab]],
    flash: [E.x_raio, E.w_raio + 0.7],
    filtro: (t) => (t >= E.w_pais && t < E.w_l2 ? 'sepia(0.8) contrast(1.05) brightness(1.03)' : ''),
  },
});

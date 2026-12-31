// Relato 3D: Steven Callahan, 76 dias à deriva num bote (1982). Tomadas casadas com os eventos (E.*).
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';

const MB = (c, o = {}) => new T.MeshBasicMaterial({ color: c, ...o });
const vis = (o, v) => { o.visible = v; };
const poe = (obj, pai) => { if (obj.parent !== pai) pai.add(obj); };
const sacode = (t, k) => k * Math.sin(t * 47);
const HIT = 16.6; // "o barco bateu"

function mar(par, cor, { tam = 220, n = 90, rough = 0.25 } = {}) {
  const geo = new T.PlaneGeometry(tam, tam, n, n), m = add(geo, M(cor, { roughness: rough, metalness: 0.1 }), [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0], par); m.castShadow = false;
  const b = Float32Array.from(geo.attributes.position.array), esp = tam / n;
  return (t, cx, cz, amp = 0.1) => { const ox = Math.round(cx / esp) * esp, oz = Math.round(cz / esp) * esp; m.position.set(ox, 0, oz); const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = b[i * 3] + ox, z = -b[i * 3 + 1] + oz;
      p.setZ(i, amp * (Math.sin(x * 0.33 + t * 1.3) * 0.6 + Math.sin(z * 0.27 - t * 1.1 + x * 0.1) * 0.5 + Math.sin((x + z) * 0.7 + t * 2.1) * 0.15)); }
    p.needsUpdate = true; geo.computeVertexNormals(); };
}
// veleiro pequeno: proa em +x
function veleiro(par) {
  const g = grupo(par), L = 3.1;
  const s = new T.Shape(); s.moveTo(-L, -0.9); s.lineTo(L * 0.55, -0.9); s.quadraticCurveTo(L * 1.05, 0, L * 0.55, 0.9); s.lineTo(-L, 0.9); s.lineTo(-L, -0.9);
  const geo = new T.ExtrudeGeometry(s, { depth: 0.95, bevelEnabled: false }); geo.rotateX(-Math.PI / 2);
  add(geo, M('#f2f2ee', { roughness: 0.5 }), [0, -0.35, 0], [1, 1, 1], [0, 0, 0], g);
  add(RB(6.0, 0.08, 0.1, 0.02), M('#2f5fa8'), [-0.1, 0.35, 0.88], [1, 1, 1], [0, 0, 0], g); add(RB(6.0, 0.08, 0.1, 0.02), M('#2f5fa8'), [-0.1, 0.35, -0.88], [1, 1, 1], [0, 0, 0], g);
  add(RB(3.4, 0.08, 1.7, 0.03), M('#b89a68'), [-0.6, 0.62, 0], [1, 1, 1], [0, 0, 0], g);
  add(RB(1.6, 0.5, 1.2, 0.08), M('#e4d8b8'), [1.5, 0.85, 0], [1, 1, 1], [0, 0, 0], g);
  add(new T.CylinderGeometry(0.05, 0.07, 6.2, 10), M('#c8ccd4', { metalness: 0.6, roughness: 0.3 }), [0.5, 3.6, 0], [1, 1, 1], [0, 0, 0], g);
  const sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(-2.6, 0); sh.lineTo(0, 5.2); sh.lineTo(0, 0);
  const vela = add(new T.ShapeGeometry(sh), M('#fafaf4', { side: T.DoubleSide, roughness: 0.9 }), [0.5, 1.0, 0.0], [1, 1, 1], [0, 0, 0], g); vela.castShadow = true;
  const sh2 = new T.Shape(); sh2.moveTo(0, 0); sh2.lineTo(2.5, 0); sh2.lineTo(0, 4.6); sh2.lineTo(0, 0);
  add(new T.ShapeGeometry(sh2), M('#e8b030', { side: T.DoubleSide, roughness: 0.9 }), [0.5, 1.0, 0.0], [1, 1, 1], [0, 0.25, 0], g);
  add(new T.ConeGeometry(0.09, 0.2, 8), M('#e03030'), [0.5, 6.8, 0], [1, 1, 1], [0, 0, 0], g);
  return g;
}
// bote inflável laranja (redondo, bem pequeno)
function bote(par) {
  const g = grupo(par);
  add(new T.TorusGeometry(1.25, 0.28, 16, 40), M('#f2701a', { roughness: 0.5 }), [0, 0.25, 0], [1, 1, 1], [Math.PI / 2, 0, 0], g);
  add(new T.CylinderGeometry(1.25, 1.25, 0.06, 40), M('#d8c070', { roughness: 0.9 }), [0, 0.12, 0], [1, 1, 1], [0, 0, 0], g);
  return g;
}
const peixe = (par) => { const g = grupo(par); add(SPH(0.26, 12, 8), M('#e8c020', { metalness: 0.3, roughness: 0.3 }), [0, 0, 0], [1.9, 0.9, 0.5], [0, 0, 0], g);
  add(new T.ConeGeometry(0.16, 0.3, 4), M('#2fa8a0'), [-0.52, 0, 0], [1, 1, 0.3], [0, 0, Math.PI / 2], g); add(SPH(0.035, 8, 6), MB('#111'), [0.3, 0.07, 0.12], [1, 1, 1], [0, 0, 0], g); add(SPH(0.035, 8, 6), MB('#111'), [0.3, 0.07, -0.12], [1, 1, 1], [0, 0, 0], g); return g; };
function destilador(par) { const g = grupo(par);
  add(new T.CylinderGeometry(0.5, 0.5, 0.1, 24), M('#4a4a52'), [0, 0.05, 0], [1, 1, 1], [0, 0, 0], g);
  add(new T.SphereGeometry(0.46, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), M('#cfeaff', { transparent: true, opacity: 0.4, roughness: 0.05, metalness: 0.1 }), [0, 0.1, 0], [1, 1, 1], [0, 0, 0], g).castShadow = false;
  g.gotas = []; for (let i = 0; i < 4; i++) g.gotas.push(add(SPH(0.04, 8, 6), MB('#9fd8ff'), [0, 0, 0], [1, 1, 1], [0, 0, 0], g)); return g; }
function barcoFR(par) { // barco de pesca com bandeira da França; proa em +x
  const g = grupo(par);
  const s = new T.Shape(); s.moveTo(-2, -0.8); s.lineTo(1.6, -0.8); s.quadraticCurveTo(2.6, 0, 1.6, 0.8); s.lineTo(-2, 0.8); s.lineTo(-2, -0.8);
  const geo = new T.ExtrudeGeometry(s, { depth: 0.9, bevelEnabled: false }); geo.rotateX(-Math.PI / 2);
  add(geo, M('#e8e0d0', { roughness: 0.6 }), [0, -0.3, 0], [1, 1, 1], [0, 0, 0], g);
  add(RB(4.0, 0.12, 1.6, 0.03), M('#c8a870'), [-0.2, 0.62, 0], [1, 1, 1], [0, 0, 0], g);
  add(RB(1.0, 1.0, 1.1, 0.06), M('#2f6aa8'), [-1.3, 1.15, 0], [1, 1, 1], [0, 0, 0], g);
  add(new T.CylinderGeometry(0.04, 0.05, 2.8, 8), M('#6a4a30'), [0.4, 1.9, 0], [1, 1, 1], [0, 0, 0], g);
  const f = grupo(g, [0.4, 2.8, 0]); [['#1a3aa0', 0.2], ['#f4f4f4', 0.6], ['#d02a2a', 1.0]].forEach(([c, x]) => add(new T.PlaneGeometry(0.4, 0.8), MB(c, { side: T.DoubleSide }), [x, -0.1, 0], [1, 1, 1], [0, 0, 0], f));
  g.userData.bandeira = f; return g;
}

// ── personagens ──────────────────────────────────────────────────────────
const dummy = new T.Group();
const ze = pessoa(dummy, { ze: true, camisa: '#2f6fb0' });
const cal = pessoa(dummy, { pele: '#e8bf9c', camisa: '#4f8fc8', calca: '#6a5a3a', cabelo: { estilo: 'curto', cor: '#5a3a1e' }, barba: '#7a5a3a', escala: 0.8, barriga: 0.12 });
const pesc = [
  pessoa(dummy, { pele: '#8a5a3a', camisa: '#d9a83a', calca: '#3a4a63', chapeu: '#d8c488', bigode: '#2a1a10', escala: 0.8, barriga: 0.3 }),
  pessoa(dummy, { pele: '#6a4228', camisa: '#2f7a5a', calca: '#2a2f3a', bone: '#c83a2a', escala: 0.8, barriga: 0.2 }),
  pessoa(dummy, { pele: '#a8744a', camisa: '#c8c8d0', calca: '#4a3a2a', chapeu: '#8a6a3a', barba: '#cfcfcf', escala: 0.8, barriga: 0.5 })];
const CB = cal.raiz.scale.x;
const emC = (par, x, y, z, ry, pose, t, o = {}) => { poe(cal.raiz, par); vis(cal.raiz, true); cal.raiz.scale.setScalar(CB * (o.sc || 1)); cal.raiz.position.set(x, y, z); cal.raiz.rotation.set(0, ry, o.rz || 0); cal.pose(pose); cal.rosto(t, { boca: 0, ...o.rosto }); };

// ── sala do Seu Zé ───────────────────────────────────────────────────────
const KS = mundo({ ceu: '#cfe9f2', hemi: ['#fff6e4', '#8a7a60', 1.1], sol: ['#fff1d6', 1.8, [4, 9, 8]], sombra: 7 });
const S = KS.s;
add(new T.PlaneGeometry(26, 14), M('#e4cf9f'), [0, 0, 2], [1, 1, 1], [-Math.PI / 2, 0, 0], S);
add(new T.BoxGeometry(26, 12, 0.2), M('#a9cfe0'), [0, 6, -1.6], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(26, 0.2, 0.26), M('#8a6440'), [0, 0.1, -1.45], [1, 1, 1], [0, 0, 0], S);
const zeFala = (t, pose) => { poe(ze.raiz, S); vis(ze.raiz, true); ze.raiz.position.set(0.9, 0, 0.8); ze.raiz.rotation.set(0, -0.3, 0); ze.pose(pose); ze.rosto(t, { boca: fala(t) }); };
const mesa = grupo(S, [-0.95, 0, 1.0]);
add(new T.CylinderGeometry(0.62, 0.62, 0.08, 28), M('#8a6440'), [0, 0.95, 0], [1, 1, 1], [0, 0, 0], mesa);
add(new T.CylinderGeometry(0.07, 0.07, 0.95, 10), M('#6a4a30'), [0, 0.47, 0], [1, 1, 1], [0, 0, 0], mesa);
add(new T.CylinderGeometry(0.38, 0.38, 0.06, 20), M('#6a4a30'), [0, 0.03, 0], [1, 1, 1], [0, 0, 0], mesa);
add(new T.CylinderGeometry(0.58, 0.5, 0.18, 32, 1, true), M('#d8e4ec', { side: T.DoubleSide }), [0, 1.08, 0], [1, 1, 1], [0, 0, 0], mesa);
add(new T.CylinderGeometry(0.56, 0.56, 0.02, 32), M('#2f8fc8', { roughness: 0.2 }), [0, 1.13, 0], [1, 1, 1], [0, 0, 0], mesa);
const miniBote = bote(mesa); miniBote.scale.setScalar(0.2); miniBote.position.set(0, 1.16, 0);

// ── mar ──────────────────────────────────────────────────────────────────
const KD = mundo({ ceu: '#a9d6ef', nevoa: ['#bfe0f2', 30, 150], hemi: ['#f4f8ff', '#3a6a8a', 1.15], sol: ['#fff4e0', 2.0, [20, 30, 30]], sombra: 14 });
const D = KD.s; const marD = mar(D, '#2f86c8'); KD.sol.shadow.camera.far = 120;
const corCeu = new T.Color(), cDia = new T.Color('#a9d6ef'), cNoite = new T.Color('#0a1430'), cPoente = new T.Color('#f2a868');
const ambiente = (ceu, hemi, sol) => { D.background.copy(ceu); D.fog.color.copy(ceu); KD.hemi.intensity = hemi; KD.sol.intensity = sol; };
const vel = veleiro(D), bt = bote(D), dest = [destilador(D), destilador(D)], fish = [peixe(D), peixe(D), peixe(D)];
const sombraBicho = add(SPH(1, 20, 14), MB('#10161e', { transparent: true, opacity: 0.85 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], D); sombraBicho.castShadow = false;
const coluna = add(new T.CylinderGeometry(0.7, 1.1, 1, 16), MB('#e8f4ff', { transparent: true, opacity: 0.8 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], D); coluna.castShadow = false;
const espuma = []; for (let i = 0; i < 12; i++) espuma.push(add(SPH(0.4, 10, 8), MB('#f4faff', { transparent: true, opacity: 0.8 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], D));
const lua = add(SPH(3.2, 30, 20), MB('#fff8e0'), [-14, 14, -55], [1, 1, 1], [0, 0, 0], D); lua.castShadow = false; lua.visible = false;
const arpao = add(new T.CylinderGeometry(0.03, 0.03, 2.4, 8), M('#8a8f98', { metalness: 0.6, roughness: 0.3 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], D);
const pontaArpao = add(new T.ConeGeometry(0.07, 0.25, 8), M('#c8ccd4', { metalness: 0.7 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], D);
const furoJato = []; for (let i = 0; i < 8; i++) furoJato.push(add(SPH(0.04, 8, 6), MB('#e8f4ff', { transparent: true, opacity: 0.8 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], D));
const remendo = add(new T.CylinderGeometry(0.22, 0.22, 0.03, 20), M('#2a2f3a'), [0, 0, 0], [1, 1, 1], [0, 0, 0], D);
const barcoF = barcoFR(D);
const bandeiras = []; // marcas de dia: tabuinhas na lateral
const gaivota = (par) => { const g = grupo(par); add(SPH(0.2, 12, 8), M('#f6f6f2'), [0, 0, 0], [1.4, 0.8, 0.8], [0, 0, 0], g); add(SPH(0.1, 10, 8), M('#f6f6f2'), [0.26, 0.1, 0], [1, 1, 1], [0, 0, 0], g);
  add(new T.ConeGeometry(0.03, 0.1, 6), M('#e8a020'), [0.38, 0.08, 0], [1, 1, 1], [0, 0, -Math.PI / 2], g);
  for (const s of [-1, 1]) add(RB(0.1, 0.02, 0.5, 0.01), M('#d8d8d4'), [0, 0.04, 0.28 * s], [1, 1, 1], [0, 0, 0], g); return g; };
const aves = [gaivota(D), gaivota(D)];

const falando0 = (t) => ({ ...POSES.falando(t) });
const BAL = (t) => 0.06 + 0.05 * Math.sin(t * 1.4);
function boteEm(t, x = 0, z = 0) { poe(bt, D); vis(bt, true); bt.position.set(x, BAL(t), z); bt.rotation.set(0.04 * Math.sin(t * 1.1), 0, 0.045 * Math.sin(t * 0.9 + 1)); }
const SENTA = (t, k = 0) => ({ ...POSES.sentado(), cab: [0.1, 0.4 * Math.sin(t * 0.7 + k), 0] });

function quadro(t) {
  const falando = falando0(t), aceno = mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9));
  ze.raiz.visible = false; cal.raiz.visible = false; pesc.forEach((p) => (p.raiz.visible = false));
  [vel, bt, ...dest, ...fish, sombraBicho, coluna, ...espuma, lua, arpao, pontaArpao, ...furoJato, remendo, barcoF, ...aves, miniBote].forEach((o) => vis(o, false));
  ambiente(cDia, 1.15, 2.0);
  // ───── gancho
  if (t < E.w_barco) {
    zeFala(t, mix(falando, POSES.aponta(t), seg(t, 0.6, 1.2) * (0.5 + 0.5 * Math.sin(t * 0.9)))); vis(miniBote, true);
    miniBote.rotation.set(0.05 * Math.sin(t * 1.5), 0.4 * t * 0.3, 0.05 * Math.sin(t * 1.3)); miniBote.position.y = 1.16 + 0.01 * Math.sin(t * 1.6);
    const p = io(seg(t, 0, E.w_barco)); return { mundo: S, cam: [lerp(0.2, 0.0, p), 2.0, lerp(10.4, 9.4, p)], olha: [-0.1, 1.6, 0], fov: 36 };
  }
  // ───── Steven velejando sozinho (dia)
  if (t < E.w_noite) {
    const u = t - E.w_barco; marD(t, u * 4, 0, 0.12); poe(vel, D); vis(vel, true); vel.position.set(0, 0.15 + 0.06 * Math.sin(t * 1.3), 0); vel.rotation.set(0.0, 0, 0.05 * Math.sin(t * 0.9) - 0.04); 
    emC(vel, -2.0, 0.66, 0.0, 0.0, mix(POSES.parado(t), POSES.aceno(t), seg(u, 1.0, 1.6) * 0.5), t, { sc: 1.0 });
    aves.forEach((a, i) => { vis(a, true); const k = (u * 0.15 + i * 0.5) % 1; a.position.set(-5 + 10 * k, 6.5 + 0.4 * Math.sin(u * 3 + i), -3 + i * 6); a.rotation.set(0, 0, 0.1 * Math.sin(u * 6 + i)); a.children.slice(2).forEach((w, j) => (w.rotation.x = 0.5 * Math.sin(u * 12 + j * 3))); });
    const p = io(seg(t, E.w_barco, E.w_noite)); return { mundo: D, cam: [lerp(9.5, 8.0, p), lerp(3.4, 2.8, p), lerp(12.5, 10.5, p)], olha: [-0.4, 2.6, 0], fov: 46 };
  }
  // ───── noite: o barco bate e afunda
  if (t < E.w_bote) {
    const noite = io(seg(t, E.w_noite, E.w_noite + 1.0)); corCeu.copy(cDia).lerp(cNoite, noite); ambiente(corCeu, lerp(1.15, 0.5, noite), lerp(2.0, 0.55, noite));
    vis(lua, noite > 0.3); lua.position.set(-10, 16, -55);
    const s = Math.max(0, t - HIT), a = seg(t, HIT, HIT + 1.6), sink = io(seg(t, HIT + 0.9, E.w_bote + 4.0)), tilt = io(seg(t, HIT + 0.5, HIT + 3.2));
    marD(t, t < HIT ? (t - E.w_noite) * 4 : 0, 0, 0.12); poe(vel, D); vis(vel, true);
    vel.position.set(0, 0.15 + 0.06 * Math.sin(t * 1.3) - 2.0 * sink, 0); vel.rotation.set(0.02 * Math.sin(s * 5) * (1 - a), 0, -0.55 * tilt + 0.04 * Math.sin(t * 0.9) * (1 - tilt));
    emC(vel, -2.0, 0.66, 0.0, 0.0, t < HIT ? POSES.parado(t) : mix(POSES.socorro(t), POSES.queda(t), 0.4 * a), t, { sc: 1.0, rosto: { medo: t < HIT ? 0 : 0.8 } });
    vis(sombraBicho, t > HIT - 0.6 && t < HIT + 1.9); const sb = seg(t, HIT - 0.6, HIT + 0.2); sombraBicho.position.set(0.6, -0.7 + 0.5 * sb, 0.4); sombraBicho.scale.set(2.6, 0.5 + 0.5 * sb, 1.2); sombraBicho.rotation.y = 0.3;
    vis(coluna, a > 0 && a < 1); coluna.position.set(0.6, 1.2 * a, 0.9); coluna.scale.set(1.0 * (0.5 + a), Math.max(0.01, 3.2 * Math.sin(a * 2.4)), 1.0 * (0.5 + a));
    espuma.forEach((f, i) => { const b = seg(t, HIT + 0.1, HIT + 3); vis(f, b > 0 && b < 1); f.position.set(0.4 + (hash(i) - 0.5) * 2.4, 0.2 + b * 2.4 * (0.4 + hash(i + 2)), 0.9 + hash(i + 4)); f.scale.setScalar(0.3 + b * 1.2 * (0.5 + hash(i + 6))); f.material.opacity = 0.8 * (1 - b); });
    const sh = t > HIT && t < HIT + 0.9 ? (1 - (t - HIT) / 0.9) * 0.14 : 0;
    poe(bt, D); vis(bt, t > HIT + 1.0); bt.position.set(3.4, 0.08 + 0.05 * Math.sin(t * 1.3), 2.6); bt.rotation.set(0.04 * Math.sin(t * 1.1), 0, 0.04 * Math.sin(t));
    return { mundo: D, cam: [2.0 + sacode(t, sh), 3.4 + sacode(t + 2, sh), 17], olha: [0.8, 1.9, 0.5], fov: 46 };
  }
  // ───── pulou no bote, o barco some
  if (t < E.w_sozinho) {
    const sink = io(seg(t, HIT + 0.9, E.w_bote + 4.0)); marD(t, 0, 0, 0.12);
    const sx = -4.4 + (t - E.w_bote) * -0.1; poe(vel, D); vis(vel, sink < 0.97); vel.position.set(sx, 0.15 - 2.0 * sink - 1.2 * seg(t, E.w_bote + 1, E.w_sozinho), 0); vel.rotation.set(0, 0, -0.55 - 0.7 * seg(t, E.w_bote, E.w_sozinho));
    boteEm(t, 0.8, 1.2); emC(bt, 0, -0.18, 0.15, 0.0, POSES.sentado_medo(t), t, { rosto: { medo: 0.6 } });
    const p = io(seg(t, E.w_bote, E.w_sozinho)); return { mundo: D, cam: [lerp(0.2, 1.0, p), lerp(3.6, 2.4, p), lerp(15, 8.6, p)], olha: [lerp(-1.2, 0.5, p), 1.4, 0.8], fov: 44 };
  }
  // ───── sozinho: o mar enorme
  if (t < E.w_l1) {
    const u = seg(t, E.w_sozinho, E.w_l1); corCeu.copy(cNoite).lerp(cDia, io(seg(u, 0, 0.5))); ambiente(corCeu, lerp(0.5, 1.15, io(seg(u, 0, 0.5))), lerp(0.6, 2.0, io(seg(u, 0, 0.5))));
    marD(t, 0, 0, 0.14); boteEm(t);
    emC(bt, 0, -0.18, 0.15, 0.0, SENTA(t), t, { rosto: { medo: 0.3 } });
    return { mundo: D, cam: [0, lerp(11.5, 3.0, io(u)), lerp(24, 8.6, io(u))], olha: [0, lerp(0.2, 1.0, u), 0], fov: 42 };
  }
  // ───── lição 1: destilador de sol
  if (t < E.w_l2) {
    const u = t - E.w_l1; marD(t, 0, 0, 0.1); boteEm(t);
    dest.forEach((d, i) => { poe(d, D); vis(d, true); d.position.set(i ? -2.05 : 2.05, 0.04 + 0.04 * Math.sin(t * 1.3 + i), i ? -0.35 : 0.8); d.scale.setScalar(1.15);
      d.gotas.forEach((g, k) => { const c = (u * 0.35 + k / 4 + i * 0.3) % 1; g.position.set(Math.cos(k * 1.7 + i) * 0.3 * (1 - c * 0.3), 0.7 - c * 0.55, Math.sin(k * 1.7 + i) * 0.3); g.scale.setScalar(0.6 + 0.8 * c); }); });
    emC(bt, 0, -0.18, 0.15, 0.0, { ...SENTA(t), oR: [0.6, -1.2], cR: -0.25, pR: -0.5, cab: [0.15, -0.3, 0] }, t);
    return { mundo: D, cam: [0.3, 3.0, 9.0], olha: [0.0, 1.0, 0.3], fov: 42 };
  }
  // ───── lição 2: pescar com arpão
  if (t < E.w_l3) {
    const u = t - E.w_l2; marD(t, 0, 0, 0.1); boteEm(t);
    emC(bt, -0.1, -0.18, 0.1, 0.0, { ...SENTA(t), oR: [0.35, -1.5], cR: -0.1, pR: -0.3, cab: [0.35, -0.35, 0] }, t);
    fish.forEach((f, i) => { vis(f, true); const c = u * 0.4 + i * 2.1; f.position.set(1.8 + Math.cos(c) * 0.9, -0.5 - 0.1 * i, 1.4 + Math.sin(c) * 0.7 + i * 0.5); f.rotation.set(0, -c + Math.PI / 2 * 1.0, 0.1 * Math.sin(u * 5 + i)); });
    const stab = io(seg(u, 2.3, 3.2)) * (1 - io(seg(u, 3.6, 4.6)));
    vis(arpao, true); vis(pontaArpao, true); const hx = 0.35, hy = 1.35 + BAL(t), hz = 0.85, ex = 1.5 + 0.2 * stab, ey = 0.9 - 1.25 * stab, ez = 1.4 + 0.5 * stab; // da mão até a água
    const dx = ex - hx, dy = ey - hy, dz = ez - hz, L = Math.hypot(dx, dy, dz);
    arpao.position.set(hx + dx / 2, hy + dy / 2, hz + dz / 2); arpao.scale.set(1, L / 2.4, 1); arpao.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(dx, dy, dz).normalize());
    pontaArpao.position.set(ex, ey, ez); pontaArpao.quaternion.copy(arpao.quaternion).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), Math.PI));
    pontaArpao.position.addScaledVector(new T.Vector3(dx, dy, dz).normalize(), -0.1);
    if (u > 3.4) { vis(fish[0], true); const pj = seg(u, 3.4, 4.6); fish[0].position.set(ex, ey + 0.2 + 0.6 * Math.sin(pj * 3.1) * 1, ez); fish[0].rotation.set(0, 0.3, 0.9 * Math.sin(u * 14)); }
    return { mundo: D, cam: [0.8, 2.6, 8.6], olha: [0.6, 1.0, 0.4], fov: 42 };
  }
  // ───── lição 3: consertar o furo, rotina
  if (t < E.w_longe) {
    const u = t - E.w_l3, tl = seg(t, E.w_l3, E.w_longe); marD(t, 0, 0, 0.1); boteEm(t);
    const px = -0.95, pz = 0.55; // furo no lado esquerdo da boia
    vis(remendo, u > 3.0); remendo.position.set(px - 0.12, 0.42 + BAL(t), pz); remendo.rotation.set(0, 0, Math.PI / 2 * 1); remendo.rotation.z = 1.2;
    furoJato.forEach((f, i) => { vis(f, u < 3.0); const c = (u * 1.8 + i / 8) % 1; f.position.set(px - 0.3 - c * 0.7, 0.5 + BAL(t) + c * 0.4 * (hash(i) - 0.2), pz + (hash(i + 3) - 0.5) * 0.2); f.scale.setScalar(1 - c); });
    emC(bt, 0.1, -0.18, 0.2, -1.1, { ...SENTA(t, 1), oR: [0.5, -1.5 + 0.15 * Math.sin(u * 5)], cR: -0.15, pR: -0.4, cab: [0.3, 0.2, 0] }, t);
    return { mundo: D, cam: [-0.4, 2.9, 8.2], olha: [-0.3, 1.0, 0.2], fov: 42 };
  }
  // ───── semanas à deriva
  if (t < E.w_resgate) {
    const u = seg(t, E.w_longe, E.w_resgate); const ciclo = 0.5 + 0.5 * Math.sin(u * Math.PI * 2 * 2.5 - 1.2);
    corCeu.copy(cNoite).lerp(cPoente, Math.min(1, ciclo * 1.6)).lerp(cDia, Math.max(0, ciclo * 1.6 - 0.6)); ambiente(corCeu, lerp(0.5, 1.15, ciclo), lerp(0.6, 2.0, ciclo));
    marD(t, u * 40, 0, 0.18); boteEm(t); vis(lua, ciclo < 0.35); lua.position.set(-6, 13, -55);
    emC(bt, 0, -0.18, 0.15, 0.0, { ...SENTA(t, 2), cab: [0.25, 0.7 * Math.sin(t * 0.8), 0] }, t);
    return { mundo: D, cam: [lerp(-2.8, 2.8, io(u)), 2.6, 8.8], olha: [0, 1.5, 0], fov: 42 };
  }
  // ───── pescadores do Caribe
  if (t < E.w_magro) {
    const u = seg(t, E.w_resgate, E.w_magro); marD(t, 0, 0, 0.1); boteEm(t, 0, 0);
    const bx = lerp(-15, -3.9, io(seg(t, E.w_resgate, E.d_vivo + 0.5)));
    poe(barcoF, D); vis(barcoF, true); barcoF.position.set(bx, 0.25 + 0.05 * Math.sin(t * 1.3), 1.0); barcoF.rotation.set(0.02 * Math.sin(t * 1.1), -0.12, 0.03 * Math.sin(t * 0.9)); barcoF.userData.bandeira.rotation.y = 0.3 * Math.sin(t * 5);
    pesc.forEach((p, i) => { poe(p.raiz, barcoF); vis(p.raiz, true); p.raiz.position.set([-0.2, 0.7, 1.2][i], 0.7, [0.2, -0.15, 0.2][i]); p.raiz.rotation.set(0, 0.5, 0); p.pose(i === 1 ? POSES.bracos_cima(t + i) : POSES.aceno(t + i)); p.rosto(t, { semente: i, boca: 0.4 }); });
    emC(bt, 0, -0.18, 0.15, 0.3, t < E.d_vivo ? { ...POSES.sentado(), oR: [2.4, -0.3], cR: -0.4 + 0.4 * Math.sin(t * 12), pR: -1.4 } : { ...POSES.bracos_cima(t) }, t);
    return { mundo: D, cam: [lerp(-1.4, -0.8, u), 2.8, 13], olha: [-1.7, 1.3, 0.5], fov: 44 };
  }
  // ───── magro, mas vivo
  if (t < E.w_fim) {
    const u = seg(t, E.w_magro, E.w_fim); marD(t, 0, 0, 0.08); ambiente(cDia, 1.15, 2.0);
    poe(barcoF, D); vis(barcoF, true); barcoF.position.set(0, 0.2 + 0.04 * Math.sin(t * 1.3), 0); barcoF.rotation.set(0.01 * Math.sin(t * 1.1), 0.0, 0.02 * Math.sin(t * 0.9)); barcoF.userData.bandeira.rotation.y = 0.3 * Math.sin(t * 5);
    emC(barcoF, 0.3, 0.7, 0.55, -0.2, mix(POSES.parado(t), POSES.aceno(t), seg(t, E.w_magro + 1.4, E.w_magro + 2.0)), t, { sc: 1.0 });
    pesc.forEach((p, i) => { poe(p.raiz, barcoF); vis(p.raiz, true); p.raiz.position.set([-1.2, -0.45, 1.35][i], 0.7, [-0.2, -0.45, -0.2][i]); p.raiz.rotation.set(0, [0.4, 0.2, -0.5][i], 0); p.pose(i === 1 ? POSES.aceno(t + i) : POSES.parado(t + i)); p.rosto(t, { semente: i, boca: 0.3 }); });
    return { mundo: D, cam: [lerp(-0.1, 0.2, u), 2.4, lerp(9.0, 8.0, u)], olha: [0.1, 3.5, 0], fov: 40 };
  }
  // ───── fecho
  zeFala(t, t > E.w_fim + 0.6 ? aceno : falando);
  return { mundo: S, cam: [0.2, 2.0, 10.0], olha: [0.1, 1.8, 0], fov: 36 };
}

const diasTxt = (t) => `${Math.max(1, Math.min(76, Math.round(1 + 75 * io(seg(t, E.w_longe + 0.2, E.w_resgate - 0.3)))))} DIAS`;
roda({
  quadro,
  destaque: /callahan|steven|bote|barco|afundar|água|sol|arpão|peixes|furo|rotina|dias|pescadores|vivo|quilos|lição|segue|curte|firme|desiste/i,
  textos: {
    titulo: [0.25, E.w_barco - 0.1, 'STEVEN CALLAHAN<br><i>76 DIAS À DERIVA</i><small>num bote de borracha</small>'],
    chips: [[E.w_barco + 0.1, E.w_noite - 0.1, '<b>⛵</b>SOZINHO NO ATLÂNTICO'], [E.w_noite + 0.1, E.w_bote - 0.1, '<b>🌙</b>FEVEREIRO DE 1982: O BARCO AFUNDA'],
      [E.w_bote + 0.1, E.w_sozinho - 0.1, '<b>🛟</b>UM BOTE DE MENOS DE 2 METROS'], [E.w_sozinho + 0.1, E.w_l1 - 0.1, '<b>🌊</b>LONGE DE QUALQUER TERRA'],
      [E.w_l1 + 0.1, E.w_l2 - 0.1, '<b>1️⃣</b>ÁGUA: DESTILADOR DE SOL'], [E.w_l2 + 0.1, E.w_l3 - 0.1, '<b>2️⃣</b>PESCAR COM ARPÃO'],
      [E.w_l3 + 0.1, E.w_longe - 0.1, '<b>3️⃣</b>CONSERTAR E MANTER A CABEÇA FIRME'], [E.w_resgate + 0.1, E.w_magro - 0.1, '<b>🏝️</b>PESCADORES DO CARIBE, 21 DE ABRIL']],
    grandes: [[E.w_longe + 0.2, E.w_resgate - 0.1, (t) => diasTxt(t)], [E.w_magro + 2.6, E.w_fim - 0.1, () => '20 KG A MENOS']],
    flash: [E.d_dias, HIT, E.d_vivo],
  },
});

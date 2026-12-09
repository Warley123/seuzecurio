// Objetos prontos para as cenas 3D: floresta, copa vista de cima, nuvens, chuva, raio, avião, poltronas,
// rio (água que corre), cabana, canoa, casinha, chão de folhas e fachos de luz. Tudo recebe o grupo pai.
import { T, M, add, grupo, SPH, CAP, RB, texCanvas, hash, lerp } from '/motor3d/base.js';

const ALEA = (s) => { let k = s * 9.7; return () => hash(k += 1.37); };
const mat4 = new T.Matrix4(), q4 = new T.Quaternion(), e4 = new T.Euler(), pv = new T.Vector3(), sv = new T.Vector3();
const instancia = (geo, mat, lista, par, sombra = true) => { // lista: [[x,y,z, sx,sy,sz, rx,ry,rz, cor?]]
  const im = new T.InstancedMesh(geo, mat, lista.length);
  lista.forEach((d, i) => { pv.set(d[0], d[1], d[2]); sv.set(d[3], d[4], d[5]); q4.setFromEuler(e4.set(d[6] || 0, d[7] || 0, d[8] || 0));
    im.setMatrixAt(i, mat4.compose(pv, q4, sv)); if (d[9]) im.setColorAt(i, new T.Color(d[9])); });
  im.castShadow = sombra; im.receiveShadow = true; par.add(im); return im;
};
const VERDES = ['#2f6b2a', '#3d7f31', '#4d8f36', '#2a5e2e', '#5a9a3a', '#3b7440', '#6aa83e'];

// chão de folhas da mata (textura repetida)
export function chao(par, { tam = 80, cor = '#5b6b35', rep = 14, y = 0 } = {}) {
  const tx = texCanvas(512, 512, (c, w, h) => { c.fillStyle = cor; c.fillRect(0, 0, w, h); const a = ALEA(3);
    for (let i = 0; i < 1400; i++) { c.fillStyle = ['#6b5a2e', '#4a5a28', '#7a6a38', '#3e4e22', '#86743c', '#55652d'][Math.floor(a() * 6)];
      c.save(); c.translate(a() * w, a() * h); c.rotate(a() * 6.3); c.beginPath(); c.ellipse(0, 0, 4 + a() * 9, 2 + a() * 4, 0, 0, 7); c.fill(); c.restore(); } });
  tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(rep, rep);
  const m = add(new T.CircleGeometry(tam, 64), M('#ffffff', { map: tx, roughness: 1 }), [0, y, 0], [1, 1, 1], [-Math.PI / 2, 0, 0], par); m.castShadow = false; return m;
}
// árvores da selva (troncos + copas em poucas chamadas). pontos: [[x, z, escala]]
export function floresta(par, pontos, { semente = 1, alta = 1 } = {}) {
  const a = ALEA(semente), tr = [], fo = [], ra = [];
  for (const [x, z, s0] of pontos) { const s = s0 || 1, h = (5 + a() * 6) * s * alta;
    tr.push([x, h / 2, z, 0.35 * s, h, 0.35 * s, 0, a() * 6, 0, ['#6a4a30', '#5a3e28', '#7a5a3a'][Math.floor(a() * 3)]]);
    for (let r = 0; r < 3; r++) { const an = a() * 6.3 + r * 2.1; ra.push([x + Math.cos(an) * 0.35 * s, 0.4 * s, z + Math.sin(an) * 0.35 * s, 0.12 * s, 0.9 * s, 0.35 * s, 0, -an, 0.7]); }
    const nb = 5 + Math.floor(a() * 3);
    for (let k = 0; k < nb; k++) { const an = a() * 6.3, d = a() * 1.6 * s, rr = (1.3 + a() * 1.2) * s;
      fo.push([x + Math.cos(an) * d, h + (a() - 0.3) * 1.6 * s, z + Math.sin(an) * d, rr, rr * 0.75, rr, 0, 0, 0, VERDES[Math.floor(a() * VERDES.length)]]); } }
  const g = grupo(par);
  instancia(new T.CylinderGeometry(0.75, 1, 1, 10), M('#ffffff', { roughness: 0.95 }), tr, g);
  instancia(new T.ConeGeometry(1, 1, 4), M('#6a4a30', { roughness: 0.95 }), ra, g);
  instancia(SPH(1, 14, 10), M('#ffffff', { roughness: 0.9 }), fo, g);
  return g;
}
// samambaias e moitas no chão. pontos: [[x, z, escala]]
export function moitas(par, pontos, { semente = 2 } = {}) {
  const a = ALEA(semente), fo = [];
  for (const [x, z, s0] of pontos) { const s = s0 || 1, n = 7;
    for (let k = 0; k < n; k++) { const an = (k / n) * 6.28 + a(); const c = VERDES[Math.floor(a() * VERDES.length)];
      fo.push([x + Math.cos(an) * 0.45 * s, 0.3 * s, z + Math.sin(an) * 0.45 * s, 0.6 * s, 0.06 * s, 0.17 * s, 0, -an, 0.45 + a() * 0.3, c]); } }
  return instancia(SPH(1, 10, 8), M('#ffffff', { roughness: 0.8 }), fo, par);
}
// pontos espalhados num anel ou numa faixa, longe de uma área livre
export function espalha(n, { semente = 5, x = [-30, 30], z = [-30, 30], livre = () => false, esc = [0.8, 1.3] } = {}) {
  const a = ALEA(semente), out = []; let tent = 0;
  while (out.length < n && tent++ < n * 30) { const px = lerp(x[0], x[1], a()), pz = lerp(z[0], z[1], a()); if (!livre(px, pz)) out.push([px, pz, lerp(esc[0], esc[1], a())]); }
  return out;
}
// copa da floresta vista lá de cima (y = 0 é o topo)
export function copa(par, { tam = 260, n = 1100, semente = 7, cor = null } = {}) {
  const a = ALEA(semente), fo = [];
  for (let i = 0; i < n; i++) { const r = 3 + a() * 6; fo.push([(a() - 0.5) * tam, (a() - 0.8) * 3, (a() - 0.5) * tam, r, r * 0.6, r, 0, 0, 0, cor || VERDES[Math.floor(a() * VERDES.length)]]); }
  const g = grupo(par);
  add(new T.PlaneGeometry(tam * 1.4, tam * 1.4), M('#24461f', { roughness: 1 }), [0, -2, 0], [1, 1, 1], [-Math.PI / 2, 0, 0], g);
  instancia(SPH(1, 12, 8), M('#ffffff', { roughness: 0.95 }), fo, g, false);
  return g;
}
// nuvens fofas. centros: [[x, y, z, escala]]
export function nuvens(par, centros, { cor = '#ffffff', semente = 9, emis = 0.25 } = {}) {
  const a = ALEA(semente), fo = [];
  for (const [x, y, z, s] of centros) for (let k = 0; k < 8; k++) { const r = (0.5 + a() * 0.6) * s;
    fo.push([x + (a() - 0.5) * 2.2 * s, y + (a() - 0.3) * 0.5 * s, z + (a() - 0.5) * 1.2 * s, r, r * 0.7, r]); }
  return instancia(SPH(1, 16, 12), M(cor, { roughness: 1, emissive: cor, emissiveIntensity: emis }), fo, par, false);
}
// chuva: devolve atualiza(t, centro)
export function chuva(par, { n = 500, area = 24, alt = 20 } = {}) {
  const a = ALEA(11), base = [...Array(n)].map(() => [(a() - 0.5) * area, a() * alt, (a() - 0.5) * area]);
  const im = new T.InstancedMesh(new T.BoxGeometry(0.02, 0.7, 0.02), new T.MeshBasicMaterial({ color: '#b8c8e0', transparent: true, opacity: 0.55 }), n); par.add(im);
  return (t, c = [0, 0, 0]) => { base.forEach((b, i) => { pv.set(c[0] + b[0] + 0.15 * ((b[1] - t * 22) % alt), c[1] + ((((b[1] - t * 22) % alt) + alt) % alt) - alt / 2, c[2] + b[2]);
    im.setMatrixAt(i, mat4.compose(pv, q4.setFromEuler(e4.set(0, 0, 0.15)), sv.set(1, 1, 1))); }); im.instanceMatrix.needsUpdate = true; };
}
// raio: um ziguezague que brilha
export function raio(par, de, ate, semente = 3) {
  const a = ALEA(semente), pts = []; for (let k = 0; k <= 10; k++) { const p = k / 10;
    pts.push(new T.Vector3(lerp(de[0], ate[0], p) + (k % 10 ? (a() - 0.5) * 3 : 0), lerp(de[1], ate[1], p), lerp(de[2], ate[2], p) + (k % 10 ? (a() - 0.5) * 1.5 : 0))); }
  const g = grupo(par);
  const geo = new T.TubeGeometry(new T.CatmullRomCurve3(pts, false, 'catmullrom', 0.05), 80, 0.12, 6);
  g.add(new T.Mesh(geo, new T.MeshBasicMaterial({ color: '#ffffff' })));
  g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts, false, 'catmullrom', 0.05), 80, 0.45, 6), new T.MeshBasicMaterial({ color: '#a8c8ff', transparent: true, opacity: 0.35, depthWrite: false })));
  return g;
}
// avião de quatro hélices. Devolve { g, frente, tras, helices, gira(t) }. Comprido no eixo x (nariz em +x).
export function aviao(par, { cor = '#f2f2ee', faixa = '#2f5fa8' } = {}) {
  const g = grupo(par), frente = grupo(g), tras = grupo(g);
  const BR = M(cor, { roughness: 0.35, metalness: 0.25 }), FX = M(faixa, { roughness: 0.4 }), ESC = M('#1e2a3a', { roughness: 0.15, metalness: 0.4 });
  add(new T.CylinderGeometry(0.62, 0.62, 4.6, 32), BR, [1.9, 0, 0], [1, 1, 1], [0, 0, Math.PI / 2], frente);
  add(SPH(0.62, 32, 24), BR, [4.2, 0, 0], [1.6, 1, 1], [0, 0, 0], frente);
  add(SPH(0.3, 16, 12), ESC, [4.95, 0.18, 0], [0.6, 0.45, 1.25], [0, 0, -0.35], frente);
  add(new T.CylinderGeometry(0.62, 0.62, 3.8, 32), BR, [-2.3, 0, 0], [1, 1, 1], [0, 0, Math.PI / 2], tras);
  add(new T.CylinderGeometry(0.62, 0.15, 2.4, 32), BR, [-5.4, 0.18, 0], [1, 1, 1], [0, 0, Math.PI / 2 - 0.08], tras);
  for (const pp of [frente, tras]) { const x0 = pp === frente ? 0 : -4.1, x1 = pp === frente ? 4.0 : -0.4;
    add(new T.CylinderGeometry(0.625, 0.625, x1 - x0, 32, 1, true), FX, [(x0 + x1) / 2, 0, 0], [1, 0.12, 1], [0, 0, Math.PI / 2], pp);
    for (let x = x0 + 0.3; x < x1 - 0.2; x += 0.42) for (const sz of [-1, 1]) add(SPH(0.09, 10, 8), ESC, [x, 0.2, 0.6 * sz], [1, 1.2, 0.4], [0, 0, 0], pp); }
  // asas, motores e hélices
  const helices = [];
  for (const sz of [-1, 1]) {
    add(RB(1.5, 0.14, 5.2, 0.06), BR, [0.9, -0.3, 2.9 * sz], [1, 1, 1], [0.05 * sz, 0.12 * sz, 0], frente);
    for (const zz of [1.5, 3.4]) { const mz = zz * sz;
      add(CAP(0.24, 1.3), BR, [1.5, -0.2, mz], [1, 1, 1], [0, 0, Math.PI / 2], frente);
      add(SPH(0.14, 12, 8), FX, [2.35, -0.2, mz], [1.3, 1, 1], [0, 0, 0], frente);
      const h = grupo(frente, [2.32, -0.2, mz]); helices.push(h);
      for (let k = 0; k < 4; k++) add(RB(0.05, 1.1, 0.12, 0.02), M('#2a2a2a'), [0, 0.55, 0], [1, 1, 1], [0, 0, 0], grupo(h)).parent.rotation.x = k * Math.PI / 2;
      add(new T.CircleGeometry(1.05, 32), new T.MeshBasicMaterial({ color: '#cccccc', transparent: true, opacity: 0.18, side: T.DoubleSide, depthWrite: false }), [0.02, 0, 0], [1, 1, 1], [0, Math.PI / 2, 0], h);
    }
  }
  add(RB(0.9, 0.1, 3.2, 0.04), BR, [-6.0, 0.35, 0], [1, 1, 1], [0, 0, 0], tras);
  add(RB(1.1, 1.5, 0.1, 0.04), FX, [-6.1, 1.0, 0], [1, 1, 1], [0, 0, -0.35], tras);
  return { g, frente, tras, helices, gira: (t) => helices.forEach((h, i) => (h.rotation.x = t * 40 + i)) };
}
// fileira de poltronas (n lugares, largura 0,95 cada). Devolve { g, lugares: [x de cada assento], cintos: [] }.
// Assento: topo da almofada em y 0,55; encosto atrás (z negativo); quem senta fica com raiz em [x, -0,24, 0.02].
export function poltronas(par, n = 3, { cor = '#3f6aa8', cinto = true } = {}) {
  const g = grupo(par), TEC = M(cor, { roughness: 0.9 }), MET = M('#9aa0a8', { metalness: 0.6, roughness: 0.35 }), lugares = [], cintos = [];
  for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 0.95; lugares.push(x);
    add(RB(0.86, 0.2, 0.72, 0.08), TEC, [x, 0.45, 0.06], [1, 1, 1], [0, 0, 0], g);
    add(RB(0.86, 1.15, 0.2, 0.08), TEC, [x, 1.05, -0.38], [1, 1, 1], [-0.12, 0, 0], g);
    add(RB(0.6, 0.22, 0.16, 0.06), M('#f2efe6'), [x, 1.52, -0.42], [1, 1, 1], [-0.12, 0, 0], g);
    if (cinto) { const c = add(RB(0.66, 0.07, 0.05, 0.02), M('#8a8a8a', { roughness: 0.5 }), [x, 0.74, 0.3], [1, 1, 1], [0, 0, 0], g); cintos.push(c);
      add(RB(0.12, 0.09, 0.06, 0.02), MET, [x, 0.74, 0.33], [1, 1, 1], [0, 0, 0], g); } }
  for (let i = 0; i <= n; i++) add(RB(0.08, 0.3, 0.6, 0.03), MET, [(i - n / 2) * 0.95, 0.62, 0], [1, 1, 1], [0, 0, 0], g);
  add(RB(n * 0.95, 0.08, 0.08, 0.03), MET, [0, 0.2, 0], [1, 1, 1], [0, 0, 0], g);
  for (const x of [-(n - 1) / 2 * 0.95, (n - 1) / 2 * 0.95]) add(RB(0.08, 0.35, 0.5, 0.03), MET, [x, 0.12, 0], [1, 1, 1], [0, 0, 0], g);
  return { g, lugares, cintos };
}
// textura de água que corre: material com .map; chame corre(t) a cada quadro
export function agua({ cor = '#3f8fa0', op = 0.92, rep = [2, 8] } = {}) {
  const tx = texCanvas(256, 512, (c, w, h) => { c.fillStyle = cor; c.fillRect(0, 0, w, h); const a = ALEA(13);
    for (let i = 0; i < 160; i++) { c.strokeStyle = `rgba(255,255,255,${0.12 + a() * 0.25})`; c.lineWidth = 2 + a() * 3; const x = a() * w, y = a() * h, l = 10 + a() * 40;
      c.beginPath(); c.moveTo(x - l / 2, y); c.quadraticCurveTo(x, y - 6, x + l / 2, y); c.stroke(); } });
  tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(...rep);
  const m = new T.MeshStandardMaterial({ color: '#ffffff', map: tx, roughness: 0.12, metalness: 0.15, transparent: op < 1, opacity: op });
  return { m, corre: (t, v = 0.25) => (tx.offset.y = t * v) };
}
// faixa de rio que segue uma curva (pontos [x,z]), largura que muda (lar(p) com p 0..1)
export function faixaRio(par, pontos, lar, { y = 0.03, cor } = {}) {
  const cur = new T.CatmullRomCurve3(pontos.map(([x, z]) => new T.Vector3(x, y, z))), N = 120, pos = [], uv = [], idx = [];
  for (let i = 0; i <= N; i++) { const p = i / N, c = cur.getPointAt(p), d = cur.getTangentAt(p), nx = -d.z, nz = d.x, w = lar(p) / 2;
    pos.push(c.x + nx * w, y, c.z + nz * w, c.x - nx * w, y, c.z - nz * w); uv.push(0, p * 6, 1, p * 6); if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  const ag = agua({ cor: cor || '#4aa0b4', op: 1, rep: [1, 1] });
  ag.m.side = T.DoubleSide; const mesh = new T.Mesh(geo, ag.m); mesh.receiveShadow = true; par.add(mesh);
  // margem de terra
  const pos2 = []; for (let i = 0; i <= N; i++) { const p = i / N, c = cur.getPointAt(p), d = cur.getTangentAt(p), nx = -d.z, nz = d.x, w = lar(p) / 2 + 0.25;
    pos2.push(c.x + nx * w, y - 0.01, c.z + nz * w, c.x - nx * w, y - 0.01, c.z - nz * w); }
  const geo2 = new T.BufferGeometry(); geo2.setAttribute('position', new T.Float32BufferAttribute(pos2, 3)); geo2.setIndex(idx); geo2.computeVertexNormals();
  const margem = new T.Mesh(geo2, M('#7a5a36', { roughness: 1, side: T.DoubleSide })); margem.receiveShadow = true; par.add(margem);
  return { mesh, margem, curva: cur, corre: ag.corre };
}
// cabana de madeireiros: palafita com telhado de palha
export function cabana(par, p = [0, 0, 0], s = 1) {
  const g = grupo(par, p); g.scale.setScalar(s); const MAD = M('#7a5434', { roughness: 0.95 }), PAL = M('#c9a55a', { roughness: 1 });
  for (const [x, z] of [[-1.6, -1.3], [1.6, -1.3], [-1.6, 1.3], [1.6, 1.3]]) add(new T.CylinderGeometry(0.1, 0.12, 3.2, 8), MAD, [x, 1.6, z], [1, 1, 1], [0, 0, 0], g);
  add(RB(3.6, 0.14, 3.0, 0.03), MAD, [0, 0.55, 0], [1, 1, 1], [0, 0, 0], g);
  for (let k = -5; k <= 5; k++) add(RB(0.3, 0.05, 3.0, 0.02), M(k % 2 ? '#8a6440' : '#6e4a2c'), [k * 0.32, 0.64, 0], [1, 1, 1], [0, 0, 0], g);
  const tel = add(new T.ConeGeometry(2.9, 1.7, 4, 1), PAL, [0, 3.95, 0], [1, 1, 0.85], [0, Math.PI / 4, 0], g);
  for (let k = 0; k < 4; k++) add(new T.ConeGeometry(3.0, 0.25, 4, 1, true), M('#b08a44', { side: T.DoubleSide }), [0, 3.2 + k * 0.001, 0], [1, 1, 0.85], [0, Math.PI / 4, 0], g);
  add(RB(1.6, 0.6, 0.3, 0.05), M('#4a6a8a'), [0.6, 0.9, -1.1], [1, 1, 1], [0, 0, 0], g); // um galão/caixa
  return g;
}
// canoa (eixo comprido em z). Devolve grupo; lugares em z -0,9 e 0,9
export function canoa(par, p = [0, 0, 0]) {
  const g = grupo(par, p), MAD = M('#6a4426', { roughness: 0.8 });
  add(new T.SphereGeometry(1, 40, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), MAD, [0, 0.35, 0], [0.55, 0.4, 2.6], [0, 0, 0], g);
  add(new T.CylinderGeometry(0.5, 0.5, 0.06, 32), M('#3a2414'), [0, 0.33, 0], [1, 1, 4.9], [0, 0, 0], g);
  add(new T.TorusGeometry(1, 0.05, 8, 48), M('#5a381e'), [0, 0.35, 0], [0.55, 2.6, 1], [Math.PI / 2, 0, 0], g);
  return g;
}
// remo
export function remo(par) { const g = grupo(par); add(new T.CylinderGeometry(0.03, 0.03, 1.6, 8), M('#8a6440'), [0, 0, 0], [1, 1, 1], [0, 0, 0], g);
  add(RB(0.22, 0.5, 0.04, 0.02), M('#8a6440'), [0, -0.9, 0], [1, 1, 1], [0, 0, 0], g); return g; }
// casinha simples (para maquetes)
export function casinha(par, p = [0, 0, 0], s = 1, cor = '#f2d6a0') {
  const g = grupo(par, p); g.scale.setScalar(s);
  add(RB(1.4, 1.0, 1.1, 0.05), M(cor), [0, 0.5, 0], [1, 1, 1], [0, 0, 0], g);
  add(new T.ConeGeometry(1.15, 0.7, 4), M('#c0503a'), [0, 1.35, 0], [1, 1, 0.85], [0, Math.PI / 4, 0], g);
  add(RB(0.3, 0.5, 0.05, 0.02), M('#6a4426'), [0, 0.25, 0.56], [1, 1, 1], [0, 0, 0], g);
  const jan = add(RB(0.3, 0.3, 0.05, 0.02), M('#ffd46a', { emissive: '#ffb030', emissiveIntensity: 0.2 }), [0.4, 0.6, 0.56], [1, 1, 1], [0, 0, 0], g);
  return { g, jan };
}
// fachos de luz entrando pela copa
export function fachos(par, lista) { const g = grupo(par);
  const mat = new T.MeshBasicMaterial({ color: '#fff3c0', transparent: true, opacity: 0.07, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
  for (const [x, z, r, h, inc] of lista) add(new T.CylinderGeometry(r * 0.5, r, h, 24, 1, true), mat, [x, h / 2, z], [1, 1, 1], [0, 0, inc || 0.15], g).castShadow = false;
  return g; }
// bala embrulhada
export function bala(par, p, cor = '#e83a5a') { const g = grupo(par, p);
  add(SPH(0.12, 16, 12), M(cor, { roughness: 0.3 }), [0, 0, 0], [1.4, 1, 1], [0, 0, 0], g);
  for (const sx of [-1, 1]) add(new T.ConeGeometry(0.09, 0.14, 8), M(cor, { roughness: 0.3 }), [0.22 * sx, 0, 0], [1, 1, 1], [0, 0, (Math.PI / 2) * sx], g);
  return g; }

// ── deserto, mina e festa ────────────────────────────────────────────────
// morros de deserto ao fundo. lista: [[x, z, raio, altura, cor]]
export function morros(par, lista) { const g = grupo(par);
  for (const [x, z, rr, h, c] of lista) add(SPH(1, 32, 16), M(c || '#c98a52', { roughness: 1 }), [x, 0, z], [rr, h, rr * 0.8], [0, 0, 0], g).castShadow = false;
  return g; }
// chão de areia
export function areia(par, { tam = 120, cor = '#d9a86a' } = {}) {
  const tx = texCanvas(512, 512, (c, w, h) => { c.fillStyle = cor; c.fillRect(0, 0, w, h); const a = ALEA(17);
    for (let i = 0; i < 2500; i++) { c.fillStyle = ['#c99858', '#e3b87c', '#b88a50', '#d0a066'][Math.floor(a() * 4)]; c.fillRect(a() * w, a() * h, 2 + a() * 4, 2 + a() * 3); }
    for (let i = 0; i < 60; i++) { c.fillStyle = '#9a7a5a'; c.beginPath(); c.arc(a() * w, a() * h, 2 + a() * 5, 0, 7); c.fill(); } });
  tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(16, 16);
  const m = add(new T.CircleGeometry(tam, 64), M('#ffffff', { map: tx, roughness: 1 }), [0, 0, 0], [1, 1, 1], [-Math.PI / 2, 0, 0], par); m.castShadow = false; return m; }
// boca da mina: arco escuro com vigas de madeira, dentro de um morro
export function bocaMina(par, p = [0, 0, 0], s = 1) {
  const g = grupo(par, p); g.scale.setScalar(s);
  add(SPH(1, 40, 20), M('#b07a48', { roughness: 1 }), [0, 0, -3.6], [5, 3.6, 3.2], [0, 0, 0], g);
  add(new T.CircleGeometry(1.2, 32, 0, Math.PI), new T.MeshBasicMaterial({ color: '#120c08' }), [0, 0.02, 0.62], [1, 1.3, 1], [0, 0, 0], g);
  add(new T.PlaneGeometry(2.4, 0.06), new T.MeshBasicMaterial({ color: '#120c08' }), [0, 0.02, 0.62], [1, 1, 1], [0, 0, 0], g);
  const MAD = M('#6a4426', { roughness: 0.9 });
  for (const sx of [-1, 1]) add(RB(0.22, 1.7, 0.22, 0.04), MAD, [1.25 * sx, 0.85, 0.75], [1, 1, 1], [0, 0, 0], g);
  add(RB(2.9, 0.25, 0.25, 0.04), MAD, [0, 1.72, 0.75], [1, 1, 1], [0, 0, 0], g);
  return g; }
// barraca de acampamento (pirâmide colorida)
export function barraca(par, p, cor = '#e04a3a', s = 1, ry = 0) {
  const g = grupo(par, p); g.scale.setScalar(s); g.rotation.y = ry;
  add(new T.ConeGeometry(1.1, 1.4, 4), M(cor, { roughness: 0.8 }), [0, 0.7, 0], [1, 1, 1], [0, Math.PI / 4, 0], g);
  add(new T.PlaneGeometry(0.5, 0.75), new T.MeshBasicMaterial({ color: '#2a1a14' }), [0, 0.38, 0.58], [1, 1, 1], [-0.43, 0, 0], g).castShadow = false;
  return g; }
// bandeira do Chile que tremula: devolve { g, tremula(t) }
export function bandeiraChile(par, p, s = 1) {
  const g = grupo(par, p); g.scale.setScalar(s);
  add(new T.CylinderGeometry(0.04, 0.04, 3, 8), M('#ddd', { metalness: 0.5, roughness: 0.3 }), [0, 1.5, 0], [1, 1, 1], [0, 0, 0], g);
  const tx = texCanvas(300, 200, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h / 2); c.fillStyle = '#d52b1e'; c.fillRect(0, h / 2, w, h / 2);
    c.fillStyle = '#0039a6'; c.fillRect(0, 0, w / 3, h / 2); c.fillStyle = '#fff'; c.beginPath();
    for (let k = 0; k < 10; k++) { const r = k % 2 ? 14 : 34, a = -Math.PI / 2 + k * Math.PI / 5; c.lineTo(w / 6 + r * Math.cos(a), h / 4 + r * Math.sin(a)); } c.fill(); });
  const geo = new T.PlaneGeometry(1.5, 1, 20, 6); geo.translate(0.75, 0, 0); const base = geo.attributes.position.array.slice();
  const pano = add(geo, new T.MeshStandardMaterial({ map: tx, side: T.DoubleSide, roughness: 0.8 }), [0.04, 2.45, 0], [1, 1, 1], [0, 0, 0], g);
  return { g, tremula: (t) => { const a = geo.attributes.position.array;
    for (let i = 0; i < a.length; i += 3) { const x = base[i]; a[i + 2] = Math.sin(x * 4 - t * 7) * 0.12 * x; } geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); } };
}
// NÃO USE (o dono achou que parecem bonecos sem perna). Use pessoa() completo. povo simples: devolve { g, pula(t, forca) }. pontos [[x, z]]
export function povo(par, pontos, { semente = 41 } = {}) {
  const a = ALEA(semente), g = grupo(par), n = pontos.length;
  const CAM = ['#e04a3a', '#2f6fd0', '#f0c030', '#3aa860', '#e07a2a', '#ffffff', '#8a4ad0', '#d03a7a'], PEL = ['#f0c4a0', '#c08a64', '#a06a44', '#e8b48e'];
  const corpo = new T.InstancedMesh(CAP(0.26, 0.6), M('#fff', { roughness: 0.8 }), n), cabeca = new T.InstancedMesh(SPH(0.22, 16, 12), M('#fff', { roughness: 0.7 }), n);
  const bracos = new T.InstancedMesh(CAP(0.08, 0.5), M('#fff', { roughness: 0.7 }), n * 2);
  const d = pontos.map(([x, z]) => ({ x, z, f: a() * 6, s: 0.85 + a() * 0.3, c: CAM[Math.floor(a() * CAM.length)], p: PEL[Math.floor(a() * PEL.length)], ry: (a() - 0.5) * 0.8 }));
  d.forEach((k, i) => { corpo.setColorAt(i, new T.Color(k.c)); cabeca.setColorAt(i, new T.Color(k.p)); bracos.setColorAt(i * 2, new T.Color(k.p)); bracos.setColorAt(i * 2 + 1, new T.Color(k.p)); });
  for (const m of [corpo, cabeca, bracos]) { m.castShadow = true; g.add(m); }
  const pula = (t, forca = 1) => { d.forEach((k, i) => { const y = forca * Math.max(0, Math.sin(t * 7 + k.f)) * 0.35, s = k.s;
      corpo.setMatrixAt(i, mat4.compose(pv.set(k.x, (0.55 + y) * s, k.z), q4.setFromEuler(e4.set(0, k.ry, 0)), sv.set(s, s, s)));
      cabeca.setMatrixAt(i, mat4.compose(pv.set(k.x, (1.12 + y) * s, k.z), q4, sv.set(s, s, s)));
      for (const sx of [-1, 1]) { const up = forca * (0.6 + 0.4 * Math.sin(t * 9 + k.f + sx)) * 2.6;
        bracos.setMatrixAt(i * 2 + (sx > 0 ? 1 : 0), mat4.compose(pv.set(k.x + sx * 0.3 * s, (0.85 + y) * s, k.z), q4.setFromEuler(e4.set(0, k.ry, sx * (0.2 + up))), sv.set(s, s, s)).multiply(new T.Matrix4().makeTranslation(0, -0.25, 0))); } });
    for (const m of [corpo, cabeca, bracos]) m.instanceMatrix.needsUpdate = true; };
  pula(0, 0); return { g, pula };
}
// confete caindo: devolve atualiza(t, centro)
export function confete(par, { n = 300, area = 10, alt = 8 } = {}) {
  const a = ALEA(51), base = [...Array(n)].map(() => [(a() - 0.5) * area, a() * alt, (a() - 0.5) * area * 0.6, a() * 6, a()]);
  const im = new T.InstancedMesh(new T.PlaneGeometry(0.09, 0.14), new T.MeshBasicMaterial({ color: '#fff', side: T.DoubleSide }), n);
  const CO = ['#ff3b5c', '#ffd23a', '#2f8cff', '#b6ff1f', '#ffffff', '#ff8a2a']; base.forEach((b, i) => im.setColorAt(i, new T.Color(CO[i % CO.length]))); par.add(im);
  return (t, c = [0, 0, 0], liga = 1) => { im.visible = liga > 0; base.forEach((b, i) => {
    const y = ((((b[1] - t * (1.2 + b[4])) % alt) + alt) % alt);
    im.setMatrixAt(i, mat4.compose(pv.set(c[0] + b[0] + 0.3 * Math.sin(t * 2 + b[3]), c[1] + y, c[2] + b[2]), q4.setFromEuler(e4.set(t * 4 + b[3], t * 3 + b[3], 0)), sv.set(1, 1, 1))); });
    im.instanceMatrix.needsUpdate = true; };
}
// torre de resgate com roldana (a Fênix sobe por baixo dela). Devolve { g, roda }
export function torre(par, p = [0, 0, 0], h = 7, cor = '#e8b030') {
  const g = grupo(par, p), MET = M(cor, { metalness: 0.4, roughness: 0.45 });
  const pes = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
  for (const [x, z] of pes) add(new T.CylinderGeometry(0.08, 0.1, h, 8), MET, [x * 0.8, h / 2, z * 0.8], [1, 1, 1], [z * 0.05, 0, -x * 0.05], g);
  for (let y = 1; y < h; y += 1.4) for (const [a, b] of [[[-0.8, -0.8], [0.8, -0.8]], [[-0.8, 0.8], [0.8, 0.8]], [[-0.8, -0.8], [-0.8, 0.8]], [[0.8, -0.8], [0.8, 0.8]]]) {
    const dx = b[0] - a[0], dz = b[1] - a[1]; add(new T.CylinderGeometry(0.04, 0.04, Math.hypot(dx, dz), 6), MET, [(a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2], [1, 1, 1], [dz ? Math.PI / 2 : 0, 0, dx ? Math.PI / 2 : 0], g); }
  const roda = grupo(g, [0, h + 0.3, 0]); add(new T.TorusGeometry(0.6, 0.07, 10, 32), M('#444', { metalness: 0.6, roughness: 0.3 }), [0, 0, 0], [1, 1, 1], [0, 0, 0], roda);
  for (let k = 0; k < 3; k++) add(RB(1.15, 0.06, 0.06, 0.02), M('#555'), [0, 0, 0], [1, 1, 1], [0, 0, k * Math.PI / 3], roda);
  return { g, roda };
}
// cápsula Fênix (cabe uma pessoa dentro, de pé). Altura 2,6, raio 0,55. Devolve grupo; a pessoa fica com raiz em [0, 0.12, 0]
export function fenix(par) {
  const g = grupo(par), BR = M('#f4f4f0', { metalness: 0.3, roughness: 0.35 });
  add(new T.CylinderGeometry(0.58, 0.58, 0.12, 32), BR, [0, 0.06, 0], [1, 1, 1], [0, 0, 0], g);
  add(new T.CylinderGeometry(0.58, 0.58, 0.5, 32), BR, [0, 2.35, 0], [1, 1, 1], [0, 0, 0], g);
  add(new T.CylinderGeometry(0.6, 0.6, 0.16, 32), M('#d52b1e'), [0, 2.05, 0], [1, 1, 1], [0, 0, 0], g);
  add(new T.CylinderGeometry(0.6, 0.6, 0.16, 32), M('#0039a6'), [0, 2.2, 0], [1, 1, 1], [0, 0, 0], g);
  add(new T.ConeGeometry(0.58, 0.35, 32), BR, [0, 2.77, 0], [1, 1, 1], [0, 0, 0], g);
  for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; add(new T.CylinderGeometry(0.03, 0.03, 1.85, 6), BR, [Math.cos(a) * 0.57, 1.05, Math.sin(a) * 0.57], [1, 1, 1], [0, 0, 0], g); }
  add(new T.TorusGeometry(0.57, 0.035, 8, 40), BR, [0, 1.05, 0], [1, 1, 1], [Math.PI / 2, 0, 0], g);
  return g;
}

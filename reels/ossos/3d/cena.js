// Você sabia? Quantos ossos tem um bebê (cerca de 300) e um adulto (206). Tomadas casadas com E.*.
import { T, E, DUR, seg, lerp, io, oc, ob, hash, M, add, grupo, SPH, CAP, RB, mundo, fala, roda, v3, texCanvas } from '/motor3d/base.js';
import { pessoa, POSES, mix } from '/motor3d/pessoa.js';

const K = mundo({ ceu: '#bfe6f5', hemi: ['#ffffff', '#9ab4c0', 1.15], sol: ['#fff6e4', 1.9, [4, 9, 8]], sombra: 8 });
const S = K.s;
// chão e parede
const piso = texCanvas(512, 512, (c) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? '#f6eed8' : '#e4d6b4'; c.fillRect(i * 64, j * 64, 64, 64); } });
piso.wrapS = piso.wrapT = T.RepeatWrapping; piso.repeat.set(5, 3);
add(new T.PlaneGeometry(24, 14), M('#fff', { map: piso, roughness: 0.6 }), [0, 0, 2], [1, 1, 1], [-Math.PI / 2, 0, 0], S);
add(new T.BoxGeometry(24, 9, 0.2), M('#a9d9ea'), [0, 4.5, -2.4], [1, 1, 1], [0, 0, 0], S);
add(new T.BoxGeometry(24, 0.25, 0.3), M('#fff'), [0, 0.12, -2.25], [1, 1, 1], [0, 0, 0], S);

// ── pote de vidro e montes de ossos ──────────────────────────────────────
const JW = 1.5, JH = 1.9, JD = 1.0;
function pote(x) {
  const g = grupo(S, [x, 0, 0]);
  add(RB(JW + 0.2, 0.12, JD + 0.2, 0.04), M('#8a6440'), [0, 0.06, 0], [1, 1, 1], [0, 0, 0], g);
  const vidro = M('#d8f0fa', { roughness: 0.05, transparent: true, opacity: 0.16, depthWrite: false });
  const caixa = new T.Mesh(new T.BoxGeometry(JW, JH, JD), vidro); caixa.position.set(0, 0.12 + JH / 2, 0); caixa.castShadow = false; g.add(caixa);
  const ar = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(JW, JH, JD)), new T.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9 })); ar.position.copy(caixa.position); g.add(ar);
  return g;
}
const mat4 = new T.Matrix4(), q4 = new T.Quaternion(), e4 = new T.Euler(), pv = new T.Vector3(), sv = new T.Vector3(), up = v3(0, 1, 0), tmp = v3(0, 0, 0);
const OSSO = M('#f6f0e2', { roughness: 0.55 });
function pilha(x, n, semente) {
  const g = grupo(S, [x, 0.12, 0]);
  const eixo = new T.InstancedMesh(new T.CapsuleGeometry(0.034, 0.2, 6, 10), OSSO, n);
  const ponta = new T.InstancedMesh(new T.SphereGeometry(0.062, 12, 10), OSSO, n * 2);
  eixo.castShadow = ponta.castShadow = true; eixo.frustumCulled = ponta.frustumCulled = false; g.add(eixo, ponta);
  // lugares: camadas de baixo para cima
  const NX = 7, NZ = 5, pos = [];
  for (let k = 0; k < n; k++) { const camada = Math.floor(k / (NX * NZ)), r = k % (NX * NZ);
    const cx = ((r * 11 + camada * 3) % (NX * NZ)); const ix = cx % NX, iz = Math.floor(cx / NX);
    pos.push(v3(-JW / 2 + 0.17 + ix * ((JW - 0.34) / (NX - 1)) + (hash(k * 3 + semente) - 0.5) * 0.06, 0.12 + 0.1 + camada * 0.165 + (hash(k * 5 + semente) - 0.5) * 0.04,
      -JD / 2 + 0.17 + iz * ((JD - 0.34) / (NZ - 1)) + (hash(k * 7 + semente) - 0.5) * 0.06)); }
  const rot = pos.map((_, k) => new T.Quaternion().setFromEuler(e4.set(hash(k + semente * 9) * 3.1, hash(k + 50 + semente) * 6.2, hash(k + 90) * 3.1)));
  // estado(k, t) -> { p, s, q }
  function poe(k, p, s, q) {
    eixo.setMatrixAt(k, mat4.compose(p, q, sv.set(s, s, s)));
    for (const sg of [-1, 1]) { tmp.set(0, 0.135 * s * sg, 0).applyQuaternion(q).add(p);
      ponta.setMatrixAt(k * 2 + (sg > 0 ? 1 : 0), mat4.compose(tmp, q, sv.set(s, s, s))); }
  }
  return { g, n, pos, rot, poe, fim() { eixo.instanceMatrix.needsUpdate = true; ponta.instanceMatrix.needsUpdate = true; } };
}
const poteA = pote(-1.0), poteB = pote(1.0);
const A = pilha(-1.0, 300, 1), B = pilha(1.0, 206, 2);
const fica = new T.Quaternion();
function atualizaPilha(P, t, ini, dur, junta) {
  for (let k = 0; k < P.n; k++) {
    const ta = ini + (k / P.n) * dur;          // quando começa a cair
    const f = seg(t, ta, ta + 0.45);
    let p = P.pos[k].clone(), s = f > 0 ? 1 : 0, q = P.rot[k];
    if (f > 0 && f < 1) { p.y += (1 - oc(f)) * 2.6; q = fica.copy(P.rot[k]).multiply(new T.Quaternion().setFromEuler(e4.set((1 - f) * 6, 0, (1 - f) * 4))); }
    if (junta && k >= 206) {   // os ossos de cima vão se juntando aos de baixo e somem
      const m = k - 206, tm = junta[0] + (m / 94) * junta[1], u = io(seg(t, tm, tm + 0.55));
      p.lerp(P.pos[m].clone().add(v3(0, 0.1, 0)), u); s = 1 - seg(u, 0.85, 1); if (u >= 1) s = 0; }
    if (junta && k < 94) { const tm = junta[0] + (k / 94) * junta[1] + 0.55, b = 1 + 0.35 * Math.sin(seg(t, tm - 0.1, tm + 0.35) * Math.PI); s *= b; }
    P.poe(k, p, Math.max(0.0001, s), q);
  }
  P.fim();
}

// ── Seu Zé e o bebê ──────────────────────────────────────────────────────
const ze = pessoa(S, { ze: true, camisa: '#3f6fb0', escala: 0.95 });
const bebe = pessoa(S, { escala: 0.5, camisa: '#ffc0d6', calca: '#ffffff', barriga: 0.9, cabelo: { estilo: 'careca' }, sapato: '#ffffff' });
bebe.cab.scale.setScalar(1.45);
const mole = add(SPH(0.13, 24, 12), M('#e87f8f', { roughness: 0.6 }), [0, 0.345, 0.06], [1, 0.22, 1.2], [0, 0, 0], bebe.cab);
const mole2 = add(SPH(0.07, 16, 10), M('#e87f8f', { roughness: 0.6 }), [0, 0.2, -0.22], [1, 0.22, 1], [0, 0, 0], bebe.cab);
function zeFala(t, pose) { ze.pose(pose); ze.rosto(t, { boca: fala(t) }); }

function quadro(t) {
  const falando = { ...POSES.falando(t) };
  const aceno = mix(falando, POSES.aceno(t), 0.5 + 0.5 * Math.sin(t * 0.9));
  const jarros = t >= E.w_bebe && t < E.w_cabeca;
  poteA.visible = poteB.visible = A.g.visible = B.g.visible = jarros;
  poteB.visible = B.g.visible = t >= E.w_adulto - 0.3 && t < E.w_cabeca;
  if (jarros) { atualizaPilha(A, t, E.w_bebe + 0.25, 2.5, [E.w_junta + 0.3, 2.6]); atualizaPilha(B, t, E.w_adulto + 0.1, 1.7, null); }
  // posições do elenco
  const noJarro = jarros;
  ze.raiz.visible = !noJarro && t < E.w_cabeca || t >= E.w_fim; bebe.raiz.visible = !noJarro || t >= E.w_cabeca;
  const mol = 1 - seg(t, 16.9, 17.9);
  mole.scale.set(0.17 * (0.25 + 0.75 * mol) * (1 + 0.08 * Math.sin(t * 5)), 0.05 * mol + 0.001, 0.2 * (0.25 + 0.75 * mol)); mole2.visible = mol > 0.2;
  if (t < E.w_bebe) { // abertura: Seu Zé e o bebê
    ze.raiz.position.set(-0.55, 0, 0); ze.raiz.rotation.y = 0.25; zeFala(t, mix(falando, POSES.aponta(t), seg(t, 0.4, 0.9)));
    bebe.raiz.position.set(1.0, 0, 0.3); bebe.raiz.rotation.y = -0.25; bebe.pose(POSES.bracos_cima(t)); bebe.rosto(t, { boca: 0.3 + 0.3 * Math.sin(t * 3) });
    const p = io(seg(t, 0, E.w_bebe));
    return { mundo: S, cam: [0.3, 1.7, lerp(10.0, 9.2, p)], olha: [0.0, 3.7, 0], fov: 38 };
  }
  if (t < E.w_adulto) { // 300 ossos do bebê
    const p = io(seg(t, E.w_bebe, E.w_adulto));
    return { mundo: S, cam: [lerp(-1.1, -0.6, p), 2.0, lerp(7.0, 8.0, p)], olha: [lerp(-1.1, -0.6, p), 1.35, 0], fov: 38 };
  }
  if (t < E.w_cabeca) { // os dois potes
    const p = io(seg(t, E.w_adulto, E.w_adulto + 0.9));
    return { mundo: S, cam: [lerp(-0.6, 0.0, p), 2.4, lerp(8.0, 13.6, p)], olha: [0, 1.4, 0], fov: 38 };
  }
  if (t < E.w_fim) { // a cabeça do bebê: a moleira fecha
    bebe.raiz.position.set(0.0, 0, 0); bebe.raiz.rotation.y = 0; bebe.pose(mix(POSES.parado(t), POSES.falando(t), 0.5)); bebe.rosto(t, { boca: fala(t) * 0.3 });
    ze.raiz.visible = false;
    const p = io(seg(t, E.w_cabeca, E.w_fim));
    return { mundo: S, cam: [lerp(0.0, 0.3, p), lerp(3.0, 2.8, p), lerp(3.8, 3.6, p)], olha: [0, lerp(1.25, 1.2, p), 0], fov: 38 };
  }
  // fecho: Seu Zé acenando e o bebê feliz
  ze.raiz.position.set(-0.55, 0, 0); ze.raiz.rotation.y = 0.25; zeFala(t, t > E.w_fim + 0.6 ? aceno : falando);
  bebe.raiz.position.set(1.0, 0, 0.3); bebe.raiz.rotation.y = -0.25; bebe.pose(POSES.bracos_cima(t)); bebe.rosto(t, { boca: 0.4 + 0.4 * Math.sin(t * 3) });
  return { mundo: S, cam: [0.3, 1.7, 9.4], olha: [0.0, 3.8, 0], fov: 38 };
}

const nA = (t) => { // quantos ossos aparecem no pote do bebê (contagem)
  let n = 0; for (let k = 0; k < 300; k++) { if (t >= E.w_bebe + 0.25 + (k / 300) * 2.5 + 0.2) n++; }
  const junta = Math.round(94 * io(seg(t, E.w_junta + 0.35, E.w_junta + 0.3 + 2.6 + 0.4)));
  return t < E.w_junta ? n : 300 - junta; };
roda({
  quadro,
  destaque: /\d|trezentos|duzentos|seis|ossos|juntando|moles|segue|curte|bebê/i,
  textos: {
    titulo: [0.25, E.w_bebe - 0.1, 'BEBÊ <i>x</i> ADULTO<small>quem tem mais ossos?</small>'],
    chips: [[E.w_bebe + 0.05, E.w_adulto, '<b>👶</b>BEBÊ NASCE COM...'], [E.w_adulto + 0.05, E.w_junta, '<b>🧑</b>ADULTO TEM SÓ...'],
      [E.w_junta + 0.05, E.w_cabeca, '<b>🔗</b>OSSOS SE JUNTAM'], [E.w_cabeca + 0.05, E.w_fim - 0.1, '<b>👶</b>A MOLEIRA SE FECHA']],
    grandes: [[E.w_bebe + 0.2, E.w_adulto, (t) => `${nA(t)}<small>ossos do bebê</small>`],
      [E.w_adulto + 0.2, E.w_junta, () => `206<small>ossos do adulto</small>`],
      [E.w_junta + 0.2, E.w_cabeca, (t) => `${nA(t)}<small>viram 206</small>`]],
    flash: [E.d_300, E.d_206],
  },
});

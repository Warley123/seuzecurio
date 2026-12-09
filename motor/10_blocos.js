// Motor de reels narrados do Seu Zé Curió.
// Cada reel só descreve window.REEL (em scenes/20_reel.js): fundo, blocos, textos e desenhos.
// Este arquivo cuida do fundo, das legendas palavra por palavra, do Seu Zé falando e dos gestos.
//
// REEL = {
//   fundo: 'espaco' | 'ceu' | 'mar' | 'noite' | 'quente',
//   blocos: [{ de: 'inicio' | evento, ate: evento | 'fim', titulo: html, tituloY, tituloTam,
//              textos: [{ html, at: evento|segundos, out, x, y, w, size, align, kind, color, lh, cls,
//                         conta: { de: evento, dur, a, b, casas } }],   // {n} no html vira o número
//              desenho(D, t, a) { ... },                                   // a = opacidade do bloco
//              semZe: true }],   // modo cinema: o Seu Zé sai de cena (só a voz fica), o chão some e a
//                                // legenda desce para y 1400. O desenho pode usar a tela toda (y 0 a 1920;
//                                // texto e personagens importantes entre y 250 e 1350).
//   semApontar: ['d_x'],   // eventos d_ em que o Seu Zé NÃO aponta
//   roupaZe: 'vermelha',   // opcional: força a roupa do Seu Zé (senão muda sozinha pelo nome do reel)
//   semFimCard: true,      // opcional: tira o cartão "segue / curte / compartilha" do final (y 880 a 1080)
// }
// Personagem para histórias (modo cinema): D.pessoa(x, y, { s, pose, t, dir, seed, pele, roupa, calca, sapato, cabelo,
//   penteado, barba, bigode, capacete, lanterna, facho, chapeu, manga, olhos, boca, sujo, segura }) desenha uma pessoa
//   com contorno, sombra e rosto (pisca sozinha), com os pés em (x, y), ~310 px de altura com s = 1.
//   pose: 'em_pe' | 'andando' | 'correndo' | 'sentado' | 'agachado' | 'deitado' | 'bracos_cima' | 'socorro' |
//         'cavando' | 'encolhido' | 'nadando' | 'apontando' | 'votando' | 'acenando' | 'comemorando' (pula) | 'abraco'.
//   D.pose(a, b, p) mistura duas poses. dir: 1 olha para a direita, -1 para a esquerda. seed: tira a sincronia.
//   olhos: 'abertos' | 'fechados' | 'medo' | 'feliz'; boca: 'neutra' | 'sorriso' | 'grito' | 'aberta' (fala/grita).
//   penteado: 'curto' | 'comprido' | 'rabo' | 'careca' | 'topete'. capacete: cor (mineiro; lanterna: true, facho: true).
// Povo e festa: D.multidao(x0, x1, chao, n, { s, t, vibra: 0..1, seed, fundo }) (vibra 1 = todo mundo pulando),
//   D.confete(t, t0, n), D.bandeira(x, y, w, h, t, (c, w, h) => { pinta o pano }), D.tom(cor, +-n) clareia/escurece.
(function () {
  const E = CUES.events, DUR = CUES.duration;
  const W = K.W, LIME = K.LIME;
  const FALA = window.LIPSYNC.fala;
  let ctx, av, prog, legendas = [], blocos = [];
  const CX = 540;
  const tev = (x) => (typeof x === 'number' ? x : x === 'inicio' ? 0 : x === 'fim' ? DUR + 1 : E[x]);

  // ── desenhos prontos para os reels ─────────────────────────────────────
  const D = {
    get ctx() { return ctx; }, E, K, L, W, H: K.H, LIME, CX, CY: 640,
    seg: L.seg, ease: L.ease, lerp: L.lerp,
    estrelas(t, n = 140) {
      for (let i = 0; i < n; i++) {
        const x = L.hash(i * 1.7) * W, y = L.hash(i * 3.1 + 2) * 1900, r = 1 + L.hash(i * 5.3) * 2.6;
        const tw = 0.45 + 0.55 * Math.sin(t * (0.6 + L.hash(i * 7.7) * 1.6) + i);
        ctx.globalAlpha = 0.25 + 0.5 * tw; ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
    },
    circulo(x, y, r, cor, a = 1) { ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = cor; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore(); },
    lua(cx, cy, r, t, sombra = 0) {
      ctx.save();
      const g = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r);
      g.addColorStop(0, '#f1f1f1'); g.addColorStop(1, '#6d6d6d');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip();
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      for (const [x, y, s] of [[-0.35, -0.2, 0.22], [0.3, 0.25, 0.16], [0.1, -0.45, 0.1], [-0.2, 0.45, 0.13], [0.45, -0.15, 0.09]]) {
        ctx.beginPath(); ctx.arc(cx + x * r, cy + y * r, s * r, 0, 7); ctx.fill();
      }
      if (sombra) { ctx.translate(cx, cy); ctx.rotate(sombra); ctx.fillStyle = 'rgba(5,8,20,0.86)'; ctx.fillRect(0, -r, r, 2 * r); }
      ctx.restore();
    },
    terra(cx, cy, r, t) {
      ctx.save();
      const g = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r);
      g.addColorStop(0, '#5fb6ff'); g.addColorStop(1, '#0b3d75');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip(); ctx.fillStyle = '#3fae5a';
      const o = (t * 0.06) % 1;
      for (const [x, y, w, h] of [[-0.6, -0.3, 0.5, 0.35], [0.1, 0.05, 0.45, 0.5], [-0.3, 0.35, 0.3, 0.25], [0.5, -0.5, 0.3, 0.25]]) {
        ctx.beginPath(); ctx.ellipse(cx + ((x + o * 2 + 1) % 2 - 1) * r, cy + y * r, w * r, h * r * 0.7, 0.4, 0, 7); ctx.fill();
      }
      ctx.restore();
    },
    sol(cx, cy, r, t, a = 1) {
      ctx.save(); ctx.globalAlpha *= a;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 2.3);
      g.addColorStop(0, 'rgba(255,210,80,0.55)'); g.addColorStop(1, 'rgba(255,150,40,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r * 2.3, 0, 7); ctx.fill();
      ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 10; ctx.lineCap = 'round';
      for (let i = 0; i < 12; i++) {
        const an = i / 12 * Math.PI * 2 + t * 0.3, r1 = r * 1.2, r2 = r * (1.45 + 0.08 * Math.sin(t * 4 + i));
        ctx.beginPath(); ctx.moveTo(cx + Math.cos(an) * r1, cy + Math.sin(an) * r1); ctx.lineTo(cx + Math.cos(an) * r2, cy + Math.sin(an) * r2); ctx.stroke();
      }
      ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
      ctx.restore();
    },
    relogio(cx, cy, r, frac, cor, a = 1) {
      ctx.save(); ctx.globalAlpha *= a; ctx.lineWidth = 34; ctx.lineCap = 'round';
      ctx.strokeStyle = '#242424'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
      ctx.strokeStyle = cor; ctx.beginPath();
      ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.001, Math.min(0.999, frac))); ctx.stroke();
      ctx.restore();
    },
    barra(x, y, w, h, frac, cor, a = 1) {
      ctx.save(); ctx.globalAlpha *= a;
      ctx.fillStyle = '#262626'; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
      if (frac > 0) { ctx.fillStyle = cor; ctx.beginPath(); ctx.roundRect(x, y, Math.max(h, w * frac), h, h / 2); ctx.fill(); }
      ctx.restore();
    },
    coracao(cx, cy, s, cor, a = 1) {
      ctx.save(); ctx.globalAlpha *= a; ctx.translate(cx, cy); ctx.scale(s, s); ctx.fillStyle = cor;
      ctx.beginPath(); ctx.moveTo(0, 30);
      ctx.bezierCurveTo(-60, -10, -50, -70, 0, -40); ctx.bezierCurveTo(50, -70, 60, -10, 0, 30); ctx.fill();
      ctx.restore();
    },
    gota(cx, cy, s, cor, a = 1) {
      ctx.save(); ctx.globalAlpha *= a; ctx.translate(cx, cy); ctx.scale(s, s); ctx.fillStyle = cor;
      ctx.beginPath(); ctx.moveTo(0, -40); ctx.bezierCurveTo(25, -5, 30, 10, 30, 20);
      ctx.arc(0, 20, 30, 0, Math.PI); ctx.bezierCurveTo(-30, 10, -25, -5, 0, -40); ctx.fill();
      ctx.restore();
    },
    seta(x1, y1, x2, y2, cor, w = 8, a = 1) {
      ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = cor; ctx.fillStyle = cor; ctx.lineWidth = w; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      const an = Math.atan2(y2 - y1, x2 - x1), s = w * 3;
      ctx.beginPath(); ctx.moveTo(x2 + Math.cos(an) * s * 0.4, y2 + Math.sin(an) * s * 0.4);
      ctx.lineTo(x2 + Math.cos(an + 2.5) * s, y2 + Math.sin(an + 2.5) * s); ctx.lineTo(x2 + Math.cos(an - 2.5) * s, y2 + Math.sin(an - 2.5) * s); ctx.fill();
      ctx.restore();
    },
  };

  // ── personagem de história (desenho com contorno, sombra e rosto expressivo) ──
  // ângulos em graus (0 = para baixo; positivo = para a frente do personagem)
  // c: tronco, b1/b2: braço de trás/da frente, cb1/cb2: cotovelos, p1/p2: coxas, j1/j2: joelhos,
  // y: quanto o quadril desce (px, com s = 1), rot: gira o corpo todo, anim: 'pulo' | 'aceno' | 'passo'
  const POSES = {
    em_pe: { c: 0, b1: -8, b2: 8, cb1: 12, cb2: 12, p1: -4, p2: 4, j1: 0, j2: 0, y: 0 },
    sentado: { c: -5, b1: 25, b2: 35, cb1: 40, cb2: 45, p1: 90, p2: 85, j1: -90, j2: -85, y: 95 },
    agachado: { c: 25, b1: 30, b2: 45, cb1: 50, cb2: 60, p1: 110, p2: 100, j1: -140, j2: -130, y: 120 },
    encolhido: { c: 35, b1: 70, b2: 80, cb1: 110, cb2: 120, p1: 130, p2: 125, j1: -150, j2: -145, y: 135 },
    deitado: { c: 0, b1: -10, b2: 10, cb1: 5, cb2: 5, p1: 0, p2: 6, j1: 0, j2: 0, y: 0, rot: -90 },
    bracos_cima: { c: 0, b1: 160, b2: 170, cb1: 10, cb2: 10, p1: -6, p2: 6, j1: 0, j2: 0, y: 0 },
    socorro: { c: -5, b1: 150, b2: 175, cb1: 20, cb2: 15, p1: -6, p2: 6, j1: 0, j2: 0, y: 0, anim: 'aceno' },
    cavando: { c: 40, b1: 60, b2: 80, cb1: 30, cb2: 20, p1: 30, p2: -10, j1: -40, j2: 0, y: 25 },
    nadando: { c: 0, b1: 170, b2: 20, cb1: 0, cb2: 0, p1: 10, p2: -10, j1: -10, j2: -10, y: 0, rot: -80 },
    apontando: { c: 0, b1: -8, b2: 95, cb1: 10, cb2: 0, p1: -4, p2: 4, j1: 0, j2: 0, y: 0 },
    votando: { c: 0, b1: -8, b2: 165, cb1: 12, cb2: 5, p1: -4, p2: 4, j1: 0, j2: 0, y: 0 },
    acenando: { c: 0, b1: -8, b2: 150, cb1: 12, cb2: 25, p1: -4, p2: 4, j1: 0, j2: 0, y: 0, anim: 'aceno' },
    comemorando: { c: -4, b1: 150, b2: 160, cb1: 25, cb2: 25, p1: -10, p2: 10, j1: 0, j2: 0, y: 0, anim: 'pulo' },
    abraco: { c: 4, b1: 80, b2: 85, cb1: 70, cb2: 70, p1: -4, p2: 4, j1: 0, j2: 0, y: 0 },
    andando: { c: 6, b1: -25, b2: 25, cb1: 20, cb2: 20, p1: -25, p2: 25, j1: 0, j2: -25, y: 6, anim: 'passo', ciclo: 1 },
    correndo: { c: 18, b1: -50, b2: 50, cb1: 80, cb2: 80, p1: -40, p2: 45, j1: -10, j2: -70, y: 14, anim: 'passo', ciclo: 1.8 },
  };
  D.POSES = POSES;
  D.pose = (a, b, p) => {
    a = typeof a === 'string' ? POSES[a] : a; b = typeof b === 'string' ? POSES[b] : b;
    const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      o[k] = typeof (a[k] ?? b[k]) === 'string' ? (p < 0.5 ? a[k] : b[k]) : L.lerp(a[k] || 0, b[k] || 0, p);
    }
    return o;
  };
  const tom = (h, d) => '#' + h.slice(1).match(/../g).map((v) => Math.max(0, Math.min(255, parseInt(v, 16) + d)).toString(16).padStart(2, '0')).join('');
  const TINTA = '#1d1512';
  D.tom = tom;
  // pessoa com os pés em (x, y); ~310 px de altura com s = 1
  // o: { s, pose, t, dir, seed, pele, roupa, calca, sapato, cabelo, penteado: 'curto'|'comprido'|'rabo'|'careca'|'topete',
  //      barba, bigode, capacete (cor), lanterna, chapeu (cor), manga: 'curta'|'longa', olhos: 'abertos'|'fechados'|'medo'|'feliz',
  //      boca: 'neutra'|'sorriso'|'grito'|'aberta', sujo, sombra, segura(c, mx, my) }
  D.pessoa = (x, y, o = {}) => {
    const s = o.s || 1, dir = o.dir || 1, t = o.t || 0, seed = o.seed || 0;
    const P0 = typeof o.pose === 'object' ? o.pose : POSES[o.pose || 'em_pe'];
    const P = { ...P0 };
    let pulo = 0, resp = Math.sin(t * 2.2 + seed) * 2.5; // respiração
    if (P.anim === 'passo') {
      const f = Math.sin(t * 6.5 * (P.ciclo || 1) + seed);
      P.b1 = P0.b1 * f; P.b2 = P0.b2 * f; P.p1 = P0.p1 * f; P.p2 = P0.p2 * f;
      P.j1 = Math.min(0, P0.j2 * Math.max(0, -f)); P.j2 = Math.min(0, P0.j2 * Math.max(0, f));
      P.y = P0.y * (1 - Math.abs(f)) * 0.6; resp = 0;
    } else if (P.anim === 'pulo') {
      const f = Math.sin(t * 7.5 + seed * 1.9);
      pulo = Math.max(0, f) * 46;
      P.b1 = P0.b1 + 18 * Math.sin(t * 15 + seed); P.b2 = P0.b2 + 18 * Math.sin(t * 15 + seed + 1.6);
      P.j1 = -25 * (1 - Math.max(0, f)); P.j2 = P.j1; P.p1 = P0.p1 + 12 * (1 - Math.max(0, f)); P.p2 = P0.p2 + 12 * (1 - Math.max(0, f));
    } else if (P.anim === 'aceno') {
      P.cb2 = P0.cb2 + 28 * Math.sin(t * 9 + seed); P.b2 = P0.b2 + 8 * Math.sin(t * 9 + seed);
    }
    const pele = o.pele || '#e0a77f', roupa = o.roupa || '#3f6fb0', calca = o.calca || '#3a3a46';
    const sapato = o.sapato || '#3b2a1e', cabelo = o.cabelo || '#2a1d14', pent = o.penteado || 'curto';
    const c = ctx, R = Math.PI / 180;
    const COXA = 72, CANELA = 70, TRONCO = 104, BRACO = 54, ANTEB = 52;
    c.save(); c.translate(x, y); c.scale(s * dir, s);
    if (o.sombra !== false && !P.rot) {
      c.fillStyle = 'rgba(0,0,0,0.28)'; c.beginPath(); c.ellipse(0, 4, 62 - pulo * 0.4, 13 - pulo * 0.1, 0, 0, 7); c.fill();
    }
    const deit = Math.abs(Math.sin((P.rot || 0) * R));
    c.translate(0, -(COXA + CANELA) * (1 - deit) - 30 * deit + (P.y || 0) * (1 - deit) - pulo);
    if (P.rot) c.rotate(P.rot * R);
    c.lineCap = 'round'; c.lineJoin = 'round';
    // traço com contorno escuro (estilo desenho animado)
    const traco = (pts, w, cor) => {
      c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) c.lineTo(p[0], p[1]);
      c.strokeStyle = TINTA; c.lineWidth = w + 7; c.stroke();
      c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) c.lineTo(p[0], p[1]);
      c.strokeStyle = cor; c.lineWidth = w; c.stroke();
    };
    const junta = (x0, y0, a1, l1, a2, l2) => {
      const x1 = x0 + Math.sin(a1 * R) * l1, y1 = y0 + Math.cos(a1 * R) * l1;
      return [[x0, y0], [x1, y1], [x1 + Math.sin((a1 + a2) * R) * l2, y1 + Math.cos((a1 + a2) * R) * l2]];
    };
    const tc = (P.c || 0) * R, ox = Math.sin(tc) * TRONCO, oy = -Math.cos(tc) * TRONCO + resp * 0.5;
    const perna = (a, j, cor) => {
      const [q, k, p] = junta(0, 0, a, COXA, j, CANELA);
      traco([q, k, p], 32, cor);
      // sapato
      const an = (a + j) * R;
      c.save(); c.translate(p[0], p[1]); c.rotate(-an * 0.3);
      c.fillStyle = TINTA; c.beginPath(); c.ellipse(13, 6, 29, 15, 0, 0, 7); c.fill();
      c.fillStyle = sapato; c.beginPath(); c.ellipse(13, 4, 25, 11, 0, 0, 7); c.fill();
      c.fillStyle = tom(sapato, 40); c.beginPath(); c.ellipse(20, 0, 10, 4, 0, 0, 7); c.fill();
      c.restore();
    };
    const braco = (a, cb, corManga, frente) => {
      const [sh, el, wr] = junta(ox, oy + 14, a, BRACO, cb, ANTEB);
      const longa = o.manga !== 'curta';
      if (longa) traco([sh, el, wr], 25, corManga);
      else { traco([el, wr], 21, frente ? pele : tom(pele, -20)); traco([sh, [L.lerp(sh[0], el[0], 0.75), L.lerp(sh[1], el[1], 0.75)]], 28, corManga); }
      // mão
      c.fillStyle = TINTA; c.beginPath(); c.arc(wr[0], wr[1], 17, 0, 7); c.fill();
      c.fillStyle = frente ? pele : tom(pele, -20); c.beginPath(); c.arc(wr[0], wr[1], 13, 0, 7); c.fill();
      c.beginPath(); c.arc(wr[0] + 9, wr[1] - 7, 6, 0, 7); c.fill(); // polegar
      return wr;
    };
    // membros de trás, mais escuros
    perna(P.p1, P.j1, tom(calca, -30));
    braco(P.b1, P.cb1, tom(roupa, -32), false);
    perna(P.p2, P.j2, calca);
    // tronco: forma com ombros largos, cintura e sombra
    c.save(); c.rotate(tc);
    const H = TRONCO + 8;
    const corpo = () => { c.beginPath(); c.moveTo(-30, 6); c.quadraticCurveTo(-36, -H * 0.5, -40, -H + 18); c.quadraticCurveTo(-38, -H - 4, -14, -H - 2);
      c.lineTo(14, -H - 2); c.quadraticCurveTo(38, -H - 4, 40, -H + 18); c.quadraticCurveTo(36, -H * 0.5, 30, 6); c.closePath(); };
    corpo(); c.fillStyle = TINTA; c.save(); c.lineWidth = 7; c.strokeStyle = TINTA; c.stroke(); c.restore();
    const g = c.createLinearGradient(-40, 0, 40, 0); g.addColorStop(0, tom(roupa, 22)); g.addColorStop(0.55, roupa); g.addColorStop(1, tom(roupa, -38));
    c.fillStyle = g; c.fill();
    // detalhes da roupa: gola, botões, bolso, cinto
    c.fillStyle = tom(roupa, -45); c.beginPath(); c.moveTo(-14, -H - 1); c.lineTo(0, -H + 22); c.lineTo(14, -H - 1); c.closePath(); c.fill();
    c.fillStyle = tom(roupa, 45); for (const by of [-H + 40, -H + 66]) { c.beginPath(); c.arc(0, by, 3.5, 0, 7); c.fill(); }
    c.strokeStyle = tom(roupa, -40); c.lineWidth = 3; c.strokeRect(10, -H + 30, 18, 16);
    if (o.cinto !== false) { c.fillStyle = tom(calca, -20); c.fillRect(-31, -8, 62, 12); c.fillStyle = '#c9a64a'; c.fillRect(-7, -9, 14, 14); }
    if (o.sujo) { c.fillStyle = 'rgba(40,30,20,0.35)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(-25 + L.hash(i + seed) * 50, -H + 20 + L.hash(i * 3 + seed) * 80, 4 + L.hash(i * 5) * 6, 0, 7); c.fill(); } }
    c.restore();
    // pescoço e cabeça
    const hx = ox + Math.sin(tc) * 46, hy = oy - Math.cos(tc) * 46;
    traco([[ox, oy + 6], [ox + Math.sin(tc) * 14, oy - Math.cos(tc) * 14]], 18, tom(pele, -18));
    c.save(); c.translate(hx, hy); c.rotate(tc * 0.6);
    const RX = 37, RY = 41;
    // cabelo de trás (comprido / rabo)
    if (pent === 'comprido') { c.fillStyle = TINTA; c.beginPath(); c.roundRect(-RX - 7, -18, RX * 2 + 6, 86, 26); c.fill(); c.fillStyle = cabelo; c.beginPath(); c.roundRect(-RX - 3, -14, RX * 2 - 2, 78, 22); c.fill(); }
    if (pent === 'rabo') { c.fillStyle = TINTA; c.beginPath(); c.ellipse(-RX - 6, 6, 18, 30, 0.4 + Math.sin(t * 3 + seed) * 0.15, 0, 7); c.fill(); c.fillStyle = cabelo; c.beginPath(); c.ellipse(-RX - 6, 6, 14, 26, 0.4 + Math.sin(t * 3 + seed) * 0.15, 0, 7); c.fill(); }
    // orelha
    c.fillStyle = TINTA; c.beginPath(); c.ellipse(-RX + 6, 4, 11, 14, 0, 0, 7); c.fill();
    c.fillStyle = tom(pele, -12); c.beginPath(); c.ellipse(-RX + 6, 4, 8, 11, 0, 0, 7); c.fill();
    // rosto
    c.fillStyle = TINTA; c.beginPath(); c.ellipse(0, 0, RX + 4, RY + 4, 0, 0, 7); c.fill();
    const gr = c.createRadialGradient(-10, -12, 6, 0, 0, RY + 4); gr.addColorStop(0, tom(pele, 18)); gr.addColorStop(1, tom(pele, -22));
    c.fillStyle = gr; c.beginPath(); c.ellipse(0, 0, RX, RY, 0, 0, 7); c.fill();
    c.fillStyle = 'rgba(230,110,95,0.35)'; c.beginPath(); c.ellipse(20, 16, 9, 6, 0, 0, 7); c.fill(); // bochecha
    if (o.sujo) { c.fillStyle = 'rgba(40,30,20,0.3)'; c.beginPath(); c.ellipse(-8, 20, 10, 6, 0.3, 0, 7); c.fill(); }
    // barba
    if (o.barba) { c.fillStyle = o.barba; c.beginPath(); c.moveTo(-RX + 4, 0); c.quadraticCurveTo(-RX + 2, RY + 14, 6, RY + 10); c.quadraticCurveTo(RX + 2, RY + 2, RX - 1, 4); c.quadraticCurveTo(18, 30, 4, 28); c.quadraticCurveTo(-14, 26, -RX + 4, 0); c.fill(); }
    // olhos (piscam sozinhos)
    let ol = o.olhos || 'abertos';
    if (ol === 'abertos' && ((t + seed * 1.37) % 3.7) < 0.13) ol = 'fechados';
    c.strokeStyle = TINTA; c.lineWidth = 4;
    const olho = (ex, ey) => {
      if (ol === 'fechados') { c.beginPath(); c.moveTo(ex - 8, ey); c.quadraticCurveTo(ex, ey + 5, ex + 8, ey); c.stroke(); return; }
      if (ol === 'feliz') { c.beginPath(); c.moveTo(ex - 8, ey + 3); c.quadraticCurveTo(ex, ey - 7, ex + 8, ey + 3); c.stroke(); return; }
      const r = ol === 'medo' ? 10 : 8.5;
      c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ex, ey, r, r + 2, 0, 0, 7); c.fill(); c.stroke();
      c.fillStyle = TINTA; c.beginPath(); c.arc(ex + 3, ey + 1, ol === 'medo' ? 3.5 : 5, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(ex + 4.5, ey - 1.5, 1.8, 0, 7); c.fill();
    };
    olho(4, -6); olho(24, -6);
    // sobrancelhas
    c.lineWidth = 5; c.strokeStyle = o.barba || tom(cabelo, -10);
    const sob = ol === 'medo' ? -6 : 0;
    c.beginPath(); c.moveTo(-5, -20 + sob * 0.3); c.lineTo(10, -22 + sob); c.moveTo(18, -22 + sob); c.lineTo(32, -20 + sob * 0.3); c.stroke();
    // nariz
    c.strokeStyle = tom(pele, -55); c.lineWidth = 3.5; c.beginPath(); c.moveTo(16, -2); c.quadraticCurveTo(27, 10, 17, 12); c.stroke();
    if (o.bigode) { c.fillStyle = o.bigode; c.beginPath(); c.ellipse(14, 18, 15, 6, 0, 0, 7); c.fill(); }
    // boca
    const bo = o.boca || 'neutra';
    c.strokeStyle = TINTA; c.lineWidth = 4;
    if (bo === 'grito' || bo === 'aberta') {
      const ab = bo === 'grito' ? 11 : 8 + 3 * Math.abs(Math.sin(t * 12 + seed));
      c.fillStyle = '#5a1f1f'; c.beginPath(); c.ellipse(15, 25, 9, ab, 0, 0, 7); c.fill(); c.stroke();
      c.fillStyle = '#e46a6a'; c.beginPath(); c.ellipse(15, 25 + ab * 0.5, 6, ab * 0.35, 0, 0, 7); c.fill();
    } else if (bo === 'sorriso') {
      c.fillStyle = '#5a1f1f'; c.beginPath(); c.moveTo(4, 20); c.quadraticCurveTo(15, 36, 28, 19); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#fff'; c.fillRect(8, 20, 16, 4);
    } else { c.beginPath(); c.moveTo(7, 24); c.quadraticCurveTo(15, 27, 24, 23); c.stroke(); }
    // cabelo de cima
    if (pent !== 'careca' && !o.capacete) {
      c.fillStyle = TINTA; c.beginPath(); c.ellipse(-3, -RY * 0.55, RX + 6, RY * 0.62, 0, Math.PI, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(-RX + 6, -12, 12, 24, 0, 0, 7); c.fill();
      c.fillStyle = cabelo; c.beginPath(); c.ellipse(-3, -RY * 0.55, RX + 2, RY * 0.58, 0, Math.PI, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(-RX + 6, -12, 9, 21, 0, 0, 7); c.fill();
      if (pent === 'topete') { c.beginPath(); c.ellipse(8, -RY + 2, 24, 14, -0.3, 0, 7); c.fill(); }
      if (pent === 'comprido' || pent === 'rabo') { c.beginPath(); c.moveTo(-RX, -14); c.quadraticCurveTo(6, -RY - 18, RX + 2, -10); c.quadraticCurveTo(10, -24, -RX, -14); c.fill(); }
      c.strokeStyle = tom(cabelo, 45); c.lineWidth = 4; c.beginPath(); c.moveTo(-20, -RY + 4); c.quadraticCurveTo(-4, -RY - 4, 12, -RY + 2); c.stroke();
    }
    // capacete de mineiro / chapéu
    if (o.capacete) {
      c.fillStyle = TINTA; c.beginPath(); c.ellipse(-2, -14, RX + 10, RY * 0.8, 0, Math.PI, Math.PI * 2); c.fill(); c.fillRect(-RX - 14, -18, RX * 2 + 28, 12);
      c.fillStyle = o.capacete; c.beginPath(); c.ellipse(-2, -16, RX + 6, RY * 0.76, 0, Math.PI, Math.PI * 2); c.fill(); c.fillRect(-RX - 10, -16, RX * 2 + 20, 7);
      c.fillStyle = tom(o.capacete, 50); c.beginPath(); c.ellipse(-14, -RY * 0.55, 10, 6, -0.4, 0, 7); c.fill();
      if (o.lanterna) {
        c.fillStyle = TINTA; c.beginPath(); c.roundRect(14, -RY + 2, 20, 18, 4); c.fill();
        c.fillStyle = '#fff6b0'; c.beginPath(); c.arc(30, -RY + 11, 6, 0, 7); c.fill();
      }
    } else if (o.chapeu) {
      c.fillStyle = TINTA; c.beginPath(); c.roundRect(-RX - 16, -RY + 4, RX * 2 + 32, 14, 7); c.fill(); c.beginPath(); c.roundRect(-RX + 2, -RY - 34, RX * 2 - 4, 44, 12); c.fill();
      c.fillStyle = o.chapeu; c.beginPath(); c.roundRect(-RX - 12, -RY + 7, RX * 2 + 24, 8, 4); c.fill(); c.beginPath(); c.roundRect(-RX + 6, -RY - 30, RX * 2 - 12, 38, 10); c.fill();
      c.fillStyle = tom(o.chapeu, -40); c.fillRect(-RX + 6, -RY - 2, RX * 2 - 12, 8);
    }
    c.restore();
    const mao = braco(P.b2, P.cb2, roupa, true);
    if (o.segura) o.segura(c, mao[0], mao[1]); // objeto na mão da frente (coordenadas do personagem)
    c.restore();
    // facho da lanterna (fora da escala, para ficar bonito no escuro)
    if (o.capacete && o.lanterna && o.facho) {
      const fx = x + (hx + 30) * s * dir, fy = y + (-(COXA + CANELA) + (P.y || 0) - pulo + hy - RY + 11) * s;
      const gf = c.createRadialGradient(fx, fy, 0, fx, fy, 420 * s);
      gf.addColorStop(0, 'rgba(255,246,176,0.45)'); gf.addColorStop(1, 'rgba(255,246,176,0)');
      c.save(); c.fillStyle = gf; c.beginPath(); c.moveTo(fx, fy);
      c.lineTo(fx + 420 * s * dir, fy - 120 * s); c.lineTo(fx + 420 * s * dir, fy + 200 * s); c.closePath(); c.fill(); c.restore();
    }
  };
  // multidão: n pessoas entre x0 e x1 com os pés em chao. vibra (0 a 1) faz o povo pular e comemorar.
  // o: { s, t, vibra, seed, roupas: [...], fundo (desenha mais escuro, atrás) }
  const ROUPAS = ['#d9534f', '#3f6fb0', '#e8b83a', '#4f9a5a', '#8a5ab0', '#e07a3a', '#2a9aa0', '#c0c0c0'];
  const PELES = ['#f1c9a5', '#e0a77f', '#c68a5e', '#a86f48', '#8f5c3a', '#6b4429'];
  const CABELOS = ['#1c140e', '#3a2a1a', '#6b4a2a', '#d8b25a', '#2a1d14', '#9a9a9a'];
  const PENTES = ['curto', 'comprido', 'rabo', 'careca', 'topete', 'curto'];
  D.multidao = (x0, x1, chao, n, o = {}) => {
    const t = o.t || 0, s = o.s || 0.8, vibra = o.vibra || 0, sd = o.seed || 0;
    for (let i = 0; i < n; i++) {
      const h = (k) => L.hash(i * 7.31 + k + sd * 13);
      const x = L.lerp(x0, x1, n > 1 ? i / (n - 1) : 0.5) + (h(1) - 0.5) * 40;
      const pose = vibra > 0.5 ? (h(2) < 0.75 ? 'comemorando' : 'acenando') : (h(2) < 0.3 ? 'acenando' : 'em_pe');
      D.pessoa(x, chao + (h(3) - 0.5) * 16, {
        s: s * (0.88 + h(4) * 0.2), t, seed: i * 1.7 + sd, dir: h(5) < 0.5 ? 1 : -1, pose,
        pele: PELES[Math.floor(h(6) * PELES.length)], roupa: (o.roupas || ROUPAS)[Math.floor(h(7) * (o.roupas || ROUPAS).length)],
        cabelo: CABELOS[Math.floor(h(8) * CABELOS.length)], penteado: PENTES[Math.floor(h(9) * PENTES.length)],
        calca: h(10) < 0.5 ? '#2f3a5a' : '#3a3a46', boca: vibra > 0.5 ? (h(11) < 0.5 ? 'aberta' : 'sorriso') : 'neutra',
        olhos: vibra > 0.5 && h(12) < 0.4 ? 'feliz' : 'abertos', sombra: !o.fundo });
    }
    if (o.fundo) { ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = '#000'; ctx.fillRect(x0 - 100, chao - 340 * s, x1 - x0 + 200, 360 * s); ctx.restore(); }
  };
  // confete caindo a partir de t0
  D.confete = (t, t0, n = 90, a = 1) => {
    if (t < t0) return;
    const c = ctx, dt = t - t0; c.save(); c.globalAlpha *= a;
    for (let i = 0; i < n; i++) {
      const h = (k) => L.hash(i * 3.7 + k);
      const y = -40 + (dt * (260 + h(1) * 260) + h(2) * 300) % 2000 - 300;
      const x = h(3) * 1080 + Math.sin(dt * 3 + i) * 30;
      c.save(); c.translate(x, y); c.rotate(dt * (2 + h(4) * 4) + i); c.scale(1, Math.sin(dt * 6 + i));
      c.fillStyle = ROUPAS[i % ROUPAS.length]; c.fillRect(-9, -5, 18, 10); c.restore();
    }
    c.restore();
  };
  // bandeira tremulando, presa num mastro em (x, y). desenha(c, w, h) pinta o pano.
  D.bandeira = (x, y, w, h, t, desenha, seed = 0) => {
    const c = ctx; c.save();
    c.strokeStyle = TINTA; c.lineWidth = 8; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + h * 2.2); c.stroke();
    const fat = 12;
    for (let i = 0; i < fat; i++) {
      const u0 = i / fat, u1 = (i + 1) / fat, ond = (u) => Math.sin(t * 6 + u * 6 + seed) * 10 * u;
      c.save(); c.beginPath(); c.moveTo(x + u0 * w, y + ond(u0)); c.lineTo(x + u1 * w + 1, y + ond(u1)); c.lineTo(x + u1 * w + 1, y + h + ond(u1)); c.lineTo(x + u0 * w, y + h + ond(u0)); c.closePath(); c.clip();
      c.translate(x, y + ond((u0 + u1) / 2)); desenha(c, w, h); c.restore();
    }
    c.restore();
  };
  window.DESENHO = D;

  // quanto o Seu Zé está em cena (1) ou fora (0), pelos blocos com semZe
  let cinema = null; // trechos sem o Seu Zé (blocos semZe seguidos viram um trecho só)
  function ze(t) {
    if (!cinema) {
      cinema = [];
      for (const b of blocos) {
        if (!b.semZe) continue;
        const de = tev(b.de), ate = tev(b.ate), u = cinema[cinema.length - 1];
        if (u && Math.abs(u[1] - de) < 0.2) u[1] = ate; else cinema.push([de, ate]);
      }
    }
    let v = 1;
    for (const [de, ate] of cinema) v = Math.min(v, 1 - L.seg(t, de - 0.1, de + 0.35) * (1 - L.seg(t, ate - 0.35, ate + 0.1)));
    return v;
  }
  function fundo(t) {
    const f = (window.REEL && REEL.fundo) || 'espaco';
    const g = ctx.createLinearGradient(0, 0, 0, K.H);
    const C = { espaco: ['#05060c', '#0a0d18'], ceu: ['#0b2a52', '#2b78c4'], mar: ['#031a2e', '#0b4d7a'], noite: ['#07071a', '#1a1438'], quente: ['#1a0a05', '#3a1408'] }[f] || ['#050505', '#111'];
    g.addColorStop(0, C[0]); g.addColorStop(1, C[1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, K.H);
    if (f === 'espaco' || f === 'noite') D.estrelas(t, f === 'noite' ? 80 : 140);
    // chão atrás do Seu Zé
    const zv = ze(t); if (zv <= 0) return;
    ctx.globalAlpha = zv;
    const cg = ctx.createLinearGradient(0, 1640, 0, 1920);
    const chao = { espaco: ['#8d8d8d', '#3a3a3a'], ceu: ['#4f8f3a', '#2c5a1f'], mar: ['#e2c78f', '#a8884f'], noite: ['#2c3a2a', '#141c13'], quente: ['#7a3a1a', '#3a1a0a'] }[f] || ['#333', '#111'];
    cg.addColorStop(0, chao[0]); cg.addColorStop(1, chao[1]);
    ctx.fillStyle = cg; ctx.beginPath(); ctx.ellipse(CX, 2500, 1300, 860, 0, 0, 7); ctx.fill();
    ctx.globalAlpha = 1;
  }

  function legendasBuild(root) {
    const ws = FALA.words; let cur = [];
    const fecha = () => { if (cur.length) legendas.push({ w: cur, t0: cur[0].t0, t1: cur[cur.length - 1].t1 }); cur = []; };
    ws.forEach((w, i) => {
      cur.push(w);
      if (/[.,:!?…]$/.test(w.w) || cur.length >= 3 || (ws[i + 1] && ws[i + 1].t0 - w.t1 > 0.35)) fecha();
    });
    fecha();
    legendas.forEach((g, i) => {
      g.ate = legendas[i + 1] ? Math.min(legendas[i + 1].t0, g.t1 + 0.6) : g.t1 + 0.8;
      g.el = L.el('div', 'abs display', root);
      L.css(g.el, { left: '40px', top: '1112px', width: '1000px', textAlign: 'center', fontSize: '66px', lineHeight: '1',
        color: '#fff', opacity: '0', display: 'flex', justifyContent: 'center', gap: '24px',
        textShadow: '0 5px 0 #000, 0 0 18px rgba(0,0,0,.9)', whiteSpace: 'nowrap' });
      g.spans = g.w.map((w) => { const s = L.el('span', '', g.el, w.w.replace(/^[.…]+|[.,:…]+$/g, '').toUpperCase()); L.css(s, { display: 'inline-block' }); return s; });
    });
  }
  function legendasRender(t) {
    const desce = (1 - ze(t)) * 288; // modo cinema: legenda vai para y 1400
    for (const g of legendas) {
      if (t < g.t0 - 0.02 || t > g.ate) { g.el.style.opacity = '0'; continue; }
      const p = L.ease.outCubic(L.seg(t, g.t0 - 0.02, g.t0 + 0.12));
      L.tf(g.el, { y: desce, s: 0.85 + 0.15 * p, o: p, origin: '50% 50%' });
      g.w.forEach((w, i) => {
        const on = t >= w.t0 - 0.03, now = on && (i === g.w.length - 1 || t < g.w[i + 1].t0);
        g.spans[i].style.color = now ? LIME : on ? '#fff' : 'rgba(255,255,255,0.55)';
        L.tf(g.spans[i], { s: now ? 1.08 : 1, origin: '50% 70%' });
      });
    }
  }

  function gestos() {
    const ws = Object.entries(E).filter(([k]) => k.startsWith('w_')).map(([, v]) => v).sort((a, b) => a - b);
    const primeiro = ws[0] || 3, fim = E.w_fim || DUR - 3;
    const g = [{ type: 'wave', arm: 'R', at: 0.2, until: Math.max(1.5, primeiro - 0.3) }];
    const look = [{ at: 0, x: 0, y: 0 }];
    const cinema = (REEL.blocos || []).filter((b) => b.semZe).map((b) => [tev(b.de), tev(b.ate)]);
    const pontos = Object.entries(E).filter(([k]) => k.startsWith('d_') && !(REEL.semApontar || []).includes(k)).map(([, v]) => v)
      .filter((v) => !cinema.some(([a, b]) => v > a - 0.5 && v < b + 0.5)).sort((a, b) => a - b);
    let lado = 0, ultimo = -9;
    for (const p of pontos) {
      if (p - ultimo < 2.5 || p > fim - 1) continue;
      const prox = ws.find((w) => w > p + 0.5) || fim;
      const ate = Math.min(prox - 0.25, p + 4);
      const arm = lado++ % 2 ? 'R' : 'L';
      g.push({ type: 'point', arm, at: p - 0.25, until: ate, angle: 150 });
      look.push({ at: p - 0.2, x: arm === 'L' ? -0.4 : 0.4, y: -0.8 }, { at: ate - 0.3, x: 0, y: 0 });
      ultimo = ate;
    }
    g.push({ type: 'wave', arm: 'R', at: fim + 0.3, until: DUR + 1 });
    look.push({ at: fim, x: 0, y: 0 });
    return { gestures: g, look };
  }


  // cartão final automático: SEGUE / CURTE / COMPARTILHA (y 880 a 1060), a partir de w_fim + 0,5 s.
  // Desligue com REEL.semFimCard = true.
  function fimCard(t) {
    if (REEL.semFimCard || E.w_fim == null) return;
    const t0 = E.w_fim + 0.5; if (t < t0) return;
    const c = ctx, sp = (d) => L.ease.outBack(L.seg(t, t0 + d, t0 + d + 0.35));
    c.save();
    // botão SEGUIR pulsando
    const a = sp(0), pul = 1 + 0.05 * Math.sin((t - t0) * 7);
    if (a > 0) {
      c.save(); c.translate(CX, 930); c.scale(a * pul, a * pul);
      c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.roundRect(-262, -48, 524, 104, 52); c.fill();
      c.fillStyle = '#ff3b5c'; c.beginPath(); c.roundRect(-260, -56, 520, 104, 52); c.fill();
      c.fillStyle = '#fff'; c.font = '900 50px "Archivo Black", Impact, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('+ SEGUE O SEU ZÉ', 0, -2); c.restore();
    }
    // coração (curte) e aviãozinho (compartilha)
    const icone = (x, d, desenha, rot) => {
      const b = sp(d); if (b <= 0) return;
      const bat = 1 + 0.12 * Math.max(0, Math.sin((t - t0 - d) * 9));
      c.save(); c.translate(x, 1040); c.scale(b * bat, b * bat); if (rot) c.rotate(rot);
      c.fillStyle = 'rgba(255,255,255,0.12)'; c.beginPath(); c.arc(0, 0, 50, 0, 7); c.fill();
      desenha(); c.restore();
    };
    icone(CX - 130, 0.35, () => { c.fillStyle = '#ff3b5c'; c.beginPath(); c.moveTo(0, 24);
      c.bezierCurveTo(-46, -6, -38, -48, 0, -24); c.bezierCurveTo(38, -48, 46, -6, 0, 24); c.fill(); });
    icone(CX + 130, 0.7, () => { c.fillStyle = LIME; c.beginPath(); c.moveTo(-30, -4); c.lineTo(32, -26); c.lineTo(12, 30); c.lineTo(2, 6); c.closePath(); c.fill(); }, 0);
    // dedinho tocando no botão
    const h = L.seg(t, t0 + 1.0, t0 + 1.4);
    if (h > 0) {
      const tap = Math.max(0, Math.sin((t - t0 - 1.0) * 5)) * 18;
      c.save(); c.globalAlpha = h; c.translate(CX + 190, 975 + tap); c.rotate(-0.4);
      c.fillStyle = '#1d1512'; c.beginPath(); c.roundRect(-20, -6, 40, 70, 18); c.fill(); c.beginPath(); c.roundRect(-14, -46, 22, 60, 11); c.fill();
      c.fillStyle = '#f1c9a5'; c.beginPath(); c.roundRect(-16, -2, 32, 62, 15); c.fill(); c.beginPath(); c.roundRect(-10, -42, 14, 54, 7); c.fill();
      c.restore();
    }
    c.restore();
  }
  registerScene({
    id: 'v',
    build(root) {
      ctx = K.canvas(root);
      blocos = (REEL.blocos || []).map((b) => ({
        ...b,
        tit: b.titulo ? K.txt(root, b.titulo, { y: b.tituloY || 200, size: b.tituloTam || 96, lh: 1.05 }) : null,
        txs: (b.textos || []).map((x) => ({ ...x, el: K.txt(root, x.html.replace('{n}', '0'), { x: x.x, y: x.y, w: x.w, size: x.size, align: x.align, cls: x.cls, color: x.color, lh: x.lh }) })),
      }));
      legendasBuild(root);
      const roupa = window.ROUPA_ZE ? ROUPA_ZE(CUES.name) : null; // roupa do Seu Zé muda de reel para reel
      av = L.makeAvatar(root, { ...VELHO_OPTS, palette: { ...VELHO_OPTS.palette, ...(roupa ? roupa.palette : {}) },
        x: CX - 240, y: 1180, scale: 0.8, lipsync: FALA, blinkSeed: 5, ...gestos() });
      vestirVelho(av, roupa || undefined);
      prog = K.progresso(root);
    },
    render(tl, t) {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, K.H); ctx.globalAlpha = 1;
      fundo(t);
      for (const b of blocos) {
        const de = tev(b.de), ate = tev(b.ate);
        const a = (de <= 0 ? 1 : L.seg(t, de, de + 0.3)) * (1 - L.seg(t, ate - 0.15, ate + 0.1));
        if (a > 0 && b.desenho) { ctx.save(); ctx.globalAlpha = a; b.desenho(D, t, a); ctx.restore(); }
        if (b.tit) K.show(b.tit, t, de <= 0 ? E.t_tit : de + 0.05, ate - 0.15, de <= 0 ? 'bate' : 'sobe');
        for (const x of b.txs) {
          if (x.conta) {
            const c0 = tev(x.conta.de), v = K.conta(t, c0, x.conta.dur || 1.5, x.conta.a || 0, x.conta.b);
            const s = x.conta.casas ? v.toFixed(x.conta.casas).replace('.', ',') : K.milhar(v);
            x.el.innerHTML = x.html.replace('{n}', s);
          }
          K.show(x.el, t, tev(x.at), x.out != null ? tev(x.out) : ate - 0.15, x.kind || 'mola');
        }
      }
      fimCard(t);
      legendasRender(t);
      const zv = ze(t);
      av.box.style.display = zv > 0.001 ? '' : 'none';
      if (zv > 0.001) { av.render(t); L.tf(av.box, { y: (1 - L.ease.outCubic(zv)) * 900 }); }
      prog(t);
    },
  });
})();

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
// }
// Personagem para histórias (modo cinema): D.pessoa(x, y, { s, pose, t, dir, pele, roupa, calca, cabelo, barba,
//   chapeu, olhos, boca }) desenha uma pessoa com os pés em (x, y), ~300 px de altura com s = 1.
//   pose: 'em_pe' | 'andando' | 'correndo' | 'sentado' | 'agachado' | 'deitado' | 'bracos_cima' | 'socorro' |
//         'cavando' | 'encolhido' | 'nadando' | 'apontando', ou um objeto de ângulos (veja POSES).
//   D.pose(a, b, p) mistura duas poses (para transições). dir: 1 olha para a direita, -1 para a esquerda.
//   olhos: 'abertos' | 'fechados' | 'medo'; boca: 'neutra' | 'sorriso' | 'grito'.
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

  // ── personagem de história ─────────────────────────────────────────────
  // ângulos em graus (0 = para baixo; positivo = para a frente do personagem)
  // c: tronco (inclinação), b1/b2: braço de trás/da frente (ombro), cb1/cb2: cotovelos,
  // p1/p2: coxas, j1/j2: joelhos, y: quanto o quadril desce (px, com s = 1), rot: gira o corpo todo
  const POSES = {
    em_pe: { c: 0, b1: -8, b2: 8, cb1: 10, cb2: 10, p1: -4, p2: 4, j1: 0, j2: 0, y: 0 },
    sentado: { c: -5, b1: 25, b2: 35, cb1: 40, cb2: 45, p1: 90, p2: 85, j1: -90, j2: -85, y: 95 },
    agachado: { c: 25, b1: 30, b2: 45, cb1: 50, cb2: 60, p1: 110, p2: 100, j1: -140, j2: -130, y: 120 },
    encolhido: { c: 35, b1: 70, b2: 80, cb1: 110, cb2: 120, p1: 130, p2: 125, j1: -150, j2: -145, y: 135 },
    deitado: { c: 0, b1: -10, b2: 10, cb1: 5, cb2: 5, p1: 0, p2: 6, j1: 0, j2: 0, y: 0, rot: -90 },
    bracos_cima: { c: 0, b1: 160, b2: 170, cb1: 10, cb2: 10, p1: -6, p2: 6, j1: 0, j2: 0, y: 0 },
    socorro: { c: -5, b1: 150, b2: 175, cb1: 20, cb2: 15, p1: -6, p2: 6, j1: 0, j2: 0, y: 0 },
    cavando: { c: 40, b1: 60, b2: 80, cb1: 30, cb2: 20, p1: 30, p2: -10, j1: -40, j2: 0, y: 25 },
    nadando: { c: 0, b1: 170, b2: 20, cb1: 0, cb2: 0, p1: 10, p2: -10, j1: -10, j2: -10, y: 0, rot: -80 },
    apontando: { c: 0, b1: -8, b2: 95, cb1: 10, cb2: 0, p1: -4, p2: 4, j1: 0, j2: 0, y: 0 },
    andando: { c: 6, b1: -25, b2: 25, cb1: 20, cb2: 20, p1: -25, p2: 25, j1: 0, j2: -25, y: 6, ciclo: 1 },
    correndo: { c: 18, b1: -50, b2: 50, cb1: 80, cb2: 80, p1: -40, p2: 45, j1: -10, j2: -70, y: 14, ciclo: 1.8 },
  };
  D.POSES = POSES;
  D.pose = (a, b, p) => {
    a = typeof a === 'string' ? POSES[a] : a; b = typeof b === 'string' ? POSES[b] : b;
    const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = L.lerp(a[k] || 0, b[k] || 0, p);
    return o;
  };
  D.pessoa = (x, y, o = {}) => {
    const s = o.s || 1, dir = o.dir || 1, t = o.t || 0;
    const P0 = typeof o.pose === 'object' ? o.pose : POSES[o.pose || 'em_pe'];
    const P = { ...P0 };
    if (P.ciclo) { // balanço de passo
      const f = Math.sin(t * 6.5 * P.ciclo);
      P.b1 = P0.b1 * f; P.b2 = P0.b2 * f; P.p1 = P0.p1 * f; P.p2 = P0.p2 * f;
      P.j1 = Math.min(0, P0.j2 * Math.max(0, -f)); P.j2 = Math.min(0, P0.j2 * Math.max(0, f));
      P.y = P0.y * (1 - Math.abs(f)) * 0.6;
    }
    const pele = o.pele || '#e0a77f', roupa = o.roupa || '#3f6fb0', calca = o.calca || '#3a3a46', cabelo = o.cabelo || '#2a1d14';
    const c = ctx, R = Math.PI / 180;
    const COXA = 70, CANELA = 68, TRONCO = 100, BRACO = 52, ANTEB = 50;
    c.save(); c.translate(x, y); c.scale(s * dir, s);
    // sombra no chão
    if (o.sombra !== false && !P.rot) { c.fillStyle = 'rgba(0,0,0,0.28)'; c.beginPath(); c.ellipse(0, 4, 60, 12, 0, 0, 7); c.fill(); }
    // deitado: o quadril desce até perto do chão
    const deit = Math.abs(Math.sin((P.rot || 0) * R));
    c.translate(0, -(COXA + CANELA) * (1 - deit) - 30 * deit + (P.y || 0) * (1 - deit));
    if (P.rot) c.rotate(P.rot * R);
    c.lineCap = 'round'; c.lineJoin = 'round';
    const membro = (x0, y0, a1, l1, a2, l2, cor, w) => { // a partir de (x0,y0), ângulos acumulados
      const x1 = x0 + Math.sin(a1 * R) * l1, y1 = y0 + Math.cos(a1 * R) * l1;
      const x2 = x1 + Math.sin((a1 + a2) * R) * l2, y2 = y1 + Math.cos((a1 + a2) * R) * l2;
      c.strokeStyle = cor; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.lineTo(x2, y2); c.stroke();
      return [x2, y2];
    };
    const tc = (P.c || 0) * R, ox = Math.sin(tc) * TRONCO, oy = -Math.cos(tc) * TRONCO; // ombro
    const perna = (a, j, cor) => { const [px, py] = membro(0, 0, a, COXA, j, CANELA, cor, 30);
      c.fillStyle = '#2b2018'; c.beginPath(); c.ellipse(px + 12, py + 4, 22, 11, 0, 0, 7); c.fill(); };
    const braco = (a, cb, cor) => { const [hx, hy] = membro(ox, oy + 12, a, BRACO, cb, ANTEB, cor, 24);
      c.fillStyle = pele; c.beginPath(); c.arc(hx, hy, 13, 0, 7); c.fill(); };
    const escurece = (h) => '#' + h.slice(1).match(/../g).map((v) => Math.max(0, parseInt(v, 16) - 34).toString(16).padStart(2, '0')).join('');
    // membros de trás (mais escuros), corpo, membros da frente
    perna(P.p1, P.j1, escurece(calca));
    braco(P.b1, P.cb1, escurece(roupa));
    c.strokeStyle = roupa; c.lineWidth = 58; c.beginPath(); c.moveTo(0, -6); c.lineTo(ox * 0.92, oy * 0.92 + 14); c.stroke();
    if (o.cinto !== false) { c.strokeStyle = calca; c.lineWidth = 58; c.beginPath(); c.moveTo(0, -4); c.lineTo(Math.sin(tc) * 12, -Math.cos(tc) * 12 - 4); c.stroke(); }
    perna(P.p2, P.j2, calca);
    // cabeça
    const hx = ox + Math.sin(tc) * 40, hy = oy - Math.cos(tc) * 40;
    c.fillStyle = pele; c.beginPath(); c.arc(hx, hy, 36, 0, 7); c.fill();
    if (o.cabelo !== 'careca') { c.fillStyle = cabelo; c.beginPath(); c.arc(hx - 4, hy - 6, 37, Math.PI * 0.95 + tc, Math.PI * 2.05 + tc); c.fill(); }
    if (o.barba) { c.fillStyle = o.barba; c.beginPath(); c.arc(hx + 6, hy + 10, 28, 0.1 * Math.PI + tc, 0.95 * Math.PI + tc); c.fill(); }
    if (o.chapeu) { c.save(); c.translate(hx, hy); c.rotate(tc); c.fillStyle = o.chapeu;
      c.fillRect(-48, -38, 96, 12); c.beginPath(); c.roundRect(-30, -72, 60, 40, 10); c.fill(); c.restore(); }
    // rosto (olhando para a frente do personagem)
    c.save(); c.translate(hx, hy); c.rotate(tc);
    const ol = o.olhos || 'abertos';
    c.fillStyle = '#1a1410'; c.strokeStyle = '#1a1410'; c.lineWidth = 4;
    if (ol === 'fechados') { c.beginPath(); c.moveTo(8, -4); c.lineTo(20, -4); c.stroke(); }
    else { c.beginPath(); c.arc(16, -4, ol === 'medo' ? 7 : 5, 0, 7); c.fill(); if (ol === 'medo') { c.fillStyle = '#fff'; c.beginPath(); c.arc(17, -6, 2.4, 0, 7); c.fill(); } }
    const bo = o.boca || 'neutra';
    if (bo === 'grito') { c.fillStyle = '#5a1f1f'; c.beginPath(); c.ellipse(20, 16, 7, 10, 0, 0, 7); c.fill(); }
    else { c.beginPath(); if (bo === 'sorriso') c.arc(16, 10, 9, 0.2, 1.6); else { c.moveTo(10, 16); c.lineTo(24, 16); } c.stroke(); }
    c.restore();
    braco(P.b2, P.cb2, roupa);
    if (o.segura) o.segura(c, ox, oy); // desenhar objeto na mão (coordenadas do personagem)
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
      av = L.makeAvatar(root, { ...VELHO_OPTS, x: CX - 240, y: 1180, scale: 0.8, lipsync: FALA, blinkSeed: 5, ...gestos() });
      vestirVelho(av);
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
      legendasRender(t);
      const zv = ze(t);
      av.box.style.display = zv > 0.001 ? '' : 'none';
      if (zv > 0.001) { av.render(t); L.tf(av.box, { y: (1 - L.ease.outCubic(zv)) * 900 }); }
      prog(t);
    },
  });
})();

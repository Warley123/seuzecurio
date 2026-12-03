// Narrado: piloto mascote explica por que o avião não voa em linha reta (ortodromia).
// Em cima: mapa e globo. No meio: legenda palavra por palavra. Embaixo: o piloto falando.
(function () {
  const E = CUES.events;
  const W = K.W, LIME = K.LIME;
  const D = Math.PI / 180;
  const FALA = window.LIPSYNC.fala;
  let ctx, T = {}, prog, av, legendas = [];
  const A = [-60, 45], B = [60, 45];
  const CX = 540;

  // pontos da rota ortodrômica (slerp entre A e B)
  function vec([lon, lat]) { return [Math.cos(lat * D) * Math.cos(lon * D), Math.cos(lat * D) * Math.sin(lon * D), Math.sin(lat * D)]; }
  function ll(v) { return [Math.atan2(v[1], v[0]) / D, Math.asin(v[2]) / D]; }
  const va = vec(A), vb = vec(B);
  const om = Math.acos(va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2]);
  const GC = [], PAR = [];
  for (let i = 0; i <= 80; i++) {
    const u = i / 80, s1 = Math.sin((1 - u) * om) / Math.sin(om), s2 = Math.sin(u * om) / Math.sin(om);
    GC.push(ll([va[0] * s1 + vb[0] * s2, va[1] * s1 + vb[1] * s2, va[2] * s1 + vb[2] * s2]));
    PAR.push([L.lerp(A[0], B[0], u), 45]);
  }

  // ── mapa plano (equirretangular) ──
  const MX = 90, MY = 330, MW = 900, MH = 560, LON0 = -100, LON1 = 100, LAT0 = -10, LAT1 = 85;
  const mp = ([lon, lat]) => [MX + (lon - LON0) / (LON1 - LON0) * MW, MY + (LAT1 - lat) / (LAT1 - LAT0) * MH];
  function caminho(pts, proj, u, cor, w, tracejado) {
    const n = Math.max(1, Math.floor(u * (pts.length - 1)));
    ctx.save(); ctx.strokeStyle = cor; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (tracejado) ctx.setLineDash([22, 18]);
    ctx.beginPath(); let ok = false;
    for (let i = 0; i <= n; i++) {
      const p = proj(pts[i]); if (!p) { ok = false; continue; }
      if (!ok) { ctx.moveTo(p[0], p[1]); ok = true; } else ctx.lineTo(p[0], p[1]);
    }
    ctx.stroke(); ctx.restore();
    const q = proj(pts[n]), q0 = proj(pts[Math.max(0, n - 1)]);
    return q && q0 ? [q[0], q[1], Math.atan2(q[1] - q0[1], q[0] - q0[0])] : null;
  }
  function aviao(x, y, ang, s = 1) {
    if (!isFinite(x)) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(34, 0); ctx.lineTo(8, -5); ctx.lineTo(-6, -30); ctx.lineTo(-14, -30); ctx.lineTo(-6, -5);
    ctx.lineTo(-24, -5); ctx.lineTo(-32, -16); ctx.lineTo(-38, -16); ctx.lineTo(-33, 0);
    ctx.lineTo(-38, 16); ctx.lineTo(-32, 16); ctx.lineTo(-24, 5); ctx.lineTo(-6, 5); ctx.lineTo(-14, 30);
    ctx.lineTo(-6, 30); ctx.lineTo(8, 5); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function ponto(p, cor, a = 1) {
    if (!p) return;
    ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = cor; ctx.beginPath(); ctx.arc(p[0], p[1], 16, 0, 7); ctx.fill();
    ctx.strokeStyle = '#000'; ctx.lineWidth = 5; ctx.stroke(); ctx.restore();
  }
  function rotulo(txt, x, y, cor, a) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.font = '800 54px VDisplay'; ctx.textAlign = 'center';
    const w = ctx.measureText(txt).width + 40;
    ctx.fillStyle = 'rgba(0,0,0,0.78)'; ctx.beginPath(); ctx.roundRect(x - w / 2, y - 46, w, 66, 16); ctx.fill();
    ctx.fillStyle = cor; ctx.fillText(txt, x, y); ctx.restore();
  }
  function mapa(t, a) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = '#0d2236'; ctx.beginPath(); ctx.roundRect(MX, MY, MW, MH, 24); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.13)'; ctx.lineWidth = 2;
    for (let lon = -90; lon <= 90; lon += 30) { const [x] = mp([lon, 0]); ctx.beginPath(); ctx.moveTo(x, MY); ctx.lineTo(x, MY + MH); ctx.stroke(); }
    for (let lat = 0; lat <= 80; lat += 20) { const [, y] = mp([0, lat]); ctx.beginPath(); ctx.moveTo(MX, y); ctx.lineTo(MX + MW, y); ctx.stroke(); }
    ctx.restore();
    ctx.save(); ctx.globalAlpha = a;
    const ur = L.ease.inOutCubic(L.seg(t, E.d_reta - 0.5, E.d_reta));
    if (ur > 0) caminho(PAR, mp, ur, '#ff6b6b', 9, true);
    const uc = L.ease.inOutCubic(L.seg(t, E.d_curva - 1.6, E.d_curva));
    if (uc > 0) { const h = caminho(GC, mp, uc, LIME, 11, false); if (h) aviao(h[0], h[1], h[2], 1.4); }
    ponto(mp(A), '#fff'); ponto(mp(B), '#fff');
    ctx.restore();
    rotulo('9.400 km', 540, mp([0, 45])[1] + 90, '#ff6b6b', a * L.seg(t, E.t_km1, E.t_km1 + 0.15));
    rotulo('8.400 km', 540, mp([0, 63.4])[1] - 50, LIME, a * L.seg(t, E.t_km2, E.t_km2 + 0.15));
  }

  // ── globo (ortográfico) ──
  const GX = 540, GY = 640, GR = 330;
  let vlon = 0, vlat = 20;
  function og([lon, lat]) {
    const f = lat * D, l = (lon - vlon) * D, f0 = vlat * D;
    const z = Math.sin(f0) * Math.sin(f) + Math.cos(f0) * Math.cos(f) * Math.cos(l);
    if (z < 0) return null;
    const x = Math.cos(f) * Math.sin(l), y = Math.cos(f0) * Math.sin(f) - Math.sin(f0) * Math.cos(f) * Math.cos(l);
    return [GX + GR * x, GY - GR * y];
  }
  function globo(t, a) {
    if (a <= 0) return;
    const u = L.ease.inOutCubic(L.seg(t, E.w_globo + 0.2, E.d_globo - 0.2));
    vlat = L.lerp(15, 63.43, u); vlon = L.lerp(-40, 0, u);
    ctx.save(); ctx.globalAlpha = a;
    const g = ctx.createRadialGradient(GX - 100, GY - 115, 30, GX, GY, GR);
    g.addColorStop(0, '#2b6aa8'); g.addColorStop(1, '#0a1f35');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(GX, GY, GR, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 2;
    for (let lon = -180; lon < 180; lon += 30) { const pts = []; for (let lat = -90; lat <= 90; lat += 3) pts.push([lon, lat]); caminho(pts, og, 1, 'rgba(255,255,255,0.16)', 2, false); }
    for (let lat = -60; lat <= 80; lat += 20) { const pts = []; for (let lon = -180; lon <= 180; lon += 3) pts.push([lon, lat]); caminho(pts, og, 1, 'rgba(255,255,255,0.16)', 2, false); }
    caminho(PAR, og, 1, '#ff6b6b', 8, true);
    const h = caminho(GC, og, 1, LIME, 11, false);
    ponto(og(A), '#fff'); ponto(og(B), '#fff');
    const k = L.seg(t, E.d_globo, E.d_globo + 2.0);
    const p = Math.min(GC.length - 1, Math.floor(k * (GC.length - 1)));
    const q = og(GC[p]), q0 = og(GC[Math.max(0, p - 1)]);
    if (q && q0 && t >= E.d_globo && p > 0) aviao(q[0], q[1], Math.atan2(q[1] - q0[1], q[0] - q0[0]), 1.5);
    ctx.strokeStyle = 'rgba(182,255,31,0.5)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(GX, GY, GR, 0, 7); ctx.stroke();
    ctx.restore();
  }

  function legendasBuild(root) {
    // agrupa as palavras em blocos de até 3 (quebra também no fim de frase)
    const ws = FALA.words; let cur = [];
    const fecha = () => { if (cur.length) legendas.push({ w: cur, t0: cur[0].t0, t1: cur[cur.length - 1].t1 }); cur = []; };
    ws.forEach((w, i) => {
      cur.push(w);
      const fim = /[.,:!?]$/.test(w.w) || cur.length >= 3 || (ws[i + 1] && ws[i + 1].t0 - w.t1 > 0.35);
      if (fim) fecha();
    });
    fecha();
    legendas.forEach((g, i) => {
      g.ate = legendas[i + 1] ? Math.min(legendas[i + 1].t0, g.t1 + 0.6) : g.t1 + 0.8;
      g.el = L.el('div', 'abs display', root);
      L.css(g.el, { left: '40px', top: '1112px', width: '1000px', textAlign: 'center', fontSize: '66px', lineHeight: '1',
        color: '#fff', opacity: '0', display: 'flex', justifyContent: 'center', gap: '24px', textShadow: '0 5px 0 #000, 0 0 18px rgba(0,0,0,.9)', whiteSpace: 'nowrap' });
      g.spans = g.w.map((w) => {
        const s = L.el('span', '', g.el, w.w.replace(/[.,:]+$/, '').toUpperCase());
        L.css(s, { display: 'inline-block' });
        return s;
      });
    });
  }
  function legendasRender(t) {
    for (const g of legendas) {
      if (t < g.t0 - 0.02 || t > g.ate) { g.el.style.opacity = '0'; continue; }
      const p = L.ease.outCubic(L.seg(t, g.t0 - 0.02, g.t0 + 0.12));
      L.tf(g.el, { s: 0.85 + 0.15 * p, o: p, origin: '50% 50%' });
      g.w.forEach((w, i) => {
        const on = t >= w.t0 - 0.03;
        const now = on && (i === g.w.length - 1 || t < g.w[i + 1].t0);
        g.spans[i].style.color = now ? LIME : on ? '#fff' : 'rgba(255,255,255,0.55)';
        L.tf(g.spans[i], { s: now ? 1.08 : 1, origin: '50% 70%' });
      });
    }
  }

  function piloto(root) {
    av = L.makeAvatar(root, { ...VELHO_OPTS,
      x: CX - 240, y: 1180, scale: 0.8, lipsync: FALA, blinkSeed: 7,
      gestures: [
        { type: 'wave', arm: 'R', at: 0.2, until: 3.3 },
        { type: 'point', arm: 'L', at: E.w_mapa + 0.3, until: E.t_km1 + 1.2, angle: 150 },
        { type: 'point', arm: 'R', at: E.d_curva - 1.4, until: E.t_m2 + 1.5, angle: 150 },
        { type: 'point', arm: 'L', at: E.d_globo - 1.8, until: E.w_nome - 0.2, angle: 150 },
        { type: 'point', arm: 'R', at: E.d_eco - 0.2, until: E.w_fim - 0.2, angle: 150 },
        { type: 'wave', arm: 'R', at: E.w_fim + 0.3, until: CUES.duration + 1 },
      ],
      look: [{ at: 0, x: 0, y: 0 }, { at: E.w_mapa + 0.4, x: -0.4, y: -0.8 }, { at: E.t_km1 + 1, x: 0, y: 0 },
        { at: E.d_curva - 1.3, x: 0.4, y: -0.8 }, { at: E.t_m2 + 0.2, x: 0, y: 0 }, { at: E.d_globo - 1.6, x: -0.4, y: -0.8 },
        { at: E.w_nome, x: 0, y: 0 }, { at: E.d_eco, x: 0.4, y: -0.8 }, { at: E.w_fim, x: 0, y: 0 }],
    });
    vestirVelho(av);
  }
  function fundo(t) { // brilho azul atrás do piloto, como janela de cabine
    const g = ctx.createRadialGradient(CX, 1700, 60, CX, 1700, 700);
    g.addColorStop(0, 'rgba(40,90,160,0.45)'); g.addColorStop(1, 'rgba(10,20,40,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 1000, W, 920);
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) { const y = 1300 + i * 110 + ((t * 40) % 110); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y + 40); ctx.stroke(); }
    ctx.restore();
  }

  registerScene({
    id: 'v',
    build(root) {
      ctx = K.canvas(root);
      T.tit = K.txt(root, 'POR QUE O <b>AVIÃO</b><br>NÃO VOA EM<br>LINHA RETA?', { y: 200, size: 100, lh: 1.05 });
      T.mapa = K.txt(root, 'NO <b>MAPA</b>', { y: 190, size: 96 });
      T.m2 = K.txt(root, 'A curva é <b>MAIS CURTA?</b>', { y: 940, size: 78 });
      T.globo = K.txt(root, 'NO <b>GLOBO</b>', { y: 170, size: 96 });
      T.g2 = K.txt(root, 'a curva vira <b>linha reta</b>', { y: 1000, size: 66 });
      T.n0 = K.txt(root, 'Isso se chama', { y: 330, size: 72 });
      T.n1 = K.txt(root, '<b>ORTODROMIA</b>', { y: 420, size: 140 });
      T.n2 = K.txt(root, 'o caminho mais curto entre<br>dois pontos de uma esfera', { y: 600, size: 60, lh: 1.15, cls: 'sans', color: '#ddd' });
      T.eco = K.txt(root, 'Nesse exemplo:<br><b>uns 1.000 km a menos</b>', { y: 800, size: 74, lh: 1.1 });
      T.fim1 = K.txt(root, 'Manda pra quem achava', { y: 330, size: 84 });
      T.fim2 = K.txt(root, 'que o piloto<br><b>estava perdido</b>', { y: 440, size: 110, lh: 1.0 });
      legendasBuild(root);
      piloto(root);
      prog = K.progresso(root);
    },
    render(tl, t) {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, K.H); ctx.globalAlpha = 1;
      fundo(t);
      const outH = E.w_mapa - 0.12;
      if (t < E.w_mapa) { // gancho: avião passando em curva
        const u = L.seg(t, 0, E.w_mapa), a = 1 - L.seg(t, outH, E.w_mapa);
        ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = 'rgba(182,255,31,0.35)'; ctx.lineWidth = 6; ctx.setLineDash([16, 16]);
        ctx.beginPath(); for (let i = 0; i <= 40; i++) { const v = (i / 40) * u; const xx = L.lerp(-120, 1200, v), yy = 920 - Math.sin(v * Math.PI) * 260; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke();
        aviao(L.lerp(-120, 1200, u), 920 - Math.sin(u * Math.PI) * 260, Math.atan2(-Math.cos(u * Math.PI) * 260 * Math.PI, 1320), 2.2);
        ctx.restore();
      }
      K.show(T.tit, t, E.t_tit, outH, 'bate');
      const aM = L.seg(t, E.w_mapa, E.w_mapa + 0.3) * (1 - L.seg(t, E.w_globo - 0.12, E.w_globo));
      mapa(t, aM);
      K.show(T.mapa, t, E.w_mapa + 0.05, E.w_globo - 0.12, 'sobe');
      K.show(T.m2, t, E.t_m2, E.w_globo - 0.12, 'mola');
      const aG = L.seg(t, E.w_globo, E.w_globo + 0.3) * (1 - L.seg(t, E.w_nome - 0.12, E.w_nome));
      globo(t, aG);
      K.show(T.globo, t, E.w_globo + 0.05, E.w_nome - 0.12, 'sobe');
      K.show(T.g2, t, E.d_globo, E.w_nome - 0.12, 'mola');
      K.show(T.n0, t, E.w_nome + 0.05, E.w_fim - 0.12, 'sobe');
      K.show(T.n1, t, E.t_n1, E.w_fim - 0.12, 'bate');
      K.show(T.n2, t, E.t_n2, E.w_fim - 0.12, 'sobe');
      K.show(T.eco, t, E.d_eco, E.w_fim - 0.12, 'mola');
      K.show(T.fim1, t, E.w_fim + 0.05, null, 'sobe');
      K.show(T.fim2, t, E.w_fim + 0.3, null, 'mola');
      if (t >= E.w_fim) { ctx.save(); ctx.globalAlpha = 0.9; aviao(L.lerp(-100, 1180, L.seg(t, E.w_fim, CUES.duration)), 800, 0, 2); ctx.restore(); }
      legendasRender(t);
      av.render(t);
      prog(t);
    },
  });
})();

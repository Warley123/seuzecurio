// Narrado: astronauta mascote explica por que não dá pra viver na Lua.
// Em cima: o visual de cada tópico. No meio: legenda palavra por palavra. Embaixo: o astronauta falando.
(function () {
  const E = CUES.events;
  const W = K.W, LIME = K.LIME, QUENTE = '#ff7a45', FRIO = '#6fc3ff', CINZA = '#c9c9c9';
  const FALA = window.LIPSYNC.fala;
  let ctx, T = {}, av, prog, legendas = [];
  const CX = 540, CY = 660;
  // blocos (início, fim) de cada tópico
  const B = {
    abre: [0, E.w_ar], ar: [E.w_ar, E.w_temp], temp: [E.w_temp, E.w_dia], dia: [E.w_dia, E.w_grav],
    grav: [E.w_grav, E.w_rad], rad: [E.w_rad, E.w_fim], fim: [E.w_fim, CUES.duration + 1],
  };
  const alfa = (b, t) => L.seg(t, B[b][0], B[b][0] + 0.3) * (1 - L.seg(t, B[b][1] - 0.15, B[b][1] + 0.1));

  function estrelas(t) {
    for (let i = 0; i < 140; i++) {
      const x = L.hash(i * 1.7) * W, y = L.hash(i * 3.1 + 2) * 1900, r = 1 + L.hash(i * 5.3) * 2.6;
      const tw = 0.45 + 0.55 * Math.sin(t * (0.6 + L.hash(i * 7.7) * 1.6) + i);
      ctx.globalAlpha = 0.25 + 0.5 * tw; ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function chao() { // superfície da Lua atrás do astronauta
    const g = ctx.createLinearGradient(0, 1640, 0, 1920);
    g.addColorStop(0, '#8d8d8d'); g.addColorStop(1, '#3a3a3a');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(CX, 2500, 1300, 860, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    for (const [x, y, w] of [[140, 1760, 70], [900, 1720, 90], [330, 1860, 50], [800, 1880, 60]]) {
      ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.28, 0, 0, 7); ctx.fill();
    }
  }
  function lua(cx, cy, r, t, sombra = 0) {
    ctx.save();
    const g = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r);
    g.addColorStop(0, '#f1f1f1'); g.addColorStop(1, '#6d6d6d');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip();
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    const o = t * 0.03;
    for (const [x, y, s] of [[-0.35, -0.2, 0.22], [0.3, 0.25, 0.16], [0.1, -0.45, 0.1], [-0.2, 0.45, 0.13], [0.45, -0.15, 0.09], [-0.6, 0.1, 0.08]]) {
      const xx = ((x + o + 1.2) % 2.4) - 1.2;
      ctx.beginPath(); ctx.arc(cx + xx * r, cy + y * r, s * r, 0, 7); ctx.fill();
    }
    if (sombra) { // lado noturno: metade escura que gira
      ctx.translate(cx, cy); ctx.rotate(sombra);
      ctx.fillStyle = 'rgba(5,8,20,0.86)'; ctx.fillRect(0, -r, r, 2 * r);
    }
    ctx.restore();
  }
  function termometro(x, y, h, frac, cor, a) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = '#262626'; ctx.beginPath(); ctx.roundRect(x - 34, y - h, 68, h, 34); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y + 10, 62, 0, 7); ctx.fill();
    ctx.fillStyle = cor; ctx.beginPath(); ctx.arc(x, y + 10, 46, 0, 7); ctx.fill();
    const hh = (h - 30) * frac;
    ctx.beginPath(); ctx.roundRect(x - 20, y - hh, 40, hh + 10, 20); ctx.fill();
    ctx.restore();
  }
  function relogio(cx, cy, r, frac, cor, a) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.lineWidth = 34; ctx.lineCap = 'round';
    ctx.strokeStyle = '#242424'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
    ctx.strokeStyle = cor; ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.001, Math.min(0.999, frac))); ctx.stroke();
    ctx.fillStyle = '#ddd'; ctx.fillRect(cx - 26, cy - r - 70, 52, 30); ctx.fillRect(cx - 10, cy - r - 44, 20, 24);
    ctx.restore();
  }
  function pulo(cx, base, h, cor, a, t, t0, rotulo) {
    if (a <= 0) return;
    const ph = (((t - t0) % 1.3) + 1.3) % 1.3 / 1.3, y = base - h * 4 * ph * (1 - ph);
    ctx.save(); ctx.globalAlpha = a;
    ctx.strokeStyle = cor; ctx.setLineDash([12, 12]); ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx - 120, base - h); ctx.lineTo(cx + 120, base - h); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = cor; ctx.beginPath(); ctx.arc(cx, y - 38, 38, 0, 7); ctx.fill();
    ctx.fillStyle = '#444'; ctx.fillRect(cx - 130, base, 260, 8);
    ctx.restore();
  }
  function sol(cx, cy, r, t, a) {
    ctx.save(); ctx.globalAlpha = a;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 2.2);
    g.addColorStop(0, 'rgba(255,210,80,0.55)'); g.addColorStop(1, 'rgba(255,150,40,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r * 2.2, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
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
        const s = L.el('span', '', g.el, w.w.replace(/[.,:]$/, '').toUpperCase());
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

  function astronauta(root) {
    av = L.makeAvatar(root, { ...VELHO_OPTS,
      x: CX - 240, y: 1180, scale: 0.8, lipsync: FALA, blinkSeed: 4,
      gestures: [
        { type: 'wave', arm: 'R', at: 0.2, until: 2.7 },
        { type: 'point', arm: 'L', at: E.w_ar + 0.2, until: E.w_temp - 0.3, angle: 150 },
        { type: 'point', arm: 'R', at: E.d_quente - 0.2, until: E.w_dia - 0.3, angle: 150 },
        { type: 'point', arm: 'L', at: E.d_30 - 0.2, until: E.w_grav - 0.3, angle: 150 },
        { type: 'point', arm: 'R', at: E.d_seis - 0.3, until: E.x_ossos - 0.2, angle: 150 },
        { type: 'point', arm: 'L', at: E.d_rad - 0.3, until: E.w_fim - 0.2, angle: 140 },
        { type: 'wave', arm: 'R', at: E.w_fim + 0.3, until: CUES.duration + 1 },
      ],
      look: [{ at: 0, x: 0, y: 0 }, { at: E.w_ar + 0.3, x: -0.4, y: -0.8 }, { at: E.d_15 + 0.3, x: 0, y: 0 },
        { at: E.d_quente, x: 0.4, y: -0.8 }, { at: E.d_frio + 0.6, x: 0, y: 0 }, { at: E.d_30, x: -0.4, y: -0.8 },
        { at: E.t_escuro + 0.5, x: 0, y: 0 }, { at: E.d_seis, x: 0.4, y: -0.8 }, { at: E.x_ossos - 0.4, x: 0, y: 0 },
        { at: E.d_rad, x: -0.4, y: -0.8 }, { at: E.w_fim, x: 0, y: 0 }],
    });
    vestirVelho(av);
  }

  registerScene({
    id: 'v',
    build(root) {
      ctx = K.canvas(root);
      T.tit = K.txt(root, 'POR QUE NÃO DÁ PRA<br><b>VIVER NA LUA?</b>', { y: 200, size: 92, lh: 1.05 });
      T.ar = K.txt(root, '1. <b>SEM AR</b>', { y: 210, size: 100 });
      T.seg = K.txt(root, '0 s', { y: 600, size: 150 });
      T.desm = K.txt(root, 'até desmaiar', { y: 770, size: 50, cls: 'sans', color: '#bbb' });
      T.temp = K.txt(root, '2. <b>TEMPERATURA</b>', { y: 210, size: 100 });
      T.q = K.txt(root, '<span style="color:#ff7a45">+120 °C</span><br><span style="font-size:44px">DE DIA</span>', { x: 40, w: 420, y: 520, size: 86, lh: 1.1 });
      T.f = K.txt(root, '<span style="color:#6fc3ff">-130 °C</span><br><span style="font-size:44px">À NOITE</span>', { x: 620, w: 420, y: 520, size: 86, lh: 1.1 });
      T.dia = K.txt(root, '3. <b>UM DIA LONGUÍSSIMO</b>', { y: 210, size: 84 });
      T.d30 = K.txt(root, '≈ 30 dias<br><span style="font-size:42px">DA TERRA</span>', { y: 330, size: 104, lh: 1.05 });
      T.sol = K.txt(root, '<span style="color:#ffd34d">2 semanas de sol</span>', { y: 965, size: 54 });
      T.esc = K.txt(root, '<span style="color:#6fc3ff">2 semanas no escuro</span>', { y: 1035, size: 54 });
      T.grav = K.txt(root, '4. <b>GRAVIDADE</b>', { y: 210, size: 100 });
      T.seis = K.txt(root, '<b>6x</b> menor', { y: 340, size: 96 });
      T.terra = K.txt(root, 'TERRA', { x: 60, w: 420, y: 960, size: 48, color: '#4aa3ff' });
      T.luaT = K.txt(root, 'LUA', { x: 600, w: 420, y: 960, size: 48, color: CINZA });
      T.ossos = K.txt(root, 'músculos e ossos<br><b>enfraquecem</b>', { y: 560, size: 86, lh: 1.05 });
      T.rad = K.txt(root, '5. <b>RADIAÇÃO</b>', { y: 210, size: 100 });
      T.rad2 = K.txt(root, 'sem atmosfera<br>pra proteger', { x: 60, w: 620, align: 'left', y: 380, size: 64, lh: 1.05, color: '#ffd34d' });
      T.fim1 = K.txt(root, 'MANDA PRA QUEM', { y: 330, size: 92 });
      T.fim2 = K.txt(root, 'QUER MORAR<br><b>NA LUA</b>', { y: 450, size: 130, lh: 1.0 });
      legendasBuild(root);
      astronauta(root);
      prog = K.progresso(root);
    },
    render(tl, t) {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, K.H);
      estrelas(t);
      chao();
      // abertura: Lua grande
      let a = alfa('abre', t);
      if (a > 0) { ctx.globalAlpha = a; lua(CX, CY + 40, 270 * (0.9 + 0.1 * L.ease.outCubic(L.seg(t, 0, 1.5))), t); ctx.globalAlpha = 1; }
      K.show(T.tit, t, E.t_tit, B.abre[1] - 0.15, 'bate');
      // 1. sem ar: cronômetro até 15 s
      a = alfa('ar', t);
      K.show(T.ar, t, B.ar[0] + 0.05, B.ar[1] - 0.15, 'sobe');
      if (a > 0) {
        const s = K.conta(t, E.d_15 - 2.1, 2.1, 0, 15);
        relogio(CX, CY + 20, 250, s / 15, s >= 14.99 ? '#ff5a4d' : LIME, a);
        T.seg.innerHTML = Math.round(s) + ' s';
      }
      K.show(T.seg, t, B.ar[0] + 0.25, B.ar[1] - 0.15, 'mola');
      K.show(T.desm, t, E.d_15, B.ar[1] - 0.15, 'sobe');
      // 2. temperatura
      a = alfa('temp', t);
      K.show(T.temp, t, B.temp[0] + 0.05, B.temp[1] - 0.15, 'sobe');
      termometro(250, 1000, 330, 0.12 + 0.88 * L.ease.outCubic(L.seg(t, E.d_quente, E.d_quente + 0.8)), QUENTE, a);
      termometro(830, 1000, 330, 0.5 - 0.42 * L.ease.outCubic(L.seg(t, E.d_frio, E.d_frio + 0.8)), FRIO, a);
      K.show(T.q, t, E.d_quente, B.temp[1] - 0.15, 'mola');
      K.show(T.f, t, E.d_frio, B.temp[1] - 0.15, 'mola');
      // 3. dia lunar: lua girando com lado da noite
      a = alfa('dia', t);
      if (a > 0) { ctx.globalAlpha = a * 0.9; lua(CX, CY + 110, 170, t, (t - B.dia[0]) * 0.5); ctx.globalAlpha = 1; }
      K.show(T.dia, t, B.dia[0] + 0.05, B.dia[1] - 0.15, 'sobe');
      K.show(T.d30, t, E.d_30, B.dia[1] - 0.15, 'bate');
      K.show(T.sol, t, E.t_sol, B.dia[1] - 0.15, 'mola');
      K.show(T.esc, t, E.t_escuro, B.dia[1] - 0.15, 'mola');
      // 4. gravidade: pulo na Terra x na Lua, depois a força caindo
      a = alfa('grav', t) * (1 - L.seg(t, E.x_ossos - 0.6, E.x_ossos - 0.2));
      K.show(T.grav, t, B.grav[0] + 0.05, B.grav[1] - 0.15, 'sobe');
      K.show(T.seis, t, E.d_seis, E.x_ossos - 0.4, 'bate');
      const g2 = L.ease.outCubic(L.seg(t, E.d_seis, E.d_seis + 0.6));
      pulo(270, 930, 70 * g2, '#4aa3ff', a, t, E.d_seis);
      pulo(810, 930, 400 * g2, CINZA, a, t, E.d_seis);
      K.show(T.terra, t, E.d_seis, E.x_ossos - 0.4, 'sobe');
      K.show(T.luaT, t, E.d_seis, E.x_ossos - 0.4, 'sobe');
      K.show(T.ossos, t, E.x_ossos, B.grav[1] - 0.15, 'mola');
      const ao = L.seg(t, E.x_ossos, E.x_ossos + 0.3) * (1 - L.seg(t, B.grav[1] - 0.15, B.grav[1] + 0.1));
      if (ao > 0) { // barra de força encolhendo
        const f = 1 - 0.55 * L.ease.inOutCubic(L.seg(t, E.x_ossos + 0.3, E.x_ossos + 1.8));
        ctx.save(); ctx.globalAlpha = ao;
        ctx.fillStyle = '#262626'; ctx.beginPath(); ctx.roundRect(190, 820, 700, 60, 30); ctx.fill();
        ctx.fillStyle = f > 0.6 ? LIME : '#ff5a4d'; ctx.beginPath(); ctx.roundRect(190, 820, 700 * f, 60, 30); ctx.fill();
        ctx.restore();
      }
      // 5. radiação: sol e raios batendo direto
      a = alfa('rad', t);
      K.show(T.rad, t, B.rad[0] + 0.05, B.rad[1] - 0.15, 'sobe');
      if (a > 0) {
        sol(870, 470, 110, t, a);
        const r = L.seg(t, E.d_rad - 0.2, E.d_rad + 0.2);
        ctx.save(); ctx.globalAlpha = a * r; ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 8; ctx.lineCap = 'round';
        for (let i = 0; i < 7; i++) {
          const ang = 2.0 + i * 0.1, ph = ((t * 1.6 + i * 0.37) % 1);
          const x0 = 870 + Math.cos(ang) * (140 + ph * 480), y0 = 470 + Math.sin(ang) * (140 + ph * 480);
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + Math.cos(ang) * 90, y0 + Math.sin(ang) * 90); ctx.stroke();
        }
        ctx.restore();
      }
      K.show(T.rad2, t, E.d_rad, B.rad[1] - 0.15, 'mola');
      // fim
      a = alfa('fim', t);
      if (a > 0) { ctx.globalAlpha = a; lua(CX, 900, 150, t); ctx.globalAlpha = 1; }
      K.show(T.fim1, t, B.fim[0] + 0.05, null, 'sobe');
      K.show(T.fim2, t, B.fim[0] + 0.3, null, 'mola');
      legendasRender(t);
      av.render(t);
      prog(t);
    },
  });
})();

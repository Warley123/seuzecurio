// Relato: Ludger Sylbaris sobreviveu à erupção do Monte Pelée (Saint-Pierre, Martinica, 8/5/1902)
// numa solitária de pedra meio enterrada, sem janela, com grade na porta virada para longe do vulcão.
(function () {
  const PEDRA = '#6b6258', PEDRA2 = '#4a433c', TERRA = '#3a2416', LAVA = '#ff6a1a';

  function vulcao(D, x, base, w, h, t, forca = 1) {
    const c = D.ctx; c.save();
    const g = c.createLinearGradient(0, base - h, 0, base);
    g.addColorStop(0, '#5a3a28'); g.addColorStop(1, '#2a1a10');
    c.fillStyle = g; c.beginPath();
    c.moveTo(x - w / 2, base); c.lineTo(x - w * 0.09, base - h); c.lineTo(x + w * 0.09, base - h); c.lineTo(x + w / 2, base); c.closePath(); c.fill();
    // lava escorrendo
    c.strokeStyle = LAVA; c.lineWidth = 9; c.lineCap = 'round'; c.globalAlpha = 0.6 + 0.4 * Math.sin(t * 5);
    c.beginPath(); c.moveTo(x - w * 0.04, base - h); c.quadraticCurveTo(x - w * 0.12, base - h * 0.6, x - w * 0.18, base - h * 0.3); c.stroke();
    c.beginPath(); c.moveTo(x + w * 0.05, base - h); c.quadraticCurveTo(x + w * 0.1, base - h * 0.55, x + w * 0.2, base - h * 0.35); c.stroke();
    c.globalAlpha = 1;
    // fumaça subindo
    for (let i = 0; i < 9; i++) {
      const f = ((t * 0.35 + i / 9) % 1);
      const r = (30 + f * 90) * forca, yy = base - h - f * 330 * forca, xx = x + Math.sin(i * 2.1 + t) * 30 * f;
      c.globalAlpha = (1 - f) * 0.75; c.fillStyle = i % 3 ? '#5c5550' : '#7a6f66';
      c.beginPath(); c.arc(xx, yy, r, 0, 7); c.fill();
    }
    c.restore();
  }

  function casas(D, x0, y, n, queimado) {
    const c = D.ctx; c.save();
    for (let i = 0; i < n; i++) {
      const x = x0 + i * 82, h = 50 + (i * 37 % 40);
      c.fillStyle = queimado ? '#2a2420' : ['#d9c19a', '#c98f6a', '#e3d4b0'][i % 3];
      c.fillRect(x, y - h, 64, h);
      c.fillStyle = queimado ? '#1a1512' : '#a0442c';
      c.beginPath(); c.moveTo(x - 6, y - h); c.lineTo(x + 32, y - h - 30); c.lineTo(x + 70, y - h); c.fill();
    }
    c.restore();
  }

  function nuvem(D, frente, y, t, a = 1) {
    // nuvem ardente rolando da esquerda para a direita até "frente"
    const c = D.ctx; c.save(); c.globalAlpha *= a;
    for (let i = 0; i < 26; i++) {
      const x = frente - (i % 13) * 75 - (i > 12 ? 40 : 0), r = 70 + 30 * Math.sin(i * 1.7 + t * 3);
      const yy = y - (i > 12 ? 90 : 20) + 12 * Math.sin(t * 4 + i);
      const g = c.createRadialGradient(x, yy, 0, x, yy, r);
      g.addColorStop(0, i % 4 ? '#8a6a5a' : '#ff8a3a'); g.addColorStop(1, 'rgba(60,40,30,0)');
      c.fillStyle = g; c.beginPath(); c.arc(x, yy, r, 0, 7); c.fill();
    }
    c.restore();
  }

  function pessoa(D, x, y, s, cor = '#f2d2b0') {
    const c = D.ctx; c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = cor; c.beginPath(); c.arc(0, -70, 18, 0, 7); c.fill();
    c.strokeStyle = cor; c.lineWidth = 12; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, -50); c.lineTo(0, 0); c.moveTo(0, -38); c.lineTo(-26, -14); c.moveTo(0, -38); c.lineTo(26, -14);
    c.moveTo(0, 0); c.lineTo(-18, 40); c.moveTo(0, 0); c.lineTo(18, 40); c.stroke();
    c.restore();
  }

  // cela em corte: metade abaixo do chão (chaoY), paredes grossas, grade na porta do lado direito
  function cela(D, t, o) {
    const c = D.ctx, cx = 540, chaoY = o.chaoY || 700, w = 420, h = 300, esp = o.esp || 46;
    const x0 = cx - w / 2, y0 = chaoY - h * 0.5;
    c.save();
    // terra
    c.fillStyle = TERRA; c.fillRect(60, chaoY, 960, 1090 - chaoY);
    c.fillStyle = '#5a3a22'; for (let i = 0; i < 40; i++) { c.globalAlpha = 0.5; c.beginPath(); c.arc(80 + D.L.hash(i) * 920, chaoY + 20 + D.L.hash(i * 3) * (1050 - chaoY), 5 + D.L.hash(i * 7) * 8, 0, 7); c.fill(); }
    c.globalAlpha = 1;
    // paredes de pedra
    c.fillStyle = PEDRA; c.fillRect(x0 - esp, y0 - esp, w + 2 * esp, h + 2 * esp);
    c.strokeStyle = PEDRA2; c.lineWidth = 4;
    for (let yy = y0 - esp; yy < y0 + h + esp; yy += 34) { c.beginPath(); c.moveTo(x0 - esp, yy); c.lineTo(x0 + w + esp, yy); c.stroke(); }
    // interior
    c.fillStyle = '#17120e'; c.fillRect(x0, y0, w, h);
    // grade na porta (lado direito, longe do vulcão)
    const gy = y0 + 40, gh = 70;
    c.fillStyle = '#17120e'; c.fillRect(x0 + w, gy, esp, gh);
    c.strokeStyle = '#999'; c.lineWidth = 6;
    for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(x0 + w + 6 + k * 11, gy); c.lineTo(x0 + w + 6 + k * 11, gy + gh); c.stroke(); }
    if (o.brilhoGrade) { c.globalAlpha = o.brilhoGrade * (0.6 + 0.4 * Math.sin(t * 6)); c.strokeStyle = D.LIME; c.lineWidth = 8; c.strokeRect(x0 + w - 6, gy - 10, esp + 12, gh + 20); c.globalAlpha = 1; }
    if (o.brilhoParede) { c.globalAlpha = o.brilhoParede * (0.6 + 0.4 * Math.sin(t * 6)); c.strokeStyle = D.LIME; c.lineWidth = 10; c.strokeRect(x0 - esp, y0 - esp, w + 2 * esp, h + 2 * esp); c.globalAlpha = 1; }
    // linha do chão
    c.strokeStyle = '#7a5a3a'; c.lineWidth = 6; c.beginPath(); c.moveTo(60, chaoY); c.lineTo(1020, chaoY); c.stroke();
    // o preso
    if (o.preso !== false) pessoa(D, cx - 40, y0 + h - 45, 1.15, o.queimado ? '#d9a07a' : '#f2d2b0');
    c.restore();
    return { x0, y0, w, h, esp, chaoY };
  }

  function grades(D, a) {
    const c = D.ctx; c.save(); c.globalAlpha *= a; c.strokeStyle = '#bbb'; c.lineWidth = 14;
    for (let i = 0; i < 6; i++) { const x = 330 + i * 84; c.beginPath(); c.moveTo(x, 560); c.lineTo(x, 900); c.stroke(); }
    c.lineWidth = 16; c.beginPath(); c.moveTo(300, 560); c.lineTo(780, 560); c.moveTo(300, 900); c.lineTo(780, 900); c.stroke();
    c.restore();
  }

  window.REEL = {
    fundo: 'quente',
    blocos: [
      { de: 'inicio', ate: 'w_lugar', titulo: 'O VULCÃO QUE<br><b>APAGOU</b> UMA<br>CIDADE', tituloY: 150, tituloTam: 92,
        desenho(D, t) {
          const E = D.E;
          vulcao(D, 540, 1000, 820, 360, t, 0.8);
          casas(D, 130, 1010, 10, false);
          const p = D.ease.outBack(D.seg(t, E.d_preso - 0.1, E.d_preso + 0.4));
          if (p > 0) { D.ctx.save(); D.ctx.fillStyle = 'rgba(0,0,0,0.55)'; D.ctx.globalAlpha = Math.min(1, p); D.ctx.fillRect(0, 450, 1080, 600); D.ctx.restore(); pessoa(D, 540, 840, 2 * Math.min(1, p)); grades(D, Math.min(1, p)); }
        } },
      { de: 'w_lugar', ate: 'w_nuvem', titulo: '<b>SAINT-PIERRE</b><br>MARTINICA, 1902', tituloY: 190, tituloTam: 84,
        textos: [{ html: 'quase<br><b>{n} mil</b><br>mortos', at: 'd_30mil', y: 600, size: 96, lh: 1.0, conta: { de: 'd_30mil', dur: 1.2, a: 0, b: 30 } }],
        desenho(D, t) { vulcao(D, 540, 1040, 600, 180, t, 0.6); casas(D, 130, 1045, 10, t > D.E.d_30mil); } },
      { de: 'w_nuvem', ate: 'w_cela', titulo: 'A <b>NUVEM</b> ARDENTE', tituloY: 200,
        textos: [{ html: '<b>centenas</b><br>de graus', at: 'x_graus', y: 420, size: 92, lh: 1.0, color: '#ff8a3a' }],
        desenho(D, t) {
          const E = D.E, p = D.seg(t, E.w_nuvem + 0.2, E.w_cela - 0.3);
          vulcao(D, 200, 1040, 520, 300, t, 1);
          casas(D, 360, 1045, 8, p > 0.6);
          nuvem(D, 260 + p * 900, 1000, t);
        } },
      { de: 'w_cela', ate: 'w_l1', titulo: 'A <b>SOLITÁRIA</b>', tituloY: 200,
        textos: [{ html: 'cela de <b>pedra</b>, meio enterrada', at: 'd_cela', y: 360, size: 56 }],
        desenho(D, t) { cela(D, t, { chaoY: 720 }); } },
      { de: 'w_l1', ate: 'w_l2', titulo: 'LIÇÃO <b>1</b>', tituloY: 200,
        textos: [{ html: '<b>pedra grossa</b> + terra<br>seguram o calor', at: 'd_l1', y: 340, size: 62, lh: 1.05 }],
        desenho(D, t) {
          const E = D.E;
          const r = cela(D, t, { chaoY: 760, brilhoParede: D.seg(t, E.d_l1 - 0.1, E.d_l1 + 0.3) });
          nuvem(D, 340, 600, t, 0.9);
          // calor batendo e parando na parede
          for (let i = 0; i < 4; i++) { const f = (t * 0.8 + i / 4) % 1; D.seta(120 + f * 160, 560 + i * 40, 150 + f * 160 + 50, 560 + i * 40, '#ff8a3a', 7, 1 - f); }
        } },
      { de: 'w_l2', ate: 'w_resgate', titulo: 'LIÇÃO <b>2</b>', tituloY: 200,
        textos: [{ html: 'sem janela, só uma <b>grade</b><br>virada pro outro lado', at: 'd_l2', y: 330, size: 56, lh: 1.05 },
                 { html: '<b>FICOU VIVO</b>', at: 'd_vivo', y: 1000, size: 76 }],
        desenho(D, t) {
          const E = D.E;
          vulcao(D, 130, 760, 300, 220, t, 0.6);
          cela(D, t, { chaoY: 760, brilhoGrade: D.seg(t, E.d_l2 - 0.1, E.d_l2 + 0.3), queimado: t > E.d_vivo - 1 });
          // vento quente vem da esquerda e passa por cima
          for (let i = 0; i < 3; i++) { const f = (t * 0.7 + i / 3) % 1; D.seta(240 + f * 500, 540 - i * 26, 300 + f * 500, 540 - i * 26, '#ff8a3a', 7, 1 - f); }
        } },
      { de: 'w_resgate', ate: 'w_circo', titulo: '<b>DIAS</b> DEPOIS...', tituloY: 200,
        textos: [{ html: 'cavaram até a cela', at: 'd_resgate', y: 360, size: 64 }],
        desenho(D, t) {
          const E = D.E;
          cela(D, t, { chaoY: 760, queimado: true });
          const p = D.seg(t, E.d_resgate, E.d_resgate + 1.5);
          for (let i = 0; i < 3; i++) pessoa(D, 820 + i * 70, 760 - 40 + Math.sin(t * 6 + i) * 6 * p, 0.9, '#c9a27e');
          const c = D.ctx; c.save(); c.globalAlpha = 0.6 + 0.4 * Math.sin(t * 8);
          c.fillStyle = D.LIME; c.font = 'bold 54px sans-serif'; c.fillText('SOCORRO!', 420, 560 + 6 * Math.sin(t * 9)); c.restore();
        } },
      { de: 'w_circo', ate: 'w_fim', titulo: 'VIROU <b>ATRAÇÃO</b><br>DE CIRCO', tituloY: 170, tituloTam: 88,
        textos: [{ html: '"o homem que sobreviveu<br>ao <b>fim do mundo</b>"', at: 'd_circo', y: 900, size: 54, lh: 1.1 }],
        desenho(D, t) {
          const c = D.ctx; c.save();
          // tenda listrada
          for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#e8e0d0' : '#c8282e'; c.beginPath(); c.moveTo(540, 380); c.lineTo(240 + i * 75, 820); c.lineTo(315 + i * 75, 820); c.closePath(); c.fill(); }
          c.fillStyle = '#c8282e'; c.beginPath(); c.moveTo(540, 340); c.lineTo(560, 380); c.lineTo(540, 380); c.fill();
          c.restore();
          pessoa(D, 540, 800, 1.3, '#d9a07a');
        } },
      { de: 'w_fim', ate: 'fim', titulo: 'CONTRA CALOR<br>E FUMAÇA:<br><b>PAREDE GROSSA</b><br>E POUCA ABERTURA', tituloY: 230, tituloTam: 84,
        desenho(D, t) { cela(D, t, { chaoY: 860, brilhoParede: 1, brilhoGrade: 1 }); } },
    ],
  };
})();

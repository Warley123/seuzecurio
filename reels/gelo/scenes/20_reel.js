// Por que o gelo boia: água congelada ocupa ~9% mais espaço, fica menos densa e flutua; lagos congelam por cima.
(function () {
  function agua(D, y, t, cor = '#0b5c9a', x0 = 110, x1 = 970) {
    const c = D.ctx; c.fillStyle = cor; c.beginPath(); c.moveTo(x0, y);
    for (let x = x0; x <= x1; x += 20) c.lineTo(x, y + 8 * Math.sin(x * 0.03 + t * 3));
    c.lineTo(x1, 1000); c.lineTo(x0, 1000); c.closePath(); c.fill();
  }
  function cubo(D, x, y, s, a = 1) {
    const c = D.ctx; c.save(); c.globalAlpha *= a;
    c.fillStyle = 'rgba(200,238,255,0.92)'; c.strokeStyle = '#ffffff'; c.lineWidth = 6;
    c.beginPath(); c.roundRect(x - s / 2, y - s / 2, s, s, 18); c.fill(); c.stroke(); c.restore();
  }
  window.REEL = {
    fundo: 'mar',
    blocos: [
      { de: 'inicio', ate: 'w_pesado', titulo: 'POR QUE O <b>GELO</b><br>BOIA?', tituloY: 190, tituloTam: 110,
        desenho(D, t) { agua(D, 700, t); cubo(D, 540, 680 + 6 * Math.sin(t * 2.5), 170); } },
      { de: 'w_pesado', ate: 'w_desenho', titulo: 'ESFRIOU, FICA <b>PESADO</b>',
        textos: [{ html: 'a água é <b>esquisita</b>', at: 'd_esquisita', y: 900, size: 70 }],
        desenho(D, t) {
          const E = D.E, k = D.ease.outCubic(D.seg(t, E.d_esquisita - 0.3, E.d_esquisita + 0.6));
          const c = D.ctx;
          for (let i = 0; i < 4; i++) D.circulo(330 + i * 140, 520 + 90 * Math.min(1, D.seg(t, 0.2, 1.8)) + (i % 2) * 30, 50, '#9db4c8');
          c.save(); c.globalAlpha *= k; c.fillStyle = '#ffd34d'; c.font = 'bold 200px sans-serif'; c.textAlign = 'center'; c.fillText('?', 540, 480); c.restore();
        } },
      { de: 'w_desenho', ate: 'w_nove', titulo: 'GELO TEM <b>ESPAÇOS</b>',
        textos: [{ html: 'cheio de <b>vazios</b>', at: 'd_vazios', y: 900, size: 70 }],
        desenho(D, t) {
          const E = D.E, k = D.ease.outCubic(D.seg(t, E.d_vazios - 0.6, E.d_vazios + 0.4));
          const sp = 90 + 70 * k, cx = 540, cy = 640;
          for (let r = -2; r <= 2; r++) for (let q = -2; q <= 2; q++) {
            const x = cx + q * sp + (r % 2) * sp / 2, y = cy + r * sp * 0.9;
            D.circulo(x, y, 30, '#8fd0ff');
          }
        } },
      { de: 'w_nove', ate: 'w_lago', titulo: 'GELO OCUPA <b>MAIS ESPAÇO</b>', tituloTam: 80,
        textos: [{ html: '<b>{n}%</b> a mais', at: 'd_9', y: 880, size: 120, conta: { de: 'd_9', dur: 1.2, a: 0, b: 9 } }],
        desenho(D, t) {
          const c = D.ctx, E = D.E, k = D.ease.outCubic(D.seg(t, E.d_9, E.d_9 + 1.2));
          c.fillStyle = 'rgba(180,220,255,0.35)'; c.strokeStyle = '#cfe8ff'; c.lineWidth = 8;
          c.beginPath(); c.roundRect(240, 400, 260, 380, 24); c.fill(); c.stroke();
          c.beginPath(); c.roundRect(580, 400 - 34 * k, 260, 380 + 34 * k, 24); c.fill(); c.stroke();
          c.fillStyle = '#0b5c9a'; c.fillRect(250, 420, 240, 350);
          c.fillStyle = 'rgba(210,240,255,0.95)'; c.fillRect(590, 420 - 34 * k, 240, 350 + 34 * k);
        } },
      { de: 'w_lago', ate: 'w_fim', titulo: 'NO <b>LAGO</b> CONGELADO', tituloTam: 90,
        textos: [{ html: 'embaixo, água <b>líquida</b>', at: 'd_liquida', y: 900, size: 66 }],
        desenho(D, t) {
          const c = D.ctx;
          agua(D, 560, t, '#0b4d7a', 140, 940);
          c.fillStyle = '#e3f6ff'; c.fillRect(140, 520, 800, 48);
          const k = D.seg(t, D.E.d_liquida - 0.2, D.E.d_liquida + 0.6);
          for (let i = 0; i < 4; i++) {
            const x = 300 + i * 150 + 20 * Math.sin(t * 2 + i), y = 760 + 20 * Math.sin(t * 3 + i * 2);
            c.save(); c.globalAlpha *= k; c.fillStyle = '#ffa24d';
            c.beginPath(); c.ellipse(x, y, 36, 18, 0, 0, 7); c.fill();
            c.beginPath(); c.moveTo(x + 30, y); c.lineTo(x + 58, y - 16); c.lineTo(x + 58, y + 16); c.closePath(); c.fill(); c.restore();
          }
        } },
      { de: 'w_fim', ate: 'fim', titulo: 'MANDA PRA QUEM<br>GOSTA DE <b>GELO NO COPO</b>', tituloY: 360, tituloTam: 76,
        desenho(D, t) { agua(D, 800, t); cubo(D, 540, 780 + 6 * Math.sin(t * 2.5), 150); cubo(D, 700, 790 + 6 * Math.sin(t * 2.1 + 1), 110); } },
    ],
  };
})();

// Luz do Sol leva ~8 min 20 s até a Terra: 150 milhões de km, quase 300 mil km/s.
(function () {
  window.REEL = {
    fundo: 'espaco',
    blocos: [
      { de: 'inicio', ate: 'w_dist', titulo: 'SE O <b>SOL</b> APAGASSE...', tituloY: 200, tituloTam: 100,
        textos: [{ html: 'você só ia ver<br><b>8 minutos</b> depois', at: 'd_8a', y: 860, size: 70, lh: 1.05 }],
        desenho(D, t) { const E = D.E, k = 1 - 0.85 * D.seg(t, 1.2, 2.2); D.sol(540, 600, 120, t, k); } },
      { de: 'w_dist', ate: 'w_luz', titulo: 'A <b>DISTÂNCIA</b>',
        textos: [{ html: '<b>150 milhões</b> de km', at: 'd_150', y: 820, size: 80 }],
        desenho(D, t) {
          const c = D.ctx, E = D.E, k = D.ease.inOutCubic(D.seg(t, D.E.w_dist + 0.3, E.d_150));
          D.sol(170, 600, 80, t); D.terra(910, 600, 50, t);
          c.strokeStyle = '#ffd34d'; c.setLineDash([18, 16]); c.lineWidth = 6; c.beginPath(); c.moveTo(270, 600); c.lineTo(270 + 580 * k, 600); c.stroke(); c.setLineDash([]);
        } },
      { de: 'w_luz', ate: 'w_tempo', titulo: 'A <b>LUZ</b> É RÁPIDA',
        textos: [{ html: '<b>{n}</b> km<br>por segundo', at: 'd_300', y: 800, size: 90, lh: 1.05, conta: { de: 'd_300', dur: 1.3, a: 0, b: 300000 } }],
        desenho(D, t) {
          const c = D.ctx;
          for (let i = 0; i < 5; i++) { const x = ((t * 1400 + i * 260) % 1300) - 150; D.seta(x - 220, 450 + i * 60, x, 450 + i * 60, '#ffe680', 8, 0.8); }
        } },
      { de: 'w_tempo', ate: 'w_agora', titulo: 'MESMO ASSIM...',
        textos: [{ html: '<b>8 min 20 s</b>', at: 'd_8', y: 600, size: 118 }],
        desenho(D, t) {
          const E = D.E, k = D.seg(t, E.w_tempo + 0.3, E.d_8 + 0.3);
          D.relogio(540, 665, 350, k, D.LIME);
        } },
      { de: 'w_agora', ate: 'w_fim', titulo: 'A LUZ QUE BATE EM VOCÊ<br>SAIU DE LÁ HÁ <b>8 MINUTOS</b>', tituloY: 190, tituloTam: 76,
        desenho(D, t) {
          const E = D.E, u = ((t - E.w_agora) % 2.2) / 2.2;
          D.sol(170, 650, 80, t); D.terra(910, 650, 50, t);
          D.circulo(D.lerp(270, 860, u), 650, 16, '#fff3b0');
        } },
      { de: 'w_fim', ate: 'fim', titulo: 'MANDA PRA ALGUÉM<br>QUE PRECISA <b>SABER</b>', tituloY: 360, tituloTam: 100,
        desenho(D, t) { D.sol(540, 860, 90, t); } },
    ],
  };
})();

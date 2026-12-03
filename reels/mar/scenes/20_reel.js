// Por que o mar é salgado: chuva dissolve sal das rochas, rios levam ao mar, água evapora e o sal fica; ~35 g por litro.
(function () {
  function mar(D, y, t, cor = '#0b5c9a') {
    const c = D.ctx; c.fillStyle = cor; c.beginPath(); c.moveTo(110, y);
    for (let x = 110; x <= 970; x += 20) c.lineTo(x, y + 10 * Math.sin(x * 0.03 + t * 3));
    c.lineTo(970, 1000); c.lineTo(110, 1000); c.closePath(); c.fill();
  }
  function rocha(D, x, y, s) {
    const c = D.ctx; c.fillStyle = '#6b6258'; c.beginPath(); c.moveTo(x - 140 * s, y); c.lineTo(x - 60 * s, y - 150 * s);
    c.lineTo(x + 30 * s, y - 110 * s); c.lineTo(x + 140 * s, y); c.closePath(); c.fill();
  }
  window.REEL = {
    fundo: 'mar',
    blocos: [
      { de: 'inicio', ate: 'w_chuva', titulo: 'POR QUE O <b>MAR</b><br>É SALGADO?', tituloY: 190, tituloTam: 110,
        desenho(D, t) { mar(D, 640, t); D.circulo(800, 520, 60, '#ffd34d'); } },
      { de: 'w_chuva', ate: 'w_rio', titulo: 'A <b>CHUVA</b> NAS ROCHAS',
        textos: [{ html: 'dissolve um pouco de <b>sal</b>', at: 'd_sal', y: 900, size: 60 }],
        desenho(D, t) {
          const c = D.ctx, E = D.E;
          rocha(D, 540, 820, 1.6);
          for (let i = 0; i < 24; i++) { const x = 180 + D.L.hash(i * 2.7) * 720, y = 340 + ((t * 500 + i * 61) % 420); D.gota(x, y, 0.35, '#7cc4ff'); }
          const k = D.seg(t, E.d_sal - 0.5, E.d_sal + 0.5);
          for (let i = 0; i < 14; i++) D.circulo(420 + i * 18, 810 - (i % 3) * 14, 7, '#ffffff', k);
        } },
      { de: 'w_rio', ate: 'w_tempo', titulo: 'O <b>RIO</b> LEVA PRO MAR',
        textos: [{ html: 'a água <b>evapora</b>,<br>o sal fica', at: 'd_evapora', y: 880, size: 66, lh: 1.05 }],
        desenho(D, t) {
          const c = D.ctx, E = D.E;
          c.strokeStyle = '#4aa3ff'; c.lineWidth = 46; c.lineCap = 'round';
          c.beginPath(); c.moveTo(130, 420); c.bezierCurveTo(380, 430, 300, 640, 560, 660); c.stroke();
          mar(D, 650, t);
          for (let i = 0; i < 10; i++) { const u = ((t * 0.5 + i * 0.1) % 1); D.circulo(D.lerp(140, 560, u), D.lerp(420, 660, u) + 10 * Math.sin(u * 9), 7, '#fff'); }
          const k = D.seg(t, E.d_evapora - 0.4, E.d_evapora + 0.4);
          for (let i = 0; i < 12; i++) { const u = ((t * 0.6 + i * 0.083) % 1); D.circulo(620 + (i % 6) * 55, 640 - u * 260, 10 * (1 - u), 'rgba(220,240,255,0.8)', k); }
        } },
      { de: 'w_tempo', ate: 'w_litro', titulo: 'HÁ <b>MILHÕES</b> DE ANOS',
        textos: [{ html: 'o sal foi<br><b>se acumulando</b>', at: 'd_milhoes', y: 330, size: 70, lh: 1.05 }],
        desenho(D, t) {
          const E = D.E, k = D.ease.outCubic(D.seg(t, E.d_milhoes, E.w_litro - 0.3));
          mar(D, 560, t, '#0b4d7a');
          for (let i = 0; i < Math.floor(20 + 160 * k); i++) D.circulo(140 + D.L.hash(i * 1.3) * 800, 600 + D.L.hash(i * 4.1) * 380, 7, '#ffffff', 0.85);
        } },
      { de: 'w_litro', ate: 'w_fim', titulo: 'EM <b>1 LITRO</b> DE ÁGUA DO MAR', tituloTam: 66,
        textos: [{ html: '<b>{n} g</b> de sal', at: 'd_35', y: 840, size: 110, conta: { de: 'd_35', dur: 1.2, a: 0, b: 35 } }],
        desenho(D, t) {
          const c = D.ctx, E = D.E;
          c.fillStyle = 'rgba(180,220,255,0.18)'; c.strokeStyle = '#cfe8ff'; c.lineWidth = 8;
          c.beginPath(); c.roundRect(300, 380, 200, 400, 30); c.fill(); c.stroke();
          c.fillStyle = '#0b5c9a'; c.beginPath(); c.roundRect(308, 470, 184, 302, 24); c.fill();
          const k = D.ease.outCubic(D.seg(t, E.d_35, E.d_35 + 1.2));
          c.fillStyle = '#fff'; c.beginPath(); c.moveTo(600, 780); c.lineTo(600 + 180 * k, 780); c.lineTo(600 + 90 * k, 780 - 150 * k); c.closePath(); c.fill();
        } },
      { de: 'w_fim', ate: 'fim', titulo: 'MANDA PRA QUEM<br>JÁ ENGOLIU <b>ÁGUA DO MAR</b>', tituloY: 360, tituloTam: 76,
        desenho(D, t) { mar(D, 820, t); } },
    ],
  };
})();

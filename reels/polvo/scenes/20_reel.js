// Polvo: 3 corações (2 levam sangue às brânquias, 1 ao corpo); sangue azul (cobre); coração do corpo para ao nadar.
(function () {
  function polvo(D, x, y, s, t, cor) {
    const c = D.ctx; c.save(); c.translate(x, y); c.scale(s, s); cor = cor || '#e0735f';
    c.strokeStyle = cor; c.lineWidth = 34; c.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const bx = -110 + i * 31; c.beginPath(); c.moveTo(bx, 60);
      for (let k = 1; k <= 6; k++) c.lineTo(bx * (1 + k * 0.12) + 18 * Math.sin(t * 2 + i + k), 60 + k * 36);
      c.stroke();
    }
    c.fillStyle = cor; c.beginPath(); c.ellipse(0, -30, 130, 150, 0, 0, 7); c.fill();
    c.fillStyle = '#fff'; for (const ex of [-45, 45]) { c.beginPath(); c.arc(ex, 10, 28, 0, 7); c.fill(); }
    c.fillStyle = '#111'; for (const ex of [-45, 45]) { c.beginPath(); c.arc(ex, 14, 13, 0, 7); c.fill(); }
    c.restore();
  }
  const bate = (t, k) => 1 + 0.15 * Math.sin(t * 8 + k);
  window.REEL = {
    fundo: 'mar',
    blocos: [
      { de: 'inicio', ate: 'w_dois', titulo: 'POR QUE O <b>POLVO</b><br>TEM 3 CORAÇÕES?', tituloY: 190, tituloTam: 90,
        desenho(D, t) { polvo(D, 540, 620, 1.3, t); } },
      { de: 'w_dois', ate: 'w_um', titulo: '<b>DOIS</b> PARA AS BRÂNQUIAS', tituloTam: 80,
        textos: [{ html: '2 corações<br>levam sangue às <b>brânquias</b>', at: 'd_dois', y: 920, size: 62, lh: 1.1 }],
        desenho(D, t) { polvo(D, 540, 600, 1.1, t); D.coracao(400, 560, 1.4 * bate(t, 0), '#ff4d6d'); D.coracao(680, 560, 1.4 * bate(t, 1), '#ff4d6d'); } },
      { de: 'w_um', ate: 'w_azul', titulo: '<b>UM</b> PARA O CORPO', tituloTam: 90,
        textos: [{ html: '1 coração<br>leva sangue ao <b>corpo</b>', at: 'd_terceiro', y: 920, size: 62, lh: 1.1 }],
        desenho(D, t) { polvo(D, 540, 600, 1.1, t); D.coracao(540, 580, 1.8 * bate(t, 2), '#ff4d6d'); } },
      { de: 'w_azul', ate: 'w_nada', titulo: 'SANGUE <b>AZUL</b>', tituloTam: 110,
        textos: [{ html: 'o <b>cobre</b> carrega o oxigênio', at: 'd_azul', y: 940, size: 62 }],
        desenho(D, t) { const k = D.seg(t, D.E.d_azul - 0.3, D.E.d_azul + 0.6); D.gota(540, 560, 4 + 0.2 * Math.sin(t * 3), '#3fa0ff', 0.4 + 0.6 * k); } },
      { de: 'w_nada', ate: 'w_fim', titulo: 'NADAR <b>CANSA</b>', tituloTam: 110,
        textos: [{ html: 'nadando, o coração do corpo <b>para</b>', at: 'x_para', y: 960, size: 56 }],
        desenho(D, t) { polvo(D, 540, 600, 1.0, t); const k = D.seg(t, D.E.x_para, D.E.x_para + 0.4); D.coracao(540, 580, 1.6 * (k > 0 ? 1 : bate(t, 3)), k > 0 ? '#666' : '#ff4d6d'); } },
      { de: 'w_fim', ate: 'fim', titulo: 'MANDA PRA QUEM GOSTA<br>DE BICHO DO <b>MAR</b>', tituloY: 360, tituloTam: 80,
        desenho(D, t) { polvo(D, 540, 680, 1.2, t); } },
    ],
  };
})();

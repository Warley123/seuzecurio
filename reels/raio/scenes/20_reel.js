// Raio antes do trovão: luz ~300 mil km/s, som ~340 m/s; a cada 3 s de atraso, ~1 km de distância.
(function () {
  function raio(D, x, y, s, a = 1) {
    const c = D.ctx; c.save(); c.globalAlpha *= a; c.fillStyle = '#ffe14d'; c.strokeStyle = '#fff6b0'; c.lineWidth = 6;
    c.beginPath(); c.moveTo(x + 40 * s, y - 150 * s); c.lineTo(x - 50 * s, y + 20 * s); c.lineTo(x, y + 20 * s);
    c.lineTo(x - 40 * s, y + 150 * s); c.lineTo(x + 60 * s, y - 40 * s); c.lineTo(x + 10 * s, y - 40 * s); c.closePath(); c.fill(); c.stroke(); c.restore();
  }
  function nuvem(D, x, y, s) {
    for (const [dx, dy, r] of [[-90, 0, 60], [-30, -40, 75], [50, -25, 65], [100, 10, 50], [0, 20, 70]]) D.circulo(x + dx * s, y + dy * s, r * s, '#59627a');
  }
  window.REEL = {
    fundo: 'noite',
    blocos: [
      { de: 'inicio', ate: 'w_junto', titulo: 'RAIO <b>ANTES</b><br>DO TROVÃO?', tituloY: 190, tituloTam: 104,
        desenho(D, t) { nuvem(D, 540, 470, 1.6); raio(D, 540, 790, 1.4, (Math.sin(t * 9) > -0.3) ? 1 : 0.3); } },
      { de: 'w_junto', ate: 'w_luz', titulo: 'ACONTECEM <b>JUNTOS</b>',
        textos: [{ html: 'no <b>mesmo instante</b>', at: 'd_junto', y: 900, size: 70 }],
        desenho(D, t) { nuvem(D, 540, 450, 1.3); raio(D, 540, 740, 1.2); } },
      { de: 'w_luz', ate: 'w_som', titulo: 'A <b>LUZ</b> É RÁPIDA',
        textos: [{ html: '<b>{n}</b> km por segundo', at: 'd_300', y: 840, size: 78, conta: { de: 'd_300', dur: 1.3, a: 0, b: 300000 } }],
        desenho(D, t) { for (let i = 0; i < 5; i++) { const x = ((t * 1500 + i * 260) % 1300) - 150; D.seta(x - 220, 450 + i * 60, x, 450 + i * 60, '#fff3a0', 8, 0.85); } } },
      { de: 'w_som', ate: 'w_dica', titulo: 'O <b>SOM</b> É LENTO',
        textos: [{ html: '<b>{n}</b> metros por segundo', at: 'd_340', y: 840, size: 70, conta: { de: 'd_340', dur: 1.2, a: 0, b: 340 } }],
        desenho(D, t) { const c = D.ctx; for (let i = 0; i < 4; i++) { const u = ((t * 0.5 + i * 0.25) % 1); c.strokeStyle = '#8fd0ff'; c.globalAlpha = 1 - u; c.lineWidth = 8; c.beginPath(); c.arc(240, 620, 40 + u * 480, -0.9, 0.9); c.stroke(); } c.globalAlpha = 1; } },
      { de: 'w_dica', ate: 'w_fim', titulo: 'DICA: <b>CONTE</b> OS SEGUNDOS', tituloTam: 84,
        textos: [{ html: '<b>3 segundos</b> = 1 km', at: 'd_3s', y: 880, size: 84 }],
        desenho(D, t) { const E = D.E; D.relogio(540, 580, 190, D.seg(t, E.w_dica + 0.3, E.d_3s + 2), D.LIME); raio(D, 540, 580, 0.7, 0.9); } },
      { de: 'w_fim', ate: 'fim', titulo: 'MANDA PRA QUEM TEM<br>MEDO DE <b>TROVÃO</b>', tituloY: 360, tituloTam: 90,
        desenho(D, t) { nuvem(D, 540, 800, 1.4); raio(D, 540, 1000, 0.6, (Math.sin(t * 7) > 0) ? 1 : 0.4); } },
    ],
  };
})();

// Sono: adulto dorme 7 a 9 h (~1/3 do dia); em 80 anos, mais de 25 anos dormindo.
(function () {
  function lua(D, x, y, r) { D.circulo(x, y, r, '#fff3b0'); D.circulo(x + r * 0.45, y - r * 0.2, r * 0.9, '#0d1230'); }
  function zzz(D, t, x, y) { const c = D.ctx; c.fillStyle = '#fff'; c.font = 'bold 90px sans-serif'; c.textAlign = 'center';
    for (let i = 0; i < 3; i++) { const u = ((t * 0.4 + i / 3) % 1); c.globalAlpha = Math.sin(u * Math.PI); c.fillText('Z', x + i * 50 + u * 30, y - u * 180 - i * 20); } c.globalAlpha = 1; }
  window.REEL = {
    fundo: 'noite',
    blocos: [
      { de: 'inicio', ate: 'w_noite', titulo: 'QUANTO DA VIDA<br>VOCÊ <b>DORME</b>?', tituloY: 190, tituloTam: 100,
        desenho(D, t) { lua(D, 540, 560, 150); zzz(D, t, 700, 800); } },
      { de: 'w_noite', ate: 'w_terco', titulo: 'POR <b>NOITE</b>',
        textos: [{ html: '<b>7 a 9</b> horas', at: 'd_7a9', y: 860, size: 110 }],
        desenho(D, t) { lua(D, 540, 560, 130); D.relogio(540, 560, 230, D.seg(t, D.E.w_noite + 0.3, D.E.d_7a9 + 1.5) * 0.33, '#8fd0ff'); } },
      { de: 'w_terco', ate: 'w_vida', titulo: 'UM <b>TERÇO</b> DO DIA',
        textos: [{ html: '<b>1/3</b> do dia', at: 'd_terco', y: 860, size: 110 }],
        desenho(D, t) { D.relogio(540, 560, 220, 0.333 * D.ease.outCubic(D.seg(t, D.E.w_terco + 0.2, D.E.d_terco + 0.8)), '#8fd0ff'); } },
      { de: 'w_vida', ate: 'w_nao', titulo: 'EM <b>80 ANOS</b>',
        textos: [{ html: 'mais de <b>25 anos</b><br>dormindo', at: 'd_25', y: 800, size: 90, lh: 1.05 }],
        desenho(D, t) { const k = D.seg(t, D.E.w_vida + 0.3, D.E.d_25 + 1); D.barra(140, 560, 800, 70, 0.333 * k, '#8fd0ff'); } },
      { de: 'w_nao', ate: 'w_fim', titulo: 'NÃO É TEMPO <b>PERDIDO</b>', tituloTam: 90,
        textos: [{ html: 'o corpo <b>se recupera</b><br>e o cérebro <b>guarda</b> o que aprendeu', at: 'w_nao', y: 860, size: 58, lh: 1.1 }],
        desenho(D, t) { lua(D, 540, 560, 140); zzz(D, t, 700, 760); } },
      { de: 'w_fim', ate: 'fim', titulo: 'MANDA PRA QUEM<br>VIVE COM <b>SONO</b>', tituloY: 360, tituloTam: 100,
        desenho(D, t) { lua(D, 540, 800, 130); zzz(D, t, 700, 1000); } },
    ],
  };
})();

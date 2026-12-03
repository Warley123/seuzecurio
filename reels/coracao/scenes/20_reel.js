// Batidas do coração: ~70 por minuto em repouso, 4.200 por hora, ~100 mil por dia, mais de 2,5 bilhões na vida.
(function () {
  function bate(D, t, x, y, s) {
    const f = (t * 70 / 60) % 1, p = f < 0.12 ? Math.sin(f / 0.12 * Math.PI) : 0;
    D.coracao(x, y, s * (1 + 0.12 * p), '#ff3b5c');
  }
  window.REEL = {
    fundo: 'noite',
    blocos: [
      { de: 'inicio', ate: 'w_rep', titulo: 'QUANTAS VEZES SEU<br><b>CORAÇÃO</b> BATE<br>NUM DIA?', tituloY: 170, tituloTam: 92,
        desenho(D, t) { bate(D, t, 540, 760, 3.4); } },
      { de: 'w_rep', ate: 'w_hora', titulo: 'EM <b>REPOUSO</b>',
        textos: [{ html: '<b>{n}</b> por minuto', at: 'd_70', y: 860, size: 90, conta: { de: 'd_70', dur: 1, a: 0, b: 70 } }],
        desenho(D, t) {
          bate(D, t, 540, 600, 2.6);
          const c = D.ctx; c.strokeStyle = D.LIME; c.lineWidth = 6; c.beginPath();
          for (let x = 110; x <= 970; x += 5) { const f = ((x / 860 * 3 + t * 70 / 60) % 1); const y = 800 + (f > 0.45 && f < 0.5 ? -90 : f > 0.5 && f < 0.55 ? 60 : 0); x === 110 ? c.moveTo(x, y) : c.lineTo(x, y); }
          c.stroke();
        } },
      { de: 'w_hora', ate: 'w_dia', titulo: 'EM <b>1 HORA</b>',
        textos: [{ html: '<b>{n}</b> vezes', at: 'd_4mil', y: 820, size: 100, conta: { de: 'd_4mil', dur: 1, a: 0, b: 4200 } }],
        desenho(D, t) { const E = D.E; D.relogio(540, 560, 170, D.seg(t, E.w_hora + 0.2, E.w_dia), '#ff3b5c'); bate(D, t, 540, 580, 1.2); } },
      { de: 'w_dia', ate: 'w_vida', titulo: 'EM <b>1 DIA</b>',
        textos: [{ html: '<b>{n}</b>', at: 'd_100mil', y: 760, size: 140, conta: { de: 'd_100mil', dur: 1.6, a: 0, b: 100000 } },
                 { html: 'batidas, sem você pedir', at: 'd_100mil', y: 920, size: 54 }],
        desenho(D, t) { for (let i = 0; i < 9; i++) bate(D, t + i * 0.07, 180 + i * 90, 520, 0.7); } },
      { de: 'w_vida', ate: 'w_fim', titulo: 'NUMA <b>VIDA</b> INTEIRA',
        textos: [{ html: 'mais de<br><b>2,5 bilhões</b>', at: 'd_2bi', y: 700, size: 110, lh: 1.0 }],
        desenho(D, t) { bate(D, t, 540, 520, 1.6); } },
      { de: 'w_fim', ate: 'fim', titulo: 'MANDA PRA QUEM FAZ<br>SEU CORAÇÃO BATER<br><b>MAIS RÁPIDO</b>', tituloY: 300, tituloTam: 86,
        desenho(D, t) { const f = (t * 150 / 60) % 1; D.coracao(540, 880, 2 * (1 + 0.15 * (f < 0.15 ? Math.sin(f / 0.15 * Math.PI) : 0)), '#ff3b5c'); } },
    ],
  };
})();

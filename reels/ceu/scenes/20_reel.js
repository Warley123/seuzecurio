// Por que o céu é azul: luz branca = todas as cores; o azul se espalha mais no ar; no fim da tarde sobra laranja.
(function () {
  const ARCO = ['#ff3b3b', '#ff8a2b', '#ffd83b', '#4fd46a', '#3bb0ff', '#3b5bff', '#8a3bff'];
  window.REEL = {
    fundo: 'noite',
    blocos: [
      { de: 'inicio', ate: 'w_luz', titulo: 'POR QUE O <b>CÉU</b><br>É AZUL?', tituloY: 190, tituloTam: 110,
        desenho(D, t) {
          const c = D.ctx, g = c.createLinearGradient(0, 470, 0, 1000);
          g.addColorStop(0, '#2b78c4'); g.addColorStop(1, '#9fd0ff');
          c.fillStyle = g; c.beginPath(); c.roundRect(110, 470, 860, 540, 40); c.fill();
          D.sol(760, 640, 70, t);
        } },
      { de: 'w_luz', ate: 'w_ar', titulo: 'LUZ <b>BRANCA</b>',
        textos: [{ html: '= todas as cores', at: 'd_cores', y: 900, size: 64 }],
        desenho(D, t) {
          const c = D.ctx, E = D.E, s = D.ease.inOutCubic(D.seg(t, E.w_luz + 0.2, E.w_luz + 1)), u = D.ease.outCubic(D.seg(t, E.d_cores - 0.3, E.d_cores + 0.6));
          c.fillStyle = '#fff'; c.beginPath(); c.roundRect(60, 600, 420 * s, 40, 20); c.fill();
          c.fillStyle = 'rgba(255,255,255,0.18)'; c.beginPath(); c.moveTo(480, 520); c.lineTo(600, 740); c.lineTo(360, 740); c.closePath(); c.fill();
          ARCO.forEach((cor, i) => {
            c.strokeStyle = cor; c.lineWidth = 16; c.lineCap = 'round'; c.globalAlpha = u * c.globalAlpha;
            c.beginPath(); c.moveTo(500, 630); c.lineTo(500 + 480 * u, 520 + i * 36 * u + 110 * (1 - u)); c.stroke();
            c.globalAlpha = 1;
          });
        } },
      { de: 'w_ar', ate: 'w_ceu', titulo: 'ENTRANDO NO <b>AR</b>',
        textos: [{ html: 'o <span style="color:#3bb0ff">azul</span> se espalha<br>pra todo lado', at: 'd_espalha', y: 880, size: 66, lh: 1.05 }],
        desenho(D, t) {
          const c = D.ctx, E = D.E, k = D.seg(t, E.d_espalha - 1.2, E.d_espalha);
          for (let i = 0; i < 26; i++) D.circulo(140 + D.L.hash(i * 3.3) * 800, 380 + D.L.hash(i * 7.1) * 440, 12, '#8a93a6');
          ['#ff3b3b', '#ffd83b', '#4fd46a'].forEach((cor, i) => {
            const x = ((t * 420 + i * 300) % 1100) - 60;
            D.seta(x - 160, 470 + i * 140, x, 470 + i * 140, cor, 10);
          });
          for (let i = 0; i < 26; i++) {
            const x = 140 + D.L.hash(i * 3.3) * 800, y = 380 + D.L.hash(i * 7.1) * 440, an = D.L.hash(i * 9.9) * 6.28;
            const r = 30 + ((t * 120 + i * 17) % 90);
            if (k > 0) D.seta(x, y, x + Math.cos(an) * r, y + Math.sin(an) * r, '#3bb0ff', 6, k);
          }
        } },
      { de: 'w_ceu', ate: 'w_tarde', titulo: 'POR ISSO O CÉU<br>FICA <b>AZUL</b>', tituloY: 180,
        desenho(D, t) {
          const c = D.ctx, E = D.E, k = D.ease.outCubic(D.seg(t, E.w_ceu + 0.3, E.d_azul + 0.4));
          const g = c.createLinearGradient(0, 400, 0, 1000);
          g.addColorStop(0, `rgba(30,100,200,${k})`); g.addColorStop(1, `rgba(150,205,255,${k})`);
          c.fillStyle = g; c.beginPath(); c.roundRect(110, 400, 860, 600, 40); c.fill();
          D.sol(820, 520, 55, t);
          for (let i = 0; i < 8; i++) { const an = 3.6 + i * 0.12; D.seta(540, 980, 540 + Math.cos(an) * -1 * 0 + Math.cos(an) * 330, 980 + Math.sin(an) * 330, '#bfe3ff', 6, 0.5); }
        } },
      { de: 'w_tarde', ate: 'w_fim', titulo: 'E NO <b>FIM DA TARDE?</b>',
        textos: [{ html: 'o azul se perde<br>e sobra <span style="color:#ff8a2b">laranja</span> e <span style="color:#ff3b3b">vermelho</span>', at: 'd_laranja', y: 880, size: 60, lh: 1.08 }],
        desenho(D, t) {
          const c = D.ctx, E = D.E, k = D.ease.inOutCubic(D.seg(t, E.w_tarde + 0.3, E.d_laranja));
          const g = c.createLinearGradient(0, 360, 0, 820);
          g.addColorStop(0, D.lerp(0, 1, k) > 0.5 ? '#3a1d5c' : '#1e64c8'); g.addColorStop(1, k > 0.5 ? '#ff7a2b' : '#96cdff');
          c.fillStyle = g; c.beginPath(); c.roundRect(110, 360, 860, 460, 40); c.fill();
          D.sol(D.lerp(760, 300, k), D.lerp(470, 740, k), 60, t);
          c.fillStyle = '#1b1b1b'; c.beginPath(); c.roundRect(110, 760, 860, 60, [0, 0, 40, 40]); c.fill();
        } },
      { de: 'w_fim', ate: 'fim', titulo: 'MANDA PRA QUEM<br>SEMPRE QUIS <b>SABER</b>', tituloY: 360, tituloTam: 104,
        desenho(D, t) { D.sol(540, 860, 80, t); } },
    ],
  };
})();

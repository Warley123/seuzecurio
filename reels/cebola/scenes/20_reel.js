// Por que a cebola faz chorar: cortar rompe as células, o gás sobe, irrita os olhos, lágrimas lavam; gelada e faca afiada ajudam.
(function () {
  function cebola(D, x, y, s, cut) {
    const c = D.ctx; c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = '#e8a5c8'; c.strokeStyle = '#a24d86'; c.lineWidth = 6;
    c.beginPath(); c.ellipse(0, 0, 150, 130, 0, 0, 7); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-20, -125); c.quadraticCurveTo(0, -210, 30, -125); c.fill(); c.stroke();
    c.strokeStyle = '#c777a8'; c.lineWidth = 5;
    for (const k of [-80, -35, 35, 80]) { c.beginPath(); c.ellipse(k * 0.3, 0, Math.abs(k) * 0.9 + 30, 125, 0, 1.2, 5.08); c.stroke(); }
    if (cut) { c.strokeStyle = '#fff'; c.lineWidth = 8; c.beginPath(); c.moveTo(-150, 0); c.lineTo(150, 0); c.stroke(); }
    c.restore();
  }
  function gas(D, x, y, t, n, a) {
    for (let i = 0; i < n; i++) {
      const p = ((t * 0.5 + i / n) % 1), gx = x + 70 * Math.sin(p * 6 + i * 2), gy = y - p * 420;
      D.circulo(gx, gy, 24 + 22 * p, '#d8f27a', a * (1 - p) * 0.8);
    }
  }
  function olho(D, x, y, fechado, t, lagrimas) {
    const c = D.ctx; c.save();
    c.fillStyle = '#fff'; c.strokeStyle = '#333'; c.lineWidth = 8;
    c.beginPath(); c.ellipse(x, y, 190, 110 * (1 - 0.6 * fechado), 0, 0, 7); c.fill(); c.stroke();
    D.circulo(x, y, 70 * (1 - 0.6 * fechado), '#6b3e1e'); D.circulo(x, y, 30 * (1 - 0.6 * fechado), '#111');
    if (lagrimas > 0) for (let i = 0; i < 4; i++) {
      const p = ((t * 0.8 + i * 0.25) % 1) * lagrimas, lx = x - 90 + i * 60;
      c.fillStyle = 'rgba(120,200,255,0.9)'; c.beginPath(); c.ellipse(lx, y + 100 + p * 300, 16, 26, 0, 0, 7); c.fill();
    }
    c.restore();
  }
  window.REEL = {
    fundo: 'quente',
    blocos: [
      { de: 'inicio', ate: 'w_celulas', titulo: 'POR QUE A <b>CEBOLA</b><br>FAZ CHORAR?', tituloY: 190, tituloTam: 100,
        desenho(D, t) { cebola(D, 540, 700 + 8 * Math.sin(t * 2.5), 1.5, false); } },
      { de: 'w_celulas', ate: 'w_gas', titulo: 'CORTOU, <b>ROMPEU</b>', tituloTam: 100,
        textos: [{ html: 'as células <b>se rompem</b>', at: 'd_rompem', y: 920, size: 66 }],
        desenho(D, t) {
          const c = D.ctx, k = D.ease.outCubic(D.seg(t, D.E.d_rompem - 0.3, D.E.d_rompem + 0.8));
          for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) {
            const x = 270 + q * 180 + (q < 2 ? -k * 30 : k * 30), y = 430 + r * 170;
            c.fillStyle = '#e8a5c8'; c.strokeStyle = '#a24d86'; c.lineWidth = 6;
            c.beginPath(); c.roundRect(x - 70, y - 60, 140, 120, 20); c.fill(); c.stroke();
            D.circulo(x, y, 18, k > 0.2 ? '#d8f27a' : '#7fb8ff');
          }
        } },
      { de: 'w_gas', ate: 'w_olhos', titulo: 'SOLTA UM <b>GÁS</b>', tituloTam: 110,
        textos: [{ html: 'o gás <b>sobe</b> até os olhos', at: 'd_gas', y: 940, size: 62 }],
        desenho(D, t) {
          const k = D.seg(t, D.E.d_gas - 0.3, D.E.d_gas + 0.5);
          cebola(D, 540, 800, 1.1, false); gas(D, 540, 700, t, 7, k);
        } },
      { de: 'w_olhos', ate: 'w_dica', titulo: 'OLHOS <b>ARDEM</b>', tituloTam: 110,
        textos: [{ html: 'lágrimas <b>lavam</b> o gás', at: 'd_lavar', y: 960, size: 66 }],
        desenho(D, t) {
          const k = D.seg(t, D.E.d_lavar - 0.3, D.E.d_lavar + 0.8);
          olho(D, 540, 520, 0.6 * D.seg(t, 0.3, 1.2), t, k);
        } },
      { de: 'w_dica', ate: 'w_fim', titulo: 'MENOS <b>GÁS</b>', tituloTam: 110,
        textos: [{ html: 'cebola <b>gelada</b> + faca <b>afiada</b>', at: 'd_gelada', y: 940, size: 56 }],
        desenho(D, t) {
          const c = D.ctx, k = D.seg(t, D.E.d_gelada - 0.3, D.E.d_gelada + 0.6);
          cebola(D, 420, 700, 1.0, false);
          c.save(); c.globalAlpha *= k; c.fillStyle = 'rgba(200,238,255,0.9)'; c.strokeStyle = '#fff'; c.lineWidth = 5;
          c.beginPath(); c.roundRect(640, 480, 120, 120, 14); c.fill(); c.stroke();
          c.fillStyle = '#cfd8e0'; c.beginPath(); c.moveTo(640, 760); c.lineTo(900, 700); c.lineTo(900, 740); c.lineTo(640, 800); c.closePath(); c.fill();
          c.fillStyle = '#6b3e1e'; c.fillRect(900, 700, 90, 40); c.restore();
        } },
      { de: 'w_fim', ate: 'fim', titulo: 'MANDA PRA QUEM<br>CHORA NA <b>COZINHA</b>', tituloY: 360, tituloTam: 80,
        desenho(D, t) { cebola(D, 540, 800 + 8 * Math.sin(t * 2.5), 1.3, false); } },
    ],
  };
})();

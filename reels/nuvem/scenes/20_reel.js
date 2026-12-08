// Nuvem: uma nuvem cumulus pesa cerca de 500 toneladas (~100 elefantes); flutua porque as gotas são minúsculas e o ar sobe.
(function () {
  function nuvem(D, x, y, s, cor) {
    const c = D.ctx; c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = cor || '#ffffff';
    for (const [dx, dy, r] of [[-120, 20, 70], [-50, -30, 90], [50, -20, 100], [130, 20, 70], [0, 40, 90]]) { c.beginPath(); c.arc(dx, dy, r, 0, 7); c.fill(); }
    c.restore();
  }
  function elefante(D, x, y, s) {
    const c = D.ctx; c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#9aa3ad';
    c.beginPath(); c.ellipse(0, 0, 70, 50, 0, 0, 7); c.fill();
    c.beginPath(); c.arc(-62, -18, 32, 0, 7); c.fill();
    c.fillRect(-100, -8, 16, 62); c.fillRect(-50, 30, 18, 38); c.fillRect(30, 30, 18, 38);
    c.beginPath(); c.ellipse(-48, -8, 14, 28, 0.2, 0, 7); c.fill();
    c.restore();
  }
  window.REEL = {
    fundo: 'ceu',
    blocos: [
      { de: 'inicio', ate: 'w_peso', titulo: 'QUANTO PESA<br>UMA <b>NUVEM</b>?', tituloY: 190, tituloTam: 100,
        desenho(D, t) { nuvem(D, 540, 640 + 10 * Math.sin(t * 1.5), 2.2); } },
      { de: 'w_peso', ate: 'w_ele', titulo: 'UMA NUVEM <b>FOFA</b>',
        textos: [{ html: '<b>500</b> toneladas', at: 'd_500', y: 900, size: 110 }],
        desenho(D, t) { nuvem(D, 540, 620, 1.8); } },
      { de: 'w_ele', ate: 'w_nao', titulo: 'COMO <b>100</b> ELEFANTES', tituloTam: 90,
        textos: [{ html: '<b>100</b> elefantes', at: 'd_cem', y: 960, size: 100 }],
        desenho(D, t) {
          const n = Math.floor(D.seg(t, D.E.w_ele + 0.2, D.E.d_cem + 0.6) * 15);
          for (let i = 0; i < 15; i++) if (i < n) elefante(D, 190 + (i % 5) * 170, 480 + Math.floor(i / 5) * 140, 0.8);
        } },
      { de: 'w_nao', ate: 'w_ar', titulo: 'GOTINHAS <b>MINÚSCULAS</b>', tituloTam: 90,
        textos: [{ html: 'descem <b>devagarinho</b>', at: 'd_gotas', y: 960, size: 70 }],
        desenho(D, t) {
          nuvem(D, 540, 460, 1.3);
          for (let i = 0; i < 9; i++) { const p = ((t * 0.12 + i / 9) % 1); D.circulo(300 + i * 60 + 10 * Math.sin(i), 560 + p * 300, 8, '#bfe6ff', 1 - p); }
        } },
      { de: 'w_ar', ate: 'w_fim', titulo: 'O AR <b>SOBE</b> E SEGURA', tituloTam: 90,
        textos: [{ html: 'o ar <b>sobe</b> do chão', at: 'd_sobe', y: 980, size: 70 }],
        desenho(D, t) {
          nuvem(D, 540, 460, 1.3);
          const k = D.seg(t, D.E.d_sobe - 0.3, D.E.d_sobe + 0.6);
          for (const x of [350, 540, 730]) D.seta(x, 880, x, 640 - 30 * Math.sin(t * 3), '#ffd34d', 12, k);
        } },
      { de: 'w_fim', ate: 'fim', titulo: 'MANDA PRA QUEM VIVE<br>NAS <b>NUVENS</b>', tituloY: 360, tituloTam: 80,
        desenho(D, t) { nuvem(D, 540, 720 + 10 * Math.sin(t * 1.5), 2); } },
    ],
  };
})();

// Kit dos reels: textos com mola (DOM), canvas por cima do fundo e utilidades.
// K.txt(root, html, opts) cria um texto; K.show(el, t, at, out, kind) anima entrada/saída.
// Palavra entre <b>...</b> sai em verde-limão.
(function () {
  const K = (window.K = {});
  K.W = 1080; K.H = 1920;
  K.LIME = '#B6FF1F';
  K.txt = (root, html, { x = 60, y = 800, w = 960, size = 90, align = 'center', cls = 'display', color = '#fff', lh = 1.0 } = {}) => {
    const e = L.el('div', `abs k ${cls}`, root, html);
    L.css(e, { left: `${x}px`, top: `${y}px`, width: `${w}px`, textAlign: align, fontSize: `${size}px`, color,
      lineHeight: String(lh), willChange: 'transform', opacity: '0' });
    return e;
  };
  // kind: 'mola' (cresce com mola), 'sobe' (sobe com desfoque), 'bate' (grande -> normal, impacto)
  K.show = (e, t, at, out = null, kind = 'mola') => {
    if (t < at || (out != null && t > out + 0.3)) { e.style.opacity = '0'; return; }
    if (at <= 0) { L.tf(e, { o: out != null ? 1 - L.seg(t, out, out + 0.25) : 1 }); return; }
    const o = Math.min(1, (t - at) / 0.08) * (out != null ? 1 - L.seg(t, out, out + 0.25) : 1);
    if (kind === 'sobe') {
      const p = L.ease.outQuint(L.seg(t, at, at + 0.45));
      L.tf(e, { y: (1 - p) * 70, o: o * p, blur: (1 - p) * 10 });
    } else if (kind === 'bate') {
      const p = L.ease.outExpo(L.seg(t, at, at + 0.22));
      L.tf(e, { s: 1 + 0.9 * (1 - p), o, blur: (1 - p) * 6 });
    } else {
      const sp = L.springIn(t, at, 3, 0.45);
      L.tf(e, { y: (1 - sp) * 60, s: 0.6 + 0.4 * sp, o, blur: Math.max(0, (1 - Math.min(1, sp)) * 8), origin: '50% 60%' });
    }
  };
  K.canvas = (root) => {
    const cv = L.el('canvas', 'abs', root);
    cv.width = K.W; cv.height = K.H;
    L.css(cv, { left: '0', top: '0', width: `${K.W}px`, height: `${K.H}px` });
    return cv.getContext('2d');
  };
  // número que conta de a até b (texto formatado com vírgula de milhar em ponto)
  K.conta = (t, at, dur, a, b) => L.lerp(a, b, L.ease.outCubic(L.seg(t, at, at + dur)));
  K.milhar = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  // barra de progresso fina no rodapé (ajuda retenção)
  K.progresso = (root) => {
    const b = L.el('div', 'abs', root);
    L.css(b, { left: '0', top: `${K.H - 10}px`, width: `${K.W}px`, height: '10px', background: K.LIME, transformOrigin: '0 50%' });
    return (t) => L.tf(b, { sx: t / CUES.duration, o: 0.85 });
  };
})();

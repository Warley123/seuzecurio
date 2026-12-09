// Mascote do canal: velho barbudão e gordinho, chapéu surrado e suspensório.
// Uso: const r = ROUPA_ZE(nome); const av = L.makeAvatar(root, { ...VELHO_OPTS, palette: { ...VELHO_OPTS.palette, ...r.palette }, ... });
//      vestirVelho(av, r);
// Roupas: ROUPAS_ZE (verde, vermelha, azul, amarela, pescador, festa). ROUPA_ZE(nome) escolhe uma pelo nome do reel;
// REEL.roupaZe = 'vermelha' força uma.
(function () {
  window.VELHO_OPTS = {
    hair: 'curto', smile: 0.8,
    palette: { skin: '#E6AD87', skinShade: '#C88A66', cheek: '#E0705F', hair: '#BDBDBD', hairHi: '#E0E0E0',
      brow: '#D6D6D6', shirt: '#6E7F3C', shirtShade: '#55642C', collar: '#55642C', lip: '#8E3B3B' },
  };
  window.ROUPAS_ZE = {
    verde: { palette: { shirt: '#6E7F3C', shirtShade: '#55642C', collar: '#55642C' }, linha: '#4B5826', susp: '#6B4423', chapeu: ['#7A5A36', '#4E3A22', '#6A4C2C'] },
    vermelha: { palette: { shirt: '#B0413E', shirtShade: '#8A2F2C', collar: '#8A2F2C' }, linha: '#6E2422', susp: '#3E2A1A', chapeu: ['#C9A45A', '#7A3A22', '#B8934C'] },
    azul: { palette: { shirt: '#3F6A9A', shirtShade: '#2F5078', collar: '#2F5078' }, linha: '#24405F', susp: '#6B4423', chapeu: ['#5A4632', '#2A2018', '#4A3828'] },
    amarela: { palette: { shirt: '#D9A83A', shirtShade: '#B08428', collar: '#B08428' }, linha: '#8F6A1E', susp: '#4A3020', chapeu: ['#8A5A2E', '#3A5A2A', '#7A4E26'] },
    pescador: { palette: { shirt: '#E3DCC8', shirtShade: '#BDB39A', collar: '#BDB39A' }, linha: '#9A9078', susp: '#2F4F6F', chapeu: ['#D9C08A', '#2F4F6F', '#C9AE76'], liso: true },
    festa: { palette: { shirt: '#C0392B', shirtShade: '#962D21', collar: '#962D21' }, linha: '#F1C40F', susp: '#2C3E50', chapeu: ['#E8C872', '#C0392B', '#D9B862'], lenco: '#2E86C1' },
  };
  window.ROUPA_ZE = (nome) => {
    const ks = Object.keys(ROUPAS_ZE);
    if (window.REEL && REEL.roupaZe && ROUPAS_ZE[REEL.roupaZe]) return ROUPAS_ZE[REEL.roupaZe];
    let h = 0; for (const ch of String(nome || '')) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return ROUPAS_ZE[ks[h % ks.length]];
  };
  const ns = 'http://www.w3.org/2000/svg';
  const g = (html) => { const e = document.createElementNS(ns, 'g'); e.innerHTML = html; return e; };
  window.vestirVelho = (av, r = ROUPAS_ZE.verde) => {
    const svg = av.svg, q = (k) => svg.querySelector(`[data-k="${k}"]`);
    const img = svg.querySelector('image'); if (img) img.remove();
    const torso = q('torso');
    torso.querySelectorAll('circle').forEach((c) => c.remove());
    // barrigão
    const corpo = torso.querySelector('path');
    corpo.setAttribute('d', 'M96 1000 C70 800 110 590 240 508 L360 508 C490 590 530 800 504 1000 Z');
    torso.appendChild(g(
      // xadrez leve na camisa
      (r.liso ? '<g>' : `<g stroke="${r.linha}" stroke-width="10" opacity=".55">`)
      + (r.liso ? [] : [170, 240, 360, 430]).map((x) => `<line x1="${x}" y1="560" x2="${x}" y2="1000"/>`).join('')
      + (r.liso ? [] : [640, 740, 840, 940]).map((y) => `<line x1="110" y1="${y}" x2="490" y2="${y}"/>`).join('') + '</g>'
      // suspensórios e botões
      + `<path d="M220 520 L250 1000" stroke="${r.susp}" stroke-width="30"/><path d="M380 520 L350 1000" stroke="${r.susp}" stroke-width="30"/>`
      + (r.lenco ? `<path d="M232 512 L300 600 L368 512 Z" fill="${r.lenco}"/><circle cx="300" cy="530" r="16" fill="${r.lenco}"/>` : '')
      + '<circle cx="245" cy="900" r="10" fill="#d9b44a"/><circle cx="355" cy="900" r="10" fill="#d9b44a"/>'));
    // careca: tira o cabelo de cima, deixa tufos brancos dos lados
    q('hairfront').innerHTML = '';
    q('hairback').innerHTML = '<g fill="#C9C9C9"><circle cx="186" cy="262" r="34"/><circle cx="178" cy="300" r="30"/><circle cx="414" cy="262" r="34"/><circle cx="422" cy="300" r="30"/></g>';
    // chapéu surrado com remendo
    q('head').appendChild(g(`<path d="M196 196 C196 92 404 92 404 196 Z" fill="${r.chapeu[0]}"/>`
      + `<rect x="196" y="176" width="208" height="26" fill="${r.chapeu[1]}"/>`
      + `<path d="M120 214 Q300 168 480 214 Q470 236 300 222 Q130 236 120 214 Z" fill="${r.chapeu[2]}"/>`
      + '<rect x="330" y="118" width="40" height="34" fill="#A08050" transform="rotate(12 350 135)"/>'
      + '<path d="M334 124 l30 6 M332 140 l30 6" stroke="#5a4428" stroke-width="3"/>'));
    // barba e bigode (atrás da boca, que fica por cima)
    const face = q('face'), boca = q('mouth');
    face.insertBefore(g('<path d="M178 318 C170 420 210 560 300 580 C390 560 430 420 422 318 C410 360 392 384 370 392 C350 430 250 430 230 392 C208 384 190 360 178 318 Z" fill="#D2D2D2"/>'
      + '<path d="M210 450 Q230 500 250 520 M300 470 L300 560 M390 450 Q370 500 350 520" stroke="#AFAFAF" stroke-width="6" fill="none" stroke-linecap="round"/>'), boca);
    face.appendChild(g('<path d="M236 366 C256 344 290 348 300 360 C310 348 344 344 364 366 C350 378 318 376 300 368 C282 376 250 378 236 366 Z" fill="#E4E4E4"/>'
      + '<circle cx="300" cy="334" r="24" fill="#D98670"/>'));
    // sobrancelhas grossas
    for (const k of ['browL', 'browR']) q(k).querySelector('path').setAttribute('stroke-width', '16');
  };
})();

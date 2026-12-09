// Relato: os 33 mineiros da mina San José (Atacama, Chile, 2010). Presos a ~700 m em 5/8; bilhete na broca
// no 17º dia ("Estamos bien en el refugio los 33"); resgatados um a um na cápsula Fênix em 13/10 (69 dias).
(function () {
  const AMARELO = '#f2c12e', LARANJA = '#e8772e';
  const MIN = (i, extra = {}) => ({
    capacete: i % 3 === 0 ? '#f2f2f2' : i % 3 === 1 ? AMARELO : LARANJA, lanterna: true,
    pele: ['#c68a5e', '#a86f48', '#e0a77f', '#8f5c3a'][i % 4], roupa: ['#3f5f8a', '#d97a2a', '#4a6a4a', '#7a5a3a'][i % 4],
    calca: '#2f3a5a', sujo: true, seed: i * 1.3, bigode: i % 4 === 1 ? '#1c140e' : null, ...extra,
  });
  const URZUA = MIN(0, { roupa: '#c0392b', capacete: '#f2f2f2', bigode: '#5a4a3a', cabelo: '#8a8a8a' });

  function chileBandeira(c, w, h) {
    c.fillStyle = '#d52b1e'; c.fillRect(0, h / 2, w, h / 2);
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h / 2);
    c.fillStyle = '#0039a6'; c.fillRect(0, 0, w / 3, h / 2);
    c.fillStyle = '#fff'; c.beginPath();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 7 : 17, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(w / 6 + Math.cos(a) * r, h / 4 + Math.sin(a) * r); }
    c.fill();
  }
  // corte da terra: céu no topo, camadas de rocha, refúgio no fundo
  function corte(D, t, o = {}) {
    const c = D.ctx, sup = o.sup || 420;
    const g = c.createLinearGradient(0, 0, 0, sup); g.addColorStop(0, '#2a1f4a'); g.addColorStop(1, '#a8604a');
    c.fillStyle = g; c.fillRect(0, 0, 1080, sup);
    const cores = ['#c98f5a', '#a8703f', '#8a5a33', '#6b4426', '#4e311c', '#3a2414'];
    cores.forEach((cor, i) => { c.fillStyle = cor; c.beginPath(); c.moveTo(0, sup + i * 170);
      for (let x = 0; x <= 1080; x += 60) c.lineTo(x, sup + i * 170 + Math.sin(x * 0.01 + i) * 18); c.lineTo(1080, 1920); c.lineTo(0, 1920); c.fill(); });
    c.fillStyle = 'rgba(0,0,0,0.15)'; for (let i = 0; i < 60; i++) { c.beginPath(); c.arc(D.L.hash(i) * 1080, sup + 40 + D.L.hash(i * 3) * 1400, 6 + D.L.hash(i * 5) * 14, 0, 7); c.fill(); }
    return sup;
  }
  function refugio(D, x, y, w, h, luz = 1) {
    const c = D.ctx; c.save();
    c.fillStyle = '#1d1712'; c.beginPath(); c.roundRect(x - w / 2, y - h, w, h, 40); c.fill();
    if (luz > 0) { const g = c.createRadialGradient(x, y - h / 2, 0, x, y - h / 2, w * 0.6); g.addColorStop(0, `rgba(255,220,140,${0.35 * luz})`); g.addColorStop(1, 'rgba(255,220,140,0)');
      c.fillStyle = g; c.fillRect(x - w / 2, y - h, w, h); }
    c.strokeStyle = '#100c09'; c.lineWidth = 10; c.beginPath(); c.roundRect(x - w / 2, y - h, w, h, 40); c.stroke();
    c.restore();
  }
  function broca(D, x, y, h, girando, t) {
    const c = D.ctx; c.save();
    c.fillStyle = '#7d8790'; c.fillRect(x - 12, y - h, 24, h);
    c.translate(x, y);
    c.fillStyle = '#b7c0c8'; c.beginPath(); c.moveTo(-26, -40); c.lineTo(26, -40); c.lineTo(0, 30); c.closePath(); c.fill();
    if (girando) { c.strokeStyle = '#5d666e'; c.lineWidth = 5; for (let i = 0; i < 3; i++) { const yy = -32 + ((t * 120 + i * 22) % 60); c.beginPath(); c.moveTo(-20 + (yy + 40) * 0.3, yy); c.lineTo(20 - (yy + 40) * 0.3, yy + 8); c.stroke(); } }
    c.restore();
  }
  function poeira(D, t, t0, a = 1) {
    if (t < t0) return; const c = D.ctx, dt = t - t0; c.save();
    for (let i = 0; i < 40; i++) { const h = (k) => D.L.hash(i * 2.3 + k);
      const r = 30 + dt * 90 * h(1), x = 540 + (h(2) - 0.5) * 900 * Math.min(1, dt * 1.5), y = 1100 + (h(3) - 0.5) * 500 - dt * 60;
      c.globalAlpha = a * Math.max(0, 0.5 - dt * 0.18); c.fillStyle = h(4) < 0.5 ? '#b49a7a' : '#8a7458'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    c.restore();
  }
  function barraca(D, x, chao, w, cor) {
    const c = D.ctx; c.save(); c.fillStyle = '#1d1512'; c.beginPath(); c.moveTo(x - w / 2 - 6, chao); c.lineTo(x, chao - w * 0.75 - 6); c.lineTo(x + w / 2 + 6, chao); c.fill();
    c.fillStyle = cor; c.beginPath(); c.moveTo(x - w / 2, chao); c.lineTo(x, chao - w * 0.75); c.lineTo(x + w / 2, chao); c.fill();
    c.fillStyle = D.tom(cor, -50); c.beginPath(); c.moveTo(x - w * 0.12, chao); c.lineTo(x, chao - w * 0.45); c.lineTo(x + w * 0.12, chao); c.fill();
    c.restore();
  }
  function fogueira(D, x, y, t) {
    const c = D.ctx; c.save();
    c.strokeStyle = '#5a3a22'; c.lineWidth = 14; c.beginPath(); c.moveTo(x - 50, y); c.lineTo(x + 50, y - 16); c.moveTo(x + 50, y); c.lineTo(x - 50, y - 16); c.stroke();
    for (let i = 0; i < 3; i++) { const f = 1 + 0.15 * Math.sin(t * 13 + i * 2);
      c.fillStyle = ['#e8472e', '#f2a12e', '#ffe07a'][i]; c.beginPath(); c.moveTo(x - 34 + i * 10, y - 10);
      c.quadraticCurveTo(x, y - (110 - i * 28) * f, x + 34 - i * 10, y - 10); c.fill(); }
    const g = c.createRadialGradient(x, y - 40, 0, x, y - 40, 320); g.addColorStop(0, 'rgba(255,170,80,0.35)'); g.addColorStop(1, 'rgba(255,170,80,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y - 40, 320, 0, 7); c.fill();
    c.restore();
  }
  function capsula(D, x, y, s, t, comGente = true) {
    const c = D.ctx; c.save(); c.translate(x, y); c.scale(s, s);
    if (comGente) { c.save(); c.beginPath(); c.roundRect(-44, -230, 88, 230, 30); c.clip();
      D.pessoa(0, 10, { ...MIN(5), s: 0.68, sombra: false, t, boca: 'sorriso', olhos: 'feliz' }); c.restore(); }
    c.strokeStyle = '#1d1512'; c.lineWidth = 9; c.beginPath(); c.roundRect(-50, -236, 100, 242, 34); c.stroke();
    c.fillStyle = '#e8e8e8'; c.fillRect(-56, -250, 112, 28); c.fillRect(-56, -10, 112, 24);
    c.fillStyle = '#d52b1e'; c.fillRect(-56, -244, 112, 8); c.fillStyle = '#0039a6'; c.fillRect(-56, -2, 112, 8);
    c.strokeStyle = '#e8e8e8'; c.lineWidth = 8; for (const xx of [-40, 0, 40]) { c.beginPath(); c.moveTo(xx, -222); c.lineTo(xx, -10); c.stroke(); }
    c.strokeStyle = '#555'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -250); c.lineTo(0, -2000); c.stroke();
    c.restore();
  }
  function selo(D, txt, x, y, a, cor = D.LIME, tam = 54) {
    const c = D.ctx; if (a <= 0) return; c.save(); c.globalAlpha *= Math.min(1, a);
    c.font = `900 ${tam}px "Archivo Black", Impact, sans-serif`; const w = c.measureText(txt).width + 56;
    c.translate(x, y); const k = 0.6 + 0.4 * a; c.scale(k, k); c.rotate(-0.03);
    c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.roundRect(-w / 2 + 6, -tam * 0.8 + 8, w, tam * 1.6, tam * 0.8); c.fill();
    c.fillStyle = cor; c.beginPath(); c.roundRect(-w / 2, -tam * 0.8, w, tam * 1.6, tam * 0.8); c.fill();
    c.fillStyle = '#111'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 0, 2); c.restore();
  }
  const tremor = (D, t, t0, dur = 1.2, f = 16) => { const k = D.seg(t, t0, t0 + dur); return k > 0 && k < 1 ? Math.sin(t * 60) * f * (1 - k) : 0; };

  window.REEL = {
    fundo: 'noite',
    roupaZe: 'amarela',
    blocos: [
      // 1. gancho com o Seu Zé: corte da terra, os 33 lá embaixo
      { de: 'inicio', ate: 'w_chile', titulo: '<b>33</b> PRESOS<br>A <b>700</b> METROS', tituloY: 140, tituloTam: 92,
        desenho(D, t) {
          const E = D.E, c = D.ctx;
          c.save(); c.beginPath(); c.roundRect(90, 330, 900, 700, 40); c.clip();
          corte(D, t, { sup: 400 });
          refugio(D, 540, 990, 520, 150, 0.6 + 0.4 * Math.sin(t * 2));
          for (let i = 0; i < 7; i++) D.pessoa(330 + i * 70, 985, { ...MIN(i), s: 0.36, t, pose: t > E.d_vivos ? 'comemorando' : 'em_pe', sombra: false });
          // seta da profundidade
          const p = D.ease.outCubic(D.seg(t, 0.6, 2.4));
          D.seta(170, 410, 170, 410 + 430 * p, D.LIME, 10);
          c.restore();
          c.strokeStyle = '#1d1512'; c.lineWidth = 10; c.beginPath(); c.roundRect(90, 330, 900, 700, 40); c.stroke();
          selo(D, 'TODOS VIVOS', 540, 600, D.ease.outBack(D.seg(t, E.d_vivos - 0.1, E.d_vivos + 0.35)));
        } },
      // 2. o desabamento (cinema)
      { de: 'w_chile', ate: 'w_abrigo', semZe: true, titulo: 'DESERTO DO<br><b>ATACAMA</b>, CHILE', tituloY: 200, tituloTam: 80,
        desenho(D, t) {
          const E = D.E, c = D.ctx, sh = tremor(D, t, E.x_desabou, 1.6, 22);
          c.save(); c.translate(sh, sh * 0.6);
          // túnel por dentro
          c.fillStyle = '#2a1c12'; c.fillRect(-40, -40, 1160, 2000);
          c.fillStyle = '#4a3220'; c.beginPath(); c.moveTo(-40, 600); c.quadraticCurveTo(540, 380, 1120, 600); c.lineTo(1120, -40); c.lineTo(-40, -40); c.fill();
          c.fillStyle = '#3a2618'; c.fillRect(-40, 1420, 1160, 600);
          // vigas
          for (const x of [120, 960]) { c.fillStyle = '#6b4a2a'; c.fillRect(x - 22, 560, 44, 870); }
          c.fillStyle = '#6b4a2a'; c.fillRect(80, 540, 920, 40);
          // luz da saída lá no fundo, que se fecha
          const fecha = D.seg(t, E.x_desabou, E.x_desabou + 1.1);
          const gl = c.createRadialGradient(540, 980, 0, 540, 980, 260); gl.addColorStop(0, `rgba(255,236,190,${0.9 * (1 - fecha)})`); gl.addColorStop(1, 'rgba(255,236,190,0)');
          c.fillStyle = gl; c.beginPath(); c.arc(540, 980, 260, 0, 7); c.fill();
          // pedras caindo
          if (t > E.x_desabou - 0.1) for (let i = 0; i < 26; i++) {
            const h = (k) => D.L.hash(i * 4.1 + k), dt = t - E.x_desabou + h(1) * 0.4;
            const y = Math.min(1180 - h(2) * 140, 560 + dt * dt * 1500), x = 330 + h(3) * 420;
            c.fillStyle = h(4) < 0.5 ? '#6b4a2a' : '#8a6a44'; c.strokeStyle = '#1d1512'; c.lineWidth = 5;
            c.beginPath(); c.ellipse(x, y, 36 + h(5) * 40, 28 + h(6) * 26, h(7) * 3, 0, 7); c.fill(); c.stroke();
          }
          // mineiros correndo para a frente (vindo do fundo para a câmera)
          const corre = D.seg(t, E.x_desabou - 0.6, E.w_abrigo);
          for (let i = 0; i < 3; i++) D.pessoa(260 + i * 260 + Math.sin(t * 3 + i) * 10, 1420, { ...MIN(i), s: 1.0 + corre * 0.5, t, pose: corre > 0 ? 'correndo' : 'em_pe', dir: i === 1 ? -1 : 1, olhos: corre > 0 ? 'medo' : 'abertos', boca: corre > 0 ? 'grito' : 'neutra' });
          poeira(D, t, E.x_desabou);
          c.restore();
          selo(D, 'DESABOU!', 540, 470, D.ease.outBack(D.seg(t, E.x_desabou - 0.05, E.x_desabou + 0.3)), '#ff5a4a', 70);
        } },
      // 3. o refúgio (cinema)
      { de: 'w_abrigo', ate: 'w_l1', semZe: true, titulo: 'O <b>REFÚGIO</b>', tituloY: 230,
        textos: [{ html: 'pequeno, quente e <b>escuro</b>', at: 't_escuro', y: 340, size: 56 }],
        desenho(D, t) {
          const c = D.ctx;
          c.fillStyle = '#120d09'; c.fillRect(0, 0, 1080, 1920);
          c.fillStyle = '#2a1c12'; c.beginPath(); c.moveTo(0, 1420); c.lineTo(1080, 1420); c.lineTo(1080, 1920); c.lineTo(0, 1920); c.fill();
          // fileira de trás, sentados
          for (let i = 0; i < 7; i++) D.pessoa(110 + i * 145, 1140, { ...MIN(i + 3), s: 0.75, t, pose: 'sentado', dir: i < 3 ? 1 : -1, olhos: 'abertos' });
          c.save(); c.globalAlpha = 0.35; c.fillStyle = '#000'; c.fillRect(0, 800, 1080, 360); c.restore();
          // da frente, com lanterna acesa
          D.pessoa(250, 1420, { ...MIN(1), s: 1.5, t, pose: 'sentado', facho: true });
          D.pessoa(820, 1420, { ...MIN(2), s: 1.5, t, pose: 'encolhido', dir: -1 });
          // calor: gotas de suor
          for (let i = 0; i < 4; i++) { const f = (t * 0.7 + i / 4) % 1; D.gota(300 + i * 160, 700 + f * 200, 0.4, 'rgba(140,200,255,0.7)', 1 - f); }
        } },
      // 4. lição 1 com o Seu Zé: líder calmo
      { de: 'w_l1', ate: 'w_voto', titulo: 'LIÇÃO <b>1</b>', tituloY: 200,
        textos: [{ html: 'um <b>LÍDER CALMO</b>', at: 'd_calmo', y: 320, size: 76 }],
        desenho(D, t) {
          const E = D.E, c = D.ctx;
          D.circulo(540, 760, 250, 'rgba(182,255,31,0.12)', D.seg(t, E.d_calmo - 0.2, E.d_calmo + 0.4));
          D.pessoa(540, 1030, { ...URZUA, s: 1.45, t, pose: t > E.d_calmo ? 'apontando' : 'em_pe', boca: 'sorriso',
            segura: t > E.d_calmo ? null : (cc, mx, my) => { cc.fillStyle = '#1d1512'; cc.fillRect(mx - 32, my - 50, 64, 84); cc.fillStyle = '#f4ecd6'; cc.fillRect(mx - 27, my - 45, 54, 74); } });
          selo(D, 'LUIS URZÚA, O CHEFE', 540, 470, D.ease.outBack(D.seg(t, E.d_calmo + 1.2, E.d_calmo + 1.6)), '#fff', 40);
        } },
      // 5. a votação (cinema)
      { de: 'w_voto', ate: 'w_l2', semZe: true, titulo: 'TUDO NO <b>VOTO</b>', tituloY: 230,
        desenho(D, t) {
          const E = D.E, c = D.ctx;
          c.fillStyle = '#16100b'; c.fillRect(0, 0, 1080, 1920);
          const g = c.createRadialGradient(540, 1000, 0, 540, 1000, 700); g.addColorStop(0, 'rgba(255,220,140,0.25)'); g.addColorStop(1, 'rgba(255,220,140,0)');
          c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
          c.fillStyle = '#2a1c12'; c.fillRect(0, 1380, 1080, 540);
          const sobe = (i) => D.seg(t, E.d_voto + i * 0.08, E.d_voto + i * 0.08 + 0.3);
          for (let i = 0; i < 6; i++) { const k = sobe(i + 5); D.pessoa(100 + i * 176, 1110, { ...MIN(i + 4), s: 0.85, t, pose: D.pose('em_pe', 'votando', k), dir: i < 3 ? 1 : -1 }); }
          c.save(); c.globalAlpha = 0.3; c.fillStyle = '#000'; c.fillRect(0, 760, 1080, 360); c.restore();
          for (let i = 0; i < 4; i++) { const k = sobe(i); D.pessoa(150 + i * 260, 1410, { ...MIN(i), s: 1.3, t, pose: D.pose('em_pe', 'votando', k), dir: i < 2 ? 1 : -1, boca: k > 0.5 ? 'sorriso' : 'neutra' }); }
          selo(D, 'CADA UM, UMA TAREFA', 540, 420, D.ease.outBack(D.seg(t, E.d_voto + 1.0, E.d_voto + 1.4)), '#fff', 44);
        } },
      // 6. lição 2 com o Seu Zé: dividir a comida
      { de: 'w_l2', ate: 'w_familias', titulo: 'LIÇÃO <b>2</b>', tituloY: 200,
        textos: [{ html: '<b>DIVIDIR</b> A COMIDA', at: 'd_comida', y: 320, size: 72 }],
        desenho(D, t) {
          const E = D.E, c = D.ctx, p = D.seg(t, E.d_comida, E.d_comida + 2.2);
          // lata no centro se dividindo em 33 porções
          c.save(); c.translate(540, 700); c.scale(1.35, 1.35);
          c.fillStyle = '#1d1512'; c.beginPath(); c.ellipse(0, 0, 120, 60, 0, 0, 7); c.fill();
          c.fillStyle = '#c0c8d0'; c.beginPath(); c.ellipse(0, -6, 112, 52, 0, 0, 7); c.fill();
          c.fillStyle = '#d9a06a'; c.beginPath(); c.ellipse(0, -10, 90 * (1 - p * 0.8), 38 * (1 - p * 0.8), 0, 0, 7); c.fill();
          for (let i = 0; i < 33; i++) {
            const k = D.ease.outBack(D.seg(p, i / 40, i / 40 + 0.2)); if (k <= 0) continue;
            const an = i / 33 * Math.PI * 2, r = 170 + (i % 3) * 52;
            c.fillStyle = '#1d1512'; c.beginPath(); c.arc(Math.cos(an) * r * k, Math.sin(an) * r * 0.62 * k, 15, 0, 7); c.fill();
            c.fillStyle = '#d9a06a'; c.beginPath(); c.arc(Math.cos(an) * r * k, Math.sin(an) * r * 0.62 * k, 11, 0, 7); c.fill();
          }
          c.restore();
          selo(D, 'UM POUQUINHO PRA CADA', 540, 1010, D.seg(t, E.d_comida + 1.8, E.d_comida + 2.2), '#fff', 42);
        } },
      // 7. as famílias acampadas (cinema)
      { de: 'w_familias', ate: 'w_broca', semZe: true, titulo: 'AS <b>FAMÍLIAS</b><br>NÃO SAÍRAM DALI', tituloY: 200, tituloTam: 80,
        desenho(D, t) {
          const E = D.E, c = D.ctx;
          const g = c.createLinearGradient(0, 0, 0, 1300); g.addColorStop(0, '#0d1230'); g.addColorStop(1, '#3a2a4a');
          c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); D.estrelas(t, 60);
          c.fillStyle = '#5a3a2a'; c.beginPath(); c.moveTo(0, 1100); c.lineTo(300, 900); c.lineTo(560, 1080); c.lineTo(820, 880); c.lineTo(1080, 1060); c.lineTo(1080, 1920); c.lineTo(0, 1920); c.fill();
          c.fillStyle = '#8a6040'; c.fillRect(0, 1180, 1080, 740);
          const b = D.ease.outBack(D.seg(t, E.t_barracas - 0.1, E.t_barracas + 0.3));
          [[150, '#2e86c1'], [380, '#e67e22'], [720, '#27ae60'], [940, '#c0392b']].forEach(([x, cor], i) => { c.save(); c.translate(x, 1200); c.scale(1, D.ease.outBack(D.seg(t, E.t_barracas - 0.1 + i * 0.1, E.t_barracas + 0.3 + i * 0.1))); barraca(D, 0, 0, 210, cor); c.restore(); });
          D.bandeira(560, 820, 150, 100, t, chileBandeira);
          fogueira(D, 540, 1420, t);
          const fam = [{ pele: '#c68a5e', roupa: '#8e44ad', penteado: 'comprido', cabelo: '#1c140e' }, { pele: '#e0a77f', roupa: '#2980b9', penteado: 'curto' },
                       { pele: '#a86f48', roupa: '#d35400', penteado: 'rabo', cabelo: '#3a2a1a' }, { pele: '#8f5c3a', roupa: '#16a085', penteado: 'careca', bigode: '#222' }];
          fam.forEach((f, i) => D.pessoa(160 + i * 250 + (i > 1 ? 80 : -40), 1440 + (i % 2) * 40, { ...f, s: 1.15, t, seed: i * 2, pose: i === 2 ? 'sentado' : 'em_pe', dir: i < 2 ? 1 : -1, olhos: 'abertos' }));
        } },
      // 8. a broca procurando (cinema)
      { de: 'w_broca', ate: 'w_bilhete', semZe: true, titulo: 'A <b>BROCA</b> DESCE...', tituloY: 200,
        desenho(D, t) {
          const E = D.E, c = D.ctx;
          const sup = corte(D, t, { sup: 340 });
          refugio(D, 700, 1440, 560, 220, 0.8);
          for (let i = 0; i < 5; i++) D.pessoa(520 + i * 90, 1430, { ...MIN(i), s: 0.5, t, pose: 'sentado', sombra: false });
          const p = D.seg(t, E.w_broca + 0.2, E.w_bilhete + 0.2);
          broca(D, 470, sup + 60 + p * 900, p * 900 + 60, true, t);
          D.pessoa(300, sup, { ...MIN(7, { lanterna: false }), s: 0.55, t, pose: 'em_pe' });
          const q = D.seg(t, E.x_ninguem - 0.1, E.x_ninguem + 0.3);
          if (q > 0) { c.save(); c.globalAlpha = q; c.font = '900 150px "Archivo Black", Impact, sans-serif'; c.fillStyle = '#fff'; c.strokeStyle = '#1d1512'; c.lineWidth = 12; c.textAlign = 'center';
            const y = 860 + Math.sin(t * 4) * 10; c.strokeText('?', 760, y); c.fillText('?', 760, y); c.restore(); }
        } },
      // 9. o bilhete! (cinema)
      { de: 'w_bilhete', ate: 'w_l3', semZe: true, titulo: '<b>17</b> DIAS DEPOIS...', tituloY: 200,
        desenho(D, t) {
          const E = D.E, c = D.ctx;
          const g = c.createLinearGradient(0, 0, 0, 1300); g.addColorStop(0, '#2a1f4a'); g.addColorStop(1, '#c0704a');
          c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
          c.fillStyle = '#b08050'; c.fillRect(0, 1250, 1080, 700);
          const vib = D.seg(t, E.d_bilhete + 0.6, E.d_bilhete + 1.2);
          D.multidao(60, 1020, 1270, 8, { s: 0.85, t, vibra: vib, seed: 3 });
          // broca subindo com o papel amarrado
          const sobe = D.ease.outCubic(D.seg(t, E.w_bilhete, E.d_bilhete));
          broca(D, 540, 1240 - sobe * 420, 2000, false, t);
          // o bilhete abre grande
          const a = D.ease.outBack(D.seg(t, E.d_bilhete - 0.1, E.d_bilhete + 0.45));
          if (a > 0) {
            c.save(); c.translate(540, 640); c.rotate(-0.04 + Math.sin(t * 2) * 0.02); c.scale(a, a);
            c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(-330, -150, 680, 330);
            c.fillStyle = '#fffbe8'; c.fillRect(-340, -165, 680, 320);
            c.strokeStyle = 'rgba(80,120,200,0.25)'; c.lineWidth = 3; for (let y = -120; y < 150; y += 44) { c.beginPath(); c.moveTo(-320, y); c.lineTo(320, y); c.stroke(); }
            c.fillStyle = '#d0201a'; c.textAlign = 'center'; c.font = 'italic 900 64px "Archivo Black", Impact, sans-serif';
            c.fillText('ESTAMOS BIEN', 0, -70); c.fillText('EN EL REFUGIO', 0, 10); c.fillText('LOS 33', 0, 92);
            c.restore();
          }
          D.confete(t, E.d_bilhete + 0.6, 70, D.seg(t, E.d_bilhete + 0.6, E.d_bilhete + 1));
        } },
      // 10. lição 3 com o Seu Zé: esperança
      { de: 'w_l3', ate: 'w_fenix', titulo: 'LIÇÃO <b>3</b>', tituloY: 200,
        textos: [{ html: 'não perder a <b>ESPERANÇA</b>', at: 'd_esperanca', y: 320, size: 62 }],
        desenho(D, t) {
          const E = D.E, c = D.ctx;
          // furo com coisas descendo
          c.fillStyle = '#4e311c'; c.beginPath(); c.roundRect(300, 420, 480, 640, 30); c.fill();
          c.fillStyle = '#1d1512'; c.fillRect(510, 420, 60, 640);
          const icone = (k, x, y) => {
            if (k === 0) D.gota(x, y, 0.9, '#4fa3d9');
            else if (k === 1) { c.fillStyle = '#1d1512'; c.beginPath(); c.ellipse(x, y, 44, 28, 0, 0, 7); c.fill(); c.fillStyle = '#d9a05a'; c.beginPath(); c.ellipse(x, y, 39, 23, 0, 0, 7); c.fill(); }
            else { c.fillStyle = '#1d1512'; c.fillRect(x - 44, y - 30, 88, 60); c.fillStyle = '#fffbe8'; c.fillRect(x - 39, y - 25, 78, 50);
              c.strokeStyle = '#c0392b'; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 39, y - 25); c.lineTo(x, y + 4); c.lineTo(x + 39, y - 25); c.stroke(); }
          };
          if (t >= E.w_l3) for (let k = 0; k < 3; k++) { const f = ((t - E.w_l3) * 0.45 + k / 3) % 1; c.save(); c.globalAlpha = Math.min(1, (1 - f) * 4); icone(k, 540, 480 + f * 540); c.restore(); }
          c.globalAlpha = 1;
          const luz = D.seg(t, E.d_esperanca - 0.2, E.d_esperanca + 0.5);
          if (luz > 0) D.circulo(540, 1050, 160, 'rgba(255,236,150,0.5)', luz * (0.7 + 0.3 * Math.sin(t * 5)));
        } },
      // 11. a cápsula Fênix (cinema)
      { de: 'w_fenix', ate: 'w_festa', semZe: true, titulo: 'A CÁPSULA <b>FÊNIX</b>', tituloY: 200,
        textos: [{ html: '<b>69</b> dias depois', at: 'w_fenix', y: 320, size: 60 }],
        desenho(D, t) {
          const E = D.E, c = D.ctx;
          const sup = corte(D, t, { sup: 560 });
          c.fillStyle = '#1d1512'; c.fillRect(470, sup, 140, 1400);
          // torre de resgate
          c.strokeStyle = '#d9d9d9'; c.lineWidth = 12; c.beginPath(); c.moveTo(430, sup); c.lineTo(540, sup - 170); c.lineTo(650, sup); c.stroke();
          c.fillStyle = '#d52b1e'; c.beginPath(); c.arc(540, sup - 170, 22, 0, 7); c.fill();
          const p = D.ease.inOutCubic ? D.ease.inOutCubic(D.seg(t, E.w_fenix + 0.4, E.w_festa - 0.2)) : D.seg(t, E.w_fenix + 0.4, E.w_festa - 0.2);
          capsula(D, 540, 1880 - p * 1250, 1.3, t);
          const a = D.ease.outBack(D.seg(t, E.d_fenix - 0.1, E.d_fenix + 0.3));
          selo(D, 'UM POR UM', 840, 1250, a);
          D.multidao(40, 380, sup, 3, { s: 0.55, t, vibra: p > 0.85 ? 1 : 0, seed: 7 });
          D.multidao(700, 1040, sup, 3, { s: 0.55, t, vibra: p > 0.85 ? 1 : 0, seed: 9 });
        } },
      // 12. a festa (cinema)
      { de: 'w_festa', ate: 'w_fim', semZe: true, titulo: 'O CHILE<br><b>COMEMOROU</b>', tituloY: 200, tituloTam: 92,
        textos: [{ html: '<b>milhões</b> viram ao vivo', at: 'w_festa', y: 400, size: 54 }],
        desenho(D, t) {
          const E = D.E, c = D.ctx;
          const g = c.createLinearGradient(0, 0, 0, 1300); g.addColorStop(0, '#2b78c4'); g.addColorStop(1, '#9cc3e4');
          c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
          c.fillStyle = '#c09060'; c.fillRect(0, 1120, 1080, 800);
          D.bandeira(120, 560, 180, 120, t, chileBandeira, 0); D.bandeira(800, 520, 180, 120, t, chileBandeira, 2);
          D.multidao(40, 1040, 1150, 10, { s: 0.7, t, vibra: 1, seed: 1, fundo: true });
          // mineiro e família se abraçando, pulando na frente
          D.multidao(80, 1000, 1430, 5, { s: 1.05, t, vibra: 1, seed: 5 });
          D.pessoa(540, 1440, { ...MIN(2), s: 1.4, t, pose: 'comemorando', boca: 'aberta', olhos: 'feliz', seed: 11 });
          D.confete(t, E.w_festa - 0.2, 110);
        } },
      // 13. fecho com o Seu Zé (cartão segue/curte/compartilha é automático, y 880 a 1080)
      { de: 'w_fim', ate: 'fim', titulo: 'CALMA, <b>UNIÃO</b><br>E ESPERANÇA', tituloY: 170, tituloTam: 88,
        desenho(D, t) {
          const E = D.E;
          for (let i = 0; i < 3; i++) {
            const a = D.ease.outBack(D.seg(t, E.w_fim + 0.2 + i * 0.25, E.w_fim + 0.55 + i * 0.25));
            if (a <= 0) continue;
            D.pessoa(330 + i * 210, 800, { ...MIN(i), s: 0.95 * a, t, pose: 'comemorando', seed: i * 3, boca: 'sorriso', olhos: 'feliz' });
          }
        } },
    ],
  };
})();

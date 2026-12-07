// Relato: Juliane Koepcke, única sobrevivente do voo LANSA 508 (Peru, 24/12/1971).
// Caiu cerca de 3 km presa à fileira de poltronas, andou 9 dias seguindo a água até um abrigo de
// madeireiros e foi levada de canoa; 11 dias na selva. Blocos com semZe: true são "cinema" (sem o Seu Zé).
(function () {
  const JU = { pele: '#f1c9a5', cabelo: '#d8b25a', roupa: '#d9587a', calca: '#d9587a', cinto: false };
  const MAE = { pele: '#ecc29c', cabelo: '#8a6a44', roupa: '#4f7fb8', calca: '#3a3a46' };
  const PAI = { pele: '#e3b08a', cabelo: '#6b5a48', roupa: '#7a8a4a', calca: '#4a3a2a', barba: '#6b5a48' };
  const MAD = [{ pele: '#a86f48', cabelo: '#1c140e', roupa: '#c9a03a', calca: '#3a3a46' },
               { pele: '#8f5c3a', cabelo: '#1c140e', roupa: '#5a8a5a', calca: '#2c2c36', chapeu: '#6a4c2c' }];

  // ── cenários ──────────────────────────────────────────────────────────
  function ceu(D, cores, a = 1) {
    const c = D.ctx, g = c.createLinearGradient(0, 0, 0, 1920);
    g.addColorStop(0, cores[0]); g.addColorStop(1, cores[1]);
    c.save(); c.globalAlpha *= a; c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); c.restore();
  }
  function nuvem(D, x, y, s, cor, a = 1) {
    const c = D.ctx; c.save(); c.globalAlpha *= a; c.fillStyle = cor;
    for (const [dx, dy, r] of [[-90, 10, 55], [-35, -25, 70], [35, -15, 62], [95, 12, 50], [0, 25, 60]]) {
      c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, 7); c.fill();
    }
    c.restore();
  }
  // copa da selva vista de cima / de longe: fileiras de bolas verdes
  function copa(D, y, t, escala = 1, desl = 0) {
    const c = D.ctx; c.save();
    const cores = ['#1f5a2a', '#2a7034', '#18481f', '#357d3a'];
    c.fillStyle = '#123d18'; c.fillRect(0, y, 1080, 1920 - y);
    for (let fila = 0; fila < 7; fila++) {
      const yy = y + fila * 70 * escala, r = (46 + fila * 10) * escala;
      for (let i = -1; i < 14; i++) {
        const x = ((i * 90 * escala + fila * 37 + desl) % (1260)) - 90;
        c.fillStyle = cores[(i + fila) % 4];
        c.beginPath(); c.arc(x, yy + D.L.hash(i * 3 + fila) * 20, r, 0, 7); c.fill();
      }
    }
    c.restore();
  }
  // árvore de lado (tronco e copa)
  function arvore(D, x, chao, h, cor = '#245e2c') {
    const c = D.ctx; c.save();
    c.fillStyle = '#4a3220'; c.fillRect(x - 14, chao - h, 28, h);
    c.fillStyle = cor;
    for (const [dx, dy, r] of [[0, -h, 90], [-70, -h + 40, 70], [70, -h + 40, 70], [0, -h - 60, 70]]) { c.beginPath(); c.arc(x + dx, chao + dy, r, 0, 7); c.fill(); }
    c.restore();
  }
  function cipos(D, t) {
    const c = D.ctx; c.save(); c.strokeStyle = '#2f6b2f'; c.lineWidth = 8;
    for (let i = 0; i < 6; i++) {
      const x = 80 + i * 190, l = 220 + D.L.hash(i) * 260, b = Math.sin(t * 1.2 + i) * 12;
      c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + b, l * 0.5, x + b * 1.5, l); c.stroke();
      c.fillStyle = '#3f8a3a'; c.beginPath(); c.ellipse(x + b * 1.5, l, 16, 9, 0.5, 0, 7); c.fill();
    }
    c.restore();
  }
  // avião visto de lado, nariz para a direita
  function aviao(D, x, y, s, ang = 0, partido = 0) {
    const c = D.ctx; c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
    const corpo = (x0, x1) => {
      c.fillStyle = '#e9edf2'; c.beginPath(); c.roundRect(x0, -38, x1 - x0, 76, 38); c.fill();
      c.fillStyle = '#c8503a'; c.fillRect(x0 + 20, 4, x1 - x0 - 40, 10);
      c.fillStyle = '#5b8fc9'; for (let wx = x0 + 40; wx < x1 - 50; wx += 42) { c.beginPath(); c.roundRect(wx, -18, 22, 18, 6); c.fill(); }
    };
    if (!partido) {
      corpo(-260, 260);
      c.fillStyle = '#e9edf2'; c.beginPath(); c.moveTo(-240, -30); c.lineTo(-290, -120); c.lineTo(-230, -120); c.lineTo(-180, -30); c.fill(); // leme
      c.fillStyle = '#cfd5dc'; c.beginPath(); c.moveTo(-40, 10); c.lineTo(-110, 120); c.lineTo(-60, 120); c.lineTo(60, 10); c.fill();  // asa
      for (const hx of [-75, -20]) { c.fillStyle = '#9aa3ad'; c.beginPath(); c.roundRect(hx, 40, 46, 26, 10); c.fill(); }
      c.fillStyle = '#2c3e55'; c.beginPath(); c.ellipse(232, -10, 22, 14, 0, 0, 7); c.fill();
    } else {
      // dois pedaços se afastando
      const p = partido;
      c.save(); c.translate(-30 * p, 20 * p); c.rotate(-0.4 * p); corpo(-260, -10);
      c.fillStyle = '#e9edf2'; c.beginPath(); c.moveTo(-240, -30); c.lineTo(-290, -120); c.lineTo(-230, -120); c.lineTo(-180, -30); c.fill(); c.restore();
      c.save(); c.translate(40 * p, 60 * p); c.rotate(0.5 * p); corpo(10, 260); c.restore();
      c.save(); c.translate(-10, 120 * p); c.rotate(1.4 * p);
      c.fillStyle = '#cfd5dc'; c.beginPath(); c.moveTo(-40, 10); c.lineTo(-110, 120); c.lineTo(-60, 120); c.lineTo(60, 10); c.fill(); c.restore();
    }
    c.restore();
  }
  function raio(D, x, y, h, a = 1) {
    const c = D.ctx; c.save(); c.globalAlpha *= a; c.strokeStyle = '#fff6b0'; c.lineWidth = 12; c.lineJoin = 'round';
    c.shadowColor = '#fff3a0'; c.shadowBlur = 40;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - 40, y + h * 0.3); c.lineTo(x + 30, y + h * 0.45); c.lineTo(x - 30, y + h * 0.75); c.lineTo(x + 10, y + h); c.stroke();
    c.restore();
  }
  // fileira de 3 poltronas com a Juliane na da janela (direita)
  function poltronas(D, x, y, s, ang, t, olhos = 'medo') {
    const c = D.ctx; c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
    for (let i = 0; i < 3; i++) {
      const px = -150 + i * 100;
      c.fillStyle = '#2f4f8a'; c.beginPath(); c.roundRect(px - 44, -120, 88, 120, 14); c.fill();   // encosto
      c.fillStyle = '#26406f'; c.beginPath(); c.roundRect(px - 48, -10, 96, 36, 10); c.fill();      // assento
    }
    c.restore();
    // a menina sentada na poltrona da direita
    const R = Math.cos(ang), S = Math.sin(ang), px = 50 * s, py = 10 * s;
    D.pessoa(x + px * R - py * S, y + px * S + py * R + 70 * s, { ...JU, s: 0.62 * s, pose: 'sentado', t, olhos, boca: olhos === 'medo' ? 'grito' : 'neutra', sombra: false });
    // cinto
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
    c.strokeStyle = '#d9d9d9'; c.lineWidth = 9; c.beginPath(); c.moveTo(12, -4); c.lineTo(88, -4); c.stroke();
    c.fillStyle = '#bfbfbf'; c.fillRect(42, -12, 18, 16);
    c.restore();
  }
  // rio visto de lado, correndo para a direita
  function rio(D, y, t, desl) {
    const c = D.ctx; c.save();
    const g = c.createLinearGradient(0, y, 0, 1920); g.addColorStop(0, '#5f7f6a'); g.addColorStop(1, '#2e4a3c');
    c.fillStyle = g; c.fillRect(0, y, 1080, 1920 - y);
    c.strokeStyle = 'rgba(220,240,230,0.35)'; c.lineWidth = 5;
    for (let i = 0; i < 14; i++) {
      const xx = ((i * 140 - desl * 1.4) % 1260 + 1260) % 1260 - 90, yy = y + 30 + (i % 4) * 50;
      c.beginPath(); c.moveTo(xx, yy); c.quadraticCurveTo(xx + 30, yy - 10, xx + 60, yy); c.stroke();
    }
    c.restore();
  }
  function abrigo(D, x, chao) {
    const c = D.ctx; c.save();
    c.fillStyle = '#5a3c22'; for (const dx of [-150, 150]) c.fillRect(x + dx - 10, chao - 200, 20, 200);
    c.fillStyle = '#c9a85a'; c.beginPath(); c.moveTo(x - 210, chao - 190); c.lineTo(x, chao - 300); c.lineTo(x + 210, chao - 190); c.closePath(); c.fill();
    c.strokeStyle = '#a3843f'; c.lineWidth = 5; for (let i = -180; i <= 180; i += 30) { c.beginPath(); c.moveTo(x + i * 0.05, chao - 296); c.lineTo(x + i, chao - 192); c.stroke(); }
    c.fillStyle = '#6b4a2a'; c.fillRect(x - 160, chao - 70, 320, 18);
    c.restore();
  }
  function canoa(D, x, y, s = 1) {
    const c = D.ctx; c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = '#6b4423'; c.beginPath(); c.moveTo(-260, -30); c.quadraticCurveTo(0, 70, 260, -30); c.lineTo(230, 0); c.quadraticCurveTo(0, 50, -230, 0); c.closePath(); c.fill();
    c.fillStyle = '#5a381c'; c.beginPath(); c.moveTo(-260, -30); c.lineTo(260, -30); c.quadraticCurveTo(0, 70, -260, -30); c.fill();
    c.restore();
  }
  function bala(D, x, y, cor, ang) {
    const c = D.ctx; c.save(); c.translate(x, y); c.rotate(ang); c.fillStyle = cor;
    c.beginPath(); c.ellipse(0, 0, 26, 18, 0, 0, 7); c.fill();
    c.beginPath(); c.moveTo(-24, 0); c.lineTo(-44, -14); c.lineTo(-44, 14); c.fill();
    c.beginPath(); c.moveTo(24, 0); c.lineTo(44, -14); c.lineTo(44, 14); c.fill();
    c.restore();
  }
  function selo(D, txt, x, y, a, cor = D.LIME) { // etiqueta no canvas
    const c = D.ctx; if (a <= 0) return; c.save(); c.globalAlpha *= Math.min(1, a);
    c.font = '800 54px "Archivo Black", Impact, sans-serif'; const w = c.measureText(txt).width + 50;
    c.translate(x, y); c.scale(0.7 + 0.3 * Math.min(1, a), 0.7 + 0.3 * Math.min(1, a));
    c.fillStyle = cor; c.beginPath(); c.roundRect(-w / 2, -42, w, 80, 40); c.fill();
    c.fillStyle = '#111'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 0, 0);
    c.restore();
  }

  window.REEL = {
    fundo: 'noite',
    blocos: [
      // 1. gancho, com o Seu Zé
      { de: 'inicio', ate: 'w_voo', titulo: 'ELA <b>CAIU</b> DO CÉU<br>E SOBREVIVEU', tituloY: 150, tituloTam: 92,
        desenho(D, t) {
          const E = D.E;
          copa(D, 860, t, 0.8, t * 10);
          const q = (t * 0.25) % 1, y = 360 + q * 380;
          poltronas(D, 540, y, 0.9, Math.sin(t * 2) * 0.25, t);
          for (let i = 0; i < 3; i++) nuvem(D, 160 + i * 380, ((700 - t * 260 - i * 230) % 900 + 900) % 900 + 260, 0.6, 'rgba(255,255,255,0.18)');
          selo(D, 'SOZINHA', 540, 1010, D.ease.outBack(D.seg(t, E.d_sozinha - 0.1, E.d_sozinha + 0.35)));
        } },
      // 2. o voo (cinema)
      { de: 'w_voo', ate: 'w_raio', semZe: true, titulo: '<b>JULIANE</b>, 17 ANOS', tituloY: 230, tituloTam: 84,
        textos: [{ html: 'véspera de <b>Natal</b>, 1971', at: 't_natal', y: 350, size: 56 }],
        desenho(D, t) {
          ceu(D, ['#2c5a8f', '#9cc3e4']);
          for (let i = 0; i < 4; i++) nuvem(D, ((i * 330 - t * 90) % 1400 + 1400) % 1400 - 160, 520 + (i % 2) * 300, 1.1, 'rgba(255,255,255,0.8)');
          copa(D, 1460, t, 1, t * 40);
          aviao(D, 540, 820 + Math.sin(t * 1.6) * 12, 1.4, Math.sin(t * 1.2) * 0.03);
          // janelinha ampliada: mãe e filha
          const c = D.ctx; c.save();
          c.fillStyle = '#e9edf2'; c.beginPath(); c.arc(540, 1150, 170, 0, 7); c.fill();
          c.fillStyle = '#8fb6dc'; c.beginPath(); c.arc(540, 1150, 140, 0, 7); c.fill();
          c.beginPath(); c.arc(540, 1150, 140, 0, 7); c.clip();
          D.pessoa(470, 1330, { ...MAE, s: 0.75, pose: 'sentado', t, sombra: false, boca: 'sorriso' });
          D.pessoa(600, 1330, { ...JU, s: 0.7, pose: 'sentado', t, sombra: false, dir: -1, boca: 'sorriso' });
          c.restore();
        } },
      // 3. tempestade e raio (cinema)
      { de: 'w_raio', ate: 'w_queda', semZe: true, titulo: 'A <b>TEMPESTADE</b>', tituloY: 230,
        desenho(D, t) {
          const E = D.E, flash = Math.max(0, 1 - Math.abs(t - E.x_raio) * 3);
          ceu(D, ['#141826', '#2c3346']);
          for (let i = 0; i < 6; i++) nuvem(D, ((i * 220 - t * 150) % 1400 + 1400) % 1400 - 160, 420 + (i % 3) * 330, 1.5, i % 2 ? '#3a4258' : '#2a3044');
          const p = D.seg(t, E.x_raio + 0.3, E.w_queda - 0.2);
          const tre = t > E.x_raio ? Math.sin(t * 40) * 10 * (1 - p) : 0;
          aviao(D, 540 + tre, 860 + tre + p * 120, 1.3, 0.05 + p * 0.3, D.ease.outCubic(p));
          if (t > E.x_raio - 0.05 && t < E.x_raio + 0.5) raio(D, 520, 300, 520, 1 - D.seg(t, E.x_raio + 0.2, E.x_raio + 0.5));
          if (flash > 0) { D.ctx.save(); D.ctx.globalAlpha = flash * 0.55; D.ctx.fillStyle = '#fff'; D.ctx.fillRect(0, 0, 1080, 1920); D.ctx.restore(); }
          // chuva
          const c = D.ctx; c.save(); c.strokeStyle = 'rgba(180,200,230,0.35)'; c.lineWidth = 3;
          for (let i = 0; i < 70; i++) { const x = D.L.hash(i) * 1200, y = ((D.L.hash(i * 2) * 1920 + t * 1400) % 1920); c.beginPath(); c.moveTo(x, y); c.lineTo(x - 18, y + 50); c.stroke(); }
          c.restore();
        } },
      // 4. a queda (cinema)
      { de: 'w_queda', ate: 'w_l1', semZe: true, titulo: 'A <b>QUEDA</b>', tituloY: 230,
        textos: [{ html: 'cerca de<br><b>{n}</b> metros', at: 'd_3mil', y: 360, size: 84, lh: 1.05, conta: { de: 'd_3mil', dur: 1.4, a: 0, b: 3000 } }],
        desenho(D, t) {
          const E = D.E, p = D.seg(t, E.w_queda, E.w_l1);
          ceu(D, ['#4a5a78', '#8aa0b8']);
          // nuvens subindo (ela desce)
          for (let i = 0; i < 6; i++) nuvem(D, 140 + (i * 377) % 820, ((1900 - t * 700 - i * 330) % 2200 + 2200) % 2200 - 150, 1.2, 'rgba(255,255,255,0.55)');
          if (p > 0.55) copa(D, 1900 - (p - 0.55) * 1000, t, 1.3, 0);
          poltronas(D, 540, 820, 1.5, t * 2.2, t);
        } },
      // 5. lição 1, com o Seu Zé
      { de: 'w_l1', ate: 'w_acorda', titulo: 'LIÇÃO <b>1</b>', tituloY: 200,
        textos: [{ html: '<b>O CINTO</b>', at: 'd_cinto', y: 330, size: 80 },
                 { html: 'girou feito <b>hélice</b>', at: 'd_helice', y: 960, size: 60 }],
        desenho(D, t) {
          const E = D.E, gira = D.seg(t, E.d_helice - 0.4, E.d_helice + 0.2);
          poltronas(D, 540, 700, 1.25, gira * t * 6, t, 'abertos');
          // setas de giro
          if (gira > 0) for (let i = 0; i < 2; i++) {
            const a0 = t * 4 + i * Math.PI, c = D.ctx; c.save(); c.globalAlpha = gira; c.strokeStyle = D.LIME; c.lineWidth = 10; c.lineCap = 'round';
            c.beginPath(); c.arc(540, 660, 260, a0, a0 + 1.2); c.stroke(); c.restore();
          }
          // brilho no cinto
          const b = D.seg(t, E.d_cinto - 0.1, E.d_cinto + 0.3) * (1 - gira);
          if (b > 0) D.circulo(540 + 85, 700 - 5, 55, 'rgba(182,255,31,0.35)', b * (0.6 + 0.4 * Math.sin(t * 8)));
        } },
      // 6. acorda no chão da mata (cinema)
      { de: 'w_acorda', ate: 'w_pais', semZe: true, titulo: 'SOZINHA<br>NA <b>SELVA</b>', tituloY: 230, tituloTam: 84,
        textos: [{ html: '<b>1</b> de 92', at: 'd_so', y: 470, size: 100 }],
        desenho(D, t) {
          const E = D.E;
          ceu(D, ['#0f2a16', '#24502a']);
          for (const [x, h, cor] of [[80, 900, '#1d4a24'], [330, 1050, '#245e2c'], [800, 980, '#1d4a24'], [1010, 860, '#245e2c']]) arvore(D, x, 1380, h, cor);
          cipos(D, t);
          const c = D.ctx; c.fillStyle = '#3a2a18'; c.fillRect(0, 1330, 1080, 600);
          c.fillStyle = '#2f6b2f'; for (let i = 0; i < 26; i++) { c.beginPath(); c.ellipse(D.L.hash(i) * 1080, 1340 + D.L.hash(i * 5) * 30, 40, 14, D.L.hash(i * 7) - 0.5, 0, 7); c.fill(); }
          // poltrona tombada
          c.save(); c.translate(880, 1320); c.rotate(-0.5); c.scale(1.6, 1.6); c.fillStyle = '#2f4f8a'; c.beginPath(); c.roundRect(-44, -120, 88, 120, 14); c.fill(); c.restore();
          // ela acorda: deitada -> sentada
          const p = D.ease.inOutCubic ? D.ease.inOutCubic(D.seg(t, E.w_acorda + 0.6, E.w_acorda + 2.2)) : D.seg(t, E.w_acorda + 0.6, E.w_acorda + 2.2);
          const pose = D.pose('deitado', 'sentado', p);
          D.pessoa(470 + (1 - p) * 80, 1340, { ...JU, s: 2.0, pose, t, olhos: p < 0.3 ? 'fechados' : 'medo' });
          // machucados
          const m = D.seg(t, E.x_clav - 0.1, E.x_clav + 0.3);
          if (m > 0 && t < E.d_so) { selo(D, 'CLAVÍCULA QUEBRADA', 540, 820, m, '#ff6a5a'); }
        } },
      // 7. aprendeu com os pais (cinema, lembrança)
      { de: 'w_pais', ate: 'w_l2', semZe: true, titulo: 'ELA <b>CONHECIA</b><br>A FLORESTA', tituloY: 230, tituloTam: 84,
        desenho(D, t) {
          const E = D.E;
          ceu(D, ['#3d6b3a', '#a8c98a']);
          for (const [x, h] of [[90, 800], [990, 760]]) arvore(D, x, 1300, h);
          const c = D.ctx; c.fillStyle = '#6b8a3a'; c.fillRect(0, 1290, 1080, 700);
          // moldura de lembrança
          c.save(); c.globalAlpha = 0.35; c.fillStyle = '#f5e6b8'; c.fillRect(0, 0, 1080, 1920); c.restore();
          D.pessoa(260, 1300, { ...PAI, s: 1.75, pose: 'apontando', t, boca: 'sorriso' });
          D.pessoa(560, 1300, { ...MAE, s: 1.65, pose: 'em_pe', t, dir: -1, boca: 'sorriso' });
          D.pessoa(830, 1300, { ...JU, s: 1.4, pose: 'em_pe', t, dir: -1, boca: 'sorriso' });
          selo(D, 'PAIS BIÓLOGOS', 540, 600, D.ease.outBack(D.seg(t, E.d_pais - 0.1, E.d_pais + 0.35)));
        } },
      // 8. lição 2, com o Seu Zé: segue a água
      { de: 'w_l2', ate: 'w_rio', titulo: 'LIÇÃO <b>2</b>', tituloY: 200,
        textos: [{ html: 'segue a <b>ÁGUA</b>', at: 'd_agua', y: 330, size: 80 }],
        desenho(D, t) {
          const E = D.E, c = D.ctx, p = D.seg(t, E.d_agua, E.d_gente);
          // riacho fino que engrossa até virar rio, com casinha no fim
          c.save(); c.strokeStyle = '#4fa3d9'; c.lineCap = 'round';
          const pts = [[200, 470], [330, 560], [260, 680], [460, 760], [640, 820], [820, 900]];
          for (let i = 0; i < pts.length - 1; i++) {
            if (p * (pts.length - 1) < i) break;
            c.lineWidth = 10 + i * 14; c.beginPath(); c.moveTo(...pts[i]); c.lineTo(...pts[i + 1]); c.stroke();
          }
          c.restore();
          const g = D.ease.outBack(D.seg(t, E.d_gente - 0.1, E.d_gente + 0.35));
          if (g > 0) { c.save(); c.translate(860, 840); c.scale(g, g);
            c.fillStyle = '#e3d4b0'; c.fillRect(-60, -70, 120, 70); c.fillStyle = '#a0442c'; c.beginPath(); c.moveTo(-75, -70); c.lineTo(0, -125); c.lineTo(75, -70); c.fill(); c.restore(); }
        } },
      // 9. rio abaixo (cinema)
      { de: 'w_rio', ate: 'w_l3', semZe: true, titulo: '<b>RIO ABAIXO</b>', tituloY: 230,
        desenho(D, t) {
          const E = D.E, desl = t * 160;
          ceu(D, ['#2f6a3a', '#7fae6a']);
          for (let i = 0; i < 6; i++) { const x = ((i * 260 - desl * 0.5) % 1560 + 1560) % 1560 - 240; arvore(D, x, 1080, 620 + (i % 3) * 120, i % 2 ? '#245e2c' : '#1d4a24'); }
          const c = D.ctx; c.fillStyle = '#4a6a2a'; c.fillRect(0, 1040, 1080, 60);
          rio(D, 1090, t, desl);
          // ela andando com água pela cintura
          D.pessoa(470, 1420, { ...JU, s: 2.0, pose: 'andando', t });
          c.save(); c.globalAlpha = 0.88; rio(D, 1250, t, desl); c.restore(); // água pela cintura
          // balas
          const b = D.seg(t, E.t_balas - 0.1, E.t_balas + 0.4);
          if (b > 0) for (let i = 0; i < 3; i++) bala(D, 620 + i * 90, 560 - b * 40 + Math.sin(t * 3 + i) * 8, ['#ff5a7a', '#ffd23a', '#5ad1ff'][i], 0.3 * i - 0.3);
          selo(D, 'DIA APÓS DIA', 540, 420, D.seg(t, E.w_rio + 2, E.w_rio + 2.4));
        } },
      // 10. lição 3, com o Seu Zé
      { de: 'w_l3', ate: 'w_abrigo', titulo: 'LIÇÃO <b>3</b>', tituloY: 200,
        textos: [{ html: '<b>NÃO PARAR</b>', at: 'd_parar', y: 330, size: 84 }],
        desenho(D, t) {
          const E = D.E, c = D.ctx;
          // pegadas seguindo em frente
          const n = Math.floor(D.seg(t, E.w_l3, E.w_abrigo - 0.3) * 10);
          c.save(); c.fillStyle = D.LIME;
          for (let i = 0; i < n; i++) { const x = 170 + i * 80, y = 760 + (i % 2) * 50 - i * 14; c.beginPath(); c.ellipse(x, y, 18, 28, 1.2, 0, 7); c.fill(); }
          c.restore();
        } },
      // 11. o abrigo e o resgate (cinema)
      { de: 'w_abrigo', ate: 'w_fim', semZe: true, titulo: 'O <b>RESGATE</b>', tituloY: 230,
        textos: [{ html: '<b>11</b> dias na selva', at: 'd_11', y: 370, size: 76 }],
        desenho(D, t) {
          const E = D.E, c = D.ctx;
          ceu(D, ['#2f6a3a', '#9cc78a']);
          arvore(D, 980, 1120, 760); arvore(D, 70, 1120, 700);
          c.fillStyle = '#5a7a2a'; c.fillRect(0, 1100, 1080, 70);
          rio(D, 1160, t, 0);
          abrigo(D, 600, 1110);
          const canoaP = D.ease.outCubic(D.seg(t, E.d_canoa - 1.6, E.d_canoa + 0.2));
          if (t < E.d_canoa - 1.6) {
            D.pessoa(600, 1100, { ...JU, s: 1.3, pose: 'sentado', t, olhos: 'abertos' });
          } else {
            // canoa chega da esquerda com dois madeireiros e leva ela
            const sai = D.seg(t, E.d_canoa + 0.8, E.w_fim);
            const x = -400 + canoaP * 860 + sai * 1000;
            D.pessoa(x - 190, 1300, { ...MAD[0], s: 1.15, pose: 'sentado', t, sombra: false });
            if (t > E.d_canoa) D.pessoa(x, 1300, { ...JU, s: 1.1, pose: 'sentado', t, sombra: false, boca: 'sorriso' });
            D.pessoa(x + 190, 1300, { ...MAD[1], s: 1.15, pose: 'sentado', t, sombra: false, dir: -1 });
            canoa(D, x, 1310, 1.4);
            if (t <= E.d_canoa) D.pessoa(600, 1100, { ...JU, s: 1.3, pose: 'bracos_cima', t, boca: 'sorriso' });
          }
          selo(D, 'ABRIGO', 600, 700, D.ease.outBack(D.seg(t, E.d_abrigo - 0.1, E.d_abrigo + 0.35)) * (1 - D.seg(t, E.d_canoa - 1.8, E.d_canoa - 1.4)));
        } },
      // 12. fecho com o Seu Zé
      { de: 'w_fim', ate: 'fim', titulo: 'PERDIDO<br>NO <b>MATO</b>?', tituloY: 180, tituloTam: 92,
        textos: [{ html: '1. fica <b>calmo</b><br>2. acha a <b>água</b><br>3. segue <b>rio abaixo</b>', at: 'w_fim', y: 520, size: 64, lh: 1.25 }],
        desenho(D, t) { } },
    ],
  };
})();

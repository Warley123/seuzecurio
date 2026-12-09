// Capa chamativa do vídeo (1080x1920 JPG), para o Buffer usar como capa.
//   node publicar/capa.mjs fundo.png saida.jpg "SELO" "TÍTULO GRANDE|segunda linha" "frase menor" [cor do selo]
// No título, "|" quebra a linha e *palavra* fica amarela. O texto fica no meio (y 820 a 1480), que é a parte
// que aparece no quadradinho do perfil do Instagram. Fundo: um quadro limpo do vídeo
// (3D: node motor3d/filmar.mjs <nome> quadro <t> fundo.png).
import { createRequire } from 'module'; const require = createRequire('/opt/node-tools/');
const { chromium } = require('playwright'); import fs from 'fs'; import path from 'path';
const [fundo, saida, selo, titulo, frase, corSelo = '#ff3b5c'] = process.argv.slice(2);
if (!frase) { console.log('uso: node publicar/capa.mjs fundo.png saida.jpg "SELO" "TÍTULO|linha 2" "frase" [cor]'); process.exit(1); }
const repo = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const fonte = 'file://' + path.join(repo, 'reels/_modelo/brand/fonts/BricolageGrotesque.woff2');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const tit = esc(titulo).split('|').map((l) => l.replace(/\*(.+?)\*/g, '<i>$1</i>')).join('<br>');
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: B; src: url('${fonte}'); font-weight: 200 800; }
html, body { margin: 0; width: 1080px; height: 1920px; overflow: hidden; font-family: B, sans-serif; }
#f { position: absolute; inset: 0; background: url('file://${path.resolve(fundo)}') center / cover; filter: saturate(1.25) contrast(1.08); }
#e { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0,0,0,0) 30%, rgba(0,0,0,.55) 48%, rgba(0,0,0,.72) 62%, rgba(0,0,0,.35) 82%, rgba(0,0,0,0) 100%); }
#c { position: absolute; left: 0; right: 0; top: 820px; text-align: center; }
.selo { display: inline-block; background: ${corSelo}; color: #fff; font-weight: 800; font-size: 50px; letter-spacing: 1px; padding: 14px 38px;
  border-radius: 18px; transform: rotate(-3deg); box-shadow: 0 8px 0 rgba(0,0,0,.35); }
h1 { margin: 34px 30px 0; font-weight: 800; font-size: 150px; line-height: .92; color: #fff; letter-spacing: -2px;
  -webkit-text-stroke: 16px #1d1512; paint-order: stroke fill; text-shadow: 0 12px 0 rgba(0,0,0,.4); }
h1 i { font-style: normal; color: #ffd23a; }
p { margin: 30px 40px 0; font-weight: 800; font-size: 58px; color: #fff; -webkit-text-stroke: 9px #1d1512; paint-order: stroke fill; }
#m { position: absolute; bottom: 60px; left: 0; right: 0; text-align: center; font-weight: 700; font-size: 34px; color: rgba(255,255,255,.85);
  -webkit-text-stroke: 5px rgba(0,0,0,.6); paint-order: stroke fill; }
</style></head><body><div id="f"></div><div id="e"></div>
<div id="c"><div class="selo">${esc(selo)}</div><h1>${tit}</h1><p>${esc(frase)}</p></div><div id="m">@seuzecurio</div></body></html>`;
const tmp = path.join(path.dirname(path.resolve(saida)), '.capa.html'); fs.writeFileSync(tmp, html);
const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
await p.goto('file://' + tmp); await p.evaluate(() => document.fonts.ready);
// título grande demais? diminui até caber em 1080 de largura
await p.evaluate(() => { const h = document.querySelector('h1'); let s = 150; while (h.scrollWidth > 1040 && s > 80) { s -= 6; h.style.fontSize = s + 'px'; } });
await p.screenshot({ path: saida, type: 'jpeg', quality: 90 }); await b.close(); fs.rmSync(tmp);
console.log('capa pronta', saida);

// Filma um reel 3D (reels/<nome>/3d/cena.js), rodando da raiz do repositório:
//   node motor3d/filmar.mjs <nome> previa [t1,t2,...]   -> reels/<nome>/3d/previa.png (folha de quadros)
//   node motor3d/filmar.mjs <nome> video                 -> reels/<nome>/3d/<nome>.mp4 (30 qps, com audio/master.wav)
//   node motor3d/filmar.mjs <nome> quadro <t> saida.png  -> um quadro sem textos (fundo da capa)
import { createRequire } from 'module'; const require = createRequire('/opt/node-tools/');
const { chromium } = require('playwright'); import http from 'http'; import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process';
const repo = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const nome = process.argv[2], modo = process.argv[3] || 'previa', pasta = path.join(repo, 'reels', nome);
if (!nome || !fs.existsSync(pasta)) { console.log('uso: node motor3d/filmar.mjs <nome> previa|video'); process.exit(1); }
// dados.json: eventos e duração (roteiro.yaml), boca e palavras (audio/fala.json)
const rot = fs.readFileSync(path.join(pasta, 'roteiro.yaml'), 'utf8');
const dur = Number(rot.match(/^duration:\s*([\d.]+)/m)[1]);
const ev = {}; const bloco = rot.split(/^events:\s*$/m)[1] || '';
for (const l of bloco.split('\n')) { const m = l.match(/^\s+(\w+):\s*([\d.]+)/); if (m) ev[m[1]] = Number(m[2]); else if (/^\S/.test(l)) break; }
const fala = JSON.parse(fs.readFileSync(path.join(pasta, 'audio/fala.json'), 'utf8'));
fs.writeFileSync(path.join(pasta, '3d/dados.json'), JSON.stringify({ ev, dur, fps: fala.fps, open: fala.open, words: fala.words }));
const tipos = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg' };
const PORTA = Number(process.env.PORTA || 8767);
const srv = http.createServer((q, s) => { const f = path.join(repo, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(repo) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.statusCode = 404; return s.end(); }
  s.setHeader('Content-Type', tipos[path.extname(f)] || 'application/octet-stream'); s.end(fs.readFileSync(f)); }).listen(PORTA);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
async function pagina() { const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', (e) => console.log('ERRO', e.message)); p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('console', m.text()); });
  await p.goto(`http://localhost:${PORTA}/motor3d/index.html?reel=${nome}`); await p.waitForFunction(() => window.PRONTO, null, { timeout: 180000 }); return p; }
if (modo === 'quadro') { // quadro limpo (sem textos) para a capa: node motor3d/filmar.mjs <nome> quadro <t> <saida.png>
  const p = await pagina(); const t = Number(process.argv[4]);
  await p.evaluate((t) => { window.render(t); document.querySelectorAll('.ov, #balao, #flash').forEach((e) => (e.style.display = 'none')); }, t);
  await p.screenshot({ path: process.argv[5] }); console.log('quadro pronto', process.argv[5]);
} else if (modo === 'previa') {
  const p = await pagina(); const tempos = (process.argv[4] || '1,5,8,11,14,16,19,23,25.5,28').split(',').map(Number);
  const dp = path.join(pasta, '3d/prev'); fs.rmSync(dp, { recursive: true, force: true }); fs.mkdirSync(dp, { recursive: true });
  for (const [i, t] of tempos.entries()) { await p.evaluate((t) => window.render(t), t); await p.screenshot({ path: path.join(dp, `${i}.png`) }); }
  const lista = tempos.map((_, i) => path.join(dp, `${i}.png`)), col = Math.min(5, lista.length);
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...lista.flatMap((f) => ['-i', f]), '-filter_complex',
    lista.map((_, i) => `[${i}]scale=360:-1[v${i}]`).join(';') + ';' + lista.map((_, i) => `[v${i}]`).join('') + `xstack=inputs=${lista.length}:fill=black:layout=` +
    lista.map((_, i) => `${(i % col) * 360}_${Math.floor(i / col) * 640}`).join('|'), path.join(pasta, '3d/previa.png')]);
  console.log('previa pronta:', tempos.join(' '));
} else {
  const FPS = 30, N = Math.round(dur * FPS), WORK = Number(process.env.WORK || 4);
  const dir = path.join(pasta, '3d/quadros'); fs.mkdirSync(dir, { recursive: true });
  const t0 = Date.now(); const feito = (i) => fs.existsSync(path.join(dir, `q${String(i).padStart(5, '0')}.jpg`));
  if (process.env.LIMPA) { fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); }
  await Promise.all([...Array(WORK).keys()].map(async (w) => { const p = await pagina();
    for (let i = w; i < N; i += WORK) { if (feito(i)) continue; await p.evaluate((t) => window.render(t), i / FPS);
      await p.screenshot({ path: path.join(dir, `q${String(i).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 92 });
      if (w === 0 && i % 60 === 0) console.log(`quadro ${i}/${N} (${((Date.now() - t0) / 1000).toFixed(0)} s)`); } }));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', path.join(dir, 'q%05d.jpg'), '-i', path.join(pasta, 'audio/master.wav'),
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', path.join(pasta, `3d/${nome}.mp4`)]);
  console.log('video pronto', ((Date.now() - t0) / 1000).toFixed(0), 's');
}
await b.close(); srv.close();

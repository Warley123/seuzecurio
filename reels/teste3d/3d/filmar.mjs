// node 3d/filmar.mjs previa  -> 3d/previa.png (folha de quadros)
// node 3d/filmar.mjs video   -> 3d/quadros/*.jpg (30 qps) e 3d/teste3d.mp4
import { createRequire } from 'module'; const require = createRequire('/opt/node-tools/');
const { chromium } = require('playwright'); import http from 'http'; import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process';
const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const tipos = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.woff2': 'font/woff2' };
const srv = http.createServer((q, s) => { const f = path.join(raiz, decodeURIComponent(q.url.split('?')[0]));
  if (!fs.existsSync(f)) { s.statusCode = 404; return s.end(); } s.setHeader('Content-Type', tipos[path.extname(f)] || 'application/octet-stream'); s.end(fs.readFileSync(f)); }).listen(8766);
const modo = process.argv[2] || 'previa';
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
async function pagina() { const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', (e) => console.log('ERRO', e.message)); p.on('console', (m) => { if (m.type() === 'error') console.log('console', m.text()); });
  await p.goto('http://localhost:8766/3d/index.html'); await p.waitForFunction(() => window.PRONTO, null, { timeout: 120000 }); return p; }
if (modo === 'previa') {
  const p = await pagina(); const tempos = (process.argv[3] || '1,3.5,5.5,7.5,10,12,15,17.5,19.5,21.5').split(',').map(Number);
  fs.mkdirSync(path.join(raiz, '3d/prev'), { recursive: true });
  for (const [i, t] of tempos.entries()) { await p.evaluate((t) => window.render(t), t); await p.screenshot({ path: path.join(raiz, `3d/prev/${i}.png`) }); }
  const lista = tempos.map((_, i) => path.join(raiz, `3d/prev/${i}.png`));
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...lista.flatMap((f) => ['-i', f]), '-filter_complex',
    lista.map((_, i) => `[${i}]scale=360:-1[v${i}]`).join(';') + ';' + lista.map((_, i) => `[v${i}]`).join('') + `xstack=inputs=${lista.length}:layout=` +
    lista.map((_, i) => `${(i % 5) * 360}_${Math.floor(i / 5) * 640}`).join('|'), path.join(raiz, '3d/previa.png')]);
  console.log('previa pronta');
} else {
  const dur = await (await pagina()).evaluate(() => window.DUR); const FPS = 30, N = Math.round(dur * FPS), WORK = 4;
  const dir = path.join(raiz, '3d/quadros'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const t0 = Date.now();
  await Promise.all([...Array(WORK).keys()].map(async (w) => { const p = await pagina();
    for (let i = w; i < N; i += WORK) { await p.evaluate((t) => window.render(t), i / FPS);
      await p.screenshot({ path: path.join(dir, `q${String(i).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 92 });
      if (w === 0 && i % 60 === 0) console.log(`quadro ${i}/${N} (${((Date.now() - t0) / 1000).toFixed(0)} s)`); } }));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', path.join(dir, 'q%05d.jpg'), '-i', path.join(raiz, 'audio/master.wav'),
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', path.join(raiz, '3d/teste3d.mp4')]);
  console.log('video pronto', ((Date.now() - t0) / 1000).toFixed(0), 's');
}
await b.close(); srv.close();

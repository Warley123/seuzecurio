// Base do motor 3D do Seu Zé: renderizador, cena, câmera, ajudantes e os textos na tela.
// Cada reel escreve reels/<nome>/3d/cena.js, importa daqui e chama roda({ quadro, textos }).
//   quadro(t) monta a cena no tempo t e devolve { cam: [x,y,z], olha: [x,y,z], fov }.
//   textos = { titulo: [a, b, html], chips: [[a, b, html]], grandes: [[a, b, (t) => html]],
//              medidores: [[a, b, nome, (t) => fração, rótulo]], baloes: [[a, b, texto, () => Object3D]],
//              flash: [tempos], filtro: (t) => 'css filter' }
// Legenda (uma palavra por vez), marca @seuzecurio e o botão "SEGUE O SEU ZÉ" (a partir de w_fim) são automáticos.
import * as T from 'three';
import { RoundedBoxGeometry } from '/motor3d/RoundedBoxGeometry.js';
export { T };

export const D = window.DADOS, E = D.ev, DUR = D.dur, W = 1080, H = 1920;
export const seg = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
export const lerp = (a, b, p) => a + (b - a) * p;
export const io = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
export const oc = (p) => 1 - Math.pow(1 - p, 3);
export const ob = (p) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); };
export const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const v3 = (x, y, z) => new T.Vector3(x, y, z);

export const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
r.setSize(W, H); r.setPixelRatio(1); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.outputColorSpace = T.SRGBColorSpace;
document.getElementById('palco').prepend(r.domElement);
export const cam = new T.PerspectiveCamera(36, W / H, 0.05, 400);

export const M = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.8, ...o });
export const add = (geo, mat, p = [0, 0, 0], sc = [1, 1, 1], rot = [0, 0, 0], par) => {
  const k = new T.Mesh(geo, mat); k.position.set(...p); k.scale.set(...sc); k.rotation.set(...rot);
  k.castShadow = true; k.receiveShadow = true; par.add(k); return k;
};
export const grupo = (par, p = [0, 0, 0]) => { const g = new T.Group(); g.position.set(...p); par.add(g); return g; };
export const SPH = (rr = 1, a = 32, b = 24) => new T.SphereGeometry(rr, a, b);
export const CAP = (rr, l) => new T.CapsuleGeometry(rr, l, 10, 20);
export const RB = (w, h, d, rr = 0.06) => new RoundedBoxGeometry(w, h, d, 4, rr);
export const texCanvas = (w, h, desenha) => { const c = document.createElement('canvas'); c.width = w; c.height = h; desenha(c.getContext('2d'), w, h);
  const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; return tx; };
// cria uma "cena" (mundo) com luz de sol e céu; cada tomada pode usar um mundo diferente
export function mundo({ ceu = '#9fd0ff', hemi = ['#fff4e0', '#5a6a3a', 1.0], sol = ['#fff1d6', 2.2, [5, 8, 6]], nevoa = null, sombra = 8 } = {}) {
  const s = new T.Scene(); s.background = new T.Color(ceu);
  if (nevoa) s.fog = new T.Fog(nevoa[0], nevoa[1], nevoa[2]);
  const h = new T.HemisphereLight(hemi[0], hemi[1], hemi[2]); s.add(h);
  const d = new T.DirectionalLight(sol[0], sol[1]); d.position.set(...sol[2]); d.castShadow = true; d.shadow.mapSize.set(2048, 2048);
  Object.assign(d.shadow.camera, { left: -sombra, right: sombra, top: sombra, bottom: -sombra, near: 0.5, far: 60 }); d.shadow.radius = 4; d.shadow.bias = -0.0004;
  s.add(d); s.add(d.target);
  return { s, hemi: h, sol: d };
}

// ── textos na tela ───────────────────────────────────────────────────────
const $ = (id) => document.getElementById(id);
const surge = (el, t, a, b, tipo = 'pop') => {
  if (t < a || t > b) { el.style.opacity = 0; return 0; }
  const p = seg(t, a, a + 0.3), q = 1 - seg(t, b - 0.2, b);
  el.style.opacity = Math.min(p * 2, 1) * q;
  el.style.transform = tipo === 'pop' ? `scale(${0.6 + 0.4 * ob(p)})` : `translateY(${(1 - oc(p)) * 40}px)`;
  return p;
};
const palavras = D.words.map((w) => ({ ...w, txt: w.w.replace(/[.,:!?…]+$/g, '').replace(/^[¿¡]/, '') }));
let DESTAQUE = /\d|mil|um$|dois|três|onze|nono|dezessete|noventa|sozinha|raio|cinto|hélice|água|rio|abaixo|canoa|selva|segue|curte|lição/i;
function textos(t, X) {
  const tit = X.titulo; $('titulo').innerHTML = tit ? tit[2] : ''; if (tit) surge($('titulo'), t, tit[0], tit[1]);
  let ch = null; for (const c of X.chips || []) if (t >= c[0] && t < c[1]) ch = c;
  $('chip').firstElementChild.innerHTML = ch ? ch[2] : ''; if (ch) surge($('chip'), t, ch[0], ch[1], 'sobe'); else $('chip').style.opacity = 0;
  let me = null; for (const m of X.medidores || []) if (t >= m[0] && t < m[1]) me = m;
  if (me) { $('medidor').querySelector('.a').textContent = me[2]; $('medidor').querySelector('.b').textContent = me[4] ? me[4](t) : '';
    $('medidor').querySelector('.en').style.width = (Math.max(0, Math.min(1, me[3](t))) * 100).toFixed(1) + '%'; surge($('medidor'), t, me[0], me[1], 'sobe'); }
  else $('medidor').style.opacity = 0;
  let gr = null; for (const g of X.grandes || []) if (t >= g[0] && t < g[1]) gr = g;
  if (gr) { $('grande').innerHTML = gr[2](t); surge($('grande'), t, gr[0], gr[1]); } else $('grande').style.opacity = 0;
  let ba = null; for (const b of X.baloes || []) if (t >= b[0] && t < b[1]) ba = b;
  const bal = $('balao');
  if (ba) { const pt = new T.Vector3(); ba[3]().getWorldPosition(pt); pt.project(cam);
    const x = (pt.x * 0.5 + 0.5) * W, y = (-pt.y * 0.5 + 0.5) * H;
    bal.textContent = ba[2]; bal.style.left = Math.min(W - 520, Math.max(30, x - 40)) + 'px'; bal.style.top = Math.min(1080, Math.max(320, y - 130)) + 'px'; surge(bal, t, ba[0], ba[1]); }
  else bal.style.opacity = 0;
  let fl = 0; for (const f of X.flash || []) fl = Math.max(fl, Math.max(0, 1 - Math.abs(t - f) * 4));
  $('flash').style.opacity = fl * 0.85;
  r.domElement.style.filter = X.filtro ? X.filtro(t) : '';
  // segue / curte / compartilha
  const sp = surge($('segue'), t, E.w_fim + 0.6, DUR + 1);
  if (sp > 0) { $('segue').querySelector('.bt').style.transform = `scale(${1 + 0.05 * Math.sin((t - E.w_fim) * 7)})`;
    $('cor').style.transform = `scale(${1 + 0.15 * Math.max(0, Math.sin(t * 8))})`; }
  // legenda: uma palavra por vez
  let w = null; for (const x of palavras) if (t >= x.t0 - 0.03) w = x;
  const el = $('palavra');
  if (w && t < w.t1 + 0.5) { el.textContent = w.txt.charAt(0).toUpperCase() + w.txt.slice(1);
    const p = seg(t, w.t0 - 0.03, w.t0 + 0.1); el.style.opacity = 1; el.style.transform = `scale(${0.8 + 0.2 * ob(p)})`;
    el.className = 'ov' + (DESTAQUE.test(w.txt) ? ' on' : ''); }
  else el.style.opacity = 0;
}
// boca do narrador (0 a 1) no tempo t
export const fala = (t) => Math.max(0, Math.min(1, D.open[Math.floor(t * D.fps)] || 0));

export async function roda({ quadro, textos: X, destaque }) {
  if (destaque) DESTAQUE = destaque;
  window.render = (t) => {
    const q = quadro(t);
    cam.fov = q.fov || 36; cam.updateProjectionMatrix(); cam.position.set(...q.cam); cam.lookAt(...q.olha);
    if (q.rolar) cam.rotateZ(q.rolar);
    r.toneMappingExposure = q.exposicao || 1.05;
    textos(t, X);
    r.render(q.mundo, cam);
  };
  window.DUR = DUR;
  await document.fonts.ready;
  window.render(0.5); window.PRONTO = true;
}

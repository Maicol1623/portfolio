/* Il saluto che si fa spazio. */
(() => {
'use strict';
const b = document.querySelector('.saluto'), cv = b.querySelector('canvas'), g = cv.getContext('2d'), {min, max, abs, sin} = Math, DPR = min(devicePixelRatio || 1, 1.5), fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const L = ['CIAO', 'HELLO', 'HOLA', 'SALUT']; let iL = 0, let_ = [], W = 0, H = 0, vis = false, mx = -1, ult = 0, T = 0;
const carica = () => { let_ = [...L[iL]].map((c, i) => ({c, w: 0, v: 0, h: 0, vh: 0, a: -i * .07})); };
function misura() { W = b.clientWidth; H = b.clientHeight; cv.width = W * DPR; cv.height = H * DPR; }
function lettera(g, c, x, y, w, h, col) { if (w < 2 || h < 2) return; g.save(); g.font = '900 300px Archivo,sans-serif'; const m = g.measureText(c), tw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, th = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent; g.translate(x, y); g.scale(w / tw, h / th); g.fillStyle = col; g.fillText(c, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent); g.restore(); }
function passo(dt) {
  T += dt; const n = let_.length, sp = W * .012, spazio = W - sp * (n - 1); const p = let_.map((l, i) => { const c = (i + .5) / n, d = mx < 0 ? abs(c - (.5 + .5 * sin(T * .9))) : abs(c - mx); return .5 + 1.9 * Math.exp(-(d * d) / .035); }), tot = p.reduce((a, q) => a + q, 0);
  let_.forEach((l, i) => { l.a += dt; const W1 = p[i] / tot * spazio, H1 = l.a > 0 ? 1 : 0; l.v += ((W1 - l.w) * 120 - l.v * 15) * dt; l.w += l.v * dt; l.vh += ((H1 - l.h) * 170 - l.vh * 13) * dt; l.h += l.vh * dt; });
}
/* lettere piene di trame: prima le trame, poi la parola fa da sagoma */
const {trama, C} = window.MK, ma = document.createElement('canvas'), mg = ma.getContext('2d'), TI = [[4, C.g, C.r], [2, C.p, C.r], [1, C.s, C.w], [0, C.v, C.p], [3, C.r, C.g]];
function disegna() {
  if (ma.width !== cv.width || ma.height !== cv.height) { ma.width = cv.width; ma.height = cv.height; } for (const q of [g, mg]) { q.setTransform(DPR, 0, 0, DPR, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, W, H); }
  const sp = W * .012, s = let_.reduce((a, l) => a + l.w, 0) + sp * (let_.length - 1), k = s > W ? W / s : 1; let x = 0;
  let_.forEach((l, i) => { const h = min(H, H * .985 * max(0, l.h)), w = l.w * k, [n, a, z] = TI[(i + iL) % TI.length]; lettera(mg, l.c, x, H - h, w, h, '#000'); if (w > 1) { g.save(); g.beginPath(); g.rect(x - sp / 2, 0, w + sp, H); g.clip(); g.translate(x - sp / 2, 0); trama[n](g, w + sp, H, min(H * .62, W * .2), T * .32 + i, a, z); g.restore(); } x += (l.w + sp) * k; });
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in'; g.drawImage(ma, 0, 0);
}
b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width; }); b.addEventListener('pointerleave', () => { mx = -1; });
b.addEventListener('click', () => { iL = (iL + 1) % L.length; carica(); if (fermo) ferma(); });
function ferma() { let_.forEach(l => { l.a = 1; }); for (let i = 0; i < 300; i++) passo(.016); disegna(); }
new IntersectionObserver(e => { const ora = e[0].isIntersecting; if (ora && !vis) carica(); vis = ora; }, {threshold: .05}).observe(b);
carica(); misura(); addEventListener('resize', () => { misura(); if (fermo) ferma(); }); (document.fonts ? document.fonts.load('900 200px Archivo') : Promise.resolve()).then(() => { if (fermo) ferma(); });
if (!fermo) requestAnimationFrame(function giro(t) { const dt = min(.034, (t - ult) / 1000 || .016); ult = t; if (vis && !document.hidden) { for (let i = 0; i < 2; i++) passo(dt / 2); disegna(); } requestAnimationFrame(giro); });

/* il sipario si richiude: barre blu che salgono sfalsate, poi le sei colonne dei contatti */
const tenda = document.querySelector('.tenda'), barre = [...tenda.children], col = [...document.querySelectorAll('.colonne li')], RIT = [0, .3, .12, .42, .2, .06], cl = v => min(1, max(0, v)), ease = v => 1 - (1 - v) ** 3;
let sp = false; function sale() { sp = false; const r = tenda.getBoundingClientRect(), t = cl((innerHeight - r.top) / (innerHeight * .8)); barre.forEach((b, i) => b.style.setProperty('--v', (.03 + .97 * ease(cl((t - RIT[i] * .75) / .5))).toFixed(4)));
  const c = col[0].parentElement.getBoundingClientRect(), u = cl((innerHeight - c.top) / (c.height * 1.05)); col.forEach((l, i) => l.style.setProperty('--y', ((1 - ease(cl((u - RIT[i] * .45) / .55))) * 104).toFixed(2) + '%')); }
if (!fermo) { addEventListener('scroll', () => { if (!sp) { sp = true; requestAnimationFrame(sale); } }, {passive: true}); addEventListener('resize', sale); sale(); }

const ora = document.getElementById('ora'), lan = document.querySelectorAll('.c-o .ore, .c-o .min'), segna = () => { const f = new Intl.DateTimeFormat('it-IT', {timeZone: 'Europe/Rome', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'}).format(new Date()), [h, m] = f.split(':').map(Number); ora.textContent = f; ora.dateTime = f; lan[0].setAttribute('transform', `rotate(${(h % 12 + m / 60) * 30} 50 50)`); lan[1].setAttribute('transform', `rotate(${m * 6} 50 50)`); }; segna(); setInterval(segna, 10000);
const co = document.getElementById('copia'); co.addEventListener('click', async () => { try { await navigator.clipboard.writeText('maicolkumar2316@gmail.com'); co.textContent = 'Copiata'; } catch { co.textContent = 'Copia non riuscita'; } setTimeout(() => { co.textContent = 'Copia l’email'; }, 2200); });
})();

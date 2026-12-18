/* Il passaggio tra le pagine: il colore del progetto, con la sua foto, si allarga dal punto cliccato fino a coprire lo schermo, poi si cambia pagina.
   La pagina nuova parte con la stessa immagine, così sembra un solo movimento. Con "riduci movimento" si cambia pagina e basta.
   Qui c'è anche la comparsa dolce dei blocchi che entrano nello schermo. */
(() => {
'use strict';
const radice = document.documentElement, fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (fermo) radice.classList.add('ferma');

const viste = new Set(), prendi = a => { if (viste.has(a.href)) return; viste.add(a.href); const l = document.createElement('link'); l.rel = 'prefetch'; l.href = a.href; document.head.append(l); if (a.dataset.img) new Image().src = a.dataset.img; };
document.addEventListener('pointerover', e => { const a = e.target.closest && e.target.closest('a[data-velo]'); if (a) prendi(a); });
document.addEventListener('focusin', e => { if (e.target.matches('a[data-velo]')) prendi(e.target); });

document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('a[data-velo]');
  if (!a || fermo || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  const da = (a.dataset.da && document.querySelector(a.dataset.da)) || a, r = da.getBoundingClientRect(), tondo = parseFloat(getComputedStyle(da).borderTopLeftRadius) || 0;
  const v = document.createElement('div'); v.className = 'velo'; v.style.background = a.dataset.velo;
  let foto = null; if (a.dataset.img) { foto = document.createElement('img'); foto.src = a.dataset.img; foto.alt = ''; v.append(foto); }
  document.body.append(v);
  // il velo copre lo schermo sotto la barra: il punto di partenza si misura rispetto a lui
  const o = v.getBoundingClientRect(), su = Math.max(0, r.top - o.top), sx = Math.max(0, r.left - o.left), giu = Math.max(0, o.bottom - r.bottom), dx = Math.max(0, o.right - r.right);
  if (window.MK && MK.suona) MK.suona('via');
  const tempo = {duration: 760, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'forwards'};
  const apri = v.animate([{clipPath: `inset(${su}px ${dx}px ${giu}px ${sx}px round ${tondo}px)`}, {clipPath: 'inset(0px 0px 0px 0px round 0px)'}], tempo);
  if (foto) foto.animate([{transform: 'scale(1.16)', opacity: .5}, {transform: 'none', opacity: 1}], tempo);
  apri.finished.then(() => { location.href = a.href; });
});
// gli interruttori (il logo di Fioca): si accendono e si spengono, con il loro scatto
document.querySelectorAll('.interruttore').forEach(b => b.addEventListener('click', () => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); if (window.MK && MK.suona) MK.suona(on ? 'acceso' : 'spento'); }));
// tornando indietro il browser può rimettere la pagina com'era, velo compreso: lo tolgo
addEventListener('pageshow', e => { if (e.persisted) document.querySelectorAll('.velo').forEach(v => v.remove()); });

const blocchi = document.querySelectorAll('.appare');
if (blocchi.length && !fermo && 'IntersectionObserver' in window) {
  radice.classList.add('con-appare');
  const o = new IntersectionObserver(x => x.forEach(y => { if (y.isIntersecting) { y.target.classList.add('visto'); o.unobserve(y.target); } }), {rootMargin: '0px 0px -10% 0px'});
  blocchi.forEach(b => o.observe(b));
}
})();

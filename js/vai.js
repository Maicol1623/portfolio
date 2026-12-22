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

/* I link interni della barra e del fondo (Prezzi, CV, Scrivimi, Torna su).
   Se la meta è vicina, la pagina scorre da sola con un movimento morbido. Se è lontana, attraversare tante sezioni animate sarebbe troppo
   veloce e sfarfallerebbe: allora sei barre colorate chiudono lo schermo, sotto la pagina salta al punto giusto e le barre si riaprono.
   Andando giù le barre salgono, andando su scendono. Qualsiasi gesto ferma lo scorrimento. */
let corsa = 0, occupato = false; const basta = () => { cancelAnimationFrame(corsa); corsa = 0; };
['wheel', 'touchstart', 'keydown'].forEach(n => addEventListener(n, basta, {passive: true}));
const arriva = m => { if (m === document.body) return; if (!m.hasAttribute('tabindex')) m.setAttribute('tabindex', '-1'); m.focus({preventScroll: true}); };
const COLORI = ['var(--giallo)', 'var(--rosso)', 'var(--cielo)', 'var(--carta)', 'var(--rosa)', 'var(--verde)'];
const sipario = (giu, salta, fine) => {
  const t = document.createElement('div'); t.className = 'cambio'; t.setAttribute('aria-hidden', 'true');
  const bar = COLORI.map(c => { const b = document.createElement('i'); b.style.background = c; t.append(b); return b; });
  document.body.append(t); if (window.MK && MK.suona) MK.suona('via');
  const fuori = giu ? 'translateY(101%)' : 'translateY(-101%)', oltre = giu ? 'translateY(-101%)' : 'translateY(101%)', modo = i => ({duration: 440, delay: i * 45, easing: 'cubic-bezier(.7,0,.3,1)', fill: 'both'});
  Promise.all(bar.map((b, i) => b.animate([{transform: fuori}, {transform: 'none'}], modo(i)).finished)).then(() => {
    salta();
    // due fotogrammi per lasciar disegnare la pagina nuova sotto le barre, poi si riapre
    requestAnimationFrame(() => requestAnimationFrame(() => {
      Promise.all(bar.map((b, i) => b.animate([{transform: 'none'}, {transform: oltre}], {...modo(i), delay: 80 + i * 45}).finished)).then(() => { t.remove(); fine(); });
    }));
  });
};
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('.barra a[href^="#"], .fondo a[href^="#"], a.scorri');
  if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const id = a.getAttribute('href').slice(1), meta = id === 'top' ? document.body : document.getElementById(id); if (!meta) return;
  e.preventDefault(); if (occupato) return; basta();
  // la meta si rimisura a ogni passo: se intanto si carica una foto più su, l'arrivo resta giusto
  const dove = () => id === 'top' ? 0 : Math.max(0, Math.min(meta.getBoundingClientRect().top + scrollY, document.documentElement.scrollHeight - innerHeight));
  try { history.pushState(null, '', '#' + id); } catch {}
  const da = scrollY, schermi = Math.abs(dove() - da) / innerHeight;
  if (fermo) { scrollTo({top: dove(), behavior: 'instant'}); arriva(meta); return; }
  if (schermi > 1.5) { occupato = true; sipario(dove() > da, () => scrollTo({top: dove(), behavior: 'instant'}), () => { occupato = false; arriva(meta); }); return; }
  const durata = 450 + schermi * 300, t0 = performance.now();
  corsa = requestAnimationFrame(function passo(t) {
    const v = Math.min(1, (t - t0) / durata), s = v < .5 ? 4 * v ** 3 : 1 - (-2 * v + 2) ** 3 / 2;
    scrollTo({top: da + (dove() - da) * s, behavior: 'instant'});
    if (v < 1) corsa = requestAnimationFrame(passo); else { corsa = 0; arriva(meta); }
  });
});

/* La barra non resta sullo schermo: scendendo sparisce, torna quando risali di un po'. In apertura della home non c'è: le voci stanno nelle colonne colorate. */
const barra = document.querySelector('.barra'), apertura = document.querySelector('.nome');
if (barra) {
  let prima = scrollY, su = 0;
  const mostra = si => { barra.classList.toggle('via', !si); radice.classList.toggle('barra-su', si); }, guarda = () => {
    const y = scrollY, d = y - prima; prima = y; su = d < 0 ? su - d : 0;
    if (y < (apertura ? innerHeight * .6 : 8)) mostra(!apertura); else if (d > 0 || occupato) mostra(false); else if (su > 90) mostra(true);
  };
  addEventListener('scroll', guarda, {passive: true}); mostra(!apertura && scrollY < 8);
}

const blocchi = document.querySelectorAll('.appare');
if (blocchi.length && !fermo && 'IntersectionObserver' in window) {
  radice.classList.add('con-appare');
  const o = new IntersectionObserver(x => x.forEach(y => { if (y.isIntersecting) { y.target.classList.add('visto'); o.unobserve(y.target); } }), {rootMargin: '0px 0px -10% 0px'});
  blocchi.forEach(b => o.observe(b));
}
})();

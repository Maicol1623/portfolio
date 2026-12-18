/* Le voci del menu: passandoci sopra, ogni lettera rotola in su e ne arriva una uguale da sotto, una dopo l'altra.
   Il testo vero resta come nome del link, per chi usa un lettore di schermo. */
(() => {
'use strict';
document.querySelectorAll('.rullo').forEach(a => {
  const t = a.textContent.trim(); if (!t) return;
  if (!a.hasAttribute('aria-label')) a.setAttribute('aria-label', t);
  const w = document.createElement('span'); w.className = 'rl'; w.setAttribute('aria-hidden', 'true');
  [...t].forEach((c, i) => {
    const s = document.createElement('span'), x = c === ' ' ? '\u00a0' : c; s.style.setProperty('--i', i);
    for (let k = 0; k < 2; k++) { const r = document.createElement('span'); r.textContent = x; s.append(r); }
    w.append(s);
  });
  a.textContent = ''; a.append(w);
});
})();

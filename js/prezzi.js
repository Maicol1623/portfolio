/* Il listino: quando una riga entra, la linea si disegna, il cartellino si apre e le cifre girano come un contachilometri. */
(() => {
'use strict';
const sez = document.querySelector('.prezzi'), righe = [...sez.querySelectorAll('.listino li')], fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ruote = [], larga = (c, d) => { const m = document.createElement('span'); m.textContent = d; c.append(m); const w = m.getBoundingClientRect().width; m.remove(); return w / parseFloat(getComputedStyle(c).fontSize); };
sez.querySelectorAll('.numeri').forEach(c => { const n = c.textContent.trim(); c.textContent = ''; [...n].forEach((d, i) => { const r = document.createElement('span'), s = document.createElement('i'); r.className = 'r'; s.style.setProperty('--d', +d + 10); s.style.transitionDelay = (.32 + i * .13) + 's'; s.textContent = '01234567890123456789'; r.append(s); c.append(r); ruote.push([s, c, d]); }); });
/* Ogni cifra è larga come la sua forma vera: si rimisura quando il font finisce di arrivare, se no sulla prima visita restano le misure del font di riserva. */
const misura = () => ruote.forEach(([s, c, d]) => { s.style.width = larga(c, d).toFixed(3) + 'em'; });
misura();
if (document.fonts) { document.fonts.ready.then(misura); document.fonts.addEventListener('loadingdone', misura); }
if (fermo || !('IntersectionObserver' in window)) { righe.forEach(r => r.classList.add('vista')); return; }
sez.classList.add('pronto');
const o = new IntersectionObserver(e => e.forEach(x => { if (x.isIntersecting) { x.target.classList.add('vista'); if (x.target.querySelector('.numeri') && window.MK && MK.suona) MK.suona('rulli'); o.unobserve(x.target); } }), {threshold: .45, rootMargin: '0px 0px -8% 0px'}); righe.forEach(r => o.observe(r));
})();

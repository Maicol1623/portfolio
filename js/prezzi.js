/* Il listino: quando una riga entra, la linea si disegna, il cartellino si apre e le cifre girano come un contachilometri. */
(() => {
'use strict';
const sez = document.querySelector('.prezzi'), righe = [...sez.querySelectorAll('.listino li')], fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;
sez.querySelectorAll('.numeri').forEach(c => { const n = c.textContent.trim(), fs = parseFloat(getComputedStyle(c).fontSize), larga = d => { const m = document.createElement('span'); m.textContent = d; c.append(m); const w = m.getBoundingClientRect().width; m.remove(); return w / fs; }; c.textContent = ''; [...n].forEach((d, i) => { const r = document.createElement('span'), s = document.createElement('i'); r.className = 'r'; s.style.setProperty('--d', +d + 10); s.style.width = larga(d).toFixed(3) + 'em'; s.style.transitionDelay = (.32 + i * .13) + 's'; s.textContent = '01234567890123456789'; r.append(s); c.append(r); }); });
if (fermo || !('IntersectionObserver' in window)) { righe.forEach(r => r.classList.add('vista')); return; }
sez.classList.add('pronto');
const o = new IntersectionObserver(e => e.forEach(x => { if (x.isIntersecting) { x.target.classList.add('vista'); o.unobserve(x.target); } }), {threshold: .45, rootMargin: '0px 0px -8% 0px'}); righe.forEach(r => o.observe(r));
})();

/* La storia scorre con la pagina: ogni anno taglia via quello prima. Si puo' anche trascinare. */
(() => {
'use strict';
const sez = document.querySelector('.storia'), pal = sez.querySelector('.palco'), A = [...sez.querySelectorAll('.anno')], nav = sez.querySelector('nav'), quale = sez.querySelector('.quale'), qu = sez.querySelector('.query'), {min, max, round} = Math, n = A.length;
if (matchMedia('(prefers-reduced-motion: reduce)').matches) { document.documentElement.classList.add('ferma'); return; }
const clamp = (v, a, b) => min(b, max(a, v)), FERMA = .42, TX = A.map(a => getComputedStyle(a).getPropertyValue('--t').trim());
const corsa = () => sez.offsetHeight - pal.offsetHeight, inizio = () => sez.getBoundingClientRect().top + scrollY - 60, unita = n - 1 + FERMA;
const vai = (i, dolce) => scrollTo({top: inizio() + corsa() * min(1, (i + FERMA * .5) / unita), behavior: dolce ? 'smooth' : 'auto'});
A.forEach((a, i) => { const l = document.createElement('a'); l.href = '#storia'; l.textContent = a.dataset.anno; l.onclick = e => { e.preventDefault(); vai(i, true); }; nav.append(l); a.style.zIndex = i; }); const voci = [...nav.children];
let ora = -1, u = 0, vis = false, ult = 0, pronta = false;
function quadro(dt) {
  const meta = clamp((scrollY - inizio()) / corsa(), 0, 1) * unita; u += (meta - u) * (pronta ? 1 - Math.exp(-dt * 11) : 1); pronta = true; let cima = 0;
  A.forEach((a, i) => {
    const q = i === 0 ? 1 : clamp((u - (i - 1) - FERMA) / (1 - FERMA), 0, 1), e = q * q * (3 - 2 * q), via = i < n - 1 ? clamp((u - i - FERMA) / (1 - FERMA), 0, 1) : 0, taglio = 100 - e * 124, storto = 24;
    a.style.visibility = q <= 0 || via >= 1 ? 'hidden' : 'visible'; if (i) a.style.clipPath = q >= 1 ? 'none' : `polygon(0 ${taglio + storto}%, 100% ${taglio}%, 100% 101%, 0 101%)`;
    const tx = a.firstElementChild; tx.style.transform = `translateY(${(1 - e) * 120 - via * 40}px)`; tx.style.opacity = clamp(1 - via * 2.6, 0, 1) * (i ? clamp((e - .45) / .4, 0, 1) : 1); if (e > .55) cima = i;
  });
  const alto = A.reduce((m, a, i) => { const q = i === 0 ? 1 : clamp((u - (i - 1) - FERMA) / (1 - FERMA), 0, 1); return q * q * (3 - 2 * q) > .86 ? i : m; }, 0); qu.style.setProperty('--qt', TX[alto]);
  if (cima !== ora) { ora = cima; quale.textContent = A[cima].dataset.anno; voci.forEach((v, i) => i === cima ? v.setAttribute('aria-current', 'true') : v.removeAttribute('aria-current')); }
}
let tr = null; pal.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' || e.button || e.target.closest('a,p,h3,code')) return; tr = {x: e.clientX, y: scrollY}; pal.setPointerCapture(e.pointerId); });
pal.addEventListener('pointermove', e => { if (tr) scrollTo(0, clamp(tr.y - (e.clientX - tr.x) * corsa() / unita / (innerWidth * .3), inizio(), inizio() + corsa())); }); ['pointerup', 'pointercancel'].forEach(k => pal.addEventListener(k, () => { tr = null; }));
new IntersectionObserver(e => { vis = e[0].isIntersecting; }).observe(sez); quadro(.016);
requestAnimationFrame(function giro(t) { const dt = min(.034, (t - ult) / 1000 || .016); ult = t; if (vis && !document.hidden) quadro(dt); requestAnimationFrame(giro); });
})();

/* Questa pagina smontata a strati: lo scorrimento scava dalla grafica alla struttura. */
(() => {
'use strict';
const mq = matchMedia('(max-width:860px) and (max-aspect-ratio:11/10)'), sez = document.querySelector('.strumenti'), pal = sez.querySelector('.palco'), pila = sez.querySelector('.pila'), S = [...pila.children].reverse(), tel = sez.querySelector('.telefono'), el = sez.querySelector('.elenco'), V = [...el.querySelectorAll('li')], {min, max} = Math;
const clamp = (v, a, b) => min(b, max(a, v)), liscio = (a, b, v) => { const u = clamp((v - a) / (b - a), 0, 1); return u * u * u * (u * (u * 6 - 15) + 10); }, n = V.length;
if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
const corsa = () => sez.offsetHeight - pal.offsetHeight, inizio = () => sez.getBoundingClientRect().top + scrollY - 60;
V.forEach((v, i) => v.firstElementChild.addEventListener('click', () => scrollTo({top: inizio() + corsa() * (i + 1.12) / (n + .4), behavior: 'smooth'})));
let u = 0, vis = false, ult = 0, ora = -2, mx = 0, my = 0, rx = 0, ry = 0;
function quadro(dt) {
  const meta = clamp((scrollY - inizio()) / corsa(), 0, 1) * (n + .4); u += (meta - u) * (1 - Math.exp(-dt * 10)); rx += (mx - rx) * dt * 4; ry += (my - ry) * dt * 4;
  const chiudi = liscio(n - .65, n - .05, u), apri = liscio(.3, 1, u) * (1 - chiudi), stretto = mq.matches, passo = 9; let prof = 0;
  const via = S.map((_, i) => i < S.length - 1 ? liscio(i + 1.5, i + 2, u) : 0); via.forEach(v => { prof += v; });
  pila.style.transform = `translate(${stretto ? 0 : -chiudi * 5}em, ${apri * (stretto ? 1 : .5) - apri * (S.length - 1 - prof) * 3}em) scale(${1 - .2 * apri - .12 * chiudi * (stretto ? 1.6 : 1)}) rotateX(${apri * 52 - ry * 3 * (1 - apri)}deg) rotateY(${rx * 4 * (1 - apri)}deg) rotateZ(${apri * (-34 + rx * 5)}deg)`;
  S.forEach((s, i) => { const v = via[i] * (1 - chiudi), z = (prof - i) * passo * apri + v * 16 - i * .02; s.style.transform = `translate3d(${v * -10}em,${v * -14}em,${z}em)`; s.style.opacity = 1 - clamp(v * 1.25, 0, 1); const vi = v > .8 || (i && apri < .004) ? 'hidden' : 'visible'; if (s.style.visibility !== vi) s.style.visibility = vi; });
  tel.style.visibility = chiudi > .01 ? 'visible' : 'hidden'; tel.style.transform = `translateY(${(1 - liscio(n - .5, n + .15, u)) * 130}%) rotate(${4 + rx * 2}deg)`;
  const i = u < .55 ? -1 : min(n - 1, Math.floor(u - .5)); if (i !== ora) { ora = i; V.forEach((v, j) => { v.classList.toggle('ora', j === i); v.firstElementChild.setAttribute('aria-expanded', j === i); }); pila.classList.toggle('disegno', i === 0); pila.classList.toggle('attivo', i === 1); el.classList.toggle('giu', i >= 0); }
}
addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, {passive: true});
new IntersectionObserver(e => { vis = e[0].isIntersecting; sez.classList.toggle('viva', vis); }).observe(sez); quadro(.016);
requestAnimationFrame(function giro(t) { const dt = min(.034, (t - ult) / 1000 || .016); ult = t; if (vis && !document.hidden) quadro(dt); requestAnimationFrame(giro); });
})();

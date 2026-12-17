/* L'ingresso: le sei colonne sono un sipario. Scorrendo, o premendo Entra, si aprono sul primo lavoro. */
(() => {
'use strict';
const en = document.querySelector('.entrata'), no = en.querySelector('.nome'), col = [...no.querySelectorAll('.t')], via = no.querySelector('.entra'), lav = document.querySelector('.lavoro'), {min, max, exp, abs} = Math, radice = document.documentElement;
const ferma = () => radice.classList.contains('ferma'), clamp = v => min(1, max(0, v)), dolce = v => v < .5 ? 4 * v ** 3 : 1 - (-2 * v + 2) ** 3 / 2, griglia = matchMedia('(max-width:760px)'), corsa = () => en.offsetHeight - no.offsetHeight;
let u = -1, gira = false, ult = 0;
function disegna() {
  MK.sipario = u; no.classList.toggle('aperto', u > 0); no.style.visibility = u >= .999 ? 'hidden' : '';
  col.forEach((t, i) => { const v = dolce(clamp((u - (5 - i) * .07) / .62)), su = griglia.matches ? i < 3 : i % 2; t.style.transform = v ? `translateY(${(su ? -1 : 1) * v * 101}%)` : ''; });
  via.style.transform = u > 0 ? `scale(${1 - clamp(u / .14)})` : '';
}
const meta = () => ferma() ? 0 : clamp(scrollY / max(1, corsa() * .96));
function passo(t) { const dt = min(.034, max(.001, (t - ult) / 1000)), m = meta(); ult = t; u = u < 0 || abs(m - u) < .0006 ? m : u + (m - u) * (1 - exp(-dt * 13)); disegna(); if (u !== m) requestAnimationFrame(passo); else gira = false; }
const avvia = () => { if (gira || u === meta()) return; gira = true; ult = performance.now(); requestAnimationFrame(passo); };
addEventListener('scroll', avvia, {passive: true}); addEventListener('resize', avvia); u = meta(); disegna();
/* Entra: un solo movimento di camera, dal sipario al primo lavoro. Qualsiasi gesto lo ferma. */
let viaggio = 0; const basta = () => { cancelAnimationFrame(viaggio); viaggio = 0; }; ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(n => addEventListener(n, basta, {passive: true}));
via.addEventListener('click', e => { if (ferma()) return; e.preventDefault(); const da = scrollY, E = corsa(), a = E + (lav.offsetHeight - E - no.offsetHeight) * .45, t0 = performance.now(); basta(); viaggio = requestAnimationFrame(function k(t) { const v = clamp((t - t0) / 3400), s = v < .5 ? 2 * v * v : 1 - (-2 * v + 2) ** 2 / 2; scrollTo(0, da + (a - da) * s); viaggio = v < 1 ? requestAnimationFrame(k) : 0; }); });
no.addEventListener('focusin', e => { if (u > .02 && e.target.matches(':focus-visible')) scrollTo(0, 0); });
})();

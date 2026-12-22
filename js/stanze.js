/* Le stanze: porte ed esperienza, il conto con lo scontrino, le 48 ore della prova, il biglietto, i contatti in fondo. */
(() => {
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], fermo = matchMedia('(prefers-reduced-motion: reduce)').matches, WA = 'https://wa.me/393715399463?text=', {min, max, round, floor} = Math, uno = v => min(1, max(0, v));
const suona = (...x) => { if (window.MK && MK.suona) MK.suona(...x); };

/* ---- la porta dello sviluppatore apre l'esperienza qui sotto, le altre persone non la incontrano ---- */
const esp = $('#esperienza'), porta = $('.p-dev'), A = $$('.anno'), nav = $('.query nav'), qu = $('.query'), TINTE = A.map(a => getComputedStyle(a).getPropertyValue('--t').trim()); let anno = 0, occ = false;
A.forEach((a, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = a.dataset.anno; b.addEventListener('click', () => vai(i)); nav.append(b); a.style.visibility = i ? 'hidden' : 'visible'; });
const segnaAnno = () => { [...nav.children].forEach((b, i) => i === anno ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); qu.style.setProperty('--qt', TINTE[anno]); }; segnaAnno();
function vai(i) {
  i = (i + A.length) % A.length; if (i === anno || occ) return; const da = A[anno], a = A[i], su = i > anno; anno = i; suona('tic', 2); segnaAnno();
  const fine = () => { A.forEach((x, j) => { x.style.visibility = j === i ? 'visible' : 'hidden'; x.style.zIndex = ''; }); occ = false; }; if (fermo) return fine();
  occ = true; a.style.visibility = 'visible'; a.style.zIndex = 2;
  a.animate([{clipPath: su ? 'polygon(0 124%,100% 100%,100% 124%,0 148%)' : 'polygon(0 -48%,100% -24%,100% 0%,0 -24%)'}, {clipPath: su ? 'polygon(0 0%,100% -24%,100% 124%,0 148%)' : 'polygon(0 -48%,100% -24%,100% 124%,0 100%)'}], {duration: 820, easing: 'cubic-bezier(.76,0,.24,1)'}).finished.then(fine);
  a.firstElementChild.animate([{transform: `translateY(${su ? 90 : -90}px)`, opacity: 0}, {transform: 'none', opacity: 1}], {duration: 700, delay: 260, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards'});
  a.querySelector('.cifre').animate([{translate: `-50% ${su ? 40 : -40}%`}, {translate: '-50% 0'}], {duration: 900, easing: 'cubic-bezier(.16,1,.3,1)'});
}
let px = null; const pal = $('.storia .palco'); pal.addEventListener('pointerdown', e => { px = e.target.closest('button') ? null : e.clientX; }); pal.addEventListener('pointerup', e => { if (px === null) return; const d = e.clientX - px; px = null; vai(anno + (d > 40 ? -1 : 1)); });
function apri(si) { esp.hidden = !si; porta.setAttribute('aria-expanded', si); }
porta.addEventListener('click', e => { e.preventDefault(); const si = esp.hidden; apri(si); suona('via'); if (!si) return; try { history.pushState(null, '', '#esperienza'); } catch {} esp.setAttribute('tabindex', '-1'); esp.focus({preventScroll: true}); esp.scrollIntoView({behavior: fermo ? 'instant' : 'smooth'}); });
/* i link che si possono mandare: ?per=dev apre l'esperienza, ?per=negozio porta ai costi */
const per = new URLSearchParams(location.search).get('per');
if (per === 'dev' || location.hash === '#esperienza') { apri(true); addEventListener('load', () => { esp.scrollIntoView({behavior: 'instant'}); if (window.MK) MK.siparioOra(); }, {once: true}); }
else if (per === 'negozio') addEventListener('load', () => { $('#prezzi').scrollIntoView({behavior: 'instant'}); MK.siparioOra(); }, {once: true});

/* ---- il conto ---- */
const lista = $('#lista'), batt = $('.battute'), tot = $('.totale b'), patti = $('.patti'), manda = $('.scontrino .b'), cassa = $('.cassa');
const VOCI = {sito: ['Sito di una pagina', 390], controllo: ['Controllo e correzioni', 79], google: ['Scheda Google', 79], insta: ['Instagram, primo mese', 99], misura: ['Su misura', 0]}, euro = n => n + '\u202f€';
const riga = (k, a, b) => { const l = document.createElement('li'), s = document.createElement('span'), n = document.createElement('span'), p = document.createElement('b'); l.dataset.k = k; n.textContent = a; p.textContent = b; s.append(n, p); l.append(s); return l; };
batt.append(riga('prova', 'Prova in 48 ore', euro(0))); let conto = 0, rq = 0;
function rifai() {
  const ha = k => lista.elements[k].checked, scelti = Object.keys(VOCI).filter(ha);
  for (const k in VOCI) { let l = batt.querySelector(`[data-k=${k}]:not(.fine)`); if (ha(k)) { if (!l) { l = riga(k, VOCI[k][0], k === 'misura' ? 'da vedere' : euro(VOCI[k][1])); if (!fermo) l.classList.add('via'); const dopo = Object.keys(VOCI).slice(Object.keys(VOCI).indexOf(k) + 1).map(x => batt.querySelector(`[data-k=${x}]:not(.fine)`)).find(Boolean); batt.insertBefore(l, dopo || null); l.offsetHeight; } l.classList.remove('via'); } else if (l) { l.classList.add('via', 'fine'); setTimeout(() => l.remove(), fermo ? 0 : 420); } }
  const a = scelti.reduce((s, k) => s + VOCI[k][1], 0), da = conto, t0 = performance.now(); cancelAnimationFrame(rq); if (fermo) tot.textContent = euro(conto = a); else (function c() { const v = uno((performance.now() - t0) / 420); conto = round(da + (a - da) * (1 - (1 - v) ** 3)); tot.textContent = euro(conto); if (v < 1) rq = requestAnimationFrame(c); })();
  const p = []; if (ha('sito')) p.push('Il sito si paga metà all’inizio e metà alla consegna. Dominio e hosting sono a parte.'); if (ha('controllo') || ha('google')) p.push((ha('controllo') && ha('google') ? 'Correzioni e scheda Google si pagano' : ha('google') ? 'La scheda Google si paga' : 'Le correzioni si pagano') + ' dopo.'); if (ha('insta')) p.push('Instagram dal secondo mese costa 150\u202f€.'); if (ha('misura')) p.push('Per il su misura ti faccio un preventivo.'); patti.textContent = p.join(' ') || 'Scegli almeno una voce, oppure chiedimi solo la prova.';
  const nomi = scelti.map(k => k === 'misura' ? 'un lavoro su misura' : `${VOCI[k][0]} (${VOCI[k][1]} €)`); manda.href = WA + encodeURIComponent(`Ciao Maicol, ho visto il tuo sito.${nomi.length ? ` Mi interessa: ${nomi.join(', ')}.` : ''} Vorrei vedere prima la prova gratis.`);
}
/* un sito nuovo non ha bisogno di correzioni: una scelta spegne l'altra */
lista.addEventListener('change', e => { const n = e.target.name, E = lista.elements; if (e.target.checked && n === 'sito') E.controllo.checked = false; if (e.target.checked && n === 'controllo') E.sito.checked = false; suona(e.target.checked ? 'tac' : 'tic', 1); rifai(); }); lista.addEventListener('submit', e => e.preventDefault()); rifai();
if (fermo) cassa.classList.add('stampa'); else new IntersectionObserver((x, o) => { if (x.at(-1).isIntersecting) { cassa.classList.add('stampa'); suona('rulli'); o.disconnect(); } }, {rootMargin: '0px 0px -22% 0px'}).observe($('.fessura'));

/* ---- le 48 ore: la pallina fa il giro della O e intanto il sito si monta ---- */
const om = $('.omaggio'), oro = $('.orologio'), pall = $('.pallina'), num = pall.querySelector('b'), tappe = $('.tappe'), T = [...tappe.children], cel = oro.querySelector('.cel'), pezzi = [...cel.querySelector('.cel-schermo').children], gr = $('.spicchi'), COL = ['#fdc800', '#ff4a26', '#ffb4d2', '#1c293c', '#9ccbff', '#0b7a55'], NS = 'http://www.w3.org/2000/svg';
const sp = [...Array(48)].map((_, i) => { const p = document.createElementNS(NS, 'path'), a = (i + .12) / 48 * Math.PI * 2 - Math.PI / 2, b = (i + .88) / 48 * Math.PI * 2 - Math.PI / 2, P = (r, t) => `${(200 + r * Math.cos(t)).toFixed(2)} ${(200 + r * Math.sin(t)).toFixed(2)}`; p.setAttribute('d', `M${P(148, a)}L${P(192, a)}A192 192 0 0 1 ${P(192, b)}L${P(148, b)}A148 148 0 0 0 ${P(148, a)}Z`); gr.append(p); return p; });
pezzi.forEach(p => { p.dataset.t = ''; }); let oreP = -1, pas = -1, v = 0, vedo = false, ul = 0;
function ore(p) {
  const q = uno((p - .08) / .8), h = q * 48, n = floor(h + .001); pall.style.setProperty('--g', q * 360 + 'deg'); tappe.style.setProperty('--p', p);
  if (n !== oreP) { oreP = n; num.textContent = n; sp.forEach((s, i) => s.setAttribute('fill', i < n ? COL[floor(i / 8)] : '#e3ddcf')); pezzi.forEach((e, i) => e.classList.toggle('su', n >= 5 + i * 8.5)); cel.classList.toggle('fatto', n >= 5 + (pezzi.length - 1) * 8.5); }
  const s = q <= .02 ? 0 : q < .995 ? 1 : 2; if (s !== pas) { pas = s; T.forEach((l, i) => l.classList.toggle('ora', i === s)); if (s === 2) suona('ding'); }
}
if (fermo) ore(1); else { new IntersectionObserver(e => { vedo = e.at(-1).isIntersecting; }).observe(om); requestAnimationFrame(function k(t) { const dt = min(.034, (t - ul) / 1000 || .016); ul = t; if (vedo) { const m = document.documentElement.classList.contains('ferma') ? 1 : uno(-om.getBoundingClientRect().top / max(1, om.offsetHeight - innerHeight)); v += (m - v) * (1 - Math.exp(-dt * 10)); if (Math.abs(m - v) < .0005) v = m; ore(v); } requestAnimationFrame(k); }); }
/* il telefono d'esempio: il giorno di oggi e se a quest'ora il negozio sarebbe aperto, ora di Roma */
{ const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {timeZone: 'Europe/Rome', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'}).formatToParts(new Date()).map(x => [x.type, x.value])), g = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(p.weekday), m = +p.hour * 60 + +p.minute, chiude = [1170, 1170, 1170, 1170, 1170, 780, 0], apre = 540, st = $('.stato-neg');
  $$('.orari li')[g].classList.add('oggi'); if (!(m >= apre && m < chiude[g])) { const oggi = m < apre && chiude[g], domani = (g + 1) % 7; st.classList.add('chiuso'); st.querySelector('b').textContent = 'Chiuso'; st.querySelector('span').textContent = oggi ? 'apre alle 9:00' : chiude[domani] ? 'apre domani alle 9:00' : 'apre lunedì alle 9:00'; } else if (g === 5) st.querySelector('span').textContent = 'chiude alle 13:00'; }

/* ---- il biglietto: scrivi qui, poi parte da WhatsApp o dalla tua email ---- */
const big = $('#biglietto'), ta = big.elements.testo, FRASI = ['Ciao Maicol, ho visto il tuo sito. Vorrei la prova gratis per il mio negozio.', 'Ciao Maicol, ho già un sito e vorrei migliorarlo. L’indirizzo è ', 'Ciao Maicol, ho visto i tuoi lavori. Cerchiamo uno sviluppatore per ']; let mia = false;
const cresce = () => { if (CSS.supports('field-sizing', 'content')) return; ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; };
ta.addEventListener('input', () => { mia = !FRASI.includes(ta.value); cresce(); });
/* la scelta in alto parte sempre con il messaggio, anche se il testo è già scritto: si legge in fondo al foglietto e arriva come ultima riga */
const scelta = () => big.querySelector('[name=tema]:checked').nextElementSibling.textContent, con = big.querySelector('.con'), firma = () => { con.textContent = 'Scelta: ' + scelta(); }; firma(); addEventListener('pageshow', firma);
big.addEventListener('change', e => { if (e.target.name !== 'tema') return; suona('tic', 1); firma(); if (!mia || !ta.value.trim()) { ta.value = FRASI[e.target.value]; mia = false; cresce(); } });
const testo = () => (ta.value.trim() || FRASI[big.elements.tema.value]) + '\n\nScelta: ' + scelta();
big.addEventListener('submit', e => { e.preventDefault(); open(WA + encodeURIComponent(testo()), '_blank', 'noopener'); });
$('[data-email]').addEventListener('click', () => { location.href = 'mailto:maicolkumar2316@gmail.com?subject=' + encodeURIComponent('Dal tuo sito: ' + scelta()) + '&body=' + encodeURIComponent(testo()); });
const co = $('#copia'); co.addEventListener('click', async () => { try { await navigator.clipboard.writeText('maicolkumar2316@gmail.com'); co.textContent = 'Copiata'; } catch { co.textContent = 'Copia non riuscita'; } setTimeout(() => { co.textContent = 'Copia l’email'; }, 2200); });

/* ---- in fondo le sei colonne risalgono, una lettera per contatto ---- */
const col = $$('.colonne li'), RIT = [0, .3, .12, .42, .2, .06], ease = x => 1 - (1 - x) ** 3; let att = false;
function sale() { att = false; const c = col[0].parentElement.getBoundingClientRect(), k = uno((innerHeight - c.top) / (c.height * 1.05)); col.forEach((l, i) => l.style.setProperty('--y', ((1 - ease(uno((k - RIT[i] * .45) / .55))) * 104).toFixed(2) + '%')); }
if (!fermo) { addEventListener('scroll', () => { if (!att) { att = true; requestAnimationFrame(sale); } }, {passive: true}); addEventListener('resize', sale); sale(); }
const ora = $('#ora'), lan = $$('.c-o .ore, .c-o .min'), segna = () => { const f = new Intl.DateTimeFormat('it-IT', {timeZone: 'Europe/Rome', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'}).format(new Date()), [h, m] = f.split(':').map(Number); ora.textContent = f; ora.dateTime = f; lan[0].setAttribute('transform', `rotate(${(h % 12 + m / 60) * 30} 50 50)`); lan[1].setAttribute('transform', `rotate(${m * 6} 50 50)`); }; segna(); setInterval(segna, 10000);
})();

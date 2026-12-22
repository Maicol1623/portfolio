/* Pannello di prova: le righe comandano il catalogo. Nessuna rete: i dati vivono solo in questa pagina. */
(() => {
'use strict';
const sez = document.querySelector('.prova'), OL = sez.querySelector('.voci'), GR = sez.querySelector('.griglia'), LOG = sez.querySelector('code'), fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const D = [['radiant-pearl-gold', 'Radiant Pearl Gold'], ['winter-glow', 'Winter Glow'], ['sacred-love', 'Sacred love'], ['zirconia-hoops', 'Zirconia Hoops'], ['dark-light-choker', 'Dark Light Choker'], ['bow-earrings', 'Bow earrings']].map(([f, nome], i) => ({id: i + 1, f, nome, on: true, stella: i === 1}));
const svg = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`, OCCHIO = svg('<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="2.8"/><path class="barrato" d="M4 20 20 4"/>'), STELLA = svg('<path d="m12 3.5 2.6 5.4 5.9.800-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9L3.5 9.7l5.9-.8Z"/>'), PRESA = svg('<path d="M8 6h.01M8 12h.01M8 18h.01M16 6h.01M16 12h.01M16 18h.01"/>');
let ord = [...D], toccato = false; const righe = new Map(), schede = new Map(), cartella = new URL('../img/', document.currentScript.src).href, img = f => `${cartella}g-${f}.webp`;
D.forEach(d => {
  const li = document.createElement('li'); li.innerHTML = `<button type="button" class="presa" aria-label="Sposta ${d.nome}: frecce su e giù">${PRESA}</button><img src="${img(d.f)}" width="520" height="520" alt="" draggable="false" loading="lazy"><input type="text" maxlength="24" spellcheck="false" value="${d.nome}" aria-label="Nome del gioiello"><button type="button" class="stella" aria-label="Metti in evidenza ${d.nome}">${STELLA}</button><button type="button" class="occhio" aria-label="Mostra ${d.nome}">${OCCHIO}</button>`; righe.set(d, li); OL.append(li);
  const f = document.createElement('figure'); f.innerHTML = `<img src="${img(d.f)}" width="520" height="520" alt="" loading="lazy"><figcaption>${d.nome}</figcaption>`; schede.set(d, f); GR.append(f);
  li.querySelector('.stella').onclick = () => { toccato = true; D.forEach(x => { x.stella = x === d && !d.stella; }); if (d.stella) d.on = true; mostra(); scrivi(`update({ in_evidenza: ${d.stella} })`, d); };
  li.querySelector('.occhio').onclick = () => { toccato = true; d.on = !d.on; mostra(); scrivi(`update({ visibile: ${d.on} })`, d); };
  const n = li.querySelector('input'); n.oninput = () => { toccato = true; d.nome = n.value || 'Senza nome'; f.querySelector('figcaption').textContent = d.nome; scrivi(`update({ nome: ${JSON.stringify(d.nome)} })`, d); };
  li.querySelector('.presa').onkeydown = e => { const k = {ArrowUp: -1, ArrowDown: 1}[e.key]; if (!k) return; e.preventDefault(); const i = ord.indexOf(d), j = i + k; if (j < 0 || j >= ord.length) return; toccato = true; sposta(i, j); e.target.focus(); scrivi(`update({ ordine: ${j + 1} })`, d); };
});
const scrivi = (q, d) => { LOG.textContent = `supabase.from('gioielli').${q}.eq('id', ${d.id})`; if (!fermo) LOG.animate([{background: '#c9a84c', color: '#1c1a18'}, {background: 'transparent', color: '#e8d9a8'}], {duration: 900, easing: 'ease-out'}); };
/* FLIP: misuro prima, cambio, animo la differenza */
function anima(els, cambia, salta) { const p = new Map(els.map(e => [e, e.getBoundingClientRect()])); cambia(); if (fermo) return; els.forEach(e => { if (e === salta) return; const a = p.get(e), b = e.getBoundingClientRect(); if (!a.width || !b.width) { if (b.width) e.animate([{opacity: 0, transform: 'scale(.6)'}, {opacity: 1, transform: 'none'}], {duration: 420, easing: 'cubic-bezier(.16,1,.3,1)'}); return; } const dx = a.left - b.left, dy = a.top - b.top, s = a.width / b.width; if (Math.abs(dx) + Math.abs(dy) < 1 && Math.abs(s - 1) < .01) return; e.style.zIndex = s > 1 || s < 1 ? 2 : 1; e.animate([{transformOrigin: '0 0', transform: `translate(${dx}px,${dy}px) scale(${s},${a.height / b.height})`}, {transformOrigin: '0 0', transform: 'none'}], {duration: 620, easing: 'cubic-bezier(.2,1,.3,1)'}); }); }
function mostra(salta) {
  anima([...schede.values()], () => { ord.forEach(d => { const f = schede.get(d); GR.append(f); f.classList.toggle('grande', d.stella); f.hidden = !d.on; }); });
  ord.forEach(d => { const r = righe.get(d); r.classList.toggle('spenta', !d.on); r.querySelector('.stella').setAttribute('aria-pressed', d.stella); r.querySelector('.occhio').setAttribute('aria-pressed', d.on); });
}
function sposta(i, j, salta) { const [d] = ord.splice(i, 1); ord.splice(j, 0, d); anima([...righe.values()], () => { ord.forEach((x, k) => { const r = righe.get(x); if (OL.children[k] !== r) OL.insertBefore(r, OL.children[k]); }); }, salta); mostra(); }
let tr = null;
OL.addEventListener('pointerdown', e => { const li = e.target.closest('li'); if (!li || e.button || e.target.closest('input,.stella,.occhio')) return; if (e.pointerType === 'touch' && !e.target.closest('.presa')) return; const d = D.find(x => righe.get(x) === li); toccato = true; tr = {d, li, y: e.clientY, da: ord.indexOf(d)}; li.classList.add('presa-ora'); OL.setPointerCapture(e.pointerId); if (e.pointerType !== 'touch') e.preventDefault(); });
OL.addEventListener('pointermove', e => { if (!tr) return; const passo = tr.li.offsetHeight + 6, i = ord.indexOf(tr.d); let dy = e.clientY - tr.y; const salto = Math.round(dy / passo), j = Math.max(0, Math.min(ord.length - 1, i + salto)); if (j !== i) { sposta(i, j, tr.li); tr.y += (j - i) * passo; dy = e.clientY - tr.y; } tr.li.style.transform = `translateY(${dy}px) scale(1.02)`; });
const lascia = () => { if (!tr) return; const {li, d, da} = tr, t = li.style.transform; tr = null; li.classList.remove('presa-ora'); li.style.transform = ''; if (!fermo && t) li.animate([{transform: t}, {transform: 'none'}], {duration: 260, easing: 'cubic-bezier(.16,1,.3,1)'}); const a = ord.indexOf(d); if (a !== da) scrivi(`update({ ordine: ${a + 1} })`, d); };
OL.addEventListener('pointerup', lascia); OL.addEventListener('pointercancel', lascia);
mostra();
/* se nessuno tocca, una volta sola fa vedere come funziona */
if (!fermo) new IntersectionObserver((e, o) => { if (!e.at(-1).isIntersecting) return; o.disconnect(); setTimeout(() => { if (toccato) return; const d = ord[3], li = righe.get(d); li.classList.add('presa-ora'); setTimeout(() => { if (toccato) { li.classList.remove('presa-ora'); return; } sposta(3, 0); scrivi('update({ ordine: 1 })', d); setTimeout(() => li.classList.remove('presa-ora'), 650); }, 450); }, 900); }, {threshold: .6}).observe(sez.querySelector('.banco'));

})();

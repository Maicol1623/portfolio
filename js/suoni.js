/* I suoni dell'interfaccia. Nessun file audio: ogni suono nasce al momento con Web Audio, da un oscillatore o da un soffio di rumore filtrato.
   Partono spenti. La scelta resta salvata nel browser, ma il suono parte solo dopo un gesto di chi visita. */
(() => {
'use strict';
const MK = window.MK = window.MK || {}, CHIAVE = 'mk-suoni', tasti = [...document.querySelectorAll('.suono')];
let attivo = false, ac = null, uscita = null, rumore = null;
try { attivo = localStorage.getItem(CHIAVE) === '1'; } catch (e) { /* senza memoria si riparte spenti */ }

const contesto = () => {
  if (!ac) {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
    ac = new C(); const comp = ac.createDynamicsCompressor(); uscita = ac.createGain(); uscita.gain.value = .32; uscita.connect(comp); comp.connect(ac.destination);
    const n = ac.sampleRate * .5 | 0; rumore = ac.createBuffer(1, n, ac.sampleRate); const d = rumore.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ac.state === 'suspended') ac.resume();
  return ac;
};
// attacco veloce e coda che si spegne
const busta = (g, T, a, v, d) => { g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(v, T + a); g.gain.exponentialRampToValueAtTime(.0001, T + a + d); };
const tono = (f, d, {tipo = 'sine', v = .4, t = 0, a = .004, f2 = 0} = {}) => {
  const T = ac.currentTime + t, o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, T);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, T + a + d); busta(g, T, a, v, d); o.connect(g); g.connect(uscita); o.start(T); o.stop(T + a + d + .05);
};
const soffio = (d, {f = 2000, f2 = 0, q = 1, v = .4, t = 0, a = .003} = {}) => {
  const T = ac.currentTime + t, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = rumore; b.type = 'bandpass';
  b.frequency.setValueAtTime(f, T); if (f2) b.frequency.exponentialRampToValueAtTime(f2, T + a + d); b.Q.value = q; busta(g, T, a, v, d);
  s.connect(b); b.connect(g); g.connect(uscita); s.start(T, Math.random() * .3); s.stop(T + a + d + .05);
};
const SCALA = [261.6, 293.7, 329.6, 392, 440, 523.3]; // do re mi sol la do: qualsiasi ordine suona bene
const SUONI = {
  tic: (k = 0, t = 0) => soffio(.012, {f: 3000 + k * 400, q: 5, v: .3, t}),
  tac: () => { soffio(.02, {f: 1500, q: 2, v: .45}); tono(190, .05, {tipo: 'triangle', v: .2, f2: 95}); },
  nota: k => { const f = SCALA[k % 6]; tono(f, .55, {tipo: 'triangle', v: .32}); tono(f * 2, .25, {v: .1}); },
  blip: () => tono(620, .09, {v: .26, f2: 980}),
  ding: () => { tono(880, .25, {v: .22}); tono(1318.5, .4, {v: .2, t: .09}); },
  acceso: () => { soffio(.008, {f: 4200, q: 3, v: .55}); soffio(.03, {f: 900, q: 1.5, v: .3, t: .03}); tono(110, .45, {v: .07, a: .09}); },
  spento: () => { soffio(.008, {f: 3000, q: 3, v: .45}); soffio(.03, {f: 700, q: 1.5, v: .28, t: .028}); },
  via: () => soffio(.6, {f: 280, f2: 3200, q: .9, v: .32, a: .2}),
  rulli: () => { for (let i = 0; i < 16; i++) SUONI.tic(i % 3, .32 + (1 - (1 - i / 16) ** 2) * 1.05); }, // rallenta come le cifre
  ciao: () => [0, 2, 4, 5].forEach((k, i) => tono(SCALA[k] * 2, .38, {tipo: 'triangle', v: .2, t: i * .085})),
  accendi: () => [2, 4, 5].forEach((k, i) => tono(SCALA[k] * 2, .32, {v: .18, t: i * .06})),
};
// suona solo se acceso, e mai in coda: se il browser tiene l'audio in pausa e nessuno ha appena toccato la pagina, il suono si salta
MK.suona = (nome, ...x) => { if (!attivo || !contesto()) return; if (ac.state !== 'running' && !(navigator.userActivation && navigator.userActivation.isActive)) return; const s = SUONI[nome]; if (s) s(...x); };

const mostra = () => tasti.forEach(b => { b.setAttribute('aria-pressed', attivo); const t = b.querySelector('.stato'); if (t) t.textContent = attivo ? 'sì' : 'no'; });
tasti.forEach(b => b.addEventListener('click', () => {
  attivo = !attivo; try { localStorage.setItem(CHIAVE, attivo ? '1' : '0'); } catch (e) { /* va bene lo stesso */ }
  mostra(); if (attivo) MK.suona('accendi');
}));
mostra();
addEventListener('pointerdown', () => { if (attivo) contesto(); }, {capture: true, passive: true});

/* chi suona cosa: ascolto una volta sola su tutta la pagina, così gli altri script non cambiano */
const su = (e, s) => e.target.closest && e.target.closest(s);
document.addEventListener('click', e => {
  let x;
  if ((x = su(e, '.nome .t'))) MK.suona('nota', [...x.parentNode.querySelectorAll('.t')].indexOf(x));
  else if (su(e, '.entra')) MK.suona('via');
  else if (su(e, '.scheda, #copia')) MK.suona('ding');
  else if (su(e, '.saluto')) MK.suona('ciao');
  else if (su(e, '.voci button')) MK.suona('blip');
  else if (su(e, '.elenco button, .query nav a')) MK.suona('tic', 1);
});
document.addEventListener('pointerdown', e => { if (su(e, '.voci [aria-label^="Sposta"]')) MK.suona('tac'); });
let ultimo = 0;
document.addEventListener('input', e => {
  const f = e.target; if (!f.form || f.form.id !== 'fioca') return;
  if (f.type === 'range') { const t = performance.now(); if (t - ultimo > 45) { ultimo = t; MK.suona('tic', (f.value - f.min) / (f.max - f.min) * 2.5); } }
  else MK.suona(f.name === 'modello' ? 'tac' : 'tic', 1);
});
const anno = document.querySelector('.query .quale');
if (anno) new MutationObserver(() => MK.suona('tic', 2)).observe(anno, {childList: true, characterData: true, subtree: true});
})();

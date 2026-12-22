# Maicol Kumar, sviluppatore web

Il mio portfolio: https://maicol1623.github.io/portfolio/

Una pagina sola, scritta a mano in HTML, CSS e JavaScript. Niente librerie e niente passaggi di build: i file che vedi qui sono quelli che il browser carica. Il 3D è WebGL scritto da zero.

## Cosa c'è nella pagina

MAICOL è la mappa del sito: ogni lettera è disegnata su canvas, apre una parte della pagina e diventa l'iniziale del suo titolo.

- **Mi chiamo Maicol**: chi sono, con due porte. Una porta ai costi, l'altra all'esperienza e al CV.
- **Apri i miei lavori**: Le Cianfrusaglie, il sito di un marchio di gioielli fatti a mano. La home è un foglio 3D che si piega e sul retro mostra il pannello admin.
- **Inventa la tua lampada**: il builder 3D di Fioca, un marchio che ho inventato io.
- **Chiedi il conto**: il listino. Tocchi le voci e lo scontrino fa il totale.
- **Offro io la prova**: come funziona la prova gratis in 48 ore.
- **Lasciami un messaggio**: contatti e messaggio già pronto.
- **Le pagine dei progetti**: `lavori/le-cianfrusaglie.html` (con una copia del pannello admin da provare) e `lavori/fioca.html`.
- **Suoni**: sintetizzati con Web Audio, nessun file audio. Partono spenti.

## File

| File | Cosa fa |
| --- | --- |
| `index.html` | testo e struttura della pagina |
| `css/stile.css` | base comune, anche per le pagine dei progetti |
| `css/stanze.css` | le sei parti della pagina |
| `js/nome.js` | le lettere, l'apertura delle colonne e i passaggi da una parte all'altra |
| `js/stanze.js` | porte, esperienza, conto, 48 ore e messaggio |
| `js/foglio.js` | la vetrina 3D di Le Cianfrusaglie |
| `js/lampada.js` | il builder 3D di Fioca |
| `js/prova.js` | la demo del pannello admin |
| `js/suoni.js` | i suoni dell'interfaccia, sintetizzati |
| `js/rulli.js` | le lettere che rotolano |
| `js/vai.js` | il passaggio alle pagine dei progetti |
| `img/`, `fonts/`, `cv/` | immagini, font Archivo, CV in PDF |
| `404.html` | la pagina per gli indirizzi sbagliati |

## Accessibilità

Con "riduci movimento" attivo, senza WebGL o senza JavaScript la pagina resta completa. Tutto si usa anche da tastiera.

Licenze: `LICENSES.md`.

# Maicol Kumar, sviluppatore web

Il mio portfolio: https://maicol1623.github.io/portfolio/

Una pagina sola, scritta a mano in HTML, CSS e JavaScript. Niente librerie e niente passaggi di build: i file che vedi qui sono quelli che il browser carica. Il 3D è WebGL scritto da zero.

## Cosa c'è nella pagina

- **MAICOL**: sei lettere, ognuna con le sue animazioni disegnate su canvas. Scorrendo si aprono come un sipario sul primo lavoro.
- **Le Cianfrusaglie**: il sito di un marchio di gioielli fatti a mano. La home diventa un foglio 3D che si piega e sul retro mostra il pannello admin.
- **Provalo tu**: una copia ridotta del pannello admin, con dati di prova.
- **Il builder di Fioca**: un configuratore 3D di lampade. Marchio, quattro modelli e builder sono disegnati da me.
- **Dentro questo sito**: la pagina smontata strato per strato.
- **In breve**: la mia foto, una tabella in stile CV e una scritta che gira intorno alla foto.
- **Le pagine dei progetti** (`lavori/le-cianfrusaglie.html`, `lavori/fioca.html`): ci si arriva con una transizione in cui il colore del progetto, o la sua foto, si allarga dal punto cliccato.
- **Suoni**: sintetizzati con Web Audio, nessun file audio. Partono spenti.
- **Menu**: le lettere rotolano al passaggio del mouse.
- **La mia storia**, **Quanto costa** e i contatti.

## File

| File | Cosa fa |
| --- | --- |
| `index.html` | testo e struttura della pagina |
| `css/stile.css` | impaginazione, colori, animazioni CSS |
| `js/nome.js` | le lettere MAICOL |
| `js/entrata.js` | il sipario e il tasto Entra |
| `js/foglio.js` | la vetrina 3D di Le Cianfrusaglie |
| `js/prova.js` | la demo del pannello admin |
| `js/lampada.js` | il builder 3D di Fioca |
| `js/strati.js` | "Dentro questo sito" |
| `js/storia.js` | la storia, anno per anno |
| `js/prezzi.js` | il listino con le cifre che girano |
| `js/ciao.js` | il saluto e i contatti in fondo |
| `js/suoni.js` | i suoni dell'interfaccia, sintetizzati |
| `js/rulli.js` | le lettere del menu che rotolano |
| `js/vai.js` | il passaggio alle pagine dei progetti |
| `lavori/le-cianfrusaglie.html`, `lavori/fioca.html` | le due pagine progetto |
| `img/`, `fonts/`, `cv/` | immagini, font Archivo, CV in PDF |
| `404.html` | la pagina per gli indirizzi sbagliati |

## Accessibilità

Con "riduci movimento" attivo, senza WebGL o senza JavaScript la pagina resta completa. Tutto si usa anche da tastiera.

Licenze: `LICENSES.md`.

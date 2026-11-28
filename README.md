# Femminicidi in Italia — 2026

Sito statico che raccoglie i casi di femminicidio avvenuti in Italia nel 2026, incrociando:

- Viminale – Servizio Analisi Criminale, *Omicidi volontari e femminicidi* (ottobre 2026)
- Osservatorio Non Una di Meno (file 2026)
- femminicidioitalia.info

## Struttura

- `index.html` — pagina unica con tre schede: Vittime, Escluse, Metodo
- `data.json` — tutti i dati (generato da `js/build_data.py`)
- `img/vittime/` — foto delle vittime, un file per persona: `nome-cognome.jpg` (slug minuscolo, senza accenti, parole separate da trattino)
- `css/style.css`, `js/app.js` — stile ed effetti (duotono rosso, hover, lightbox)

## Aggiungere una foto

Il nome del file deve corrispondere allo slug del nome in `data.json`. Es. per "Federica Torzullo" → `img/vittime/federica-torzullo.jpg`. Se il file manca, la card mostra un segnaposto con il solo nome.

## Aggiornare i dati

Modificare `js/build_data.py` e rilanciare `python3 js/build_data.py` per rigenerare `data.json`.

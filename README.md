# femminicidi-italia-2026

Due dataviz Radar (QN) sui femminicidi accertati in Italia nel 2026, pubblicate con GitHub Pages e pensate per essere incorporate in un articolo con un iframe.

## Struttura

```
femminicidi-italia-2026/
├── index.html          indice con anteprima e snippet da copiare per il CMS, per entrambi i pezzi
├── data/
│   ├── femminicidi.json   25 casi confermati + 75 casi esclusi + metodo, verificati su Viminale/NUDM/femminicidioitalia.info
│   ├── build_data.py      genera femminicidi.json dalle liste Python FEMMINICIDI/ESCLUSE/METODO
│   ├── mappa.json         contorni delle 20 regioni + i 100 casi geocodificati sul comune, per la mappa
│   └── build_map.py       genera mappa.json: decodifica il topojson delle regioni, semplifica i contorni,
│                          geocodifica ogni caso sul comune e proietta tutto in coordinate SVG
├── assets/
│   ├── radar.css, radar.js, embed.js, embed.min.js   stile e script condivisi Radar (aggiornati con logo QN)
│   └── logo/           SVG del logo QN (nero/bianco/currentColor)
├── femminicidi/
│   ├── index.html      il feed fotografico (feed + casi esclusi + metodo)
│   └── style.css        stili specifici del pezzo (duotono rosso, lightbox, pannelli)
├── mappa/
│   ├── index.html      la mappa dell'Italia con i casi accertati ed esclusi
│   ├── style.css        stili specifici della mappa (regioni, pallini, tooltip, legenda)
│   └── script.js        disegna la mappa a partire da data/mappa.json e gestisce il tooltip
├── img/vittime/*.jpg    foto delle vittime, nome file = slug del nome (es. federica-torzullo.jpg)
└── README.md
```

## I pezzi

**Il feed fotografico.** Un feed di fotografie con un filtro duotono che vira verso il rosso ("come un'ombra"). Passando il cursore compare solo il nome; cliccando la foto si apre un riquadro con nome, età, data, luogo e causa della morte. Sotto il feed, due pannelli a scomparsa: l'elenco dei 75 casi esclusi con il motivo, e il metodo di classificazione (fonti, categorie, limiti).

**La mappa.** L'Italia divisa per regioni, con un pallino per ogni caso sul comune in cui è avvenuto: rosso per i 25 casi accertati, grigio per i 75 esclusi. Passando il cursore (o toccando) un pallino compare nome, comune, data e stato del caso. I contorni delle regioni vengono dal topojson di openpolis/geojson-italy, semplificati con Douglas-Peucker; i comuni sono geocodificati con il dataset di opendatasicilia/comuni-italiani (con qualche correzione manuale per le frazioni non presenti come comuni a sé). Tutto è precalcolato in Python in `data/mappa.json`: la pagina non carica nessuna libreria di mappe, solo SVG statico.

Dati e foto sono una trascrizione manuale della tabella di verifica (foglio Google Sheets "Femminicidi in Italia 2026 – verifica fonti"), che resta la fonte primaria citata nel pezzo. `data/build_data.py` genera `data/femminicidi.json` dalle due liste Python `FEMMINICIDI`/`ESCLUSE`: per aggiornare i casi, modificare quello script e rilanciarlo (`python3 data/build_data.py`), oppure editare direttamente `data/femminicidi.json`. Dopo aver aggiornato `femminicidi.json`, rilanciare anche `python3 data/build_map.py` per rigenerare la mappa con i nuovi casi. Aggiungere le foto mancanti in `img/vittime/` con il nome slug corrispondente (vedi `slugify()` in `femminicidi/index.html`). Mancano le foto di Linda Iyekeoretin e di Fatima Lmouden (non reperibili).

## Pubblicazione

GitHub Pages da `main` / root. URL:
- `https://caterinamalanetto-star.github.io/femminicidi-italia-2026/femminicidi/`
- `https://caterinamalanetto-star.github.io/femminicidi-italia-2026/mappa/`

## Embed nel CMS

Vedi gli snippet pronti su `index.html` (pulsante "Copia" per ciascun pezzo), oppure la consegna in chat: iframe + script di `assets/embed.min.js` (con `ACCOUNT` sostituito), da incollare una sola volta per pagina (anche con più dataviz nello stesso articolo).

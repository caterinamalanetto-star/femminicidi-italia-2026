# femminicidi-italia-2026

Dataviz Radar (QN) sui femminicidi accertati in Italia nel 2026, pubblicata con GitHub Pages e pensata per essere incorporata in un articolo con un iframe.

## Struttura

```
femminicidi-italia-2026/
├── index.html          indice con anteprima e snippet da copiare per il CMS
├── data/
│   └── femminicidi.json   20 casi confermati + 74 casi esclusi + metodo, verificati su Viminale/NUDM/femminicidioitalia.info
├── assets/
│   ├── radar.css, radar.js, embed.js, embed.min.js   stile e script condivisi Radar (aggiornati con logo QN)
│   └── logo/           SVG del logo QN (nero/bianco/currentColor)
├── femminicidi/
│   ├── index.html      la dataviz vera e propria (feed fotografico + casi esclusi + metodo)
│   └── style.css        stili specifici del pezzo (duotono rosso, lightbox, pannelli)
├── img/vittime/*.jpg    foto delle vittime, nome file = slug del nome (es. federica-torzullo.jpg)
└── README.md
```

## Il pezzo

Un feed di fotografie con un filtro duotono che vira verso il rosso ("come un'ombra"). Passando il cursore compare solo il nome; cliccando la foto si apre un riquadro con nome, età, data, luogo e causa della morte. Sotto il feed, due pannelli a scomparsa: l'elenco dei 74 casi esclusi con il motivo, e il metodo di classificazione (fonti, categorie, limiti).

Dati e foto sono una trascrizione manuale della tabella di verifica (foglio Google Sheets "Femminicidi in Italia 2026 – verifica fonti"), che resta la fonte primaria citata nel pezzo. `data/build_data.py` genera `data/femminicidi.json` dalle due liste Python `FEMMINICIDI`/`ESCLUSE`: per aggiornare i casi, modificare quello script e rilanciarlo (`python3 data/build_data.py`), oppure editare direttamente `data/femminicidi.json`. Aggiungere le foto mancanti in `img/vittime/` con il nome slug corrispondente (vedi `slugify()` in `femminicidi/index.html`). Manca la foto di Linda Iyekeoretin (non reperibile: persona privata).

## Pubblicazione

GitHub Pages da `main` / root. URL: `https://caterinamalanetto-star.github.io/femminicidi-italia-2026/femminicidi/`.

## Embed nel CMS

Vedi lo snippet pronto su `index.html` (pulsante "Copia"), oppure la consegna in chat: iframe + script di `assets/embed.min.js` (con `ACCOUNT` sostituito), da incollare una sola volta per pagina.

# PAPERSS

Progettazione del sito della serie di seminari PAPERSS alla Universidad Carlos III de Madrid. La direzione visiva scelta per la homepage è **B — Hatch**.

![Homepage PAPERSS con alcuni fogli girati, variante B Hatch](docs/paperss-b-hatch.png)

## Riprendere il lavoro su un altro computer

Con GitHub CLI autenticato su un account che ha accesso al repository privato, esegui

```sh
gh repo clone emanuelederossi/paperss
cd paperss
```

Apri [index.html](index.html) nel browser con un doppio clic. Su macOS puoi usare anche `open index.html`. Il prototipo funziona senza installare pacchetti o avviare un server. Per caricare DM Sans, Newsreader e IBM Plex Mono da Google Fonts serve una connessione internet.

## Prototipo scelto

L’ingresso apre [hero-b-blu.prototype.html](.scratch/paperss/prototipi/hero-b-blu.prototype.html) con `?variant=B`. Il file originale aperto da solo parte dalla A. La barra in basso deve indicare **B / HATCH**. Le frecce permettono di confrontare le quattro varianti.

- La facciata dell’Edificio 18 è composta da fogli in prospettiva, con un tratteggio incrociato blu sul retro. Il colore di riferimento è `#104da3` su carta `#fbfaf6`.
- Passa il puntatore sui fogli con righe di testo, fai clic o usa *Turn a page*. Dopo la rotazione il foglio resta sul lato raggiunto. Un nuovo passaggio sul foglio lo gira in senso inverso.
- Lo [screenshot](docs/paperss-b-hatch.png) mostra la variante dopo alcune interazioni. All’apertura i fogli sono nella posizione iniziale.

Gli [otto file HTML originali](.scratch/paperss/prototipi/) conservano anche gli studi precedenti. Nomi, date e dati del seminario nel prototipo sono dimostrativi. La barra di selezione serve al confronto delle prove.

## Decisioni di progetto

Il [Wayfinder](.scratch/paperss/map.md) è concluso. Il repository contiene ricerca, decisioni e prototipi. L’applicazione Payload e le quattro pagine funzionanti sono ancora da sviluppare.

| Documento | Contenuto |
| --- | --- |
| [Architettura informativa](.scratch/paperss/issues/03-pagine-pubbliche.md) | Home, Seminars, Call for Papers e About, con abstract espandibile nella card |
| [Modello dei dati](.scratch/paperss/modello.md) | Seminari, candidature riservate, membri, call e impostazioni generali |
| [Flussi del pannello](.scratch/paperss/issues/02-prima-versione.md) | Cosa cambia sul sito e quali comunicazioni restano manuali |
| [Glossario](GLOSSARY.md) | Termini e stati condivisi |
| [Ricognizione dei canali](ricerca-paperss.md) e [ricerca sulla call](ricerca-call-paperss.md) | Fonti di partenza e incongruenze da verificare prima di migrare lo storico |

Per il comportamento del sito fanno fede il modello e le decisioni Wayfinder. Per esempio, la candidatura avverrà tramite modulo nativo con salvataggio riservato in Payload. Google Forms documenta il processo precedente.

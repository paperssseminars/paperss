# PAPERSS

Sito della serie di seminari PAPERSS alla Universidad Carlos III de Madrid. L’[applicazione](web/) usa Next.js e Payload 4 beta. La cartella `web/` raccoglie codice, dipendenze dichiarate e test, così si possono consultare le ricerche e aprire i prototipi anche senza installare l’app.

## Avvio in locale

Servono GitHub CLI con accesso al repository privato, Node.js 24.24.0 (versione indicata in [web/.nvmrc](web/.nvmrc)), npm e OpenSSL. Da un terminale macOS o Linux esegui

```sh
gh repo clone emanuelederossi/paperss
cd paperss/web
npm ci
if [ ! -e .env ]; then
  (umask 077; sed "s/^PAYLOAD_SECRET=.*/PAYLOAD_SECRET=$(openssl rand -hex 32)/" .env.example > .env)
fi
npm run seed
```

Il comando di inizializzazione prepara un database SQLite locale con seminari di esempio e contenuti pubblici. Ogni installazione ha il proprio segreto e il proprio database. Usa solo dati fittizi per provare le candidature.

- **Sviluppo** — Esegui `npm run dev` e apri [il sito](http://127.0.0.1:3210/). Al primo accesso a [Payload](http://127.0.0.1:3210/admin) crea un account amministratore locale.
- **Build** — Da `web/` esegui `npm run build` e poi `npm start`. Arresta prima il server di sviluppo con Ctrl+C perché entrambi usano la porta 3210.
- **Verifica completa** — `npm run check` esegue il controllo dei tipi, i test, la build e le prove HTTP. La [guida dell’app](web/README.md) descrive i flussi editoriali, i test interattivi e le verifiche ancora necessarie prima della pubblicazione.

## Prototipi e direzione visiva

Il [wireframe](docs/wireframe.html) mostra le quattro pagine e il percorso di candidatura. La [direzione visiva](docs/direzione-visiva.html) raccoglie colori, tipografia e componenti. Apri i file HTML dal clone locale nel browser.

![Homepage PAPERSS con alcuni fogli girati, variante B Hatch](docs/paperss-b-hatch.png)

Dalla radice del repository apri [index.html](index.html) nel browser con un doppio clic. Su macOS puoi usare anche `open index.html`. Il prototipo funziona senza installare pacchetti o avviare un server. Per caricare DM Sans, Newsreader e IBM Plex Mono da Google Fonts serve una connessione internet.

## Prototipo scelto

L’ingresso apre [hero-b-blu.prototype.html](.scratch/paperss/prototipi/hero-b-blu.prototype.html) con `?variant=B`. Il file originale aperto da solo parte dalla A. La barra in basso deve indicare **B / HATCH**. Le frecce permettono di confrontare le quattro varianti.

- La facciata dell’Edificio 18 è composta da fogli in prospettiva, con un tratteggio incrociato blu sul retro. Il colore di riferimento è `#104da3` su carta `#fbfaf6`.
- Passa il puntatore sui fogli con righe di testo, fai clic o usa *Turn a page*. Dopo la rotazione il foglio resta sul lato raggiunto. Un nuovo passaggio sul foglio lo gira in senso inverso.
- Lo [screenshot](docs/paperss-b-hatch.png) mostra la variante dopo alcune interazioni. All’apertura i fogli sono nella posizione iniziale.

Gli [otto file HTML originali](.scratch/paperss/prototipi/) conservano anche gli studi precedenti. Nomi, date e dati del seminario nel prototipo sono dimostrativi. La barra di selezione serve al confronto delle prove.

## Decisioni di progetto

Il [Wayfinder](.scratch/paperss/map.md) è concluso. La prima versione del sito comprende Home, Seminars, Call for Papers e About, con un pannello editoriale Payload.

| Documento | Contenuto |
| --- | --- |
| [Architettura informativa](.scratch/paperss/issues/03-pagine-pubbliche.md) | Home, Seminars, Call for Papers e About, con abstract espandibile nella card |
| [Modello dei dati](.scratch/paperss/modello.md) | Seminari, candidature riservate, membri, call e impostazioni generali |
| [Flussi del pannello](.scratch/paperss/issues/02-prima-versione.md) | Cosa cambia sul sito e quali comunicazioni restano manuali |
| [Glossario](GLOSSARY.md) | Termini e stati condivisi |
| [Ricognizione dei canali](ricerca-paperss.md) e [ricerca sulla call](ricerca-call-paperss.md) | Fonti di partenza e incongruenze da verificare prima di migrare lo storico |

Per il comportamento del sito fanno fede il modello e le decisioni Wayfinder. Per esempio, la candidatura avviene tramite modulo nativo con salvataggio riservato in Payload. Google Forms documenta il processo precedente.

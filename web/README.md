# PAPERSS in locale

Per la prima installazione segui le [istruzioni nella radice del repository](../README.md#avvio-in-locale). Per le sessioni successive esegui `npm run dev` da `web/`. Il server ascolta solo su 127.0.0.1, porta 3210. Per arrestarlo usa Ctrl+C.

- [Home](http://127.0.0.1:3210/) dà la precedenza all’incontro in corso, poi al prossimo, alla call aperta e infine a mailing list e archivio.
- [Seminars](http://127.0.0.1:3210/seminars) riunisce programma, annullamenti e [archivio](http://127.0.0.1:3210/seminars#archive). Ogni scheda conserva l’indirizzo basato sull’ID.
- [Call for Papers](http://127.0.0.1:3210/call-for-papers) include la stampa e il [modulo](http://127.0.0.1:3210/call-for-papers#apply). Usa esclusivamente dati fittizi. La conferma è a schermo.
- [About](http://127.0.0.1:3210/about) separa board ed ex membri. Ogni fondatore conserva la qualifica.
- [Payload](http://127.0.0.1:3210/admin) chiede di creare il primo account al primo accesso. Scegli credenziali locali. Nessuna password predefinita. In locale l’email di recupero non parte.

## Prova editoriale

1. Apri **Seminars** e modifica la sala del seminario demo. Salva una bozza e ricarica il sito. Il pubblico vede ancora la sala precedente. Pubblica per aggiornare anche il testo di **Copy announcement**.
2. Seleziona **Cancelled** e pubblica. Il vecchio link mostra l’avviso senza accesso online. La home passa alla call. Per ripristinare l’incontro deseleziona la casella e pubblica.
3. In **Call for Papers** modifica una data indicativa o disattiva **Accept applications**. Il server ricontrolla l’apertura a ogni invio. La stampa resta disponibile anche a raccolta chiusa.
4. In **Applications** cambia lo stato o inserisci note. Le risposte, il titolo della call e la data di invio restano invariati. Per annunciare un incontro crea separatamente una scheda in **Seminars**.
5. In **Members** modifica il board pubblico. Per revocare l’accesso al pannello intervieni separatamente su **Administration → Accounts**.

## Struttura

Next.js 16.5.3 con App Router e [Payload 4.0.0-beta.15](https://github.com/payloadcms/payload/releases/tag/v4.0.0-beta.15). Il tag npm beta è fissato esattamente su tutti i pacchetti Payload diretti. La stabile al 20 dicembre 2026 è la 3.97.0. Node 24.24.0 è incluso nelle dipendenze di sviluppo perché il Node di sistema 24.5.0 è precedente al minimo della beta. In locale SQLite mantiene tutto nel file `paperss.db` e le foto nella cartella `media/`, senza servizi esterni. In produzione si usano Postgres, Vercel Blob e Resend.

| File o cartella | Responsabilità |
| --- | --- |
| [Configurazione](src/payload.config.ts) e [modelli](src/cms) | Tre collection editoriali, le foto, due global, autenticazione e controlli di pubblicazione |
| [Pagine](src/app/(public)) e [letture](src/content.ts) | Componenti server dinamici, design system B — Hatch, sole versioni pubblicate |
| [Ambiente](src/environment.ts) e [migrazioni](src/migrations) | Scelta tra profilo locale e produzione, schema Postgres versionato |
| [Orari](src/schedule.ts) | Ora di Madrid con ora legale, passaggio automatico all’archivio e annullamenti |
| [Validazione](src/proposal.ts) e [invio](src/submit.ts) | Campi consentiti, abstract di 500–700 parole, preferenze, apertura manuale e salvataggio riservato |
| [Bootstrap](scripts/seed.ts) | Dati iniziali solo per global non compilati e raccolte vuote |

Le API standard richiedono un account per leggere i contenuti. Il sito rende i dati pubblici sul server. L’unico ingresso per le candidature è `POST /submit` in JSON. Non restituisce il documento. Gli account tecnici sono separati dai profili pubblici. Nessun account per i candidati, nessun invio automatico. I collegamenti mailing list e partecipazione aprono il client di posta.

Le date usano YYYY-MM-DD e gli orari HH:mm nella stessa giornata a Madrid. La pagina ricalcola lo stato a ogni richiesta. Una pagina aperta con eventi in programma si aggiorna all’inizio e alla fine, al ritorno in primo piano e ogni minuto per recepire le modifiche editoriali. Le schede storiche verificate richiedono data, titolo e relatore. Quelle incerte restano in bozza.

## Profili locale e produzione

| Variabile | Locale | Produzione |
| --- | --- | --- |
| `PAYLOAD_SECRET` | Generato all’installazione | Casuale, stabile e diverso da quello locale |
| `DATABASE_URL` | `file:./paperss.db` | Connessione Postgres con pool |
| `BLOB_READ_WRITE_TOKEN` | Vuota, le foto restano in `media/` | Token dello store Blob pubblico |
| `RESEND_API_KEY` | Vuota, le email non partono | Chiave di solo invio per `auth.paperss.org` |

In produzione l’app non parte se manca una delle prime tre variabili. Senza la chiave Resend funziona, ma il recupero della password via email non è disponibile. Su Vercel lascia attive le variabili di sistema. I link di recupero usano il dominio di produzione solo se Vercel lo comunica in `VERCEL_PROJECT_PRODUCTION_URL`. Dopo aver collegato `paperss.org` serve quindi un nuovo deploy e al pannello si accede da quel dominio. Le anteprime richiedono database, store e segreto separati.

### Migrazioni Postgres

SQLite si aggiorna da solo. Postgres cambia soltanto con le migrazioni versionate in `src/migrations`.

1. Dopo una modifica ai modelli esegui `npm run generate` e poi `npm run migrate:create -- nome` con `DATABASE_URL` impostata su un Postgres di prova. Usa questo comando e non quello di Payload. Blob aggiunge una tabella che altrimenti mancherebbe dalla migrazione.
2. Rivedi i file creati e aggiungili al commit.
3. Su un Postgres locale vuoto esegui `npx payload migrate` e `npx payload migrate:status`. Poi ripeti `npm test` e, dopo la build, `npm run smoke` con `TEST_DATABASE_URL`, ciascuno su un proprio database vuoto e migrato. I test accettano solo server locali.
4. In produzione verifica il backup e applica le migrazioni con la connessione diretta, senza pool. Non usare mai `npm run seed`, che inserisce esempi e apre la call.

## Design provvisorio

La versione del 20 dicembre 2026 segue il wireframe per la struttura e il sistema B — Hatch per la composizione. Il CSS pubblico contiene la palette, la griglia, le regole di stampa e la soglia mobile di 760 px. Newsreader, DM Sans e IBM Plex Mono sono serviti dal progetto tramite Fontsource. La facciata in [facade.ts](src/app/(public)/facade.ts) si può sfogliare con puntatore, tocco, Invio e Spazio. Su telefono il seminario viene prima del disegno. Con movimento ridotto i fogli cambiano lato immediatamente.

La testata usa l’anno accademico se presente nel titolo della call. La home e il modulo mostrano la prossima scadenza indicativa nel fuso di Madrid. Le date non chiudono la raccolta. I testi di interfaccia sono nei componenti pubblici, mentre schede, call, profili e recapiti provengono da Payload.

## Contenuti e scelte da confermare

Il campione di sette seminari proviene dall’[archivio pubblico](https://sites.google.com/view/paperss-seminarseries/home/presentations). Le date discordanti sono escluse. L’incontro futuro, i membri e la foto sono esempi. La call usa la [proroga invernale](https://bsky.app/profile/paperssseminars.bsky.social/post/3n4mu3earnc2s) al 10 gennaio 2027, con anno dedotto dal contesto. Verificare testi e scadenze con gli organizzatori prima della pubblicazione.

- Tutti gli account del pannello hanno pari privilegi, compresa la lettura delle candidature e la gestione degli accessi. Creare account solo per organizzatori autorizzati.
- La foto si carica dal pannello (JPEG, PNG, WebP o AVIF, con testo alternativo) oppure si indica con un URL HTTPS. Il file caricato ha la precedenza. Le foto sono pubbliche per chi ha il link, anche prima della pubblicazione del seminario. Il modulo candidature resta senza allegati.
- La data di separazione provvisoria per lo storico è il 20 dicembre 2026, escluso. Aggiornare `historicBefore` quando sarà stabilita la data di passaggio.
- Prima di raccogliere candidature vere restano da definire informativa, conservazione, protezione antispam e gestione dei backup. Sostituire esempi e avviso demo e verificare il flusso con gli organizzatori su dispositivi reali.

## Verifiche

`npm run check` esegue typecheck, test, build e prove HTTP della build con un account temporaneo. I test usano database isolati che vengono rimossi alla fine. `npm run generate` aggiorna tipi e import map dopo modifiche allo schema. Il server di sviluppo non lo fa da solo. Gli override npm di DOMPurify ed esbuild correggono le versioni transitive di Monaco e del loader di Drizzle. Riesaminarli al prossimo aggiornamento della beta.

Dopo la build, `npm run test:ui` esegue anche i test interattivi in Chrome installato sul computer, con profilo temporaneo e dati fittizi. Verifica le quattro pagine alle larghezze di 320, 390, 768 e 1440 px, la facciata da tastiera, il menu, il programma, la stampa e il modulo.

# PAPERSS in locale

Per la prima installazione segui le [istruzioni nella radice del repository](../README.md#avvio-in-locale). Per le sessioni successive esegui `npm run dev` da `web/`. Il server ascolta solo su 127.0.0.1, porta 3210. Per arrestarlo usa Ctrl+C.

- [Home](http://127.0.0.1:3210/) dà la precedenza all’incontro in corso, poi al prossimo, alla call aperta e infine a mailing list e archivio.
- [Seminars](http://127.0.0.1:3210/seminars) riunisce programma, annullamenti e [archivio](http://127.0.0.1:3210/seminars#archive). Ogni scheda conserva l’indirizzo basato sull’ID.
- [Call for Papers](http://127.0.0.1:3210/call-for-papers) include la stampa e il [modulo](http://127.0.0.1:3210/call-for-papers#apply). Usa esclusivamente dati fittizi. La conferma è a schermo.
- [About](http://127.0.0.1:3210/about) separa board ed ex membri. Ogni fondatore conserva la qualifica.
- [Payload](http://127.0.0.1:3210/admin) chiede di creare il primo account al primo accesso. Scegli credenziali locali. Nessuna password predefinita. Il recupero via email non è configurato.

## Prova editoriale

1. Apri **Seminars** e modifica la sala del seminario demo. Salva una bozza e ricarica il sito. Il pubblico vede ancora la sala precedente. Pubblica per aggiornare anche il testo di **Copy announcement**.
2. Seleziona **Cancelled** e pubblica. Il vecchio link mostra l’avviso senza accesso online. La home passa alla call. Per ripristinare l’incontro deseleziona la casella e pubblica.
3. In **Call for Papers** modifica una data indicativa o disattiva **Accept applications**. Il server ricontrolla l’apertura a ogni invio. La stampa resta disponibile anche a raccolta chiusa.
4. In **Applications** cambia lo stato o inserisci note. Le risposte, il titolo della call e la data di invio restano invariati. Per annunciare un incontro crea separatamente una scheda in **Seminars**.
5. In **Members** modifica il board pubblico. Per revocare l’accesso al pannello intervieni separatamente su **Administration → Accounts**.

## Struttura

Next.js 16.5.3 con App Router e [Payload 4.0.0-beta.15](https://github.com/payloadcms/payload/releases/tag/v4.0.0-beta.15). Il tag npm beta è fissato esattamente su tutti i pacchetti Payload diretti. La stabile al 20 dicembre 2026 è la 3.97.0. Node 24.24.0 è incluso nelle dipendenze di sviluppo perché il Node di sistema 24.5.0 è precedente al minimo della beta. SQLite mantiene tutto nel file locale `paperss.db` senza servizi esterni.

| File o cartella | Responsabilità |
| --- | --- |
| [Configurazione](src/payload.config.ts) e [modelli](src/cms) | Tre collection editoriali, due global, autenticazione e controlli di pubblicazione |
| [Pagine](src/app/(public)) e [letture](src/content.ts) | Componenti server dinamici, design system B — Hatch, sole versioni pubblicate |
| [Orari](src/schedule.ts) | Ora di Madrid con ora legale, passaggio automatico all’archivio e annullamenti |
| [Validazione](src/proposal.ts) e [invio](src/submit.ts) | Campi consentiti, abstract di 500–700 parole, preferenze, apertura manuale e salvataggio riservato |
| [Bootstrap](scripts/seed.ts) | Dati iniziali solo per global non compilati e raccolte vuote |

Le API standard richiedono un account per leggere i contenuti. Il sito rende i dati pubblici sul server. L’unico ingresso per le candidature è `POST /submit` in JSON. Non restituisce il documento. Gli account tecnici sono separati dai profili pubblici. Nessun account per i candidati, nessun invio automatico. I collegamenti mailing list e partecipazione aprono il client di posta.

Le date usano YYYY-MM-DD e gli orari HH:mm nella stessa giornata a Madrid. La pagina ricalcola lo stato a ogni richiesta. Una pagina aperta con eventi in programma si aggiorna all’inizio e alla fine, al ritorno in primo piano e ogni minuto per recepire le modifiche editoriali. Le schede storiche verificate richiedono data, titolo e relatore. Quelle incerte restano in bozza.

## Design provvisorio

La versione del 20 dicembre 2026 segue il wireframe per la struttura e il sistema B — Hatch per la composizione. Il CSS pubblico contiene la palette, la griglia, le regole di stampa e la soglia mobile di 760 px. Newsreader, DM Sans e IBM Plex Mono sono serviti dal progetto tramite Fontsource. La facciata in [facade.ts](src/app/(public)/facade.ts) si può sfogliare con puntatore, tocco, Invio e Spazio. Su telefono il seminario viene prima del disegno. Con movimento ridotto i fogli cambiano lato immediatamente.

La testata usa l’anno accademico se presente nel titolo della call. La home e il modulo mostrano la prossima scadenza indicativa nel fuso di Madrid. Le date non chiudono la raccolta. I testi di interfaccia sono nei componenti pubblici, mentre schede, call, profili e recapiti provengono da Payload.

## Contenuti e scelte da confermare

Il campione di sette seminari proviene dall’[archivio pubblico](https://sites.google.com/view/paperss-seminarseries/home/presentations). Le date discordanti sono escluse. L’incontro futuro, i membri e la foto sono esempi. La call usa la [proroga invernale](https://bsky.app/profile/paperssseminars.bsky.social/post/3n4mu3earnc2s) al 10 gennaio 2027, con anno dedotto dal contesto. Verificare testi e scadenze con gli organizzatori prima della pubblicazione.

- Tutti gli account del pannello hanno pari privilegi, compresa la lettura delle candidature e la gestione degli accessi. Creare account solo per organizzatori autorizzati.
- La foto è un URL HTTPS. Il segnaposto locale è riservato alla demo. In produzione il caricamento delle foto dal pannello userà Vercel Blob. Per ora non è configurato alcuno storage remoto e il modulo candidature resta senza allegati.
- La data di separazione provvisoria per lo storico è il 20 dicembre 2026, escluso. Aggiornare `historicBefore` quando sarà stabilita la data di passaggio.
- Prima di raccogliere candidature vere restano da definire informativa, conservazione, protezione antispam, gestione dei backup e ambiente di produzione. Sostituire esempi e avviso demo e verificare il flusso con gli organizzatori su dispositivi reali.

## Verifiche

`npm run check` esegue typecheck, test, build e prove HTTP della build con un account temporaneo. I test usano database isolati che vengono rimossi alla fine. `npm run generate` aggiorna tipi e import map dopo modifiche allo schema. Gli override npm di DOMPurify ed esbuild correggono le versioni transitive di Monaco e del loader di Drizzle. Riesaminarli al prossimo aggiornamento della beta.

Dopo la build, `npm run test:ui` esegue anche i test interattivi in Chrome installato sul Mac, con profilo temporaneo e dati fittizi. Verifica le quattro pagine alle larghezze di 320, 390, 768 e 1440 px, la facciata da tastiera, il menu, il programma, la stampa e il modulo.

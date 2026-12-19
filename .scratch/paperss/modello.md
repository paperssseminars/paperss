# PAPERSS · Scelte sul modello dei dati

## Pannello Payload

| Raccolta o impostazione | Funzione |
|---|---|
| Seminari · collection | Schede degli incontri. Solo le schede pubblicate sono visibili ai visitatori. |
| Candidature · collection | Proposte, stati e note riservati agli organizzatori autorizzati. |
| Membri · collection | Profili degli organizzatori per la pagina About PAPERSS. |
| Call · global | Unico invito corrente e controllo dell’apertura del modulo. |
| Impostazioni generali · global | Recapiti e informazioni comuni alle pagine del sito. |

## Rapporti fra candidature e seminari

- **Candidature e seminari** vivono in due tabelle indipendenti. Quando una proposta viene accolta, un organizzatore crea manualmente il seminario e riporta i dati necessari. Non si conserva un collegamento tra le due righe.
- **Un seminario per appuntamento.** Riproporre lo stesso paper a marzo dopo un incontro a ottobre significa inserire una seconda riga indipendente. Non serve un archivio condiviso dei paper né un collegamento tra le due date. Correggere l’orario di un singolo incontro aggiorna la riga esistente.

## Call e candidature nella prima versione

- **Call corrente.** Gli organizzatori aggiornano un unico invito pubblico. Quando cambia l’anno accademico sostituiscono il contenuto della call. Il sito non offre un archivio delle call precedenti.
- **Invio.** Il candidato compila il modulo sul sito senza creare un account. Il sito registra la proposta nella raccolta riservata **Candidature** di Payload. Questa scelta sostituisce la proposta iniziale di rimandare a Google Forms.
- **Riservatezza.** Il pubblico può inviare il modulo quando la raccolta è aperta. Solo gli organizzatori autorizzati possono consultare le risposte nel pannello. Email, preferenze e abstract di candidatura restano fuori dalle pagine pubbliche.
- **Valutazione.** Gli organizzatori valutano le proposte e aggiornano manualmente lo stato interno. La creazione e la pubblicazione del seminario restano operazioni separate.

### Campi della call corrente

| Campo | Contenuto |
|---|---|
| Titolo | Testo che identifica la call corrente. |
| Descrizione | Rich text per temi, svolgimento degli incontri, tempi di valutazione e indicazioni sugli invii tardivi. |
| Requisiti e modalità di candidatura | Rich text per destinatari, criteri, preferenze e istruzioni di invio. |
| Scadenze indicative | Elenco di coppie dicitura e data. Una proroga modifica la data della voce interessata. |
| Candidature aperte | Interruttore manuale. È l’unica condizione di apertura della raccolta, verificata anche al momento dell’invio. |

I contatti provengono dalle impostazioni generali del sito. La pagina della call offre una versione stampabile, esportabile in PDF dal browser senza caricare un documento separato. Ogni nuova stampa usa i contenuti correnti.

### Modulo di candidatura

| Sezione | Dati e regole |
|---|---|
| Candidato | Nome, cognome, email, affiliazione e posizione accademica obbligatori. Gli organizzatori chiedono fotografia e breve biografia dopo l’accettazione. |
| Paper | Titolo provvisorio e abstract esteso obbligatori. Contatore di parole in tempo reale e verifica all’invio dell’intervallo 500–700 parole, estremi inclusi. Nessun allegato. |
| Coautori | Elenco facoltativo e ripetibile tramite *Add co-author*, senza limite prefissato. Ogni voce raccoglie nome e cognome, affiliazione, posizione accademica ed email. L’elenco vuoto indica un lavoro individuale. |
| Semestre preferito | Fall, Spring oppure indifferente. |
| Mesi preferiti | Uno o più mesi da ottobre a maggio, oppure indifferente. |
| Modalità preferita | In presenza, online, entrambe oppure indifferente. |

Le tre preferenze richiedono una risposta e ammettono ciascuna “indifferente”. Restano informazioni della singola candidatura. Nessuna anagrafica aggiuntiva per persone, mesi o semestri.

### Gestione riservata delle candidature

Ogni nuova candidatura parte da **Received**. Gli organizzatori autorizzati possono modificare lo [stato della candidatura](../../GLOSSARY.md#valutazione-della-candidatura) tra **Received**, **Under review**, **Accepted**, **Rejected** e **Deferred** e aggiungere note interne facoltative. Stato e note sono riservati al pannello. Un cambio di stato non invia email, non crea seminari e non trasferisce dati pubblicamente.

### Regole ed esempi di verifica

- **Proroga.** Se la scadenza Winter cambia dal 24 dicembre al 10 gennaio, home, call, modulo e nuova stampa riportano la stessa data aggiornata. Superare il 10 gennaio con la raccolta aperta consente ancora di inviare la candidatura. Chiudere la raccolta impedisce nuovi invii anche prima di quella data.
- **Cambio d’anno.** A ogni invio il sito registra la data di invio e copia il titolo della call nella candidatura, senza relazione con la call. Riscrivere il titolo per l’anno seguente lascia entrambi i valori invariati. Gli organizzatori decidono manualmente per quale anno considerare una proposta tardiva.
- **Disponibilità.** Il turno Winter riguarda la scadenza. La scelta di presentare a maggio riguarda le preferenze del candidato. Il [confronto fra PDF, modulo e annunci](../../ricerca-call-paperss.md) documenta la distinzione.
- **Abstract.** A parità di altri dati validi, il modulo accetta 500 e 700 parole e rifiuta 499 e 701. Questa regola riguarda soltanto la candidatura.
- **Accettazione.** Un organizzatore segna la proposta come *Accepted* e aggiunge una nota. Il programma pubblico resta invariato. Per annunciare l’incontro, l’organizzatore crea e pubblica separatamente la scheda del seminario.

## Scheda del seminario nella prima versione

- **Card e condivisione.** Le informazioni del seminario sono presentate nella card, senza una pagina di dettaglio dedicata. L’abstract pubblico, quando disponibile, si può leggere senza lasciare la pagina. Ogni incontro mantiene un indirizzo condivisibile che individua la scheda anche dopo una correzione, il passaggio in archivio o un annullamento.
- **Titolo.** Un solo campo contiene il titolo del paper presentato. La scheda e il programma usano quel valore.
- **Abstract pubblico.** Testo facoltativo, senza limite di parole, inserito manualmente dagli organizzatori e pubblicato sulla scheda. È indipendente dall’abstract della candidatura.
- **Relatore.** Ogni seminario ha un solo relatore. Per pubblicare un nuovo incontro servono nome e cognome, affiliazione accademica, posizione accademica, fotografia e breve biografia. Il link personale o accademico è facoltativo.
- **Coautori.** Gli eventuali coautori si indicano in un campo di testo facoltativo. I dati delle persone appartengono alla singola scheda, senza anagrafica condivisa.
- **Periodo.** Dicitura libera scelta dagli organizzatori. Nessuna entità per edizione o semestre e nessun calcolo a partire dalla data.
- **Discussant.** I due ruoli esistono anche se i nomi restano fuori dalla scheda pubblica nella prima versione. Si potrà aggiungerli in seguito.
- **Paper completo.** Gli organizzatori gestiscono lo scambio del documento fuori dal sito. La prima versione non prevede caricamento, invio o collegamento al testo integrale.
- **Partecipazione.** Per pubblicare un nuovo incontro serve almeno uno tra luogo fisico e collegamento online. Con entrambi è possibile assistere sia in presenza sia online. Il sito non registra gli uditori.
- **Collegamento online.** Se presente sulla scheda pubblicata, è visibile al pubblico fino alla fine dell’incontro o all’annullamento, se precedente.

## Ciclo di vita del seminario

Gli organizzatori possono salvare una bozza incompleta. Il sito verifica i campi obbligatori alla pubblicazione. Durante una correzione, anche se la nuova bozza è incompleta, i visitatori vedono l’ultima versione pubblicata.

Per pubblicare un nuovo incontro servono data, ora di inizio e ora di fine nel fuso di Madrid (`Europe/Madrid`). La fine deve essere successiva all’inizio. Gli organizzatori pubblicano e annullano manualmente. L’orario determina i passaggi tra incontro futuro, in corso e passato.

| Stato | Visibilità e comportamento |
|---|---|
| Bozza | Solo gli organizzatori vedono le modifiche in preparazione. |
| In programma | La scheda pubblicata annuncia l’incontro futuro. |
| In corso | Dall’inizio l’incontro resta nel programma con l’indicazione “In corso”. |
| Passato | All’ora di fine la scheda passa automaticamente in archivio senza il link di accesso. |
| Annullato | L’annullamento prevale sugli orari. La scheda mantiene il suo indirizzo con un avviso evidente e perde subito il link online. L’incontro è escluso dal prossimo evento e dall’archivio anche dopo la fine prevista. |

### Recupero dello storico

Solo per gli incontri già svolti prima del nuovo sito bastano data, titolo e relatore verificati. La scheda entra in archivio anche senza orari, fotografia, posizione, biografia o dati di accesso. Si mostrano solo i dati disponibili. Se le fonti discordano su un dato essenziale, la scheda resta in bozza fino alla verifica. I nuovi incontri seguono sempre le regole complete.

### Comunicazioni

- **Mailing list.** Il pulsante apre un’email precompilata agli organizzatori. La persona deve inviarla. Gli organizzatori gestiscono iscrizioni e invii fuori da Payload. La richiesta resta disponibile anche senza incontri futuri.
- **Annuncio.** Dalla scheda si copia un unico testo breve per Bluesky, LinkedIn ed email, con titolo, relatore, data e orario di Madrid, aula se presente e collegamento stabile alla card. Gli organizzatori curano pubblicazione, invio e rettifiche sui singoli canali.

### Esempi di verifica

- **Cambio d’aula.** Finché la modifica è in bozza resta visibile la vecchia aula. Dopo la pubblicazione, home, programma, scheda e testo da copiare indicano quella nuova. L’indirizzo della scheda rimane invariato. I messaggi già diffusi vanno corretti a mano.
- **Ultimo incontro.** Per un seminario dalle 12.30 alle 13.45 a Madrid, alle 12.30 compare “In corso”. Alle 13.45 la scheda è in archivio senza link online. Se non ci sono altri incontri, rimane possibile chiedere il programma via email.
- **Annullamento.** Se alle 12.00 l’organizzatore annulla lo stesso incontro, il link online scompare alle 12.00. Chi alle 12.30 apre il collegamento ricevuto via email vede la card con l’avviso di annullamento. Alle 13.45 l’incontro non entra in archivio.

## Organizzazione e pagina About PAPERSS

- **Membri.** Una sola lista di organizzatori. Tutti svolgono la stessa funzione, quindi si omettono il campo ruolo e la dicitura ripetuta “Coordinator”.
- **Stato.** “Attivo” oppure “Ex membro”. La sezione *Current board* mostra tutti e soli i membri attivi. Cambiare lo stato in “Ex membro” sposta la persona in *Former members*. Non servono un campo per il board o una seconda sezione *Active members*.
- **Fondatori.** La qualifica di fondatore è indipendente dallo stato. Quando un fondatore lascia il board conserva il riconoscimento e la stessa scheda.
- **Pagina pubblica.** Si esclude la sezione *Institutional support*. L’affiliazione accademica personale resta distinta dal sostegno alla serie.

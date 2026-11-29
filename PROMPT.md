Costruisci una mini PWA di viaggio per Pesaro e dintorni (4-8 dicembre 2026) che rende navigabile il programma in @data/trip.json, con layout e organizzazione dei contenuti ripresi dai mockup in @reference/. Regole di progetto, fonti dei contenuti e fuori scope sono in @CLAUDE.md. Lavori per fasi e a ogni checkpoint ti fermi finché non rispondo.

## Fase 0: controllo degli input
Prima di scrivere codice verifica che:
- `data/trip.json` esista, sia JSON valido e contenga per ogni giorno almeno la data e le tappe, e per ogni tappa almeno nome e orario o fascia oraria;
- `reference/` contenga i tre mockup.
`data/theme.json` e `kb/` sono facoltativi. Se kb/ è vuota o assente, i testi vengono solo da summary, details e tips del trip.json, e lo scrivi in docs/spec.md.
Se un input manca o è incoerente (date fuori dal 4-8 dicembre, giorni senza tappe, orari sovrapposti), fermati e restituiscimi l'elenco di cosa manca o non torna, file per file. Il programma non si ricava dalla KB: quello concordato vive solo nel trip.json, e ricostruirlo produrrebbe un itinerario diverso.

## Fase 1: mappa dei contenuti (checkpoint 1)
Leggi trip.json, theme.json e i file in kb/ se ci sono, e i mockup. Scrivi `docs/spec.md` con:
- per ogni schermata, quali campi del trip.json o sezioni della KB riempiono ciascun componente e quali componenti restano vuoti per mancanza di dati;
- con quali funzioni basate sui dati sostituisci i componenti AI dei mockup;
- struttura dei file e strategia offline.
Schermate di partenza, adattate a un viaggio in auto senza voli:
1. Home: saluto, illustrazione della meta, card "prossima tappa" calcolata da data e ora correnti, carosello dei luoghi principali, scorciatoie (Programma, Oggi, Mappa, Info utili).
2. Itinerario: intestazione con meta, date e viaggiatori; mappa stilizzata del percorso con tappe numerate, disegnata da coordinate e campo map del trip.json; riga di statistiche ricavate dai dati; tab Itinerario, Spostamenti, Dove dormire, Consigli; card per giorno espandibili con tappe, orari e piano B; dettaglio tappa con i contenuti della KB.
3. Oggi: prossima tappa, meteo con piano B quando il trip.json lo prevede, timeline della giornata con tappe da spuntare, riepilogo dell'alloggio, checklist bagagli con avanzamento. Spunte e checklist restano sul dispositivo in localStorage.
Proponi le modifiche a questo elenco che i dati rendono sensate, poi chiedimi con AskUserQuestion se approvo la spec. Senza approvazione non si va avanti.

## Fase 2: direzione visiva (checkpoint 2)
Avvia un server statico locale e crea in `previews/` tre varianti statiche della Home con i dati veri di Pesaro, diverse per palette, abbinamento tipografico serif e sans, densità delle card e trattamento delle illustrazioni. Se esiste theme.json, una variante usa la sua palette. Le illustrazioni sono SVG disegnati nel codice nello stile morbido e acquerellato dei mockup; dove servirebbero foto metti dei placeholder e chiedimi se ho foto mie da aggiungere in `assets/photos/`.
Dammi gli URL da aprire, compreso quello raggiungibile dal telefono sulla stessa rete Wi-Fi, e chiedimi quale variante scegliere e cosa prendere dalle altre. Registra la scelta in docs/decisioni.md e traducila in `css/tokens.css`.

## Fase 3: costruzione per schermata (checkpoint 3, 4 e 5)
Costruisci una schermata alla volta: Home, poi Itinerario con dettaglio tappa, poi Oggi, con la barra di navigazione in basso. Finita ogni schermata, fai uno screenshot a 390×844, controlla che la console non mostri errori e chiedimi gli aggiustamenti prima di passare alla successiva. Le domande riguardano le scelte aperte di quella schermata, per esempio stile della mappa, comportamento delle card, transizioni, cosa mostra Oggi prima e dopo le date del viaggio.
Per mappa e meteo, prima di implementarli, proponimi le opzioni con i rispettivi limiti offline e fammi scegliere.

## Fase 4: PWA e verifica finale
- Manifest con icone generate nel progetto e service worker che mette in cache app, dati e asset e si aggiorna quando cambiano i file in data/.
- Scrivi `scripts/check.mjs`, da eseguire con Node, che controlla: validità del trip.json; presenza nella cache del service worker di ogni file referenziato; assenza di colori e font fuori da tokens.css, escluso previews/; assenza nei testi UI dei pattern vietati in CLAUDE.md.
- Esegui `node scripts/check.mjs`, poi `/verify` sull'app in esecuzione, offline compreso.
- Fai rivedere il lavoro a un subagent con contesto fresco contro docs/spec.md e docs/decisioni.md, limitato ai gap su requisiti e correttezza dei dati.
Il lavoro è finito quando check.mjs esce con codice 0, l'app si carica offline dopo il primo accesso e ogni tappa del trip.json compare nell'Itinerario con il suo orario. Riportami i comandi eseguiti con il loro output, il contenuto di docs/lacune.md e le istruzioni per pubblicare su GitHub Pages, senza pubblicare.

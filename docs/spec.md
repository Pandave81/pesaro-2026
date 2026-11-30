# Spec: PWA di viaggio Pesaro e dintorni (4-8 dicembre 2026)

Stato: approvata al checkpoint 1 (2026-11-29). Scelte in `docs/decisioni.md`.

## 0. Esito del controllo input (Fase 0)

| File | Esito |
|---|---|
| `data/trip.json` | JSON valido. 5 giorni, dal 2026-12-04 al 2026-12-08, tutti dentro `dates`. 24 tappe, ognuna con `name` e `time.start`/`time.end`. Nessun orario sovrapposto. |
| `data/theme.json` | Assente (facoltativo). Le varianti di Fase 2 partono dai mockup. |
| `kb/` | Presente ma vuota. **I testi dell'app vengono solo da `summary`, `details` e `tips` del trip.json.** Il dettaglio tappa non avrà sezioni "posti meno noti" o "alternative" oltre al `planB`. |
| `reference/` | Tre file presenti. `mockup-3.jpg` è una copia a qualità più bassa di `mockup-2.jpg`: i layout distinti sono due (mockup-1 e mockup-2). |

Segnalazioni non bloccanti (orari che si toccano senza margine per lo spostamento, li riporto come dato e non li correggo):
- d1: Parchetto finisce 17:15, la Palla inizia 17:15, a piedi 2 min.
- d1: la Palla finisce 17:45, Rocca Costanza inizia 17:50, a piedi 8 min.
- d2: festa di Mombaroccio finisce 12:15, pranzo inizia 12:15 (1 min, stessa piazza).
- d3: Palazzo Mosca finisce 10:45, trenino/pista inizia 10:45, a piedi 8 min.
- d3: Parco Molaroni finisce 17:15, Natale in centro inizia 17:15, a piedi 14 min.

Campi del trip.json che **non si usano**: `archetypes`, `memories` (altro progetto), `generatedAt`, `version`. Il campo `archetype` della singola tappa (es. `restaurant`, `cafe`, `playground`, `rocca-costanza`) è un campo della tappa e lo uso solo come categoria per icona e illustrazione.

## 1. Modello dati usato

Per giorno: `id`, `date`, `title`, `mood`, `tips[]`, `stops[]`.
Per tappa: `id`, `name`, `time.start/end`, `town`, `indoor`, `enRoute`, `tags[]`, `summary`, `details`, `booking{required, confirmed, notes}`, `planB{name, summary, maps, town, lat, lng}`, `maps` (stringa di ricerca), `lat/lng`, `legToNext{mode, minutes, distanceKm, note, mapsUrl, path[]}`.
Viaggio: `title`, `subtitle`, `timezone`, `dates`, `base{name, lat, lng}`, `map{coast[], labels[]}`.

Tutti i calcoli di "adesso" usano `timezone` (Europe/Rome), così l'app dà la stessa risposta anche se il telefono è su un altro fuso.

Testi dei dati: mostrati così come sono. Tre `details`/`summary` contengono il trattino medio negli intervalli numerici (1902–1907, 1474–1483, 2–6 anni). Proposta: in fase di render sostituisco il trattino medio con un trattino semplice (1902-1907). Non cambia il dato, solo il carattere.

## 2. Schermate e origine di ogni componente

Legenda: **[dato]** campo del trip.json; **[calc]** calcolato dai dati; **[vuoto]** non renderizzato per mancanza di dati (va in `docs/lacune.md`).

### 2.1 Home

| Componente (mockup) | Origine |
|---|---|
| Menu e avatar in alto | Tolti. Niente account. Al posto dell'avatar nulla. |
| Saluto "Hello, Sarah" | [calc] "Buongiorno" / "Buon pomeriggio" / "Buonasera" dall'ora locale. Nessun nome: il trip.json non ha viaggiatori. |
| Titolo grande | [dato] `title` ("Pesaro") + [dato] `subtitle`. |
| Illustrazione della meta | SVG disegnato nel codice: paesaggio di costa generico con in primo piano il disegno del primo luogo del viaggio (qui la Palla). Stile acquerello, toni giorno/sera secondo l'ora. Nessuna foto. |
| Barra di ricerca "Where do you want to go?" | Tolta (sola lettura, la meta è fissa). Vedi proposta P5. |
| Card "AI Suggestion for You" | Sostituita da **card Prossima tappa** [calc]: prima tappa con `date`+`time.end` successivo ad adesso. Mostra nome, giorno, orario, `town`, `summary`, tempo che manca. Prima del viaggio: la prima tappa del 4 dicembre con "tra N giorni". Dopo l'8 dicembre: "Viaggio concluso" e link al Programma. |
| Carosello "Inspiring Destinations" | **Luoghi principali** [dato]: tappe con `archetype` diverso da `restaurant`, `cafe`, `playground`, in ordine di programma (11 tappe). Card con illustrazione SVG per categoria (o foto da `assets/photos/` se Dave le fornisce), `name`, `town`, giorno. Tocca e apre il dettaglio tappa. |
| Quick Actions (AI Itinerary, Smart Route, Budget, Guide) | Scorciatoie: **Programma** (Itinerario), **Oggi**, **Mappa** (Itinerario con mappa a tutto schermo), **Info utili** (Itinerario, tab Consigli). |
| Banner "Let AI craft your perfect trip" | Tolto. Al suo posto **Da prenotare** [calc]: numero di tappe con `booking.required` e senza `confirmed` (oggi 6 su 9), con link alla lista. |

### 2.2 Itinerario

| Componente | Origine |
|---|---|
| Intestazione "Bali, Indonesia" + foto | [dato] `title`, `subtitle`; illustrazione SVG piccola. |
| "7 Days • 6 Nights • 12-18 May" | [calc] da `dates`: "5 giorni · 4 notti · 4-8 dicembre". |
| Avatar viaggiatori | **[vuoto]** nessun campo viaggiatori. |
| Mappa con tappe numerate | Decisione checkpoint 4: OpenStreetMap con `legToNext.path` (tracciati) e `lat/lng` delle tappe (numero del giorno nella vista Tutti, numero d'ordine nella vista di un giorno). Base da `base`. Vista Tutti inquadrata sul campo `map`. Offline solo riquadri già visti. |
| Card "AI Route Optimized" | Sostituita da **card Percorso** [calc]: località toccate (5: Zola Predosa, Pesaro, Mombaroccio, Fano, Rimini) e link "Apri la mappa". |
| Riga statistiche (Distance, Est. Cost, CO2) | [calc] **5 giorni · 24 tappe · 233 km in auto · 3 h 41 di guida**. Km e minuti sommano solo i `legToNext` con `mode: drive`. Costo e CO2 **[vuoto]**: nessun prezzo nei dati. Etichetta onesta: "km in auto tra le tappe" (mancano i tragitti dalla base alla prima tappa di alcuni giorni e il rientro, vedi lacune). |
| Tab Itinerary / Transport / Stay / Recommendations | **Itinerario**, **Spostamenti**, **Dove dormire**, **Consigli**. |
| Tab Itinerario: card per giorno | [dato] numero giorno, `date` in italiano, `title`, elenco tappe con `time.start`-`time.end` e `name`. Espandibile: mostra `summary`, badge "da prenotare"/"prenotato" da `booking`, piano B se presente, `tips` del giorno. |
| Tab Spostamenti | [dato] per ogni `legToNext`: da tappa a tappa, modo (auto, a piedi, navetta), `minutes`, `distanceKm`, `note`, pulsante "Indicazioni" su `mapsUrl` (serve rete). |
| Tab Dove dormire | [dato] solo `base.name` ("Pesaro centro") con posizione sulla mappa. Nome struttura, indirizzo, date di check-in/out **[vuoto]**. Vedi domanda 3. |
| Tab Consigli | [dato] `tips` di tutti i giorni raggruppati per giorno + elenco contatti estratto da `booking.notes` (numeri di telefono resi cliccabili `tel:`, nessun numero aggiunto). |
| "Add Activity" | Tolto (sola lettura). |
| Pulsante "Optimize with AI" / "Generate Plan" | Sostituito da un link **Indicazioni** su ogni tratta della timeline (`mapsUrl`). Serve rete; offline il link mostra "Serve la connessione". |
| Stay Suggestions / Top Experiences | Tolti: senza KB non ci sono contenuti extra. |

**Dettaglio tappa** (nuova vista, da card giorno o carosello):
- illustrazione SVG per categoria, `name`, `town`, giorno e orario;
- `summary`, poi `details`;
- box prenotazione da `booking.notes` con stato (prenotato / da prenotare / non serve);
- box **Piano B** se `planB`: nome, `summary`, link Maps;
- spostamento verso la tappa successiva da `legToNext`;
- pulsante "Apri in Maps" (ricerca con la stringa `maps`; serve rete);
- tag da `tags`, icona "al chiuso"/"all'aperto" da `indoor`, "lungo la strada" da `enRoute`.
- Contenuti KB: **[vuoto]** finché `kb/` è vuota.

### 2.3 Oggi

Giorno di riferimento [calc]: il giorno del viaggio corrispondente alla data di oggi (Europe/Rome). Fuori dalle date vedi P3.

| Componente | Origine |
|---|---|
| Intestazione "Live Trip Companion · Day 3 of 7" | [calc] "Oggi · giorno 3 di 5" + `title` del giorno. |
| Card "Next up" | [calc] prossima tappa di oggi (come Home) con illustrazione, orario, tempo che manca e tratta per arrivarci (`legToNext` della tappa precedente). |
| Transport "Grab Car" | Sostituito dalla **prossima tratta** [dato]: modo, minuti, km, `note`, link `mapsUrl`. |
| Meteo + piano B | Meteo: nessun dato nel trip.json, serve una fonte esterna. Le opzioni (es. Open-Meteo con cache dell'ultima previsione, oppure niente meteo) con i limiti offline te le propongo in Fase 3 prima di implementare. Piano B [dato]: per le tappe di oggi con `indoor: false` e un `planB`, card "Se piove" con nome e `summary` del piano B. Si mostra sempre quando c'è un piano B, non dipende dal meteo. |
| Timeline "Today's Plan" | [dato] tappe del giorno con `time.start`, `name`, `town`, icona categoria; spunta salvata in `localStorage` (chiave per `stop.id`). La tappa in corso è evidenziata [calc]. |
| Booking Summary (volo) | Sostituito da **riepilogo alloggio** [dato]: `base.name`. Resto [vuoto], vedi domanda 3. |
| Trip Readiness / Trip Progress | [calc] **Avanzamento del viaggio**: tappe spuntate su tappe totali, e prenotazioni confermate su richieste (3 di 9). |
| Packing Checklist | **Checklist prenotazioni** (decisione 2026-11-29) [dato]: tappe con `booking.required`, con giorno e `booking.notes`. Le `confirmed` sono già spuntate e bloccate; le altre si spuntano, spunte in `localStorage`. Barra di avanzamento "N di 9". |
| Quick Actions (E-ticket, Check-in, Expenses, Support) | Sostituite da: **Maps** (prossima tappa), **Chiama** (se `booking.notes` della prossima tappa contiene un numero), **Piano B** (se esiste). Se il dato manca il pulsante non compare. |

### 2.4 Barra di navigazione in basso
Home · Programma · Oggi. (Il mockup ha anche Bookings e Profile: niente account né prenotazioni, quindi tolte.)

## 3. Funzioni basate sui dati al posto dell'AI

| Componente AI del mockup | Sostituto |
|---|---|
| "Intelligently Planned" / "AI-powered travel planning" | Saluto per fascia oraria + `subtitle` del viaggio. |
| AI Suggestion for You | Card Prossima tappa calcolata da data e ora. |
| Let AI craft / Ask AI Assistant | Contatore "Da prenotare" con lista delle tappe. |
| AI Route Optimized | Card Percorso con località e mappa. |
| Optimize with AI / Generate Plan | "Apri la giornata in Maps" (link della tratta già nei dati). |
| Smart Route / Plan Route | Scorciatoia Mappa. |
| AI Itinerary | Scorciatoia Programma. |
| Trip Readiness 92% | Tappe spuntate e prenotazioni confermate, contate dai dati. |

## 4. Proposte di modifica all'elenco schermate

- **P1. Dettaglio tappa come vista propria** (`#/tappa/d2s4`) invece di un pannello dentro la card: ha un URL, funziona il tasto indietro e si arriva dal carosello in Home.
- **P2. "Da prenotare" in Home**: con 6 prenotazioni ancora da fare (Parco dei Ciliegi, Trattoria da Sante, Rossini Bistrot, Taverna del Ghiottone, Gibas, Osteria de Börg) è l'informazione più utile prima di partire. Va nello spazio del banner AI.
- **P3. Oggi fuori dalle date**: prima del 4 dicembre Oggi mostra il primo giorno con "Mancano N giorni" e la checklist; dopo l'8 mostra l'ultimo giorno con "Viaggio concluso". (Te lo chiederò comunque al checkpoint di Oggi se vuoi altro.)
- **P4. Niente statistiche di costo e CO2**: nessun prezzo nei dati. La riga mostra giorni, tappe, km e tempo di guida.
- **P5. Niente ricerca**: con 24 tappe in 5 card la ricerca non serve; lo spazio va all'illustrazione.
- **P6. Viaggiatori**: intestazione senza avatar. Se vuoi i nomi, va aggiunto un campo al trip.json (non lo faccio io, `data/` è in sola lettura).

## 5. Struttura dei file

```
index.html                 shell unica, routing con hash (#/home, #/itinerario, #/oggi, #/tappa/:id)
manifest.webmanifest
sw.js                      service worker
css/tokens.css             custom properties (palette, font, raggi, ombre, spazi): unica fonte di colori e font
css/app.css                layout e componenti, solo var(--...)
js/app.js                  avvio, caricamento dati, router, barra in basso
js/data.js                 fetch di trip.json (e theme.json se c'è), normalizzazione, utilità sui giorni
js/time.js                 "adesso" nel fuso del viaggio, prossima tappa, formattazione date in italiano
js/store.js                localStorage (spunte tappe, checklist)
js/map.js                  proiezione lat/lng in SVG, costa, tracciati, pallini numerati
js/illustrations.js        SVG acquerellati per categoria e illustrazione della meta
js/views/home.js
js/views/itinerary.js
js/views/stop.js
js/views/today.js
icons/                     icone PWA in PNG, generate da assets/icon-src/icon.png
assets/photos/             foto di Dave, se arrivano
previews/                  varianti di Fase 2 (escluse dai controlli su colori e font)
scripts/check.mjs          controlli di Fase 4
docs/spec.md, docs/decisioni.md, docs/lacune.md
```

Nessuna dipendenza, nessun build step. Il percorso base è relativo (`./`), così funziona anche in una sottocartella di GitHub Pages.

Indipendenza dalla destinazione: nessun nome di luogo, data o colore nel codice. Tutto arriva da `trip.json`, `theme.json` e `kb/`. Le illustrazioni per categoria sono generiche (ristorante, caffè, parco giochi, edificio storico, borgo, mare); il monumento in primo piano nella testata della Home è quello del primo luogo del trip.json.

File facoltativi (`data/theme.json`, `kb/*.md`, foto in `assets/photos/`) vanno elencati in `content.json`: un sito statico non può elencare una cartella e chiedere un file assente lascerebbe un errore in console. `scripts/check.mjs` fallisce se `content.json` non corrisponde ai file su disco. `manifest.webmanifest` e le icone si rigenerano con `node scripts/icons.mjs` da `trip.json` e `tokens.css` (un manifest non può leggere le custom properties).

## 6. Strategia offline

- **Precache all'installazione**: shell (`index.html`, CSS, JS, manifest, icone, illustrazioni), `data/trip.json`, `data/theme.json` se esiste, file in `assets/photos/` elencati nel service worker.
- **App e asset**: cache-first. Il nome della cache contiene una versione; cambiando la versione il nuovo service worker sostituisce la vecchia cache.
- **data/**: network-first con fallback alla cache. Online prende sempre il trip.json aggiornato e aggiorna la cache; offline usa l'ultima copia. Così un cambio in `data/` arriva senza dover cambiare versione.
- **Mappa**: SVG generato dai dati, quindi offline completa. I link a Google Maps e le indicazioni richiedono rete: offline il pulsante lo dice.
- **Meteo**: dipende dall'opzione scelta in Fase 3.
- **Spunte e checklist**: `localStorage`, solo sul dispositivo.
- `scripts/check.mjs` verifica che ogni file referenziato da HTML, CSS e JS sia nella lista di precache.

## 7. Domande del checkpoint 1
1. Approvi la spec?
2. Checklist bagagli: da dove prendo le voci?
3. Dove dormire / riepilogo alloggio: cosa mostro?

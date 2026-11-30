# Decisioni di Dave

## 2026-11-29 · Checkpoint 1 (spec)
- **Spec approvata** così com'è in `docs/spec.md`, comprese le proposte P1-P6.
- **Oggi, checklist**: al posto della checklist bagagli c'è una **checklist prenotazioni**: le tappe con `booking.required`. Quelle con `booking.confirmed` partono già spuntate come "prenotato"; le altre si spuntano a mano e la spunta resta in localStorage. Il contatore "Da prenotare" in Home conta le tappe richieste, non confermate e non spuntate.
- **Alloggio** (tab Dove dormire e riepilogo in Oggi): **solo la base** da `base.name` con posizione in mappa. Niente nome struttura, indirizzo o check-in.

## 2026-11-29 · Checkpoint 2 (direzione visiva, Home)
- **Layout dalla variante A · Salvia**: testata con illustrazione grande, card Prossima tappa sovrapposta alla testata, carosello di card con illustrazione e nome in sovrimpressione, scorciatoie a icone tonde, banner Da prenotare con contatore, barra in basso chiara. Raggi 24/18/12, ombre morbide.
- **Colori dalla variante B · Adriatico**: blu mare `#1E5A78` come primario, terracotta `#D27C55` come accento, fondo sabbia `#F5F1E8`, superfici `#FFFDF8`.
- **Dalla variante C · Candela**: testata in tonalità serale con luci accese (resa nei colori Adriatico).
- **Tipografia** (non indicata da Dave, segue il layout A): serif `Iowan Old Style, Palatino Linotype, Palatino, Book Antiqua, Georgia` per titoli; sans di sistema per il testo. Nessun font scaricato.
- **Foto**: nessuna, solo illustrazioni SVG. Il codice mostra una foto solo se in `assets/photos/` c'è un file con l'id della tappa.
- Tutto tradotto in `css/tokens.css`.

## 2026-11-29 · Checkpoint 3 (Home)
- **Carosello Luoghi del viaggio**: restano sempre tutti gli 11; durante il viaggio quelli già passati (orario di fine trascorso) diventano grigi e vanno in fondo.
- **Testata**: segue l'ora del viaggio (Europe/Rome). Colori di giorno dalle 7 alle 17, serali dalle 17 alle 7 (la fascia notturna 0-7 è un'interpretazione mia: resta serale). Di giorno il testo della testata è scuro.
- **Transizioni**: dissolvenza breve (0,2 s con leggero movimento verso l'alto), spenta con "riduci animazioni".

## 2026-11-29 · Checkpoint 4 (Itinerario), prima della costruzione
- **Mappa: OpenStreetMap** con tracciati (`legToNext.path`) e tappe numerate sopra. Serve la rete: offline si vedono solo i riquadri già visti (cache del service worker, senza scaricare zone in anticipo, come chiede la policy dei tile OSM); tracciati e tappe si disegnano comunque. Attribuzione "© OpenStreetMap" sempre visibile.
  - Realizzazione: invece di Leaflet uso un visualizzatore di tile scritto nel progetto (trascinamento, pulsanti + e -, doppio tocco). Motivo: niente librerie a runtime, nessun download, nessun colore fuori da `tokens.css`. Rispetto a Leaflet manca lo zoom col pizzico.
  - Vista "Tutti": inquadra la zona del campo `map` del trip.json. Vista per giorno: inquadra tappe e tracciati di quel giorno.
- **Card dei giorni**: una aperta alla volta; parte aperto il giorno corrente durante il viaggio, il primo prima del viaggio, l'ultimo dopo.

## 2026-11-29 · Checkpoint 4 (Itinerario), dopo la costruzione
- **Timeline delle card giorno**: orario, nome, località, due righe di riassunto, stato prenotazione, piano B e tratta successiva con link Indicazioni (resta com'è).

## 2026-11-29 · Checkpoint 5 (Oggi), prima della costruzione
- **Meteo: Open-Meteo con cache**. Previsione del giorno per le coordinate della prossima tappa di oggi (o della prima del giorno). Offline mostra l'ultima previsione salvata con l'ora di aggiornamento. A open-meteo.com vanno solo le coordinate delle tappe. Se la data è oltre l'orizzonte della previsione o non c'è mai stata rete, la card meteo non compare.

## 2026-11-29 · Checkpoint 5 (Oggi), dopo la costruzione
- **Spunte delle tappe**: automatiche quando finisce la fascia oraria; si possono togliere o mettere a mano e la scelta manuale prevale (localStorage).
- **Ordine delle sezioni**: prossima tappa, poi tratta e meteo, poi Se piove, poi programma del giorno (resta com'è).
- **Fuori dalle date** (proposta P3 approvata con la spec): prima del viaggio Oggi mostra il primo giorno con "Mancano N giorni"; dopo l'8 dicembre mostra l'ultimo giorno con "Viaggio concluso".

## 2026-11-30 · Icona dell'app
- **Favicon e icone PWA da un disegno generato con ChatGPT** su richiesta di Dave: sfera in bronzo con crepa ondulata sopra tre onde (blu, terracotta, blu), sfondo trasparente. Sorgente in `assets/icon-src/icon.png`; `node scripts/icons.mjs` ne ricava `favicon-32.png`, le icone 192 e 512 trasparenti, la maskable 512 e l'icona Apple 180 sul fondo `--bg` (Android e iOS non accettano la trasparenza). Sostituisce la vecchia icona SVG disegnata nel codice.

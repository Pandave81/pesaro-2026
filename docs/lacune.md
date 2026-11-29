# Lacune nei dati

Dati assenti dal trip.json. L'elemento UI che li mostrerebbe non viene renderizzato. Aggiornato: 2026-11-29.

## Viaggio
- Viaggiatori: nessun campo. Niente avatar né nomi nell'intestazione dell'Itinerario e nel saluto della Home.
- Alloggio: solo `base.name` "Pesaro centro" con coordinate. Mancano nome della struttura, indirizzo, date e orari di check-in e check-out (l'unico accenno è nella nota della tratta d1s1: "check-in dopo le 15").
- Checklist bagagli: nessuna voce nei dati.
- Meteo: nessun dato nel trip.json. Arriva da Open-Meteo (decisione checkpoint 5); senza rete e senza previsione salvata la card meteo non compare.
- Prezzi e costi: nessun prezzo per tappe o ristoranti (solo il biglietto unico Pesaro Musei nei consigli del 6 dicembre). Niente stima dei costi.
- Foto: nessuna. Al loro posto illustrazioni SVG.
- Contenuti KB: `kb/` vuota. Il dettaglio tappa usa solo `summary` e `details`.

## Spostamenti mancanti (esclusi dal totale km e dal tempo di guida)
- Giorno 1 (4 dicembre), prima di Parco dei Ciliegi: tratta dalla partenza a Zola Predosa.
- Giorno 2 (5 dicembre), Alberini by Santini: nessuna tratta dalla base alla colazione.
- Giorno 3 (6 dicembre), Rossini Bistrot: nessuna tratta dalla base alla colazione.
- Giorno 4 (7 dicembre), Fano: Pincio e Arco d'Augusto: nessuna tratta da Pesaro a Fano.
- Giorno 5 (8 dicembre), Presepe di sabbia: nessuna tratta da Pesaro a Rimini.
- Giorno 5 (8 dicembre), dopo Osteria de Börg: rientro a Milano solo come testo nei consigli ("circa 3 ore e 10"), senza km né tracciato.
- Ultime tappe di ogni giorno (d1s5, d2s5, d3s7, d4s4, d5s3): nessuna tratta di rientro alla base.

## Orari di apertura da verificare (riportati come scritti nei dati)
- Giorno 1, Parco dei Ciliegi: "Verificare apertura e orari del venerdì".
- Giorno 2, Alberini by Santini: "Verificare orari".
- Giorno 2, Candele a Candelara: orario della navetta 2026 da confermare (consigli del giorno).
- Giorno 3, Musei Civici di Palazzo Mosca: "Orari da verificare su pesaromusei.it".
- Giorno 3, Rossini Bistrot, piano B Alice in WonderLab: "Orari della domenica da verificare".
- Giorno 5, Presepe di sabbia: "Orari e biglietti da verificare".
- Giorno 5, Osteria de Börg: apertura dell'8 dicembre non indicata.

## Tappe senza informazioni di prenotazione
- Giorno 1: Parchetto sul lungomare, La Palla e il lungomare, Rocca Costanza.
- Giorno 2: Pranzo alla festa.
- Giorno 3: Trenino o pista di ghiaccio, Parco Molaroni.
- Giorno 4: Fano: Pincio e Arco d'Augusto.
- Giorno 5: Ponte di Tiberio e Borgo San Giuliano.
Per queste il box prenotazione non compare.

## Contenuti mostrati in forma ridotta
- Riquadri della mappa (OpenStreetMap): offline si vedono solo quelli già aperti; tracciati e tappe restano visibili.

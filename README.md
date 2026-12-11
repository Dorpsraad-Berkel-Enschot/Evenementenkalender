# Evenementenkalender Berkel-Enschot 2027

Frontend v0.1.0 – T-002, 11 december 2026

## Starten
Open de hoofdmap Evenementenkalender in VS Code. Open 2027/index.html met Live Server. Gebruik een lokale HTTP-server, niet file://. De pagina haalt uitsluitend de openbare JSON-uitvoer van API v1.0.0 op. Er zijn geen externe bibliotheken nodig.

## Configuratie
CONFIG in app.js bevat kalenderjaar, permanente /exec-URL, frontendversie en timeout. Voor een nieuw jaar kan de jaarmap gekopieerd worden en de configuratie worden gewijzigd. Maak voor dat jaar ook een passende API.

## Acceptatietest T-002
- Pagina laadt zonder foutmelding vanuit Live Server.
- Bij ongewijzigde bron verschijnen 14 evenementen.
- Maandkoppen en evenementen staan chronologisch; lege maanden worden niet getoond.
- New Tech Experience verschijnt in april met Datum volgt en voorlopig evenement.
- BEnder Bij verschijnt op 22–24 januari.
- Uitvinken in Sheets en klikken op Vernieuwen verwijdert het evenement; opnieuw aanvinken herstelt het.
- Mobiele weergave heeft geen horizontale scrollbalk.
- Bij een onbereikbare API verschijnt een foutmelding en kan opnieuw worden geprobeerd.

## Afbakening
Zoeken, maandfilter en uitklapbare details met links, organisatoren, tijden en omschrijving volgen in T-003. Kleuren zijn voorlopig; T-004 bepaalt huisstijl. T-005 behandelt website-integratie. De pagina laadt bij openen en bij klikken op Vernieuwen, niet continu op de achtergrond.

De JavaScript-syntaxis is lokaal gecontroleerd; de browserverbinding met de live API moet nog in de gebruikersomgeving worden getest. Bij een fetch/CORS-fout: controleer de browserconsole en de permanente /exec-URL; gebruik geen no-cors workaround.

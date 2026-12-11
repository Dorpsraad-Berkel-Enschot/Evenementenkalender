# Evenementenkalender Berkel-Enschot 2027

Frontend v0.2.0 – T-003, 11 december 2026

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
Zoeken, maandfilter en uitklapbare details zijn opgenomen in T-003. Kleuren zijn voorlopig; T-004 bepaalt huisstijl. T-005 behandelt website-integratie. De pagina laadt bij openen en bij klikken op Vernieuwen, niet continu op de achtergrond.

De JavaScript-syntaxis is lokaal gecontroleerd; de browserverbinding met de live API moet nog in de gebruikersomgeving worden getest. Bij een fetch/CORS-fout: controleer de browserconsole en de permanente /exec-URL; gebruik geen no-cors workaround.

## T-003 – v0.2.0
Zoeken op titel, locatie, organisatie en omschrijving (hoofdletter- en accentongevoelig, alle zoekwoorden moeten voorkomen). Maandfilter groepeert op beginmaand of opgegeven maand; onbekende maand heeft een aparte optie. Filters blijven actief bij Vernieuwen. Details openen met muis, aanraking of toetsenbord. Alleen aanwezige velden worden getoond; links openen in een nieuw tabblad. API v1.0.0 blijft ongewijzigd.

Test: zoek Koningsdag; filter januari (5 bij de laatst bevestigde bron); combineer januari en BEnder (1); wis filters; zoek iets onbestaands; open BEnder en controleer datum, organisatie en link; open New Tech Experience; test Vernieuwen met actief filter, offline/herstel en 390 px breedte. Controleer openbare organisatienamen voor publicatie.

### v0.2.1 – 11 december 2026
- T-003b: Correctie filter 'Datum nog niet bekend'.
- Evenementen waarvan alleen de maand bekend is,
  worden ook bij dit filter weergegeven.
- Maandindeling en sortering blijven ongewijzigd.
- Lokale praktijktest geslaagd.
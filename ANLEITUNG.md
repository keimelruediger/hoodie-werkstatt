# Hoodie-Werkstatt: Anleitung für die Spielleitung

## Einmalig einrichten
Lade `index.html` und `hoodie.html` in denselben Ordner auf eine Webseite, die die iPads erreichen (z. B. GitHub Pages oder den Webspace der Schule). `hoodie.html` ist die 3D-Ansicht für die Startseite. Fehlt sie, erscheint dort eine Zeichnung, das Spiel läuft trotzdem. Öffnest du die Datei nur lokal, funktioniert deine Ansicht, aber die iPads können den Links nicht folgen.

## Ablauf je Periode
1. **Marktdaten:** Elastizitäten, Kosten, Nachricht oder ein fertiges Ereignis einstellen. Danach nichts mehr an den Kosten ändern, sonst rechnen die Teams mit alten Werten.
2. **QR-Codes für Teams:** Jedes Team scannt seinen Code mit der Kamera-App. Alternativ „Link kopieren“ und einzeln verschicken.
3. Die Teams entscheiden über Preis, Werbung, Absatzmenge und Produktionsmenge und erhalten einen Abgabecode.
4. **Entscheidungen:** Codes eintippen. Diese Ansicht nicht am Beamer zeigen, sie enthält die Werte aller Teams.
5. **Ergebnisse:** Periode auswerten und Rangliste zeigen. Die Einzelwerte darunter sind für dich gedacht.

Der Spielstand liegt nur in deinem Browser. Lade am Stundenende unter „Spiel verwalten“ eine Sicherung herunter.

## So rechnet das Spiel
- Aufträge: Marktvolumen × (Durchschnittspreis / üblicher Marktpreis)^(−Elastizität Gesamtmarkt) × Werbewirkung. Die Aufteilung auf die Teams folgt Preis (Elastizität im Wettbewerb), Werbung und Ruf. Die Werte sind als positive Zahlen einzugeben.
- Gefertigt wird nur, was bestellt ist. Es gibt kein Lager und keine Bestandsbewertung.
- Geplante Absatzmenge = reserviertes Material. Mehr kostet Expresszuschlag, weniger eine Mindermengengebühr.
- Geplante Produktionsmenge = eingeplantes Personal. Die Löhne fallen immer an, Mehrmengen kosten Überstundenzuschlag.
- Start: Bank 30.000 €, Maschinen 60.000 €, Eigenkapital 40.000 €, Darlehen 50.000 €. Steuern und Tilgung sind weggelassen.

Alle Zahlen sind frei gewählte Modellwerte, keine echten Branchendaten.

## Technik
Die 3D-Ansicht entsteht im Ordner `hoodie` mit `node modell.js` und `python3 build.py` (Bibliothek: three.js, MIT-Lizenz). Das Logo gehört der KSM.

`python3 build.py` baut `index.html` neu aus `style.css`, `engine.js`, `app.js` und `qrcode.js` (Kazuhiko Arase, MIT-Lizenz). Tests: `node tests/balance.js`, `node tests/spiel.js 8`.

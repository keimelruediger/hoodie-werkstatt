# Hoodie-Werkstatt: Anleitung für die Spielleitung

## Einmalig einrichten
Lade `index.html` und `hoodie.html` in denselben Ordner auf eine Webseite, die die iPads erreichen (z. B. GitHub Pages oder den Webspace der Schule). `hoodie.html` ist die 3D-Ansicht für die Startseite. Fehlt sie, erscheint dort eine Zeichnung, das Spiel läuft trotzdem. Öffnest du die Datei nur lokal, funktioniert deine Ansicht, aber die iPads können den Links nicht folgen.

## Ablauf je Periode
1. **Marktdaten:** Elastizitäten, Kosten, Nachricht oder ein fertiges Ereignis einstellen. Danach nichts mehr an den Kosten ändern, sonst rechnen die Teams mit alten Werten.
2. **QR-Codes für Teams:** Jedes Team scannt seinen Code mit der Kamera-App. Alternativ „Link kopieren“ und einzeln verschicken.
3. Die Teams entscheiden über Preis, Werbung, Absatzmenge und Produktionsmenge berechnen ihren Plangewinn selbst und tragen ihn ein. Erst nach „Plangewinn prüfen“ zeigt das Spiel seine Rechnung zum Vergleich. Danach tippen sie auf „Entscheidung festlegen“, auch ein falscher Plangewinn sperrt die Abgabe nicht. Ihr iPad zeigt dann einen QR-Code und eine vierstellige Prüfzahl.
4. **Entscheidungen:** Tippe auf „QR-Codes der Teams scannen“ und halte die Kamera nacheinander auf die iPads. Safari fragt beim ersten Mal nach der Kamera. Steht bei dir dieselbe Prüfzahl wie beim Team, ist die aktuelle Entscheidung angekommen. Ohne Kamera trägst du die vier Zahlen von Hand ein (unten ausklappen, nicht am Beamer zeigen).
5. **Ergebnisse:** Periode auswerten und Rangliste zeigen. Die Einzelwerte darunter sind für dich gedacht.

## Spielleitung am iPad
- Bleibe im selben Browser, der Spielstand liegt nur dort.
- „Sicherung speichern“ öffnet das Teilen-Menü. Wähle OneDrive oder „In Dateien sichern“ und dort OneDrive. Fehlt OneDrive in der Dateien-App, installiere die OneDrive-App, melde dich an und schalte OneDrive in „Dateien“ über das Menü mit den drei Punkten („Bearbeiten“) ein.
- Zum Weiterspielen wählst du unter „Spiel verwalten“ oder auf der Startseite bei „Sicherung laden“ die Datei aus OneDrive. Das geht auch auf einem anderen Gerät, zum Beispiel am PC.
- Safari kann Spielstände löschen, wenn du die Seite länger als eine Woche nicht öffnest. Sichere deshalb nach jeder Stunde, vor allem vor den Ferien.

## Was die Teams über den Markt erfahren
In Periode 1 nennt das Spiel eine Spanne für Aufträge und Preise. Ab Periode 2 steht dort nur, ob die Nachfrage leicht, spürbar oder deutlich steigt oder sinkt. Die Teams schätzen ihren Absatz dann selbst aus den eigenen Zahlen. Den genauen Wert siehst nur du unter „Marktdaten“.

## So rechnet das Spiel
- Aufträge: Marktvolumen × (Durchschnittspreis / üblicher Marktpreis)^(−Elastizität Gesamtmarkt) × Werbewirkung. Die Aufteilung auf die Teams folgt Preis (Elastizität im Wettbewerb), Werbung und Ruf. Die Werte sind als positive Zahlen einzugeben.
- Gefertigt wird nur, was bestellt ist. Es gibt kein Lager und keine Bestandsbewertung.
- Geplante Absatzmenge = reserviertes Material. Mehr kostet Expresszuschlag, weniger eine Mindermengengebühr.
- Geplante Produktionsmenge = eingeplantes Personal. Die Löhne fallen immer an, Mehrmengen kosten Überstundenzuschlag.
- Start: Bank 30.000 €, Maschinen 60.000 €, Eigenkapital 40.000 €, Darlehen 50.000 €. Steuern und Tilgung sind weggelassen.

Alle Zahlen sind frei gewählte Modellwerte, keine echten Branchendaten.

## Technik
Die 3D-Ansicht entsteht im Ordner `hoodie` mit `node modell.js` und `python3 build.py` (Bibliothek: three.js, MIT-Lizenz). Das Logo gehört der KSM.

`python3 build.py` baut `index.html` neu aus `style.css`, `engine.js`, `app.js`, `qrcode.js` (Kazuhiko Arase, MIT-Lizenz) und `jsqr.js` (jsQR, Apache-Lizenz 2.0). Tests: `node tests/balance.js`, `node tests/spiel.js 8`, `node tests/plan.js`, `node tests/sicherung.js`, `node tests/kamera.js` (braucht ffmpeg).

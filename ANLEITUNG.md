# Hoodie-Werkstatt: Anleitung für die Spielleitung

## Einmalig einrichten
Lade `index.html` und `hoodie.html` in denselben Ordner auf eine Webseite, die die iPads erreichen (z. B. GitHub Pages oder den Webspace der Schule). `hoodie.html` ist die 3D-Ansicht für die Startseite. Fehlt sie, erscheint dort eine Zeichnung, das Spiel läuft trotzdem. Öffnest du die Datei nur lokal, funktioniert deine Ansicht, aber die iPads können den Links nicht folgen.

## Ablauf je Periode
1. **Marktdaten:** Elastizitäten, Kosten, Nachricht oder ein fertiges Ereignis einstellen. Danach nichts mehr an den Kosten ändern, sonst rechnen die Teams mit alten Werten.
2. **QR-Codes für Teams:** Jedes Team scannt seinen Code mit der Kamera-App. Alternativ „Link kopieren“ und einzeln verschicken.
3. Die Teams entscheiden über Preis, Werbung, Absatzmenge und Produktionsmenge und tippen auf „Entscheidung festlegen“. Ist die Übertragung eingeschaltet, kommen die Werte automatisch an, sonst erhalten sie einen Abgabecode.
4. **Entscheidungen:** Hier siehst du, wer abgegeben hat. Die Übersicht kann am Beamer stehen, die Werte sind eingeklappt. Klappt das Senden nicht, tippst du dort den Ersatzcode des Teams ein.
5. **Ergebnisse:** Periode auswerten und Rangliste zeigen. Die Einzelwerte darunter sind für dich gedacht.

Der Spielstand liegt nur in deinem Browser. Lade am Stundenende unter „Spiel verwalten“ eine Sicherung herunter.

## Automatische Übertragung (zurzeit ausgeschaltet)
Der Dienst ntfy.sh nimmt aus fremden Webseiten keine Nachrichten an. Bis ein anderer Dienst eingetragen ist, geben die Teams einen Code ab und scannen jede Periode neu.

- Die Teams scannen nur in Periode 1. Danach tippst du unter „QR-Codes für Teams“ auf „An alle Teams senden“, die Seiten der Teams aktualisieren sich von selbst. Änderst du später noch Marktdaten, sende erneut.
- Alles läuft verschlüsselt über den öffentlichen Dienst ntfy.sh. Der Schlüssel steht nur im QR-Code des Teams und in deinem Spielstand. Der Dienst sieht wie jede Webseite die Internetadresse des Anschlusses.
- Nachrichten bleiben einige Stunden abrufbar (Voreinstellung: 12). Danach hilft erneutes Senden oder der QR-Code.
- ntfy.sh erlaubt 250 Nachrichten pro Tag und Internetanschluss. Ein ganzes Spiel mit 8 Teams braucht rund 130.
- Ohne Haken beim Spielstart (oder später unter „Spiel verwalten“) arbeitet das Spiel nur mit Codes. Nach dem Umschalten müssen alle Teams neu scannen.
- Ein eigener ntfy-Server lässt sich in `netz.js` bei `SERVER` eintragen.

## Spielleitung am iPad
- Öffne die Seite in Safari und bleibe im selben Browser, der Spielstand liegt nur dort.
- „Sicherung speichern“ öffnet das Teilen-Menü. Wähle „In Dateien sichern“. Unter „Spiel verwalten“ lädst du die Datei wieder, auch auf einem anderen Gerät.
- Safari kann Spielstände löschen, wenn du die Seite länger als eine Woche nicht öffnest. Sichere deshalb nach jeder Stunde, vor allem vor den Ferien.

## So rechnet das Spiel
- Aufträge: Marktvolumen × (Durchschnittspreis / üblicher Marktpreis)^(−Elastizität Gesamtmarkt) × Werbewirkung. Die Aufteilung auf die Teams folgt Preis (Elastizität im Wettbewerb), Werbung und Ruf. Die Werte sind als positive Zahlen einzugeben.
- Gefertigt wird nur, was bestellt ist. Es gibt kein Lager und keine Bestandsbewertung.
- Geplante Absatzmenge = reserviertes Material. Mehr kostet Expresszuschlag, weniger eine Mindermengengebühr.
- Geplante Produktionsmenge = eingeplantes Personal. Die Löhne fallen immer an, Mehrmengen kosten Überstundenzuschlag.
- Start: Bank 30.000 €, Maschinen 60.000 €, Eigenkapital 40.000 €, Darlehen 50.000 €. Steuern und Tilgung sind weggelassen.

Alle Zahlen sind frei gewählte Modellwerte, keine echten Branchendaten.

## Technik
Die 3D-Ansicht entsteht im Ordner `hoodie` mit `node modell.js` und `python3 build.py` (Bibliothek: three.js, MIT-Lizenz). Das Logo gehört der KSM.

`python3 build.py` baut `index.html` neu aus `style.css`, `engine.js`, `netz.js`, `app.js` und `qrcode.js` (Kazuhiko Arase, MIT-Lizenz). Tests: `node tests/balance.js`, `node tests/spiel.js 8`, `node tests/netz.js /pfad/zu/ntfy`.

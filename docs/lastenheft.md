# Lastenheft Reiseplanungs-App

## Ziel und Rahmen

Die App sammelt Buchungen, Dokumente und Tagespläne aller Reisen an einem Ort und lässt sich auf dem iPhone wie eine normale App nutzen. Sie ersetzt für einen kleinen privaten Kreis Dienste wie Wanderlog und TripIt.

| Punkt | Festlegung |
| --- | --- |
| Nutzer | Kleiner privater Kreis, nur auf Einladung |
| Geräte | iPhone und iPad, installiert über „Zum Home-Bildschirm“ |
| Adresse | schrottkuebel.github.io/reiseplaner |
| Hosting | GitHub Pages für die Oberfläche, Supabase für Anmeldung, Daten und Dateien, beide im kostenlosen Tarif |
| Laufende Zusatzkosten | Keine bis Version 1.0; KI-Funktionen danach nach Verbrauch |
| Entwicklung | Mit Claude Code |
| Sprache der App | Deutsch |

## Versionen

Zuerst entsteht der digitale Reiseordner, dann die Planung, zuletzt der Komfort.

| Version | Kern |
| --- | --- |
| 0.1 Reiseordner | Anmeldung, Reisen, Buchungen, PDFs, offline lesen |
| 0.2 Reiseplaner | Tagesplan, Karte, Freigaben für Mitreisende |
| 1.0 Komplett | Budget, Währungen, Export |
| 2.0 KI | Buchungen aus PDFs erkennen, Assistent |

## Funktionen

Eine Funktion gilt als fertig, wenn der Test in der rechten Spalte auf dem iPhone gelingt.

### Version 0.1 Reiseordner

| Funktion | Fertig, wenn |
| --- | --- |
| Anmeldung | Eine eingeladene Person sich anmelden kann, eine fremde nicht |
| Reisen | Eine Reise mit Titel, Ziel und Zeitraum angelegt, geändert und gelöscht werden kann |
| Buchungen | Flug, Hotel, Transfer und Aktivität mit Datum, Uhrzeit, Ort und Buchungsnummer gespeichert sind |
| Zeitzonen | Abflug und Ankunft jeweils in Ortszeit erscheinen |
| Dokumente | Ein PDF oder Foto an einer Buchung hängt und sich öffnen lässt |
| Offline lesen | Buchungen und vorher geladene Dokumente im Flugmodus sichtbar sind |

### Version 0.2 Reiseplaner

| Funktion | Fertig, wenn |
| --- | --- |
| Tagesplan | Jeder Reisetag seine Einträge in zeitlicher Reihenfolge zeigt |
| Karte | Die Orte eines Tages auf einer Karte erscheinen |
| Freigaben | Mitreisende eine Reise je nach Recht lesen oder bearbeiten können |

### Version 1.0 Komplett

| Funktion | Fertig, wenn |
| --- | --- |
| Budget | Geplante und tatsächliche Kosten je Reise und Kategorie sichtbar sind |
| Währungen | Ausgaben in Fremdwährung mit einem eingegebenen Kurs in Euro umgerechnet werden |
| Export | Alle Daten einer Reise heruntergeladen werden können |

### Version 2.0 KI

Die App liest Buchungsdaten aus PDFs aus und schlägt Tagespläne vor. Jede erkannte Buchung wird vor dem Speichern von einem Menschen bestätigt.

## Rollen und Freigaben

Jede neue Reise ist privat, bis der Besitzer sie für einzelne Personen freigibt.

| Recht | Ansehen | Bearbeiten | Freigeben und löschen |
| --- | --- | --- | --- |
| Besitzer | Ja | Ja | Ja |
| Bearbeiten | Ja | Ja | Nein |
| Nur lesen | Ja | Nein | Nein |
| Keine Freigabe | Nein | Nein | Nein |

Dazu kommt ein Administrator, der Personen einlädt und Passwörter zurücksetzt. Er sieht fremde private Reisen in der App nicht. Die Rechte stehen ab Version 0.1 in der Datenbank, die Bedienung dafür folgt in Version 0.2.

## Technik

Die App besteht aus einer Oberfläche auf dem iPhone und dem Online-Dienst Supabase, der Anmeldung, Daten und Dateien verwaltet.

| Baustein | Technik | Aufgabe in einfachen Worten |
| --- | --- | --- |
| Oberfläche | React, TypeScript, Vite | Alles, was auf dem Bildschirm zu sehen ist |
| PWA | Service Worker | Macht die Webseite installierbar und offline lesbar |
| Anmeldung und Rechte | Supabase Auth und Zugriffsregeln | Prüft, wer angemeldet ist und welche Reisen diese Person sehen darf |
| Datenbank | PostgreSQL bei Supabase | Geordnete Tabellen für Reisen und Buchungen |
| Dokumentenablage | Nicht öffentlicher Speicher bei Supabase | Bewahrt PDFs und Fotos auf |
| Karte | Leaflet mit OpenStreetMap | Zeigt Orte ohne Kartenabo |
| Code-Ablage | GitHub, öffentlich | Speichert jede Änderung und erlaubt das Zurückgehen |
| Veröffentlichung | GitHub Actions | Stellt geprüfte Versionen automatisch auf GitHub Pages bereit |

### Ablauf einer Änderung

1. Die Änderung wird Claude Code in normalen Worten beschrieben.
2. Claude Code schreibt und testet den Code und legt ihn bei GitHub zur Freigabe vor.
3. Nach der Freigabe stellt GitHub Actions die neue Version auf GitHub Pages bereit.
4. Die App auf dem iPhone aktualisiert sich beim nächsten Öffnen mit Internetverbindung.

### Gespeicherte Daten

| Tabelle | Inhalt |
| --- | --- |
| Personen | Name, E-Mail; das Passwort verwaltet Supabase |
| Reisen | Titel, Ziel, Zeitraum, Besitzer |
| Freigaben | Person, Reise, Recht |
| Buchungen | Art, Zeiten mit Zeitzone, Ort, Buchungsnummer, Kosten |
| Dokumente | Dateiname, Ablageort, zugehörige Buchung |
| Tagesplan | Tag, Uhrzeit, Ort, Notiz |

## Sicherheit und Datenschutz

Reisedaten verraten, wann jemand nicht zu Hause ist. Deshalb ist ohne Anmeldung nichts sichtbar.

- **Zugang:** keine offene Registrierung, begrenzte Zahl von Anmeldeversuchen
- **Übertragung:** ausschließlich verschlüsselt über HTTPS
- **Passwörter:** nur als nicht umkehrbarer Hash gespeichert
- **Dokumente:** nicht über eine direkte Internetadresse abrufbar, Rechteprüfung bei jedem Öffnen
- **Geheime Schlüssel:** nie im Code, im öffentlichen Repository oder im Chat
- **Testdaten:** Entwicklung nur mit erfundenen Reisen und Personen, echte Reisedaten nie im Repository
- **Ausweise:** keine Reisepass- oder Visakopien in Version 0.1
- **Sicherung:** eigener Export der Daten vor jeder Reise
- **Karte:** Beim Laden sieht der Kartendienst die IP-Adresse des Geräts, aber keine Buchungen
- **KI ab Version 2.0:** Dokumente gehen nur nach ausdrücklicher Auswahl an die KI

## Offene Punkte

- [ ] Supabase-Projekt in einer EU-Region anlegen

Supabase [pausiert kostenlose Projekte nach einer Woche ohne Nutzung](https://supabase.com/pricing). Vor jeder Reise wird deshalb geprüft, ob das Projekt aktiv ist.

## Nicht enthalten

- Offline bearbeiten
- Flüge oder Hotels buchen
- Live-Flugstatus und Push-Nachrichten
- App im App Store
- Automatischer Import aus dem E-Mail-Postfach

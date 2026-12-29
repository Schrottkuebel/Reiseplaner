# Reiseplaner

Installierbare Web-App (PWA) zum Planen von Reisen. Zuerst für das iPhone gestaltet, auch für das iPad.
Live-Adresse: https://schrottkuebel.github.io/reiseplaner/

## Zusammenarbeit

- Die Person hinter dem Projekt hat keine Programmiererfahrung: alles auf Deutsch und einfach erklären,
  Klick-Anleitungen Schritt für Schritt geben.
- Texte in der App sind auf Deutsch.
- Nur bauen, was für den aktuellen Schritt verlangt ist.

## Sicherheit (das Repository ist öffentlich)

- Niemals Passwörter, geheime Schlüssel oder echte Reisedaten speichern, auch nicht in Tests,
  Kommentaren, Screenshots oder Commit-Nachrichten. Beispieldaten sind immer erfunden.
- `.env`-Dateien bleiben lokal (stehen in `.gitignore`).
- Alles mit `VITE_` am Anfang landet lesbar in der veröffentlichten App, ist also nie geheim.

## Technik

- React, TypeScript, Vite, React Router, `vite-plugin-pwa` (Service Worker und Manifest), Vitest
- `src/routes.tsx`: Seiten; `src/pages/`: Seiteninhalte; `src/data/trips.ts`: erfundene Beispielreisen;
  `src/styles.css`: Design, Farben als CSS-Variablen für hellen und dunklen Modus
- Basis-Pfad `/reiseplaner/` steht in `vite.config.ts`. Er muss genau zum Repository-Namen passen.
  Interne Links immer über React Router (`<Link to="/...">`), nie mit fest eingebautem Basis-Pfad.
- Unterseiten nach dem Neuladen: Der Build kopiert `index.html` nach `404.html`, das GitHub Pages
  für unbekannte Pfade ausliefert. Nicht entfernen.
- Offline: Der Service Worker speichert alle Build-Dateien. Er wirkt nur im Build, nicht bei `npm run dev`.
- App-Symbol: Vorlage ist `public/icon.svg`. Nach Änderungen auch die PNG-Dateien in `public/` neu erzeugen.

## Befehle

- `npm ci`: Pakete installieren
- `npm run dev`: App lokal starten
- `npm test`: Tests
- `npm run build`: Typprüfung und Build

Vor jeder Fertigmeldung müssen `npm test` und `npm run build` erfolgreich sein. Bei Änderungen an Routing,
Basis-Pfad oder PWA zusätzlich den Build im Browser prüfen: Unterseite neu laden, Startseite offline öffnen.

## Veröffentlichung

`.github/workflows/deploy.yml` prüft jeden Pull Request und veröffentlicht jeden Stand von `main` auf GitHub Pages
(Einstellung: Settings → Pages → Source: GitHub Actions).

## Später geplant, noch nicht einbauen

Supabase für Anmeldung, Daten und Dateien. Dann gilt:
- In die App darf nur der öffentliche Schlüssel (publishable/anon), nie der `service_role`- oder Secret-Key.
- Row Level Security auf jeder Tabelle und für den Datei-Speicher einschalten.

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
- Supabase für Anmeldung und Daten (`@supabase/supabase-js`)
- `src/routes.tsx`: Seiten, ohne Anmeldung erscheint überall nur die Anmeldeseite; `src/pages/`: Seiteninhalte;
  `src/auth.tsx`: Anmeldung; `src/trips.tsx`: Reisen laden und ändern; `src/lib/errors.ts`: deutsche Fehlermeldungen;
  `src/styles.css`: Design, Farben als CSS-Variablen für hellen und dunklen Modus
- Basis-Pfad `/reiseplaner/` steht in `vite.config.ts`. Er muss genau zum Repository-Namen passen.
  Interne Links immer über React Router (`<Link to="/...">`), nie mit fest eingebautem Basis-Pfad.
- Unterseiten nach dem Neuladen: Der Build kopiert `index.html` nach `404.html`, das GitHub Pages
  für unbekannte Pfade ausliefert. Nicht entfernen.
- Offline: Der Service Worker speichert alle Build-Dateien. Er wirkt nur im Build, nicht bei `npm run dev`.
- Offline lesen: `src/lib/tripCache.ts` speichert angemeldete Person und zuletzt geladene Reisen in `localStorage`.
  Abmelden löscht beides sofort, auch ohne Internet. Neue gespeicherte Daten müssen dort ebenfalls gelöscht werden.
  Bearbeiten geht nur online und mit frisch geladenen Daten. Eine abgelaufene Sitzung ohne Internet ist kein Abmelden.
- Service Worker: Antworten von Supabase nie zwischenspeichern.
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

## Supabase

- Projekt-Adresse und Publishable key stehen in `src/lib/supabase.ts`, beide sind öffentlich. Nie den
  `service_role`- oder Secret-Key verwenden und nie nach geheimen Schlüsseln oder Passwörtern fragen.
- Keine Registrierung in der App. Konten legt die Person hinter dem Projekt in Supabase an.
- Datenbankänderungen: neue Datei unter `supabase/migrations/`, die von Hand im SQL Editor ausgeführt wird.
  Bereits ausgeführte Dateien nicht mehr ändern. Erst das SQL ausführen lassen, dann die App veröffentlichen.
- Row Level Security auf jeder Tabelle, später auch für den Datei-Speicher. Rechte ausdrücklich und nur an
  `authenticated` vergeben, nichts an `anon`.
- Regeln, die in einer anderen Tabelle nachsehen, nutzen die Funktionen im Schema `private` (sonst Endlosschleife).
- `trips.owner_id` kann über die App niemand setzen oder ändern. Das sichern Rechte auf einzelne Spalten,
  deshalb nie `grant insert` oder `grant update` für die ganze Tabelle.

## Tests

- `src/fakeSupabase.ts` bildet Supabase nach, Tests greifen nie auf das echte Projekt zu.
- `supabase/tests/` führt die SQL-Dateien in einer lokalen Postgres-Datenbank (PGlite) aus und prüft die
  Zugriffsregeln mit erfundenen Nutzern. Neue Tabellen und Regeln dort ergänzen. Läuft mit `npm test`.

## Später geplant, noch nicht einbauen

Buchungen, Dokumente, Karten und die Oberfläche für Freigaben (die Rechte dafür stehen schon in der Datenbank).
Plan: `docs/lastenheft.md`

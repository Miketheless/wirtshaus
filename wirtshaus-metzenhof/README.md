# Wirtshaus Metzenhof – Tischreservierungssystem

Komplettes Full-Stack-System für Online-Reservierungen, Kalender-Ansicht und Admin-Verwaltung des Wirtshaus Metzenhof. Gäste reservieren in drei Schritten, das Team arbeitet mit einer visuellen Tagesübersicht inklusive Login und automatischen E-Mail-Benachrichtigungen.

## Tech-Stack

- **Frontend**: Next.js (App Router) + React + TypeScript + TailwindCSS
- **Backend**: Next.js API-Routen mit Prisma ORM
- **Datenbank**: PostgreSQL
- **E-Mail**: SMTP via Nodemailer

## Features

- Öffentliche Reservierungsseite mit Datum/Uhrzeit-Auswahl, Verfügbarkeitsprüfung & E-Mail-Bestätigung (Gast + Wirtshaus).
- Admin-Login mit sicherer Session, Kalender (Tisch × Zeitraster), neue Reservierungen direkt per Klick, Löschen bestehender Einträge.
- Feste Tischdefinitionen (R1–R11) inkl. Kapazitäten per Prisma-Seed.
- Validierungen gegen Doppelbuchungen, Kapazitätsgrenzen und feste Slot-Dauer (2 Stunden).

## Projekt lokal starten

1. **Abhängigkeiten installieren**
   ```bash
   npm install
   ```

2. **Umgebungsvariablen setzen**
   - `.env` anhand von `.env.example` anlegen
   - Wichtige Variablen:
     - `DATABASE_URL` – PostgreSQL Verbindung
     - `SMTP_*`, `MAIL_FROM`, `WIRTSHAUS_NOTIFICATION_EMAIL`
     - Öffnungszeiten/Slot-Länge (`OPENING_HOUR`, `CLOSING_HOUR`, `RESERVATION_DURATION_HOURS` + `NEXT_PUBLIC_*` Varianten)
     - `ADMIN_SESSION_DURATION_HOURS`
     - optionale Seeder-Werte: `ADMIN_SEED_USERNAME`, `ADMIN_SEED_PASSWORD`

3. **Prisma vorbereiten**
   ```bash
   npm run db:generate          # Prisma Client erzeugen
   npm run db:migrate           # Migrationen auf DB anwenden
   npm run db:seed              # Tische + Admin-User anlegen
   ```

4. **Entwicklung starten**
   ```bash
   npm run dev
   ```
   - Öffentliche Buchung: http://localhost:3000/reservieren
   - Admin-Bereich: http://localhost:3000/admin (Login-Daten aus Seed)

## Nützliche Scripts

| Script | Beschreibung |
| --- | --- |
| `npm run dev` | Next.js Entwicklungsserver |
| `npm run build` / `start` | Produktion bauen & starten |
| `npm run lint` | ESLint ausführen |
| `npm run db:generate` | Prisma Client erzeugen |
| `npm run db:migrate` | Migrationen anwenden (`prisma migrate dev`) |
| `npm run db:seed` | Seed-Skript (Tische + Admin) |

## API-Überblick

- `POST /api/reservations` – Neue Reservierung (validiert Kapazität + Doppelbuchungen, versendet zwei E-Mails).
- `GET /api/reservations?date=YYYY-MM-DD` – Tagesübersicht inkl. Tischdaten.
- `DELETE /api/reservations/:id` – Löschen (Admin-Login erforderlich).
- `PATCH /api/reservations/:id` – Reservierung anpassen (Kapazität & Slot werden erneut geprüft).
- `GET /api/tables` – Aktive Tische.
- `POST /api/admin/login` / `/logout` / `GET /api/admin/session` – Admin Auth & Session.

## Hinweise

- Jede Reservierung blockt den Tisch für exakt 2 Stunden (`RESERVATION_DURATION_HOURS`).
- Öffnungszeiten und Slot-Länge können pro Deployment über Umgebungsvariablen angepasst werden.
- Das Seed-Skript erstellt standardmäßig den Nutzer `admin` / `admin123`. Zugangsdaten bitte nach Erstinstallation ändern.
- SMTP-Zugang wird zur Laufzeit geprüft. Schlägt der Mail-Versand fehl, wird die Reservierung zurückgerollt.

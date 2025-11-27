# Wirtshaus Metzenhof – Tisch-Reservierungssystem

Ganzheitliche Next.js-Applikation mit React, Prisma und PostgreSQL für Gäste-Buchungen, Admin-Kalender und SMTP-Benachrichtigungen.

## Tech-Stack
- **Frontend**: Next.js (App Router) + React + TypeScript + TailwindCSS
- **Backend**: Next.js API-Routen (Node.js) mit Prisma ORM
- **Datenbank**: PostgreSQL
- **E-Mail**: SMTP via Nodemailer

## Einrichtung
1. Abhängigkeiten installieren:
   ```bash
   npm install
   ```
2. `.env.example` nach `.env` kopieren und Werte anpassen (PostgreSQL, SMTP, Admin-Login usw.).
3. Prisma Client erzeugen und Migration anwenden (benötigt laufende PostgreSQL-Instanz):
   ```bash
   npm run db:generate
   npm run db:migrate -- --name init
   ```
4. Seed-Daten (feste Tischliste + Beispiel-Reservierungen) laden:
   ```bash
   npm run db:seed
   ```
5. Entwicklungsserver starten:
   ```bash
   npm run dev
   ```
6. Anwendung unter `http://localhost:3000` öffnen. Admin-Bereich unter `/admin` (Login-Daten aus `.env`).

> Hinweis: Ohne erreichbaren SMTP-Server werden E-Mail-Versände einfach geloggt.

## Datenbank & Prisma
- Schema liegt unter `prisma/schema.prisma`
- Migrationen unter `prisma/migrations`
- Seed-Skript: `prisma/seed.ts`

## Admin-Funktionen
- Gesicherter Bereich über `/admin` (Cookie-basierter Login)
- Tageskalender mit Raster (Tische × Zeitslots)
- Manuelles Anlegen und Löschen von Reservierungen
- Logout-Button löscht das Admin-Cookie

## E-Mail-Konfiguration
Folgende ENV-Variablen werden benötigt:
```
SMTP_HOST
SMTP_PORT
SMTP_USER
SMTP_PASSWORD
SMTP_FROM
VENUE_NOTIFICATION_EMAIL
```
Bei fehlender Konfiguration wird der Versand übersprungen, damit lokale Entwicklung möglich bleibt.

## Skripte
- `npm run dev` – Development-Server
- `npm run build` / `npm start` – Produktion
- `npm run lint` – ESLint
- `npm run db:generate` – Prisma Client
- `npm run db:migrate` – Migration anwenden
- `npm run db:seed` – Seed-Skript

Viel Spaß beim Ausprobieren! 🎉

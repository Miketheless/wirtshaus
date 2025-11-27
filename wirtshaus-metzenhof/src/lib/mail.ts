import nodemailer, { type Transporter } from "nodemailer";
import { format } from "date-fns";
import { de } from "date-fns/locale";
import type { Reservation, Table } from "@prisma/client";

const WIRTSHAUS_EMAIL =
  process.env.WIRTSHAUS_NOTIFICATION_EMAIL ?? "wirtshaus@metzenhof.at";

function ensureEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Environment variable ${name} is required for mailing.`);
  }
  return value;
}

function buildTransport() {
  const host = ensureEnv("SMTP_HOST");
  const port = Number(process.env.SMTP_PORT ?? 587);
  const secure = process.env.SMTP_SECURE === "true";
  const user = ensureEnv("SMTP_USER");
  const pass = ensureEnv("SMTP_PASS");

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });
}

let transporter: Transporter | null = null;

function getTransporter() {
  if (!transporter) {
    transporter = buildTransport();
  }
  return transporter;
}

function formatSlot(start: Date, end: Date) {
  const datePart = format(start, "EEEE, dd.MM.yyyy", { locale: de });
  const timePart = `${format(start, "HH:mm", { locale: de })} – ${format(end, "HH:mm", { locale: de })}`;
  return `${datePart} | ${timePart}`;
}

function buildMailBody(params: {
  reservation: Reservation;
  table: Table;
  forGuest?: boolean;
}) {
  const { reservation, table, forGuest } = params;
  const slot = formatSlot(reservation.startTime, reservation.endTime);
  const salutation = forGuest
    ? `Liebe*r ${reservation.firstName} ${reservation.lastName},`
    : "Servus liebes Metzenhof-Team,";

  const lead = forGuest
    ? "wir haben deine Reservierung erhalten. Hier die Details:"
    : "es wurde eine neue Reservierung angelegt:";

  return `${salutation}

${lead}

• Tisch: ${table.name} (${table.capacity} Personen, Bereich ${table.area})
• Personen: ${reservation.personCount}
• Zeitraum: ${slot}
• Gast: ${reservation.firstName} ${reservation.lastName}
• E-Mail: ${reservation.email}
• Telefon: ${reservation.phone}

Bis bald im Wirtshaus Metzenhof!`;
}

export async function sendReservationNotifications(args: {
  reservation: Reservation & { table: Table };
}) {
  const { reservation } = args;
  const sender = process.env.MAIL_FROM ?? "reservierung@metzenhof.at";

  const table = reservation.table;

  const common = {
    from: sender,
    subject: `Reservierung ${table.name} | ${format(
      reservation.startTime,
      "dd.MM.yyyy HH:mm",
      { locale: de }
    )}`,
  };

  await getTransporter().sendMail({
    ...common,
    to: WIRTSHAUS_EMAIL,
    text: buildMailBody({ reservation, table }),
  });

  await getTransporter().sendMail({
    ...common,
    to: reservation.email,
    text: buildMailBody({ reservation, table, forGuest: true }),
  });
}

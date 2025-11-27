import nodemailer from "nodemailer";
import { format } from "date-fns";
import { de } from "date-fns/locale";
import { SMTP_FROM, VENUE_CONTACT, VENUE_NOTIFICATION_EMAIL } from "./config";

const smtpHost = process.env.SMTP_HOST;
const smtpPort = Number(process.env.SMTP_PORT ?? 587);
const smtpUser = process.env.SMTP_USER;
const smtpPassword = process.env.SMTP_PASSWORD;
const mailConfigured = Boolean(smtpHost);

let cachedTransport: nodemailer.Transporter | null = null;

const ensureTransport = () => {
  if (!mailConfigured) {
    throw new Error("SMTP ist nicht konfiguriert.");
  }

  if (!cachedTransport) {
    cachedTransport = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: smtpUser && smtpPassword ? { user: smtpUser, pass: smtpPassword } : undefined,
    });
  }

  return cachedTransport;
};

export type MailReservationPayload = {
  tableName: string;
  personCount: number;
  startTime: Date;
  endTime: Date;
  guest: {
    firstName: string;
    lastName: string;
    phone: string;
    email: string;
  };
};

const formatDate = (date: Date) =>
  `${format(date, "eeee, dd.MM.yyyy", { locale: de })} um ${format(date, "HH:mm", { locale: de })} Uhr`;

const buildVenueText = (payload: MailReservationPayload) => `Neue Reservierung für ${payload.tableName}

Datum: ${formatDate(payload.startTime)}
Dauer: bis ${format(payload.endTime, "HH:mm", { locale: de })} Uhr
Personen: ${payload.personCount}
Gast: ${payload.guest.firstName} ${payload.guest.lastName}
Telefon: ${payload.guest.phone}
E-Mail: ${payload.guest.email}
`;

const buildGuestText = (payload: MailReservationPayload) => `Grüß Gott ${payload.guest.firstName} ${payload.guest.lastName},

wir bestätigen Ihre Reservierung im ${VENUE_CONTACT.name}.

Datum: ${formatDate(payload.startTime)}
Tisch: ${payload.tableName}
Personen: ${payload.personCount}

Bei Fragen erreichen Sie uns unter ${VENUE_CONTACT.phone} oder ${VENUE_CONTACT.email}.

Bis bald,
Ihr ${VENUE_CONTACT.name}`;

export const sendReservationNotifications = async (payload: MailReservationPayload) => {
  if (!mailConfigured) {
    if (process.env.NODE_ENV !== "test") {
      console.warn("SMTP ist nicht konfiguriert – E-Mails werden übersprungen.");
    }
    return;
  }

  const transporter = ensureTransport();

  const venueMail = transporter.sendMail({
    from: SMTP_FROM,
    to: VENUE_NOTIFICATION_EMAIL,
    subject: `Neue Tischreservierung – ${format(payload.startTime, "dd.MM HH:mm", { locale: de })}, Tisch ${payload.tableName}`,
    text: buildVenueText(payload),
  });

  const guestMail = transporter.sendMail({
    from: SMTP_FROM,
    to: payload.guest.email,
    subject: "Ihre Reservierung im Wirtshaus Metzenhof",
    text: buildGuestText(payload),
  });

  await Promise.all([venueMail, guestMail]);
};

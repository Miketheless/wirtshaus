const DEFAULT_OPENING_HOUR = 11;
const DEFAULT_CLOSING_HOUR = 23;
const DEFAULT_SLOT_MINUTES = 30;
const DEFAULT_BOOKING_WINDOW = 60;

export const RESERVATION_DURATION_MINUTES = 120;
export const OPENING_HOUR = Number(process.env.OPENING_HOUR ?? DEFAULT_OPENING_HOUR);
export const CLOSING_HOUR = Number(process.env.CLOSING_HOUR ?? DEFAULT_CLOSING_HOUR);
export const SLOT_INTERVAL_MINUTES = Number(
  process.env.TIME_SLOT_MINUTES ?? DEFAULT_SLOT_MINUTES,
);
export const BOOKING_WINDOW_DAYS = Number(
  process.env.BOOKING_WINDOW_DAYS ?? DEFAULT_BOOKING_WINDOW,
);

export const VENUE_NOTIFICATION_EMAIL =
  process.env.VENUE_NOTIFICATION_EMAIL ?? "wirtshaus@metzenhof.at";
export const SMTP_FROM = process.env.SMTP_FROM ?? "reservierung@metzenhof.at";
export const ADMIN_COOKIE_NAME = "metzenhof-admin";

export const VENUE_CONTACT = {
  name: "Wirtshaus Metzenhof",
  phone: "+43 123 456 789",
  email: VENUE_NOTIFICATION_EMAIL,
  address: "Metzenhof 1, 1230 Linz",
};

export const BOOKING_RULES_TEXT =
  "Reservierungen gelten für fixe 2 Stunden pro Slot. Kontaktieren Sie uns telefonisch für Sonderwünsche.";

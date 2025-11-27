import { addDays, isBefore } from "date-fns";
import { prisma } from "./prisma";
import { BOOKING_WINDOW_DAYS } from "./config";
import {
  addReservationDuration,
  getDayWindow,
  isWithinOpeningHours,
} from "./datetime";

export class ReservationError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

export const assertBookingWindow = (startTime: Date) => {
  const latest = addDays(new Date(), BOOKING_WINDOW_DAYS);
  if (isBefore(startTime, new Date())) {
    throw new ReservationError("Die Startzeit liegt in der Vergangenheit.");
  }
  if (isBefore(latest, startTime)) {
    throw new ReservationError("Datum liegt außerhalb des Buchungsfensters.");
  }
};

export const ensureTableSlot = async (
  tableId: string,
  personCount: number,
  startTime: Date,
) => {
  const table = await prisma.table.findUnique({ where: { id: tableId } });
  if (!table || !table.isActive) {
    throw new ReservationError("Tisch ist nicht verfügbar.");
  }
  if (personCount > table.capacity) {
    throw new ReservationError("Personenzahl überschreitet die Tischkapazität.");
  }

  const endTime = addReservationDuration(startTime);
  if (!isWithinOpeningHours(startTime, endTime)) {
    throw new ReservationError("Startzeit liegt außerhalb der Öffnungszeiten.");
  }

  const overlapping = await prisma.reservation.findFirst({
    where: {
      tableId,
      startTime: { lt: endTime },
      endTime: { gt: startTime },
    },
  });

  if (overlapping) {
    throw new ReservationError("Der Tisch ist in diesem Zeitraum bereits reserviert.");
  }

  return { table, startTime, endTime } as const;
};

export const listReservationsForDay = async (date: Date) => {
  const { start, end } = getDayWindow(date);
  return prisma.reservation.findMany({
    where: { startTime: { gte: start, lte: end } },
    include: { table: true },
    orderBy: { startTime: "asc" },
  });
};

export const listAvailableTables = async (
  startTime: Date,
  personCount: number,
) => {
  const endTime = addReservationDuration(startTime);
  if (!isWithinOpeningHours(startTime, endTime)) {
    throw new ReservationError("Startzeit liegt außerhalb der Öffnungszeiten.");
  }
  return prisma.table.findMany({
    where: {
      isActive: true,
      capacity: { gte: personCount },
      reservations: {
        none: {
          startTime: { lt: endTime },
          endTime: { gt: startTime },
        },
      },
    },
    orderBy: { name: "asc" },
  });
};

export type ReservationWithTable = Awaited<
  ReturnType<typeof listReservationsForDay>
>[number];

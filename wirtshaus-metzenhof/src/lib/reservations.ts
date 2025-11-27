import { Prisma } from "@prisma/client";
import type { PrismaClient } from "@prisma/client";
import { addHours, endOfDay, startOfDay } from "date-fns";
import { prisma } from "./prisma";
import { RESERVATION_DURATION_HOURS } from "./config";

type PrismaClientLike = PrismaClient | Prisma.TransactionClient;

function getDb(client?: PrismaClientLike) {
  return client ?? prisma;
}

export function calculateEndTime(start: Date) {
  return addHours(start, RESERVATION_DURATION_HOURS);
}

export async function getTables(client?: PrismaClientLike) {
  return getDb(client).table.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
  });
}

export async function getReservationsForDay(
  date: Date,
  client?: PrismaClientLike
) {
  const dayStart = startOfDay(date);
  const dayEnd = endOfDay(date);

  return getDb(client).reservation.findMany({
    where: {
      startTime: {
        gte: dayStart,
        lte: dayEnd,
      },
    },
    include: { table: true },
    orderBy: [{ startTime: "asc" }],
  });
}

export async function ensureSlotIsFree(
  params: {
    tableId: number;
    startTime: Date;
    endTime: Date;
    reservationIdToIgnore?: number;
  },
  client?: PrismaClientLike
) {
  const db = getDb(client);
  const overlap = await db.reservation.findFirst({
    where: {
      tableId: params.tableId,
      id: params.reservationIdToIgnore
        ? { not: params.reservationIdToIgnore }
        : undefined,
      startTime: { lt: params.endTime },
      endTime: { gt: params.startTime },
    },
  });

  if (overlap) {
    throw new Error("Der Tisch ist in diesem Zeitraum bereits reserviert.");
  }
}

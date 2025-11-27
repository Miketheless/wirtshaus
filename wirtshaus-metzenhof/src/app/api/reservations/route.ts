import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { prisma } from "@/lib/prisma";
import {
  reservationCreateSchema,
  reservationQuerySchema,
} from "@/lib/validation";
import {
  calculateEndTime,
  ensureSlotIsFree,
  getReservationsForDay,
} from "@/lib/reservations";
import { sendReservationNotifications } from "@/lib/mail";

function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = reservationQuerySchema.parse({
      date: searchParams.get("date") ?? "",
    });

    const requestedDate = new Date(`${query.date}T00:00:00`);
    const reservations = await getReservationsForDay(requestedDate);

    return NextResponse.json(reservations);
  } catch (error) {
    if (error instanceof ZodError) {
      return jsonError(error.issues[0]?.message ?? "Ungültige Anfrage", 422);
    }
    console.error("GET /api/reservations failed", error);
    return jsonError("Reservierungen konnten nicht geladen werden.", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const payload = await request.json();
    const parsed = reservationCreateSchema.parse(payload);

    const table = await prisma.table.findUnique({ where: { id: parsed.tableId } });
    if (!table || !table.isActive) {
      return jsonError("Der gewählte Tisch ist nicht verfügbar.", 404);
    }

    if (parsed.personCount > table.capacity) {
      return jsonError("Die Personenanzahl überschreitet die Tischkapazität.", 400);
    }

    const startTime = parsed.startTime;
    const endTime = calculateEndTime(startTime);

    const reservation = await prisma.$transaction(async (tx) => {
      await ensureSlotIsFree({
        tableId: table.id,
        startTime,
        endTime,
      }, tx);

      return tx.reservation.create({
        data: {
          tableId: table.id,
          firstName: parsed.firstName,
          lastName: parsed.lastName,
          phone: parsed.phone,
          email: parsed.email,
          personCount: parsed.personCount,
          startTime,
          endTime,
        },
        include: { table: true },
      });
    });

    try {
      await sendReservationNotifications({ reservation });
    } catch (mailError) {
      await prisma.reservation.delete({ where: { id: reservation.id } }).catch(() => undefined);
      throw mailError;
    }

    return NextResponse.json(reservation, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return jsonError(error.issues[0]?.message ?? "Ungültige Daten", 422);
    }

    console.error("POST /api/reservations failed", error);
    const message =
      error instanceof Error ? error.message : "Reservierung fehlgeschlagen.";
    return jsonError(message, 400);
  }
}

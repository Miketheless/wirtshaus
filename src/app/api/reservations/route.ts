// Wir nutzen hier den Next.js App Router als Backend-Layer anstelle von Express,
// weil wir damit Frontend, API-Routen und Server-Rendering ohne doppelte Infrastruktur teilen können.
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ReservationError, ensureTableSlot, listReservationsForDay, assertBookingWindow } from "@/lib/reservations";
import { reservationPayloadSchema, dayQuerySchema } from "@/lib/validators";
import { sendReservationNotifications } from "@/lib/mailer";
import { toReservationDto } from "@/lib/mappers";
import { AdminAuthError, assertAdminRequest } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    assertAdminRequest(request);
    const param = request.nextUrl.searchParams.get("date") ?? new Date().toISOString().slice(0, 10);
    const { date } = dayQuerySchema.parse({ date: param });
    const reservations = await listReservationsForDay(new Date(`${date}T00:00:00`));
    return NextResponse.json({ reservations: reservations.map(toReservationDto) });
  } catch (error) {
    const status =
      error instanceof ReservationError
        ? error.status
        : error instanceof AdminAuthError
          ? 401
          : 500;
    return NextResponse.json({ message: (error as Error).message }, { status });
  }
}

export async function POST(request: NextRequest) {
  try {
    const payload = reservationPayloadSchema.parse(await request.json());
    const startTime = new Date(payload.startTime);
    assertBookingWindow(startTime);
    const { table, endTime } = await ensureTableSlot(payload.tableId, payload.personCount, startTime);

    const reservation = await prisma.reservation.create({
      data: {
        tableId: payload.tableId,
        firstName: payload.firstName,
        lastName: payload.lastName,
        phone: payload.phone,
        email: payload.email,
        personCount: payload.personCount,
        startTime,
        endTime,
      },
      include: { table: true },
    });

    await sendReservationNotifications({
      tableName: table.name,
      personCount: reservation.personCount,
      startTime,
      endTime,
      guest: {
        firstName: reservation.firstName,
        lastName: reservation.lastName,
        phone: reservation.phone,
        email: reservation.email,
      },
    });

    return NextResponse.json({ reservation: toReservationDto(reservation) }, { status: 201 });
  } catch (error) {
    const status =
      error instanceof ReservationError
        ? error.status
        : error instanceof AdminAuthError
          ? 401
          : 500;
    return NextResponse.json({ message: (error as Error).message }, { status });
  }
}
